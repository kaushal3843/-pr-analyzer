from typing import TypedDict


class ReviewState(TypedDict):
    owner: str
    repo: str
    pull_number: int
    context: str
    summary: str
    security: str
    potential_bugs: str
    testing: str
    high_risk_changes: str
    risk_score: int
    analysis_id: str
