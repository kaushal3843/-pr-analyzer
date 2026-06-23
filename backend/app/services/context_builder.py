import requests
import base64
import re


def get_file_content(owner, repo, file_path, token):
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json"
    }

    url = f"https://api.github.com/repos/{owner}/{repo}/contents/{file_path}"

    response = requests.get(url, headers=headers)

    if response.status_code != 200:
        return ""

    data = response.json()

    return base64.b64decode(
        data["content"]
    ).decode("utf-8")


def get_changed_files(owner, repo, pr_number, token):
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json"
    }

    url = f"https://api.github.com/repos/{owner}/{repo}/pulls/{pr_number}/files"

    response = requests.get(url, headers=headers)

    if response.status_code != 200:
        return []

    return response.json()


def extract_imports(code):

    imports = []

    for line in code.splitlines():

        line = line.strip()

        if line.startswith("import "):
            imports.append(line)

        elif line.startswith("from "):
            imports.append(line)

    return imports

def find_function_definition(code, function_name):

    pattern = rf"def\s+{re.escape(function_name)}\s*\("

    match = re.search(pattern, code)

    if not match:

        return None

    start = match.start()

    return code[start:start + 1500]


def extract_local_imports(code):

    matches = re.findall(
        r"from\s+(app\.[a-zA-Z0-9_\.]+)\s+import",
        code
    )

    return list(set(matches))

def extract_ts_imports(code):

    matches = re.findall(
        r"from\s+[\"'](.+?)[\"']",
        code
    )

    return list(set(matches))


def resolve_ts_import_path(
    current_file,
    import_path
):

    if not import_path.startswith("."):
        return None

    current_parts = current_file.split("/")[:-1]

    for part in import_path.split("/"):

        if part == ".":
            continue

        elif part == "..":

            if current_parts:
                current_parts.pop()

        else:
            current_parts.append(part)

    resolved = "/".join(current_parts)

    resolved = resolved.replace(".js", ".ts")

    return resolved
def import_to_filepath(import_name):

    return import_name.replace(".", "/") + ".py"


def extract_functions(code):

    return re.findall(
        r"def\s+([a-zA-Z_][a-zA-Z0-9_]*)",
        code
    )


def extract_classes(code):

    return re.findall(
        r"class\s+([a-zA-Z_][a-zA-Z0-9_]*)",
        code
    )


def extract_function_calls(code):

    calls = re.findall(
        r"([a-zA-Z_][a-zA-Z0-9_]*)\(",
        code
    )

    keywords = {
        "if",
        "for",
        "while",
        "print",
        "return",
        "def",
        "class"
    }

    calls = [
        call
        for call in calls
        if call not in keywords
    ]

    return list(set(calls))


def detect_high_risk_keywords(code):

    risky = []

    patterns = [
        "jwt",
        "token",
        "password",
        "auth",
        "os.system",
        "subprocess",
        "delete",
        "drop",
        "eval",
        "exec"
    ]

    code_lower = code.lower()

    for pattern in patterns:

        if pattern in code_lower:
            risky.append(pattern)

    return risky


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

            if re.search( rf"\b{re.escape(keyword)}\b",lower_line):

                findings.append(
                    f"{line} --> {reason}"
                )

    return findings


def build_pr_context(owner, repo, pr_number, token):

    files = get_changed_files(
        owner,
        repo,
        pr_number,
        token
    )

    context = ""

    for file in files:

        filename = file["filename"]

        patch = file.get("patch", "")

        content = get_file_content(
            owner,
            repo,
            filename,
            token
        )

        imports = extract_imports(content)

        functions = extract_functions(content)

        classes = extract_classes(content)

        calls = extract_function_calls(content)

        risk_keywords = detect_high_risk_keywords(content)

        risky_lines = detect_risky_lines(patch)

        local_imports = extract_local_imports(content)

        ts_imports = extract_ts_imports(content)
        print("\nTS IMPORTS FOUND:")
        print(ts_imports)
        related_context = ""
        called_function_context = ""
        found_called_functions = set()

        for imp in local_imports[:5]:

            related_file = import_to_filepath(
                imp
            )

            related_content = get_file_content(
                owner,
                repo,
                related_file,
                token
            )

            if related_content:

                related_functions = extract_functions(
                    related_content
                )

                for function_name in calls:

                    found_definition = find_function_definition(
                        related_content,
                        function_name
                    )

                    if (
                        found_definition
                        and (related_file, function_name) not in found_called_functions
                    ):

                        print("FUNCTION FOUND:", function_name)

                        found_called_functions.add(
                            (related_file, function_name)
                        )

                        called_function_context += f"""

FUNCTION FOUND:
{function_name}

CODE:
{found_definition}

"""
        

                related_context += f"""

            RELATED FILE:
            {related_file}

        RELATED FUNCTIONS:
            {chr(10).join(related_functions[:20])}

        RELATED SNIPPET:
        {related_content[:1500]}

            """
        for imp in ts_imports[:5]:
            print("IMPORT:", imp)
            related_file = resolve_ts_import_path(
                filename,
                imp
            )
            print("RESOLVED FILE:", related_file)
            if not related_file:
                continue

            related_content = get_file_content(
                owner,
                repo,
                related_file,
                token
            )
            print("CONTENT LENGTH:", len(related_content))

            if related_content:

                related_functions = extract_functions(
                    related_content
                )

                related_classes = extract_classes(
                    related_content
                )

                for function_name in calls:

                    found_definition = find_function_definition(
                        related_content,
                        function_name
                    )

                    if (
                        found_definition
                        and (related_file, function_name) not in found_called_functions
                    ):

                        print("FUNCTION FOUND:", function_name)

                        found_called_functions.add(
                            (related_file, function_name)
                        )

                        called_function_context += f"""

FUNCTION FOUND:
{function_name}

CODE:
{found_definition}

"""

                related_context += f"""

RELATED FILE:
{related_file}

RELATED FUNCTIONS:
{chr(10).join(related_functions[:20])}

RELATED CLASSES:
{chr(10).join(related_classes[:20])}

RELATED SNIPPET:
{related_content[:1500]}

"""

        related_context += called_function_context

        context += f"""

==================================================
FILE: {filename}
==================================================

IMPORTS:
{chr(10).join(imports[:20])}

FUNCTIONS:
{chr(10).join(functions[:50])}

CALLS:
{chr(10).join(calls[:50])}

HIGH RISK KEYWORDS:
{chr(10).join(risk_keywords)}

RISKY CHANGED LINES:
{chr(10).join(risky_lines)}

CLASSES:
{chr(10).join(classes[:20])}

DIFF:
{patch}

FULL FILE:
{content[:3000]}

{related_context}

"""

    return context
