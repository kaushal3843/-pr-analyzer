import requests


def analyze_pr(pr_context: str):

    prompt = f"""
You are an expert Staff Software Engineer and Security Reviewer.

Analyze the pull request using:

1. Changed code
2. Imports
3. Functions
4. Function calls
5. Classes
6. Related imported files
7. Related file snippets
8. High risk keywords

Look for:

- Bugs
- Breaking changes
- Security vulnerabilities
- Authentication issues
- Authorization issues
- Token handling issues
- Database risks
- Performance issues
- Missing error handling
- Missing validation
- Dangerous function calls
- Dependency risks

For every issue provide:

FILE:
<file name>

RISK:
LOW | MEDIUM | HIGH

REASON:
<why this is risky>

SUGGESTED_FIX:
<how to fix>

------------------------------------------------

Return EXACTLY in this format:

SUMMARY:
<overall pull request summary>

HIGH_RISK_CHANGES:
<list high risk changes>

SECURITY:
<security findings>

POTENTIAL_BUGS:
<bugs that may occur>

TESTING:
<recommended test cases>

RISK_SCORE:
<number from 1 to 10>

CONTEXT:

{pr_context}
"""

    try:

        response = requests.post(
            "http://localhost:11434/api/generate",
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

        print("\n===== OLLAMA RESPONSE =====\n")
        print(data["response"])
        print("\n===========================\n")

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