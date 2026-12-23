"""Merge check (D-027): may Claude merge this PR now? Read-only; it never merges.

Usage: GH_TOKEN=... python tools/merge_check.py <number> [--repo owner/name] [--gate]

The project's rules come from its profile on the base branch, never from the PR: `docs/profile.yaml` in a
product repo, the matching `projects/*.yaml` in the factory repo (both when both are readable; the stricter
wins). A broken profile always fails: repair it on `main` first (docs/runbooks/merge-gate.md). With no profile, or
`merge_mode: strict`, Juan merges; with no profile the `checks` job must still have passed (S5.1).

PASS (exit 0): every required CI job succeeded on the head commit against the current base, Codex finished with
no findings on the head commit, the PR is open, not a draft and conflict-free, a protected-path PR has a `rules:`
title, an amber PR (by its label, or by a changed file on the profile's `amber_paths`) links Juan's own "Plan
approved" comment, and either nothing needs Juan or Juan approved the head commit. FAIL (exit 1): not ready; wait or fix. HOLD (exit 2): Juan merges, or a red, unsure-tier,
protected-path or manual-gate PR needs Juan's approval of this exact commit. On PASS it prints the merge command,
which names the head commit so GitHub refuses the merge if a new push landed.

Juan's approvals are read only from GitHub (D-031): his own comment, typed by him (not posted through an app such as
Claude's or ChatGPT's) and never edited, whose first line is `Approve <commit>` on the PR, or `Plan approved` for
an amber plan (the PR body links it). Nothing an operator types on the command line counts.

--gate (the merge-gate workflow): posts the verdict as the `merge-gate` commit status on the head commit. GitHub
does not enforce it until the ruleset on `main` exists, which needs GitHub Pro (S12.3). There a strict or profile-less PR passes once Juan approved its head commit,
because his approval is the recorded merge decision; the command line still answers HOLD, so Claude never merges it.
"""

import argparse
import base64
import fnmatch
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request

import metrics

PROTECTED = ("AGENTS.md", "CLAUDE.md", "docs/FactoryRules.md", "docs/profile.yaml", "skills/*", "reviewer/*",
             ".github/*", "tools/githooks/*", "tools/merge_check.py", "tools/metrics.py", "tools/check_repo.py",
             "tests/*", "projects/*.yaml")
# A PR carrying an outside review (ChatGPT commits through its GitHub app as Juan) may change only reviews/ (S12.4).
REVIEW_FILES = ("reviews/*answers*.md", "reviews/*bundle.md")
CI_DONE_OK = ("success", "neutral", "skipped")
CI_PRODUCER = "github-actions"
MODES = ("strict", "trusted")
PATH_LISTS = ("red_tier_paths", "manual_gate_paths", "amber_paths", "docs_only_paths")
LISTS = PATH_LISTS + ("required_checks", "docs_only_checks")
NO_PROFILE_CHECKS = ("checks",)  # the job every onboarded repo has from its first PR (skills/onboard-project.md)
TIER = re.compile(r"^(green|amber|red)\s*(?:$|[(;,.])", re.I)
PLAN_LINK = re.compile(r"^Plan approved:[ \t]*(\S+)", re.M)
CLOSES = re.compile(r"\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s+#(\d+)", re.I)
PLAN_OK = re.compile(r"Plan approved[.!]?", re.I)
APPROVE = re.compile(r"^Approve[ \t]+([0-9a-f]{7,40})[ \t]*$")
CODEX_BOT = "chatgpt-codex-connector[bot]"
STATUS_CONTEXT = "merge-gate"
GATE_JOB = "judge"


def matches(path, globs):
    return any(fnmatch.fnmatchcase(path, g) for g in globs)


def matches_any(files, globs):
    return any(matches(f, globs) for f in files)


def parse_profile(text):
    """Top-level scalars and lists of a profile; nested maps are skipped. Standard library only."""
    data, key = {}, None
    for line in text.splitlines():
        stripped = line.split(" #", 1)[0].rstrip() if not line.lstrip().startswith("#") else ""
        if not stripped:
            continue
        if not line[0].isspace():
            name, _, value = stripped.partition(":")
            key, value = name.strip(), value.strip()
            if value.startswith("[") and value.endswith("]"):
                data[key] = [v.strip().strip("\"'") for v in value[1:-1].split(",") if v.strip()]
            else:
                data[key] = value.strip("\"'") if value else []
        elif key and stripped.lstrip().startswith("- ") and isinstance(data.get(key), list):
            data[key].append(stripped.lstrip()[2:].strip().strip("\"'"))
    return data


