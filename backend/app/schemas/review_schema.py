from pydantic import BaseModel


class ReviewRequest(BaseModel):
    owner: str
    repo: str
    pull_number: int