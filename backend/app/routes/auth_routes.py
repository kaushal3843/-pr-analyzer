from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from app.database.database import get_db

from app.repositories.user_repository import (
    get_user_by_github_id,
    create_user
)

from app.services.github_service import (
    get_github_login_url,
    exchange_code_for_token,
    get_github_user
)

from app.services.jwt_service import create_access_token

from app.auth.dependencies import get_current_user

router = APIRouter()


@router.get("/github/login")
def github_login():
    return RedirectResponse(
        get_github_login_url()
    )


@router.get("/github/callback")
def github_callback(
    code: str,
    db: Session = Depends(get_db)
):

    try:

        token_response = exchange_code_for_token(
            code
        )

        access_token = token_response.get(
            "access_token"
        )

        if not access_token:
            raise HTTPException(
                status_code=400,
                detail="Failed to get GitHub access token"
            )

        github_user = get_github_user(
            access_token
        )

        if "id" not in github_user:
            raise HTTPException(
                status_code=400,
                detail="Invalid GitHub user response"
            )

        user = get_user_by_github_id(
            db,
            github_user["id"]
        )

        if not user:
            user = create_user(
                db,
                github_user
            )

        user.github_access_token = access_token

        db.commit()
        db.refresh(user)

        jwt_token = create_access_token(
            str(user.id)
        )

        return {
            "message": "Login Successful",
            "access_token": jwt_token,
            "token_type": "bearer",
            "user": {
                "id": str(user.id),
                "github_id": user.github_id,
                "username": user.username,
                "email": user.email,
                "avatar_url": user.avatar_url
            }
        }

    except HTTPException:
        raise

    except Exception as e:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Authentication failed: {str(e)}"
        )


@router.get("/me")
def get_me(
    current_user=Depends(get_current_user)
):
    return {
        "message": "Authenticated User",
        "current_user": current_user
    }