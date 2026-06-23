# app/database/models.py

from sqlalchemy import Column, String, Text, Integer, Boolean, TIMESTAMP, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True)
    github_id = Column(String, unique=True)
    username = Column(String)
    email = Column(String)
    avatar_url = Column(Text)
    created_at = Column(TIMESTAMP)
    github_access_token = Column(Text)


class Analysis(Base):

    __tablename__ = "analyses"

    id = Column(UUID(as_uuid=True), primary_key=True)

    user_id = Column(

        UUID(as_uuid=True),

        ForeignKey("users.id")

    )

    repo_name = Column(String)

    pr_number = Column(Integer)

    pr_title = Column(String)

    summary = Column(Text)

    security_report = Column(Text)

    test_report = Column(Text)

    review_report = Column(Text)

    risk_score = Column(Integer)

    # ADD THESE

    status = Column(String, default="PENDING")

    error_message = Column(Text, nullable=True)

    created_at = Column(TIMESTAMP)


class Repository(Base):
    __tablename__ = "repositories"

    id = Column(UUID(as_uuid=True), primary_key=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    repo_name = Column(String)
    owner_name = Column(String)
    is_private = Column(Boolean)
    indexed_at = Column(TIMESTAMP)