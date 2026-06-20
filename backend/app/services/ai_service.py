import requests


def analyze_pr(diff_text: str):

    prompt = f"""
Review this pull request.

Return EXACTLY in this format:

SUMMARY:
<summary>

SECURITY:
<security findings>

TESTING:
<testing recommendations>

RISK_SCORE:
<number from 1 to 10>

PR DIFF:
{diff_text}
"""

    response = requests.post(
        "http://localhost:11434/api/generate",
        json={
            "model": "qwen2.5-coder",
            "prompt": prompt,
            "stream": False
        }
    )

    return response.json()["response"]