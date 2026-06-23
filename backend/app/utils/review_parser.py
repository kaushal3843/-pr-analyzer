import re


def parse_review(review_text: str):
    summary = ""
    security = ""
    testing = ""
    risk_score = 5

    summary_match = re.search(
        r"SUMMARY:(.*?)SECURITY:",
        review_text,
        re.DOTALL
    )

    security_match = re.search(
        r"SECURITY:(.*?)TESTING:",
        review_text,
        re.DOTALL
    )

    testing_match = re.search(
        r"TESTING:(.*?)RISK_SCORE:",
        review_text,
        re.DOTALL
    )

    risk_match = re.search(
        r"RISK_SCORE:\s*(\d+)",
        review_text
    )

    if summary_match:
        summary = summary_match.group(1).strip()

    if security_match:
        security = security_match.group(1).strip()

    if testing_match:
        testing = testing_match.group(1).strip()

    if risk_match:
        risk_score = int(risk_match.group(1))

    return {
        "summary": summary,
        "security": security,
        "testing": testing,
        "risk_score": risk_score
    }