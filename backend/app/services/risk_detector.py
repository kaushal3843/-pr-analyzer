import re


def detect_risky_lines(patch):

    findings = []

    risky_patterns = {
        "jwt": "Authentication logic changed",
        "token": "Token handling changed",
        "password": "Password handling changed",
        "auth": "Authorization logic changed",
        "delete": "Delete operation added",
        "drop": "Database drop operation",
        "eval": "Unsafe code execution",
        "exec": "Unsafe code execution",
        "subprocess": "Command execution",
        "os.system": "Shell command execution"
    }

    for line in patch.splitlines():

        if not line.startswith("+"):
            continue

        lower_line = line.lower()

        for keyword, reason in risky_patterns.items():

            if keyword in lower_line:

                findings.append({
                    "keyword": keyword,
                    "reason": reason,
                    "code": line
                })

    return findings