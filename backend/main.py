import os

from src.text_extractor import extract_resume_text
from src.scorer import score_resume
from src.report_generator import save_csv_report


def run_screening(resume_folder: str, job_description: str, required_skills: list):
    results = []

    for file_name in os.listdir(resume_folder):
        if file_name.endswith((".pdf", ".docx", ".txt")):
            file_path = os.path.join(resume_folder, file_name)

            resume_text = extract_resume_text(file_path)

            if not resume_text.strip():
                print(f"Skipping {file_name}: No text extracted.")
                continue

            candidate_name = os.path.splitext(file_name)[0].replace("_", " ").title()

            result = score_resume(
                candidate_name=candidate_name,
                resume_text=resume_text,
                job_description=job_description,
                required_skills=required_skills
            )

            results.append(result)

    results = sorted(results, key=lambda x: x["final_score"], reverse=True)

    for index, result in enumerate(results, start=1):
        result["rank"] = index

    report_path = save_csv_report(results)

    return results, report_path


if __name__ == "__main__":
    resume_folder = "../resumes"

    job_description = """
    We are hiring a Python Developer Intern with knowledge of Python, SQL,
    FastAPI, Machine Learning, Pandas, NumPy, Scikit-learn, Git, REST API,
    and data analysis. Candidate should have good problem solving skills.
    """

    required_skills = [
        "python",
        "sql",
        "fastapi",
        "machine learning",
        "pandas",
        "numpy",
        "scikit-learn",
        "git",
        "rest api"
    ]

    results, report_path = run_screening(resume_folder, job_description, required_skills)

    print("\nAutomated Resume Screening Completed Successfully!\n")

    for result in results:
        print(f"Rank {result['rank']}: {result['candidate_name']}")
        print(f"Score: {result['final_score']}%")
        print(f"Decision: {result['decision']}")
        print(f"Matched Skills: {', '.join(result['matched_skills'])}")
        print(f"Missing Skills: {', '.join(result['missing_skills'])}")
        print("-" * 60)

    print(f"\nCSV Report saved at: {report_path}")