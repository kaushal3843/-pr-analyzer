import requests
import base64
import re
import ast


def extract_python_imports(code: str) -> list[dict]:
    imports = []
    try:
        tree = ast.parse(code)
    except Exception:
        return []
    
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                imports.append({
                    "module": alias.name,
                    "level": 0,
                    "names": [],
                    "raw": f"import {alias.name}"
                })
        elif isinstance(node, ast.ImportFrom):
            names_str = ", ".join([alias.name for alias in node.names])
            dots = "." * node.level
            imports.append({
                "module": node.module if node.module else "",
                "level": node.level,
                "names": [alias.name for alias in node.names],
                "raw": f"from {dots}{node.module if node.module else ''} import {names_str}"
            })
    return imports


def get_repo_root_names(owner, repo, token):
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json"
    }
    url = f"https://api.github.com/repos/{owner}/{repo}/contents/"
    names = {repo, "app"}
    try:
        response = requests.get(url, headers=headers)
        if response.status_code == 200:
            items = response.json()
            for item in items:
                name = item.get("name")
                if name:
                    if name.endswith(".py"):
                        names.add(name[:-3])
                    else:
                        names.add(name)
    except Exception as e:
        print(f"Error fetching repository root contents: {e}")
    return names


def resolve_python_import(current_file, imp, root_names, owner, repo, token, cache):
    resolved_paths = []
    level = imp["level"]
    module = imp["module"]
    names = imp["names"]
    import_str = imp["raw"]

    dir_parts = current_file.split("/")[:-1]

    if level > 0:
        resolved_dir_parts = list(dir_parts)
        for _ in range(level - 1):
            if resolved_dir_parts:
                resolved_dir_parts.pop()
        
        module_parts = module.split(".") if module else []
        base_parts = resolved_dir_parts + module_parts
    else:
        module_parts = module.split(".")
        if not module_parts:
            return []
        
        first_part = module_parts[0]
        if first_part not in root_names:
            return []
            
        base_parts = module_parts

    def check_file_exists(path):
        if path in cache:
            return cache[path] is not None
        
        content = get_file_content(owner, repo, path, token)
        if content:
            cache[path] = content
            return True
        else:
            cache[path] = None
            return False

    possible_paths = []

    if base_parts:
        base_path = "/".join(base_parts)
        possible_paths.append(f"{base_path}.py")
        possible_paths.append(f"{base_path}/__init__.py")

    if base_parts and names:
        for name in names:
            sub_path = "/".join(base_parts + [name])
            possible_paths.append(f"{sub_path}.py")
            possible_paths.append(f"{sub_path}/__init__.py")

    resolved_path = None
    for path in possible_paths:
        if check_file_exists(path):
            resolved_path = path
            break

    print("CURRENT FILE:")
    print(current_file)
    print("\nIMPORT FOUND:")
    print(import_str)
    print("\nRESOLVED PATH:")
    print(resolved_path if resolved_path else "None")
    print("\nFILE FOUND:")
    print("YES" if resolved_path else "NO")
    print("----------------------------------------")

    if resolved_path:
        resolved_paths.append(resolved_path)

    return resolved_paths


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
    root_names = get_repo_root_names(owner, repo, token)
    file_content_cache = {}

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
        if content:
            file_content_cache[filename] = content

        imports = extract_imports(content)

        functions = extract_functions(content)

        classes = extract_classes(content)

        calls = extract_function_calls(content)

        risk_keywords = detect_high_risk_keywords(content)

        risky_lines = detect_risky_lines(patch)

        related_context = ""
        called_function_context = ""
        found_called_functions = set()

        if filename.endswith(".py"):
            resolved_local_imports = []
            parsed_imports = extract_python_imports(content)
            for imp in parsed_imports:
                paths = resolve_python_import(
                    filename,
                    imp,
                    root_names,
                    owner,
                    repo,
                    token,
                    file_content_cache
                )
                for p in paths:
                    if p not in resolved_local_imports:
                        resolved_local_imports.append(p)

            for related_file in resolved_local_imports[:5]:
                related_content = file_content_cache.get(related_file)
                if not related_content:
                    related_content = get_file_content(
                        owner,
                        repo,
                        related_file,
                        token
                    )
                    file_content_cache[related_file] = related_content

                if related_content:
                    related_functions = extract_functions(
                        related_content
                    )

                    for function_name in calls:
                        found_definition = find_function_definition(
                            related_content,
                            function_name
                        )

                        if found_definition:
                            if (related_file, function_name) not in found_called_functions:
                                print(f"FUNCTION FOUND:\n{function_name}\n")
                                found_called_functions.add(
                                    (related_file, function_name)
                                )
                                called_function_context += f"""

FUNCTION FOUND:
{function_name}

CODE:
{found_definition}

"""
                            else:
                                print(f"Skipped function '{function_name}': already processed from {related_file}")
                        else:
                            print(f"Skipped function '{function_name}': not defined in {related_file}")

                    related_context += f"""

            RELATED FILE:
            {related_file}

        RELATED FUNCTIONS:
            {chr(10).join(related_functions[:20])}

        RELATED SNIPPET:
        {related_content[:1500]}

            """
        else:
            ts_imports = extract_ts_imports(content)
            print("\nTS IMPORTS FOUND:")
            print(ts_imports)

            for imp in ts_imports[:5]:
                print("IMPORT:", imp)
                related_file = resolve_ts_import_path(
                    filename,
                    imp
                )
                print("RESOLVED FILE:", related_file)
                if not related_file:
                    continue

                related_content = file_content_cache.get(related_file)
                if not related_content:
                    related_content = get_file_content(
                        owner,
                        repo,
                        related_file,
                        token
                    )
                    if related_content:
                        file_content_cache[related_file] = related_content
                print("CONTENT LENGTH:", len(related_content) if related_content else 0)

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

    return context, file_content_cache
