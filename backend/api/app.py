import os
import shutil
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware

from src.text_extractor import extract_resume_text
from src.scorer import score_resume
from src.report_generator import save_csv_report

app = FastAPI(title="Automated Resume Screening API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_FOLDER = "uploads"


@app.get("/")
def home():
    return {
        "message": "Automated Resume Screening API is running successfully"
    }


@app.post("/screen-resumes")
async def screen_resumes(
    job_description: str = Form(...),
    required_skills: str = Form(...),
    files: list[UploadFile] = File(...)
):
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)

    skills_list = [skill.strip().lower() for skill in required_skills.split(",")]

    results = []

    for file in files:
        file_path = os.path.join(UPLOAD_FOLDER, file.filename)

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        resume_text = extract_resume_text(file_path)

        candidate_name = os.path.splitext(file.filename)[0].replace("_", " ").title()

        result = score_resume(
            candidate_name=candidate_name,
            resume_text=resume_text,
            job_description=job_description,
            required_skills=skills_list
        )

        results.append(result)

    results = sorted(results, key=lambda x: x["final_score"], reverse=True)

    for index, result in enumerate(results, start=1):
        result["rank"] = index

    report_path = save_csv_report(results)

    return {
        "message": "Resume screening completed successfully",
        "total_candidates": len(results),
        "report_path": report_path,
        "results": results
    }