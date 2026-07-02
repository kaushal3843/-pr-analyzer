import requests
import re
from loguru import logger
from app.graphs.state import ReviewState
from app.services.context_builder import build_pr_context
from app.database.database import SessionLocal
from app.database.models import Analysis, User


def query_ollama(prompt: str) -> str:
    try:
        response = requests.post(
            "http://127.0.0.1:11434/api/generate",
            json={
                "model": "qwen2.5-coder:7b",
                "prompt": prompt,
                "stream": False,
                "temperature": 0.2
            },
            timeout=180
        )

        if response.status_code != 200:
            raise Exception(
                f"Ollama returned status code {response.status_code}"
            )

        data = response.json()

        if "response" not in data:
            raise Exception(
                "Invalid response from Ollama"
            )

        return data["response"]

    except requests.exceptions.ConnectionError:
        raise Exception(
            "Ollama server is not running"
        )

    except requests.exceptions.Timeout:
        raise Exception(
            "Ollama request timed out"
        )

    except requests.exceptions.RequestException as e:
        raise Exception(
            f"Failed to communicate with Ollama: {str(e)}"
        )


def build_context_node(state: ReviewState) -> dict:
    logger.info("Starting build_context_node...")
    
    analysis_id = state.get("analysis_id")
    if not analysis_id:
        raise Exception("analysis_id is missing from ReviewState")

    db = SessionLocal()
    try:
        analysis = db.query(Analysis).filter(Analysis.id == analysis_id).first()
        if not analysis:
            raise Exception(f"Analysis record with ID {analysis_id} not found in database")

        user = db.query(User).filter(User.id == analysis.user_id).first()
        if not user:
            raise Exception(f"User with ID {analysis.user_id} not found in database")

        github_token = user.github_access_token
        if not github_token:
            raise Exception(f"GitHub access token is missing for user {user.username}")

        context = build_pr_context(
            state["owner"],
            state["repo"],
            state["pull_number"],
            github_token
        )

        if not context or not context.strip():
            raise Exception("Built PR context is empty")

        logger.info("Finished build_context_node")
        return {"context": context}
    finally:
        db.close()


def security_analysis_node(state: ReviewState) -> dict:
    logger.info("Starting security_analysis_node...")
    
    context = state.get("context")
    if not context:
        raise Exception("PR context is missing in security_analysis_node")

    prompt = f"""You are an expert Staff Software Engineer and Security Reviewer.
Analyze the following pull request context ONLY for security issues (vulnerabilities, authentication/authorization issues, token handling, database risks, command injection, dependency risks, etc.).

For every security issue found, provide:
FILE: <file name>
RISK: LOW | MEDIUM | HIGH
REASON: <why this is risky>
SUGGESTED_FIX: <how to fix>

If no security issues are found, state "No security issues identified."

CONTEXT:
{context}
"""
    security_response = query_ollama(prompt)
    logger.info("Finished security_analysis_node")
    return {"security": security_response}


def bug_analysis_node(state: ReviewState) -> dict:
    logger.info("Starting bug_analysis_node...")
    
    context = state.get("context")
    if not context:
        raise Exception("PR context is missing in bug_analysis_node")

    prompt = f"""You are an expert Staff Software Engineer and Code Reviewer.
Analyze the following pull request context ONLY for potential bugs (logic errors, edge cases, missing error handling, incorrect API calls, performance bottlenecks, race conditions, memory leaks, etc.).

For every bug or potential issue found, provide:
FILE: <file name>
RISK: LOW | MEDIUM | HIGH
REASON: <why this is risky>
SUGGESTED_FIX: <how to fix>

If no potential bugs are found, state "No potential bugs identified."

CONTEXT:
{context}
"""
    bug_response = query_ollama(prompt)
    logger.info("Finished bug_analysis_node")
    return {"potential_bugs": bug_response}


def testing_analysis_node(state: ReviewState) -> dict:
    logger.info("Starting testing_analysis_node...")
    
    context = state.get("context")
    if not context:
        raise Exception("PR context is missing in testing_analysis_node")

    prompt = f"""You are an expert QA Engineer and Developer.
Analyze the following pull request context ONLY to provide testing recommendations. Recommend test cases, validation steps, edge cases that need unit or integration testing, or manual testing instructions.

For every recommendation, provide:
TEST CASE: <description of what to test>
TYPE: UNIT | INTEGRATION | MANUAL
RATIONALE: <why this test is important>

If no specific tests are needed, state "No additional testing recommendations."

CONTEXT:
{context}
"""
    testing_response = query_ollama(prompt)
    logger.info("Finished testing_analysis_node")
    return {"testing": testing_response}


