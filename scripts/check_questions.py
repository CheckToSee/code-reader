"""Check that every question is well formed and its saved answers are correct.

Name one or more topics to check only those: bun run check:questions dicts
"""

import json
import re
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

RUST_JSON = Path(__file__).parent / "to_json.rs"
JAVA_JSON = Path(__file__).parent / "ToJson.java"
CPP_JSON = Path(__file__).parent / "to_json.hpp"
QUESTIONS_FILE = Path(__file__).parent.parent / "src" / "questions.json"

TEXT_FIELDS = ["id", "topic", "difficulty", "description"]
VERSION_FIELDS = ["code", "call", "answer"]
TOPICS = ["strings", "lists", "dicts", "loops", "recursion"]
DIFFICULTIES = ["easy", "medium", "hard"]


def run_command(command):
    result = subprocess.run(command, capture_output=True, text=True, timeout=60)
    if result.returncode != 0:
        raise RuntimeError(result.stderr.strip())
    return result.stdout.strip()


def run_python(code, call):
    namespace = {}  # a fresh one each time, so questions can't affect each other
    exec(code, namespace)
    return repr(eval(call, namespace))


def run_javascript(code, call):
    program = f"{code}\nconsole.log(JSON.stringify({call}));"
    return run_command(["bun", "-e", program])


GO_PACKAGES = ["maps", "slices", "strings"]


def run_go(code, call):
    # Go refuses to compile unused imports, so add only the ones the code uses.
    used = [name for name in GO_PACKAGES if re.search(rf"\b{name}\.", code)]
    imports = "\n".join(f'import "{name}"' for name in ["encoding/json", "fmt", *used])
    program = f"""package main

{imports}

{code}

func main() {{
	text, err := json.Marshal({call})
	if err != nil {{
		panic(err)
	}}
	fmt.Println(string(text))
}}
"""
    with tempfile.TemporaryDirectory() as folder:
        file = Path(folder) / "main.go"
        file.write_text(program, encoding="utf-8")
        return run_command(["go", "run", str(file)])


def run_rust(code, call):
    helper = RUST_JSON.read_text(encoding="utf-8")
    main = f'fn main() {{ println!("{{}}", {call}.to_json()); }}'
    with tempfile.TemporaryDirectory() as folder:
        file = Path(folder) / "main.rs"
        program = Path(folder) / "main"
        file.write_text(f"{helper}\n{code}\n{main}\n", encoding="utf-8")
        run_command(["rustc", "--edition=2021", "-o", str(program), str(file)])
        return run_command([str(program)])


def run_java(code, call):
    helper = JAVA_JSON.read_text(encoding="utf-8")
    program = f"""import java.util.*;

class Main {{
{code}

public static void main(String[] args) {{
    System.out.println(ToJson.write({call}));
}}
}}

{helper}
"""
    with tempfile.TemporaryDirectory() as folder:
        file = Path(folder) / "Main.java"
        file.write_text(program, encoding="utf-8")
        # This flag skips heavy optimizing, which makes tiny programs start faster.
        return run_command(["java", "-XX:TieredStopAtLevel=1", str(file)])


def run_cpp(code, call):
    main = f"int main() {{ cout << to_json({call}) << endl; }}"
    with tempfile.TemporaryDirectory() as folder:
        file = Path(folder) / "main.cpp"
        program = Path(folder) / "main"
        file.write_text(f'#include "{CPP_JSON}"\n{code}\n{main}\n', encoding="utf-8")
        run_command(["clang++", "-std=c++20", "-o", str(program), str(file)])
        return run_command([str(program)])


# Each runner takes the code and a call, and returns the result as text.
RUNNERS = {
    "python": run_python,
    "javascript": run_javascript,
    "go": run_go,
    "rust": run_rust,
    "java": run_java,
    "cpp": run_cpp,
}


def is_text(value):
    return isinstance(value, str) and value.strip() != ""


def check_format(question):
    """Return a list of problems with the question's fields."""
    problems = [
        f"'{field}' must be non-empty text"
        for field in TEXT_FIELDS
        if not is_text(question.get(field))
    ]

    wrong = question.get("wrongDescriptions")
    if not isinstance(wrong, list) or len(wrong) != 3 or not all(map(is_text, wrong)):
        problems.append("'wrongDescriptions' must be a list of 3 non-empty texts")

    versions = question.get("versions")
    if not isinstance(versions, dict) or versions.keys() != RUNNERS.keys():
        problems.append(f"'versions' must have exactly: {', '.join(RUNNERS)}")
    else:
        for language, version in versions.items():
            for field in VERSION_FIELDS:
                if not is_text(version.get(field)):
                    problems.append(f"{language}: '{field}' must be non-empty text")

    if problems:
        return problems

    if question["topic"] not in TOPICS:
        problems.append(f"unknown topic '{question['topic']}'")
    if question["difficulty"] not in DIFFICULTIES:
        problems.append(f"unknown difficulty '{question['difficulty']}'")
    if len({question["description"], *wrong}) != 4:
        problems.append("the 4 choices must all be different")
    return problems


def check_answers(question):
    """Run every version and compare its result with the saved answer."""
    problems = []
    for language, version in question["versions"].items():
        try:
            actual = RUNNERS[language](version["code"], version["call"])
        except Exception as error:
            problems.append(f"{language}: failed: {type(error).__name__}: {error}")
            continue
        if actual != version["answer"]:
            problems.append(
                f"{language}: saved answer is {version['answer']}, but got {actual}"
            )
    return problems


def check(question):
    # Only run the code once we know the fields it needs are there.
    return check_format(question) or check_answers(question)


def main():
    topics = sys.argv[1:]
    unknown = [topic for topic in topics if topic not in TOPICS]
    if unknown:
        print(f"Unknown topic: {', '.join(unknown)}. Choose from: {', '.join(TOPICS)}")
        return 1

    questions = json.loads(QUESTIONS_FILE.read_text(encoding="utf-8"))
    if topics:
        questions = [q for q in questions if q.get("topic") in topics]
    seen_ids = set()
    failed = 0

    # Compiling is slow, so check several questions at once.
    with ThreadPoolExecutor() as pool:
        results = list(pool.map(check, questions))

    for position, (question, problems) in enumerate(zip(questions, results), start=1):
        question_id = question.get("id")
        if question_id in seen_ids:
            problems.append("duplicate id")
        seen_ids.add(question_id)

        name = question_id or f"question #{position}"
        print(f"{'FAIL' if problems else 'ok  '} {name}")
        for problem in problems:
            print(f"     - {problem}")
        failed += bool(problems)

    print(f"\n{len(questions) - failed} of {len(questions)} questions passed")
    print(f"Languages: {', '.join(RUNNERS)}")
    return 1 if failed or not questions else 0


if __name__ == "__main__":
    sys.exit(main())
