import os
import requests
from dotenv import load_dotenv

load_dotenv()

CLIENT_ID = os.getenv("GITHUB_CLIENT_ID")
CLIENT_SECRET = os.getenv("GITHUB_CLIENT_SECRET")


def handle_github_response(response):

    if response.status_code == 401:
        raise Exception(
            "GitHub authentication failed"
        )

    if response.status_code == 403:
        raise Exception(
            "GitHub API rate limit exceeded"
        )

    if response.status_code == 404:
        raise Exception(
            "Repository or pull request not found"
        )

    if response.status_code >= 500:
        raise Exception(
            "GitHub service unavailable"
        )

    return response.json()


def get_github_login_url():
    return (
        f"https://github.com/login/oauth/authorize"
        f"?client_id={CLIENT_ID}"
        f"&scope=user,repo"
    )


def exchange_code_for_token(code: str):

    try:

        response = requests.post(
            "https://github.com/login/oauth/access_token",
            headers={
                "Accept": "application/json"
            },
            data={
                "client_id": CLIENT_ID,
                "client_secret": CLIENT_SECRET,
                "code": code
            },
            timeout=15
        )

        return handle_github_response(response)

    except requests.exceptions.RequestException:
        raise Exception(
            "Unable to connect to GitHub"
        )


def get_github_user(access_token: str):

    try:

        response = requests.get(
            "https://api.github.com/user",
            headers={
                "Authorization": f"Bearer {access_token}",
                "Accept": "application/json"
            },
            timeout=15
        )

        return handle_github_response(response)

    except requests.exceptions.RequestException:
        raise Exception(
            "Unable to connect to GitHub"
        )


def get_github_user_email(access_token: str):

    try:

        response = requests.get(
            "https://api.github.com/user/emails",
            headers={
                "Authorization": f"Bearer {access_token}",
                "Accept": "application/json"
            },
            timeout=15
        )

        return handle_github_response(response)

    except requests.exceptions.RequestException:
        raise Exception(
            "Unable to connect to GitHub"
        )


def get_user_repositories(access_token: str):

    try:

        response = requests.get(
            "https://api.github.com/user/repos",
            headers={
                "Authorization": f"Bearer {access_token}",
                "Accept": "application/vnd.github+json"
            },
            timeout=15
        )

        return handle_github_response(response)

    except requests.exceptions.RequestException:
        raise Exception(
            "Unable to connect to GitHub"
        )


def get_repository_pull_requests(
    access_token: str,
    owner: str,
    repo: str
):

    try:

        response = requests.get(
            f"https://api.github.com/repos/{owner}/{repo}/pulls",
            headers={
                "Authorization": f"Bearer {access_token}",
                "Accept": "application/vnd.github+json"
            },
            timeout=15
        )

        return handle_github_response(response)

    except requests.exceptions.RequestException:
        raise Exception(
            "Unable to connect to GitHub"
        )


def get_pull_request_files(
    access_token: str,
    owner: str,
    repo: str,
    pull_number: int
):

    try:

        response = requests.get(
            f"https://api.github.com/repos/{owner}/{repo}/pulls/{pull_number}/files",
            headers={
                "Authorization": f"Bearer {access_token}",
                "Accept": "application/vnd.github+json"
            },
            timeout=15
        )

        return handle_github_response(response)

    except requests.exceptions.RequestException:
        raise Exception(
            "Unable to connect to GitHub"
        )
    


def get_repository_tree(
    access_token: str,
    owner: str,
    repo: str
):
    response = requests.get(
        f"https://api.github.com/repos/{owner}/{repo}/git/trees/HEAD?recursive=1",
        headers={
            "Authorization": f"Bearer {access_token}",
            "Accept": "application/vnd.github+json"
        }
    )

    response.raise_for_status()

    return response.json()