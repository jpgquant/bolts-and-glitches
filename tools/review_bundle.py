"""Join a listed set of repo files into one Markdown bundle for an independent reviewer.

Usage:
  python3 tools/review_bundle.py --repo <repo>=. --list reviews/<stage>/files.txt \
      --packet reviews/<stage>/review.md --out reviews/<stage>/bundle.md

Each list line is "<repo name>:<path or glob>". Blank lines and lines starting with # are skipped.
Nothing is written if any file looks like a secret: the run stops and names the file.
--packet puts the review packet (prompts included) at the top, so the bundle is the one file ChatGPT reads.
"""

import argparse
import datetime
import pathlib
import re
import subprocess
import sys

# The factory keeps its hook in tools/githooks, product repos in .githooks (copied there, D-018).
_here = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(next((d for d in (_here / "githooks", _here.parent / ".githooks") if (d / "pre_commit.py").is_file()),
                            _here / "githooks")))
from pre_commit import MAX_BYTES, SECRETS  # noqa: E402

# Files that hold secrets by convention are refused by name, whatever they contain.
SECRET_NAMES = re.compile(
    r"(^|/)(\.env(\..*)?|.*\.(pem|key|p12|pfx|keychain)|id_(rsa|ed25519|ecdsa)|credentials.*|secrets?\..*)$",
    re.IGNORECASE,
)


def parse_list(text):
    """(repo, pattern) pairs from the list file text."""
    entries = []
    for number, line in enumerate(text.splitlines(), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        repo, sep, pattern = line.partition(":")
        if not sep or not repo or not pattern:
            raise ValueError(f"list line {number}: expected <repo>:<path>, got {line!r}")
        entries.append((repo.strip(), pattern.strip()))
    return entries


def resolve(repos, entries):
    """Ordered, de-duplicated (repo, relative path, absolute path); missing files are errors."""
    found, seen, errors = [], set(), []
    for repo, pattern in entries:
        if repo not in repos:
            errors.append(f"unknown repo {repo!r} (add --repo {repo}=<folder>)")
            continue
        root = repos[repo]
        if pattern.startswith("/") or ".." in pattern.split("/"):
            errors.append(f"{repo}:{pattern}: paths must stay inside the repo")
            continue
        matches = sorted(p for p in root.glob(pattern) if p.is_file()) if any(c in pattern for c in "*?[") \
            else [root / pattern]
        if not matches or not matches[0].is_file():
            errors.append(f"{repo}:{pattern}: no such file")
            continue
        for path in matches:
            # A link (file or any parent folder) could reach .env, .git or a key under an innocent
            # name, so the real path must be the listed path.
            rel = path.relative_to(root).as_posix()
            real = path.resolve()
            if not real.is_relative_to(root) or real.relative_to(root).as_posix() != rel:
                errors.append(f"{repo}:{rel}: links are not bundled")
                continue
            if ".git" in rel.split("/") or (repo, rel) in seen:
                continue
            seen.add((repo, rel))
            found.append((repo, rel, path))
    return found, errors


def secret_problems(files):
    problems = []
    for repo, rel, path in files:
        if SECRET_NAMES.search(rel):
            problems.append(f"{repo}/{rel}: file name suggests secrets")
            continue
        data = path.read_bytes()
        if len(data) > MAX_BYTES:
            problems.append(f"{repo}/{rel}: larger than 5 MB")
        problems += [f"{repo}/{rel}: looks like {label}" for pattern, label in SECRETS if pattern.search(data)]
    return problems


def dirty_problems(repos, files):
    """Listed files that differ from HEAD, so the bundle would not match its snapshot commit."""
    problems = []
    for name, root in repos.items():
        rels = [rel for repo, rel, _ in files if repo == name]
        if not rels:
            continue
        result = subprocess.run(["git", "-C", str(root), "status", "--porcelain", "--", *rels],
                                capture_output=True, text=True)
        if result.returncode != 0:
            # Fail closed: without git status the bundle cannot be shown to match its snapshot commit.
            problems.append(f"{name}: git status failed, so the snapshot cannot be checked: "
                            f"{(result.stderr or '').strip() or 'no error text'}")
            continue
        problems += [f"{name}/{line[3:]}: not committed; commit it so the bundle matches its snapshot"
                     for line in result.stdout.splitlines() if line.strip()]
    return problems


def tree(root):
    result = subprocess.run(["git", "-C", str(root), "ls-files"], capture_output=True, text=True)
    return result.stdout if result.returncode == 0 else "(not a git repository)\n"


def head(root):
    result = subprocess.run(["git", "-C", str(root), "rev-parse", "--short", "HEAD"], capture_output=True, text=True)
    return result.stdout.strip() or "unknown"


def build(repos, files, today, with_tree=True, packet=None):
    parts = [packet.rstrip() + "\n\n---\n"] if packet else []
    parts += [f"# Review bundle (snapshot {today})\n",
             "Snapshot: " + ", ".join(f"{name} @ `{head(root)}`" for name, root in repos.items()) + ".\n",
             "Each file starts with a line '===== FILE: <repo>/<path> ====='.\n"]
    if with_tree:
        for name, root in repos.items():
            parts.append(f"## File tree: {name}\n\n```\n{tree(root)}```\n")
    for repo, rel, path in files:
        text = path.read_text(encoding="utf-8", errors="replace")
        parts.append(f"===== FILE: {repo}/{rel} =====\n\n{text.rstrip()}\n")
    return "\n".join(parts)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--repo", action="append", required=True, metavar="NAME=FOLDER")
    parser.add_argument("--list", required=True, type=pathlib.Path)
    parser.add_argument("--out", required=True, type=pathlib.Path)
    parser.add_argument("--packet", type=pathlib.Path, help="review packet to put at the top")
    parser.add_argument("--no-tree", action="store_true", help="leave out the git file trees")
    args = parser.parse_args(argv)

    repos = {}
    for item in args.repo:
        name, sep, folder = item.partition("=")
        if not sep:
            parser.error(f"--repo needs NAME=FOLDER, got {item!r}")
        repos[name] = pathlib.Path(folder).resolve()

    try:
        files, errors = resolve(repos, parse_list(args.list.read_text(encoding="utf-8")))
    except ValueError as error:
        errors = [str(error)]
    packet, scan = None, list(files) if not errors else []
    if not errors and args.packet:
        if args.packet.is_file():
            scan.append(("packet", args.packet.name, args.packet))
            packet = args.packet.read_text(encoding="utf-8")
        else:
            errors = [f"{args.packet}: no such packet file"]
    errors = errors or secret_problems(scan) or dirty_problems(repos, files)
    if errors:
        for error in errors:
            print(f"review_bundle: {error}", file=sys.stderr)
        print("review_bundle: nothing written", file=sys.stderr)
        return 1

    text = build(repos, files, datetime.date.today().isoformat(), with_tree=not args.no_tree, packet=packet)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(text, encoding="utf-8")
    print(f"review_bundle: {len(files)} files, {len(text.split())} words -> {args.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