def check_profile(text, repo):
    """Return (profile, None) or (None, why it cannot be used)."""
    data = parse_profile(text)
    if str(data.get("repo", "")).casefold() != repo.casefold():
        return None, f"profile names repo {data.get('repo') or 'none'}, not {repo}"
    if data.get("merge_mode") not in MODES:
        return None, "profile merge_mode is missing or not strict/trusted"
    for name in LISTS:
        if not isinstance(data.get(name, []), list):
            return None, f"profile {name} is not a list"
    for name in PATH_LISTS:
        # A rule written in words matches no file, so nobody would notice that it never applies.
        words = [v for v in data.get(name, []) if re.search(r"\s", v)]
        if words:
            return None, f"profile {name}: '{words[0]}' is not a file path (write ? for a space in a name)"
    if not data.get("required_checks"):
        return None, "profile names no required_checks"
    if bool(data.get("docs_only_paths")) != bool(data.get("docs_only_checks")):
        return None, "profile docs_only_paths and docs_only_checks must be set together"
    return {"merge_mode": data["merge_mode"], **{name: list(data.get(name, [])) for name in LISTS}}, None


def strictest(profiles):
    """Combine copies of one profile: strict wins, path and check lists add up."""
    if not profiles:
        return None
    combined = {"merge_mode": "strict" if any(p["merge_mode"] == "strict" for p in profiles) else "trusted"}
    for name in LISTS:
        combined[name] = sorted({v for p in profiles for v in p[name]})
    # A longer docs-only list would loosen the rule, so copies that disagree lose the docs-only exemption.
    if len({tuple(sorted(p["docs_only_paths"])) for p in profiles}) > 1:
        combined["docs_only_paths"], combined["docs_only_checks"] = [], []
    return combined


def tier(body):
    match = TIER.match(metrics.metrics_block(body).get("Tier", "").strip())
    return match.group(1).lower() if match else None


def held_paths(files, red_paths=()):
    return [f for f in files if matches(f, PROTECTED + tuple(red_paths))]


def by_juan(comment, owner):
    """Juan typed it himself: his account, no app (Claude and ChatGPT post as him through apps), never edited."""
    user = comment.get("user") or {}
    return (user.get("login", "").casefold() == owner.casefold() and user.get("type") == "User"
            and comment.get("author_association") == "OWNER" and not comment.get("performed_via_github_app")
            and bool(comment.get("created_at")) and comment.get("created_at") == comment.get("updated_at"))


def first_line(comment):
    lines = ((comment or {}).get("body") or "").strip().splitlines()
    return lines[0].strip() if lines else ""


def juan_approved(head, comments, owner):
    for comment in comments:
        match = APPROVE.match(first_line(comment))
        if match and by_juan(comment, owner) and head.startswith(match.group(1)):
            return True
    return False


def plan_link(body, repo):
    """(issue or PR number, comment id) of the `Plan approved:` link, if it is a comment in this repo."""
    match = PLAN_LINK.search(body)
    link = re.fullmatch(rf"https://github\.com/{re.escape(repo)}/(?:issues|pull)/(\d+)#issuecomment-(\d+)",
                        match.group(1), re.I) if match else None
    return (int(link.group(1)), int(link.group(2))) if link else None


def plan_approved(pr, plan, owner, repo):
    """Juan's own `Plan approved` comment, on this PR or the issue it closes, so an old approval cannot be reused."""
    where = plan_link(pr.get("body") or "", repo) if repo else None
    closes = {int(n) for n in CLOSES.findall(pr.get("body") or "")} | {pr.get("number")}
    # The comment's real parent, not the number typed in the link: a link can pair one issue with another's comment.
    parent = re.fullmatch(rf"https://api\.github\.com/repos/{re.escape(repo)}/issues/(\d+)",
                          (plan or {}).get("issue_url") or "", re.I) if repo else None
    return (bool(where and plan and parent) and where[0] in closes and int(parent.group(1)) in closes
            and plan.get("id") == where[1] and by_juan(plan, owner)
            and PLAN_OK.fullmatch(first_line(plan)) is not None)


