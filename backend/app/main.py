from fastapi import FastAPI
from sqlalchemy import text

from app.database.database import engine
from fastapi.middleware.cors import CORSMiddleware
from app.routes.auth_routes import router as auth_router
from app.routes.repo_routes import router as repo_router
from app.routes.review_routes import router as review_router
from app.routes.analysis_routes import router as analysis_router

app = FastAPI(
    title="GitHub PR Analyzer",
    version="0.1.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(
    analysis_router,
    prefix="/github",
    tags=["Analyses"]
)
# Authentication Routes
app.include_router(
    auth_router,
    prefix="/auth",
    tags=["Authentication"]
)

# Repository Routes
app.include_router(
    repo_router,
    prefix="/github",
    tags=["Repositories"]
)

app.include_router(
    review_router,
    prefix="/github",
    tags=["AI Review"]
)
@app.get("/")
def root():
    return {
        "message": "GitHub PR Analyzer API"
    }


@app.get("/health")
def health():
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))

        return {
            "status": "connected_to_postgres"
        }

    except Exception as e:
        return {
            "status": "database_connection_failed",
            "error": str(e)
        }