def summary_node(state: ReviewState) -> dict:
    logger.info("Starting summary_node...")
    
    context = state.get("context")
    if not context:
        raise Exception("PR context is missing in summary_node")

    prompt = f"""You are an expert Staff Software Engineer.
Analyze the following pull request context and generate:
1. A concise, professional summary of the changes introduced by this pull request.
2. A list of any high-risk changes (such as database migrations, breaking API changes, crucial security middleware modifications). If none, state "None".

Please return the response in this exact format:
SUMMARY:
<summary text>

HIGH_RISK_CHANGES:
<list of high risk changes or None>

CONTEXT:
{context}
"""
    response_text = query_ollama(prompt)

    summary_match = re.search(r"SUMMARY:\s*(.*?)\s*(?=HIGH_RISK_CHANGES:|$)", response_text, re.DOTALL | re.IGNORECASE)
    high_risk_match = re.search(r"HIGH_RISK_CHANGES:\s*(.*?)\s*(?=CONTEXT:|$)", response_text, re.DOTALL | re.IGNORECASE)

    summary = summary_match.group(1).strip() if summary_match else response_text.strip()
    high_risk_changes = high_risk_match.group(1).strip() if high_risk_match else "None"

    logger.info("Finished summary_node")
    return {"summary": summary, "high_risk_changes": high_risk_changes}


def risk_score_node(state: ReviewState) -> dict:
    logger.info("Starting risk_score_node...")
    
    summary = state.get("summary", "")
    security = state.get("security", "")
    potential_bugs = state.get("potential_bugs", "")
    testing = state.get("testing", "")
    high_risk_changes = state.get("high_risk_changes", "")

    prompt = f"""You are an expert Risk Analyst and Staff Software Engineer.
Based on the following PR analysis outputs, produce a numeric risk score from 1 to 10 (where 1 is lowest risk and 10 is highest risk, e.g. due to major security issues or critical bug possibilities).

SUMMARY:
{summary}

HIGH_RISK_CHANGES:
{high_risk_changes}

SECURITY ANALYSIS:
{security}

BUG ANALYSIS:
{potential_bugs}

TESTING RECOMMENDATIONS:
{testing}

Respond ONLY with the risk score as an integer between 1 and 10. Do not include any other text or explanation. Example response:
5
"""
    response_text = query_ollama(prompt).strip()
    
    risk_match = re.search(r"\b([1-9]|10)\b", response_text)
    if risk_match:
        risk_score = int(risk_match.group(1))
    else:
        risk_score = 5

    logger.info("Finished risk_score_node")
    return {"risk_score": risk_score}


def save_analysis_node(state: ReviewState) -> dict:
    logger.info("Starting save_analysis_node...")
    
    analysis_id = state.get("analysis_id")
    if not analysis_id:
        raise Exception("analysis_id is missing from ReviewState")

    # Construct the review_report string in the exact format the frontend/parser expects
    review_report = f"""SUMMARY:
{state.get("summary", "")}

HIGH_RISK_CHANGES:
{state.get("high_risk_changes", "")}

SECURITY:
{state.get("security", "")}

POTENTIAL_BUGS:
{state.get("potential_bugs", "")}

TESTING:
{state.get("testing", "")}

RISK_SCORE:
{state.get("risk_score", 5)}
"""

    db = SessionLocal()
    try:
        analysis = db.query(Analysis).filter(Analysis.id == analysis_id).first()
        if not analysis:
            raise Exception(f"Analysis record with ID {analysis_id} not found in database")

        analysis.summary = state.get("summary")
        analysis.security_report = state.get("security")
        analysis.test_report = state.get("testing")
        analysis.review_report = review_report
        analysis.risk_score = state.get("risk_score", 5)
        analysis.status = "COMPLETED"
        db.commit()
        db.refresh(analysis)

        logger.info("Finished save_analysis_node")
        return {}
    except Exception as e:
        db.rollback()
        raise e
    finally:
        db.close()