def prs_closing(issue, pulls):
    """Open PRs whose body closes this issue, so a plan approval on the issue rejudges them."""
    return [p["number"] for p in pulls if issue in {int(n) for n in CLOSES.findall(p.get("body") or "")}]


def required_jobs(profile, files):
    if profile["docs_only_paths"] and files and all(matches(f, profile["docs_only_paths"]) for f in files):
        return profile["docs_only_checks"]
    return profile["required_checks"]


def codex_clean(head, reviews, comments):
    """Codex finished on this exact commit and found nothing (a clean review is a summary, not a review object)."""
    if any(metrics.is_codex(r.get("user")) and r.get("commit_id") == head for r in reviews):
        return False, "Codex left findings on the head commit"
    # Only the real Codex app counts as clean evidence; anyone could post a look-alike comment.
    bodies = [c.get("body") or "" for c in comments
              if (c.get("user") or {}).get("login") == CODEX_BOT and (c.get("user") or {}).get("type") == "Bot"]
    for body in reversed(bodies):
        state = re.search(r"codex-review-state:v1 (\{.*?\}) -->", body)
        review = (json.loads(state.group(1)).get("code_review") or {}) if state else {}
        if review.get("commit_sha") == head:
            if review.get("status") != "completed":
                return False, "Codex review of the head commit has not finished"
            if review.get("has_any_findings") is not False or review.get("has_unresolved_findings") is not False:
                return False, "Codex has findings on the head commit"
            return True, "Codex finished with no findings on the head commit"
    return False, "no finished Codex review of the head commit (comment `@codex review`)"


def ci_passed(pr, check_runs, required):
    latest = {}
    for run in check_runs:
        if run["name"] == GATE_JOB:  # the merge-gate workflow's own job, still running while it judges
            continue
        if run["name"] not in latest or run.get("id", 0) > latest[run["name"]].get("id", 0):
            latest[run["name"]] = run
    if not latest:
        return False, "no CI run on the head commit"
    waiting = sorted(n for n, r in latest.items() if r.get("status") != "completed")
    if waiting:
        return False, "CI still running: " + ", ".join(waiting)
    failed = sorted(n for n, r in latest.items() if r.get("conclusion") not in CI_DONE_OK)
    if failed:
        return False, "CI failed: " + ", ".join(failed)
    problems = []
    for name in required:
        run = latest.get(name)
        if run is None:
            problems.append(f"required job {name} did not run")
        elif (run.get("app") or {}).get("slug") != CI_PRODUCER:
            problems.append(f"required job {name} is not from GitHub Actions")
        elif run.get("conclusion") != "success":
            problems.append(f"required job {name} ended {run.get('conclusion')}, not success")
        else:
            links = [p for p in run.get("pull_requests") or [] if p.get("number") == pr.get("number")]
            if not links:
                problems.append(f"required job {name} is not linked to this PR")
            elif any((p.get("base") or {}).get("sha") != pr["base"]["sha"] for p in links):
                problems.append(f"base branch moved since {name} ran; update the branch and let CI run again")
    if problems:
        return False, "; ".join(problems)
    return True, "required CI passed on the head commit: " + ", ".join(required)


