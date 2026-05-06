import pandas as pd
import os


def save_csv_report(results: list, output_path: str = "../outputs/screening_results.csv"):
    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    formatted_results = []

    for item in results:
        formatted_results.append({
            "Rank": item["rank"],
            "Candidate Name": item["candidate_name"],
            "Final Score": item["final_score"],
            "Decision": item["decision"],
            "Skill Score": item["skill_score"],
            "Similarity Score": item["similarity_score"],
            "Matched Skills": ", ".join(item["matched_skills"]),
            "Missing Skills": ", ".join(item["missing_skills"]),
            "Explanation": item["explanation"]
        })

    df = pd.DataFrame(formatted_results)
    df.to_csv(output_path, index=False)

    return output_path