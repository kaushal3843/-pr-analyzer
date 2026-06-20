from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

import uuid
from datetime import datetime

from app.database.database import get_db
from app.database.models import User, Analysis

from app.auth.dependencies import get_current_user

from app.schemas.review_schema import ReviewRequest

from app.services.github_service import (
    get_pull_request_files
)

from app.services.ai_service import (
    analyze_pr
)

from app.utils.review_parser import (
    parse_review
)

router = APIRouter()


@router.post("/review-pr")
def review_pr(
    request: ReviewRequest,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):

    user = db.query(User).filter(
        User.id == current_user["sub"]
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    files = get_pull_request_files(
        user.github_access_token,
        request.owner,
        request.repo,
        request.pull_number
    )

    combined_diff = ""

    for file in files:

        patch = file.get("patch")

        if patch:

            combined_diff += (
                f"\nFILE: {file['filename']}\n"
            )

            combined_diff += patch
            combined_diff += "\n\n"

    review = analyze_pr(
        combined_diff
    )

    parsed_review = parse_review(
        review
    )

    analysis = Analysis(
        id=uuid.uuid4(),
        user_id=user.id,
        repo_name=request.repo,
        pr_number=request.pull_number,
        pr_title=f"PR #{request.pull_number}",

        summary=parsed_review["summary"],

        review_report=review,

        security_report=parsed_review["security"],

        test_report=parsed_review["testing"],

        risk_score=parsed_review["risk_score"],

        created_at=datetime.utcnow()
    )

    db.add(analysis)
    db.commit()
    db.refresh(analysis)

    return {
        "analysis_id": str(analysis.id),
        "pull_request": request.pull_number,
        "files_analyzed": len(files),

        "summary": parsed_review["summary"],
        "security": parsed_review["security"],
        "testing": parsed_review["testing"],
        "risk_score": parsed_review["risk_score"],

        "full_review": review
    }