def verdict(pr, files, reviews, comments, check_runs, profile=None, profile_note=None, owner="jpgquant",
            plan=None, gate=False, repo="", broken=False):
    """Return ("PASS" | "HOLD" | "FAIL", reasons). `plan` is the comment the `Plan approved:` line links to;
    `broken` says that no profile could be used because a copy is invalid, not because there is none."""
    head = pr["head"]["sha"]
    approved = juan_approved(head, comments, owner)
    fails, holds, notes = [], [], []
    if pr.get("state") != "open" or pr.get("merged"):
        fails.append("PR is not open")
    if pr.get("draft"):
        fails.append("PR is a draft")
    if pr.get("mergeable") is False:
        fails.append("PR conflicts with its base branch")
    elif pr.get("mergeable") is None:
        fails.append("GitHub has not finished checking for conflicts; run again shortly")
    if broken:
        fails.insert(0, f"{profile_note or 'invalid profile'}; repair it on the base branch first")
    checks = ci_passed(pr, check_runs, required_jobs(profile, files) if profile else NO_PROFILE_CHECKS)
    for ok, reason in (checks, codex_clean(head, reviews, comments)):
        (notes if ok else fails).append(reason)
    body = pr.get("body") or ""
    level = tier(body)
    if level is None:
        holds.append("tier missing or unsure in the metrics block")
    elif level == "red":
        holds.append("red tier")
    amber = [f for f in files if profile and matches(f, profile["amber_paths"])]
    if (level == "amber" or amber) and not plan_approved(pr, plan, owner, repo):
        what = f"amber path changed ({', '.join(amber)}), so this PR" if amber else "amber PR"
        fails.append(f"{what} needs a `Plan approved: <link>` line linking Juan's own `Plan approved` comment here")
    if matches_any(files, REVIEW_FILES):
        outside = [f for f in files if not f.startswith("reviews/")]
        if outside:
            fails.append("a review PR may change only reviews/; outside it: " + ", ".join(outside))
    paths = held_paths(files, profile["red_tier_paths"] if profile else ())
    if held_paths(files) and not (pr.get("title") or "").startswith("rules:"):
        fails.append("a protected file changed, so the title must start with `rules:`")
    if paths:
        holds.append("protected or red path: " + ", ".join(paths))
        if level in ("green", "amber"):
            holds.append(f"tier says {level} but a held path changed; check the label")
    gates = [f for f in files if profile and matches(f, profile["manual_gate_paths"])]
    if gates:
        holds.append("manual gate (Juan's check on his Mac) for: " + ", ".join(gates))
    if fails:
        return "FAIL", fails + notes
    ask = f"needs Juan's own PR comment `Approve {head[:10]}`"
    if profile is None or profile["merge_mode"] != "trusted":
        why = profile_note or ("merge_mode is strict" if profile else "no usable profile")
        if gate and approved:
            return "PASS", [f"Juan approved commit {head[:10]}; Juan merges this PR: {why}"] + holds + notes
        return "HOLD", [f"Juan merges this PR: {why}"] + holds + notes + ([] if approved else [ask])
    if holds and not approved:
        return "HOLD", holds + notes + [ask]
    if holds:
        notes.append(f"Juan approved commit {head[:10]} in his own PR comment")
    return "PASS", notes


def origin_repo():
    try:
        url = subprocess.run(["git", "remote", "get-url", "origin"], capture_output=True, text=True,
                             check=True, cwd=metrics.ROOT).stdout.strip()
    except (OSError, subprocess.CalledProcessError):
        return None
    parts = re.sub(r"\.git$", "", url).replace(":", "/").rstrip("/").split("/")
    return "/".join(parts[-2:]) if len(parts) >= 2 else None


def file_text(repo, path, ref, token):
    data = metrics.get(f"repos/{repo}/contents/{path}?ref={ref}", token)
    return base64.b64decode(data["content"]).decode("utf-8") if isinstance(data, dict) else None


