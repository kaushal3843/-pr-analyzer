import re


def extract_imports(content: str):
    """
    Extract import statements from Python files
    """

    imports = []

    patterns = [
        r"^import\s+(.+)$",
        r"^from\s+(.+?)\s+import\s+(.+)$"
    ]

    for line in content.splitlines():

        line = line.strip()

        for pattern in patterns:

            match = re.match(pattern, line)

            if match:
                imports.append(line)
                break

    return imports


def extract_functions(content: str):
    """
    Extract function names
    """

    functions = []

    matches = re.findall(
        r"def\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(",
        content
    )

    for func in matches:
        functions.append(func)

    return functions


def extract_classes(content: str):
    """
    Extract class names
    """

    classes = []

    matches = re.findall(
        r"class\s+([a-zA-Z_][a-zA-Z0-9_]*)",
        content
    )

    for cls in matches:
        classes.append(cls)

    return classes


def build_code_summary(content: str):
    """
    Build summary block for LLM context
    """

    imports = extract_imports(content)

    functions = extract_functions(content)

    classes = extract_classes(content)

    summary = f"""
IMPORTS:
{chr(10).join(imports[:20])}

FUNCTIONS:
{chr(10).join(functions[:50])}

CLASSES:
{chr(10).join(classes[:20])}
"""

    return summary