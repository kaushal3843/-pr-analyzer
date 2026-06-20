import os
import requests
from dotenv import load_dotenv

load_dotenv()

CLIENT_ID = os.getenv("GITHUB_CLIENT_ID")
CLIENT_SECRET = os.getenv("GITHUB_CLIENT_SECRET")


def get_github_login_url():
    return (
        f"https://github.com/login/oauth/authorize"
        f"?client_id={CLIENT_ID}"
        f"&scope=user,repo"
    )


def exchange_code_for_token(code: str):
    response = requests.post(
        "https://github.com/login/oauth/access_token",
        headers={
            "Accept": "application/json"
        },
        data={
            "client_id": CLIENT_ID,
            "client_secret": CLIENT_SECRET,
            "code": code
        }
    )

    return response.json()


def get_github_user(access_token: str):
    response = requests.get(
        "https://api.github.com/user",
        headers={
            "Authorization": f"Bearer {access_token}",
            "Accept": "application/json"
        }
    )

    return response.json()


def get_github_user_email(access_token: str):
    response = requests.get(
        "https://api.github.com/user/emails",
        headers={
            "Authorization": f"Bearer {access_token}",
            "Accept": "application/json"
        }
    )

    return response.json()


# ==========================
# REPOSITORIES
# ==========================

def get_user_repositories(access_token: str):
    response = requests.get(
        "https://api.github.com/user/repos",
        headers={
            "Authorization": f"Bearer {access_token}",
            "Accept": "application/vnd.github+json"
        }
    )

    return response.json()


# ==========================
# PULL REQUESTS
# ==========================

def get_repository_pull_requests(
    access_token: str,
    owner: str,
    repo: str
):
    response = requests.get(
        f"https://api.github.com/repos/{owner}/{repo}/pulls",
        headers={
            "Authorization": f"Bearer {access_token}",
            "Accept": "application/vnd.github+json"
        }
    )

    return response.json()


def get_pull_request_files(
    access_token: str,
    owner: str,
    repo: str,
    pull_number: int
):
    response = requests.get(
        f"https://api.github.com/repos/{owner}/{repo}/pulls/{pull_number}/files",
        headers={
            "Authorization": f"Bearer {access_token}",
            "Accept": "application/vnd.github+json"
        }
    )

    return response.json()