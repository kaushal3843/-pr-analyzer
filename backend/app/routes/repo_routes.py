from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.database.models import User

from app.auth.dependencies import get_current_user

from app.services.github_service import (
    get_user_repositories,
    get_repository_pull_requests,
    get_pull_request_files,
    get_repository_tree
)

router = APIRouter()


@router.get("/repos")
def get_repositories(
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

    if not user.github_access_token:
        raise HTTPException(
            status_code=400,
            detail="GitHub access token not found"
        )

    repos = get_user_repositories(
        user.github_access_token
    )

    return repos


@router.get("/repos/{owner}/{repo}/pulls")
def get_pull_requests(
    owner: str,
    repo: str,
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

    if not user.github_access_token:
        raise HTTPException(
            status_code=400,
            detail="GitHub access token not found"
        )

    pulls = get_repository_pull_requests(
        user.github_access_token,
        owner,
        repo
    )

    return pulls


@router.get("/repos/{owner}/{repo}/pulls/{pull_number}/files")
def get_pr_files(
    owner: str,
    repo: str,
    pull_number: int,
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

    if not user.github_access_token:
        raise HTTPException(
            status_code=400,
            detail="GitHub access token not found"
        )

    files = get_pull_request_files(
        user.github_access_token,
        owner,
        repo,
        pull_number
    )

    return files


@router.get("/repos/{owner}/{repo}/tree")

def get_repo_tree(

    owner: str,

    repo: str,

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

    tree = get_repository_tree(

        user.github_access_token,

        owner,

        repo

    )

    return tree