"""Refuse a commit whose staged files carry secrets, huge files or conflict markers."""

import re
import subprocess
import sys

MAX_BYTES = 5 * 1024 * 1024
SECRETS = (
    (re.compile(rb"-----BEGIN [A-Z0-9 ]*PRIVATE KEY( BLOCK)?-----"), "a private key"),
    (re.compile(rb"\bghp_[A-Za-z0-9]{20,}"), "a GitHub token"),
    (re.compile(rb"\bgithub_pat_[A-Za-z0-9_]{20,}"), "a GitHub token"),
    (re.compile(rb"\bsk-[A-Za-z0-9_-]{20,}"), "an API key"),
    (re.compile(rb"\bAKIA[0-9A-Z]{16}\b"), "an AWS access key"),
    (re.compile(rb"\bxox[abp]-[A-Za-z0-9-]{10,}"), "a Slack token"),
    (re.compile(rb"\bmcp_agt_[A-Za-z0-9_-]{16,}\b"), "a gateway agent token"),
    (re.compile(rb"\bgh[ours]_[A-Za-z0-9]{20,}\b"), "a GitHub token"),
    (re.compile(rb"\bASIA[0-9A-Z]{16}\b"), "an AWS access key"),
    (re.compile(rb"\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b"), "a signed web token"),
    (re.compile(rb"(?i)[?&](?:api_?key|access_token|refresh_token|auth_token|token)=[A-Za-z0-9_-]{20,}"),
     "a key in a web address"),
)
CONFLICT = re.compile(rb"^(<<<<<<< |>>>>>>> )", re.MULTILINE)
SECRET_FIX = "remove it, keep secrets out of git, then git add the file again"


def problems(path, size, data):
    """One-line problems for one staged file."""
    if size > MAX_BYTES:
        return [f"{path}: larger than 5 MB. Fix: keep big files out of git (git rm --cached \"{path}\")"]
    found = [f"{path}: looks like {label}. Fix: {SECRET_FIX}" for pattern, label in SECRETS if pattern.search(data)]
    if CONFLICT.search(data):
        found.append(f"{path}: has leftover merge conflict markers. Fix: finish the merge in that file")
    return found


def git(*args, **kwargs):
    return subprocess.run(["git", *args], capture_output=True, **kwargs)


def staged_paths(raw):
    """Paths from `git diff --cached --raw -z`, leaving out gitlinks (mode 160000)."""
    tokens = raw.split(b"\0")
    paths, index = [], 0
    while index < len(tokens):
        meta = tokens[index].split()
        if not meta or not meta[0].startswith(b":"):
            index += 1
            continue
        renamed = meta[-1][:1] in (b"R", b"C")
        path = tokens[index + 2] if renamed else tokens[index + 1]
        index += 3 if renamed else 2
        if meta[1] != b"160000":
            paths.append(path.decode("utf-8", "surrogateescape"))
    return paths


def staged(run=git):
    """Yield (path, size, staged bytes) for added, copied, modified and renamed files."""
    paths = staged_paths(run("diff", "--cached", "--raw", "-z", "--no-abbrev", "--diff-filter=ACMR").stdout)
    if not paths:
        return
    request = "".join(f":{path}\n" for path in paths).encode("utf-8", "surrogateescape")
    output = run("cat-file", "--batch", input=request).stdout
    offset = 0
    for path in paths:
        end = output.find(b"\n", offset)
        if end < 0:
            return
        header = output[offset:end].split()
        offset = end + 1
        if len(header) < 3 or not header[2].isdigit():
            continue
        size = int(header[2])
        if header[1] == b"blob":
            yield path, size, output[offset:offset + size]
        offset += size + 1


def main():
    found = [problem for path, size, data in staged() for problem in problems(path, size, data)]
    for problem in found:
        print(f"pre-commit: {problem}", file=sys.stderr)
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main())
