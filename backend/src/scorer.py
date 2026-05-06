from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from src.skill_matcher import extract_skills, get_skill_match
from src.text_cleaner import clean_text


def calculate_similarity(resume_text: str, job_description: str) -> float:
    documents = [resume_text, job_description]

    vectorizer = TfidfVectorizer(stop_words="english")
    tfidf_matrix = vectorizer.fit_transform(documents)

    similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
    return round(similarity * 100, 2)


def make_decision(score: float) -> str:
    if score >= 75:
        return "Shortlisted"
    elif score >= 40:
        return "Review"
    else:
        return "Not Suitable"


def score_resume(
    candidate_name: str,
    resume_text: str,
    job_description: str,
    required_skills: list
) -> dict:
    cleaned_resume = clean_text(resume_text)
    cleaned_jd = clean_text(job_description)

    candidate_skills = extract_skills(cleaned_resume)
    skill_result = get_skill_match(candidate_skills, required_skills)

    similarity_score = calculate_similarity(cleaned_resume, cleaned_jd)

    final_score = (0.70 * skill_result["skill_score"]) + (0.30 * similarity_score)
    final_score = round(final_score, 2)

    decision = make_decision(final_score)

    if skill_result["missing_skills"]:
        missing_text = ", ".join(skill_result["missing_skills"])
    else:
        missing_text = "None"

    explanation = (
        f"Candidate matched {len(skill_result['matched_skills'])} required skills. "
        f"Missing skills: {missing_text}. "
        f"Resume-JD similarity is {similarity_score}%."
    )

    return {
        "candidate_name": candidate_name,
        "extracted_skills": candidate_skills,
        "matched_skills": skill_result["matched_skills"],
        "missing_skills": skill_result["missing_skills"],
        "skill_score": skill_result["skill_score"],
        "similarity_score": similarity_score,
        "final_score": final_score,
        "decision": decision,
        "explanation": explanation
    }