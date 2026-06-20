from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.database.models import Analysis

from app.auth.dependencies import get_current_user

router = APIRouter()


@router.get("/analyses")
def get_analyses(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):

    analyses = db.query(Analysis).filter(
        Analysis.user_id == current_user["sub"]
    ).all()

    return analyses


@router.get("/analyses/{analysis_id}")
def get_analysis(
    analysis_id: str,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):

    analysis = db.query(Analysis).filter(
        Analysis.id == analysis_id
    ).first()

    if not analysis:
        raise HTTPException(
            status_code=404,
            detail="Analysis not found"
        )

    return analysis