def parse_review(review_text: str):

    result = {
        "summary": "",
        "security": "",
        "testing": "",
        "risk_score": 5
    }

    sections = review_text.split("SECURITY:")

    if len(sections) > 1:
        result["summary"] = sections[0].replace(
            "SUMMARY:",
            ""
        ).strip()

        rest = sections[1]

        parts = rest.split("TESTING:")

        result["security"] = parts[0].strip()

        if len(parts) > 1:

            testing_part = parts[1]

            testing_split = testing_part.split(
                "RISK_SCORE:"
            )

            result["testing"] = testing_split[0].strip()

            if len(testing_split) > 1:

                score = testing_split[1].strip()

                try:
                    result["risk_score"] = int(
                        score.split()[0]
                    )
                except:
                    pass

    return result