from sqlalchemy.orm import Session
from uuid import uuid4

from app.database.models import User


def get_user_by_github_id(db: Session, github_id: str):
    return db.query(User).filter(
        User.github_id == str(github_id)
    ).first()


def create_user(db: Session, github_user: dict):

    user = User(
        id=uuid4(),
        github_id=str(github_user["id"]),
        username=github_user["login"],
        email=github_user.get("email"),
        avatar_url=github_user.get("avatar_url")
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user