def post_status(repo, head, status, reasons, token):
    """Set the merge-gate commit status on the head commit; only success lets the ruleset allow a merge."""
    run = os.environ.get("GITHUB_RUN_ID")
    data = {"state": "success" if status == "PASS" else "failure", "context": STATUS_CONTEXT,
            "description": f"{status}: {next((r for r in reasons if r.startswith('needs Juan')), reasons[0])}"[:140]}
    if run:
        data["target_url"] = f"{os.environ.get('GITHUB_SERVER_URL', 'https://github.com')}/{repo}/actions/runs/{run}"
    request = urllib.request.Request(f"{metrics.API}/repos/{repo}/statuses/{head}", method="POST",
                                     data=json.dumps(data).encode(), headers={
                                         "Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(request, timeout=30):
        pass


def load_profile(repo, base_sha, token):
    """Every readable copy of the repo's profile, from base branches only. Returns (profile, note, broken)."""
    texts, problems = [], []
    sources = [(repo, "docs/profile.yaml", base_sha, False), (repo, "projects", base_sha, True)]
    if repo.casefold() != metrics.FACTORY_REPO.casefold():
        sources.append((metrics.FACTORY_REPO, "projects", "main", True))
    for where, path, ref, is_dir in sources:
        try:
            if is_dir:
                entries = metrics.get(f"repos/{where}/contents/{path}?ref={ref}", token)
                for entry in entries if isinstance(entries, list) else []:
                    if entry.get("name", "").endswith(".yaml"):
                        text = file_text(where, entry["path"], ref, token)
                        # The file name counts too, so a copy that lost its repo line is broken, not missing.
                        if (entry["name"][:-5].casefold() == repo.split("/")[-1].casefold() or
                                re.search(rf"^repo:\s*[\"']?{re.escape(repo)}[\"']?\s*(#.*)?$", text, re.M | re.I)):
                            texts.append((f"{where}:{entry['path']}", text))
            else:
                texts.append((f"{where}:{path}", file_text(where, path, ref, token)))
        except urllib.error.HTTPError as error:
            # A product's token cannot read the factory repo; in its own repo a 403 is an outage, not a missing file.
            if error.code != 404 and not (error.code == 403 and where.casefold() != repo.casefold()):
                raise
    found = []
    for source, text in texts:
        profile, why = check_profile(text or "", repo)
        (found.append(profile) if profile else problems.append(f"{source}: {why}"))
    if problems:
        return None, "invalid profile: " + "; ".join(problems), True
    if not found:
        return None, f"no profile for {repo} on the base branch", False
    return strictest(found), None, False


def judge(repo, number, token, gate=False):
    base = f"repos/{repo}"
    pr = metrics.get(f"{base}/pulls/{number}", token)
    for _ in range(5 if gate else 0):
        # GitHub works out conflicts after the first read; the gate waits, since no later event may rerun it.
        if pr.get("mergeable") is not None or pr.get("state") != "open":
            break
        time.sleep(3)
        pr = metrics.get(f"{base}/pulls/{number}", token)
    head = pr["head"]["sha"]
    profile, note, broken = load_profile(repo, pr["base"]["sha"], token)
    link, plan = plan_link(pr.get("body") or "", repo), None
    if link:
        try:
            plan = metrics.get(f"{base}/issues/comments/{link[1]}", token)
        except urllib.error.HTTPError as error:
            if error.code not in (403, 404):
                raise
    status, reasons = verdict(
        pr,
        # A rename also counts its old path, so moving a protected file out is held too.
        [name for f in metrics.get_all(f"{base}/pulls/{number}/files", token)
         for name in (f["filename"], f.get("previous_filename")) if name],
        metrics.get_all(f"{base}/pulls/{number}/reviews", token),
        metrics.get_all(f"{base}/issues/{number}/comments", token),
        metrics.get_all(f"{base}/commits/{head}/check-runs", token, "check_runs"),
        profile, note, owner=repo.split("/")[0], plan=plan, gate=gate, repo=repo, broken=broken)
    print(f"{status}: {repo}#{number} at {head[:10]}")
    for reason in reasons:
        print(f"- {reason}")
    if gate:
        post_status(repo, head, status, reasons, token)
        print(f"Posted {STATUS_CONTEXT} {'success' if status == 'PASS' else 'failure'} on {head[:10]}")
        return 0
    if status == "PASS":
        print(f"Merge: gh api -X PUT {base}/pulls/{number}/merge -f merge_method=squash -f sha={head}")
    return {"PASS": 0, "FAIL": 1, "HOLD": 2}[status]


def main(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument("number", type=int)
    parser.add_argument("--repo", default=origin_repo())
    parser.add_argument("--gate", action="store_true", help="post the verdict as the merge-gate commit status")
    parser.add_argument("--issue", action="store_true", help="number is an issue: list the open PRs that close it")
    parser.add_argument("--open", action="store_true", help="ignore number: list every open PR that is not a draft (after main moves)")
    args = parser.parse_args(argv)
    if not args.repo:
        sys.exit("cannot tell the repo from git; pass --repo owner/name")
    token = os.environ.get("GH_TOKEN") or sys.exit("GH_TOKEN is not set")
    if not (args.issue or args.open):
        return judge(args.repo, args.number, token, args.gate)
    # Listing only: the workflow judges each PR in its own run, serialized per PR, so no stale verdict lands last.
    # Drafts are left out: they always fail, and marking one ready judges it again.
    pulls = [p for p in metrics.get_all(f"repos/{args.repo}/pulls?state=open", token) if not p.get("draft")]
    for number in [p["number"] for p in pulls] if args.open else prs_closing(args.number, pulls):
        print(number)
    return 0


if __name__ == "__main__":
    sys.exit(main())
