"""Repository checks for CI: secrets, personal details (this repo is public), broken relative links, writing limits,
the merge gate's files, its profile, the test files and matching Playwright versions. Adapted from JPGAIFactory."""

import json
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent / "githooks"))
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from pre_commit import MAX_BYTES, SECRETS  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
SKIP_DIRS = {".git", "node_modules", "__pycache__", "dist", "_site"}  # build output is gitignored
LINK = re.compile(r"\[[^\]]*\]\(([^)\s]+)\)")
# Word limits from the factory's writing limits (JPGAIFactory AGENTS.md section 6).
LIMITS = (
    ("AGENTS.md", 1500),
    ("docs/Handover.md", 450),
    ("skills/*.md", 500),
    ("docs/**/*.md", 800),
)
EXEMPT = {"skills/THIRD_PARTY.md"}
# A review bundle copies files from other repos and ChatGPT's answer and re-check files are its text
# verbatim, so their links point elsewhere. Only those skip the link check; packets and triage are checked.
REVIEW_COPY = re.compile(r"^reviews/[^/]+/(bundle|answers(-part\d+)?|recheck-\d+)\.md$")
# The merge gate runs these from main; without one, every PR would go unjudged (factory S5.1).
REQUIRED = (".github/workflows/checks.yml", ".github/workflows/game.yml", ".github/workflows/merge-gate.yml",
            "tools/merge_check.py", "tools/metrics.py", "docs/profile.yaml")
REPO = "jpgquant/bolts-and-glitches"
TEST = re.compile(r"^\s*test\(", re.M)
SKIPPED = re.compile(r"\b(?:test|it|describe)\.(?:skip|only|todo)\b|\b(?:skip|only|todo):\s*(?:true|[\"'`])")
# Personal details never belong in this public repo. Addresses that GitHub and the tools use for everyone are fine.
EMAIL = re.compile(rb"[A-Za-z0-9._%+-]+@(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}")
SHARED_EMAIL = re.compile(rb"(?:@users\.noreply\.github\.com|^noreply@anthropic\.com|^git@github\.com|@example\.(?:com|org))$")
HOME_PATH = re.compile(rb"(?:/Users/|/home/|C:\\Users\\)(?!user\b|runner\b)[A-Za-z][\w.-]*")
PLAYWRIGHT = re.compile(r"mcr\.microsoft\.com/playwright:v([\d.]+)-")


def files(root):
    for path in sorted(root.rglob("*")):
        if path.is_file() and not SKIP_DIRS & set(path.relative_to(root).parts):
            yield path


def secret_problems(root):
    found = []
    for path in files(root):
        rel = path.relative_to(root).as_posix()
        data = path.read_bytes()
        if len(data) > MAX_BYTES:
            found.append(f"{rel}: larger than 5 MB")
        found += [f"{rel}: looks like {label}" for pattern, label in SECRETS if pattern.search(data)]
    return found


def personal_problems(root):
    found = []
    for path in files(root):
        rel, data = path.relative_to(root).as_posix(), path.read_bytes()
        if any(not SHARED_EMAIL.search(address) for address in EMAIL.findall(data)):
            found.append(f"{rel}: holds an email address, and this repo is public")
        if HOME_PATH.search(data):
            found.append(f"{rel}: holds a home folder path with a user name, and this repo is public")
    return found


def link_problems(root):
    found = []
    for path in files(root):
        if path.suffix != ".md" or REVIEW_COPY.match(path.relative_to(root).as_posix()):
            continue
        text = re.sub(r"```.*?```", "", path.read_text(encoding="utf-8"), flags=re.S)
        for target in LINK.findall(text):
            if re.match(r"^[a-z]+:", target) or target.startswith("#"):
                continue
            target = target.split("#", 1)[0]
            if "<" in target or not target:
                continue
            if not (path.parent / target).exists():
                found.append(f"{path.relative_to(root).as_posix()}: broken link {target}")
    return found


def words(path):
    # Mermaid diagram source is not prose, so it does not count toward the writing limits.
    text = re.sub(r"```mermaid\n.*?```", "", path.read_text(encoding="utf-8"), flags=re.S)
    return len(text.split())


def limit_problems(root):
    found, seen = [], set()
    for pattern, limit in LIMITS:
        for path in sorted(root.glob(pattern)):
            rel = path.relative_to(root).as_posix()
            if rel in EXEMPT or rel in seen:
                continue
            seen.add(rel)
            count = words(path)
            if count > limit:
                found.append(f"{rel}: {count} words, limit {limit}. Split or shorten it")
    return found


def gate_problems(root):
    found = [f"{rel}: required file missing" for rel in REQUIRED if not (root / rel).is_file()]
    if found:
        return found
    import merge_check  # after the check above, so a missing file is reported instead of crashing
    # The gate fails every PR while the profile on main is broken, so a broken one must not reach main.
    _, why = merge_check.check_profile((root / "docs/profile.yaml").read_text(encoding="utf-8"), REPO)
    return [f"docs/profile.yaml: {why}"] if why else []


def suite_problems(root):
    suites = sorted(root.glob("src/**/*.test.ts")) + sorted(root.glob("browser-checks/**/*.check.ts"))
    if not suites:
        return ["src: no test file"]
    found = []
    for path in suites:
        rel, text = path.relative_to(root).as_posix(), path.read_text(encoding="utf-8")
        if not TEST.search(text):
            found.append(f"{rel}: test file has no tests")
        if SKIPPED.search(text):
            found.append(f"{rel}: a test is skipped, or runs alone")
    return found


def version_problems(root):
    """The container brings the browsers, so any other version than the npm package's cannot start them."""
    wanted = json.loads((root / "package.json").read_text(encoding="utf-8"))["devDependencies"]["playwright"]
    pages = [".github/workflows/game.yml", "README.md", "skills/browser-game-testing.md"]
    return [f"{rel}: Playwright container {found}, but package.json has {wanted}" for rel in pages
            for found in PLAYWRIGHT.findall((root / rel).read_text(encoding="utf-8")) if found != wanted]


def main(root=ROOT):
    problems = (secret_problems(root) + personal_problems(root) + link_problems(root) + limit_problems(root)
                + gate_problems(root) + suite_problems(root) + version_problems(root))
    for problem in problems:
        print(problem)
    print(f"{len(problems)} problem(s)")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
