"""Weekly factory metrics from the GitHub API: merged PRs and their metrics blocks.

Usage: GH_TOKEN=... python tools/metrics.py [--end YYYY-MM-DD] > report.md
The week is the 7 days ending on --end, in Auckland time (default: yesterday there).
Cost comes from the monthly plan fees in tools/fees.json plus any extra spend on PRs (D-021).
"""

import calendar

import argparse
import datetime as dt
import json
import os
import pathlib
import re
import statistics
import sys
import urllib.error
import urllib.parse
import urllib.request
import zoneinfo

ROOT = pathlib.Path(__file__).resolve().parent.parent
API = "https://api.github.com"
FACTORY_REPO = "jpgquant/JPGAIFactory"
ZONE = zoneinfo.ZoneInfo("Pacific/Auckland")
FIELD = re.compile(r"^- ([A-Za-z' -]+):\s*(.*)$", re.M)
NUMBER = re.compile(r"\d+(?:\.\d+)?")
STAGE = re.compile(r"^S(\d+)(?=[\s:])")


def repos(root=ROOT):
    found = [FACTORY_REPO]
    for profile in sorted((root / "projects").glob("*.yaml")):
        match = re.search(r"^repo:\s*(\S+)", profile.read_text(encoding="utf-8"), re.M)
        if match and match.group(1) not in found:
            found.append(match.group(1))
    return found


def metrics_block(body):
    """Return the metrics block lines as {label: value}, or {} if the PR has none."""
    if not body or "## Metrics" not in body:
        return {}
    block = body.split("## Metrics", 1)[1]
    block = re.split(r"\n#{1,6} ", block, maxsplit=1)[0]
    return {label.strip(): value.strip() for label, value in FIELD.findall(block)}


MINUTES_LEAD = re.compile(r"^(?:about|around|approx\.?|roughly|under|over|~|<|>)?\s*(\d+(?:\.\d+)?)", re.I)
MINUTES_UNIT = re.compile(r"(\d+(?:\.\d+)?)\s*min", re.I)
ESTIMATE = re.compile(r"about|around|approx|roughly|estimat|under|over|~", re.I)
MONEY = re.compile(r"\b(NZD|USD)\s*(\d[\d,]*(?:\.\d+)?)|(?:\b(NZ|US))?\$\s*(\d[\d,]*(?:\.\d+)?)", re.I)
FEES = ROOT / "tools" / "fees.json"
REF = re.compile(r"(?:([\w.-]+/[\w.-]+))?#(\d+)")
PURPOSES = ("product", "maintenance", "factory", "admin")
TIERS = ("green", "amber", "red")
TARGET_FIRST_PASS = 0.7
STEP_IN = "juan-stepped-in"
FACTORY_FIX = "factory-fix"
ACCEPTANCE = "release-acceptance"
RELEASE_TAG = re.compile(r"^### Release tag\s+(\S+)", re.M)
FULL_COMMIT = re.compile(r"\b[0-9a-f]{40}\b")
BOX = re.compile(r"^\s*[-*] \[([ xX])\]", re.M)
EVIDENCE_LINK = re.compile(r"https?://\S|#\d")
NOT_FILLED = {"", "no response", "tbd", "todo", "pending", "unknown", "not yet"}
CONFIRMATIONS = 3  # boxes under "Juan confirms" in templates/release-acceptance.yml
# (days, step-ins, factory fixes allowed) for product 1 and product 2 (D-026, D-035)
GOAL1_LIMITS = ((14, 5, None), (7, 2, 0))
UNAVAILABLE = "unavailable"


def first_number(text):
    match = NUMBER.search(text or "")
    return float(match.group()) if match else None


def juan_minutes(text):
    """(minutes, kind) from the "Juan's active minutes" line.

    kind is "reported", "estimate", "elsewhere" (counted on another PR, so 0 here) or None when
    missing or not final. Only a leading number or a number followed by "min" counts, so
    "counted on PR 76" is never read as 76 minutes.
    """
    text = (text or "").strip()
    lower = text.lower()
    if not text or lower.startswith("unknown") or "so far" in lower:
        return None, None
    if lower.startswith("counted on") or lower.startswith("see "):
        return 0.0, "elsewhere"
    match = MINUTES_LEAD.match(text) or MINUTES_UNIT.search(text)
    if not match:
        return None, None
    return float(match.group(1)), "estimate" if ESTIMATE.search(text) else "reported"


def extra_spend(text):
    """{currency: amount} paid beyond the plan fees; {} for "none"; None when missing or not a figure.

    "NZ$" or "NZD" is NZD; "US$", "USD" or a bare "$" is USD.
    """
    lower = (text or "").strip().lower()
    if lower.startswith("none"):
        return {}
    if not lower or lower.startswith(("unknown", "not ")) or "estimat" in lower:
        return None
    spent = {}
    for code, amount, prefix, prefixed in MONEY.findall(text):
        currency = (code or prefix or "US").upper()[:2] + "D"
        spent[currency] = spent.get(currency, 0) + float((amount or prefixed).replace(",", ""))
    return spent or None


def load_fees(path=FEES):
    return json.loads(pathlib.Path(path).read_text(encoding="utf-8"))


def fees_for(fees, start, end):
    """{currency: amount} of the monthly fees for the days start..end, each day costing fee / days in its month."""
    due, day = {}, start
    while day <= end:
        for fee in fees["fees"]:
            if fee.get("since", "") <= day.strftime("%Y-%m"):
                share = fee["amount"] / calendar.monthrange(day.year, day.month)[1]
                due[fee["currency"]] = due.get(fee["currency"], 0) + share
        day += dt.timedelta(days=1)
    return due


def money(amounts, divisor=1):
    if not divisor:
        return UNAVAILABLE
    parts = [f"{currency} {amount / divisor:,.2f}" for currency, amount in sorted(amounts.items()) if amount]
    return " + ".join(parts) or "0"


def rework_rounds(text):
    """Rework rounds after review; None when missing or not final ("0 so far")."""
    if not text or "so far" in text.lower():
        return None
    return first_number(text)


def fixes(text, repo):
    """[(repo, number)] of the earlier PRs this PR fixes; [] for "none" or no line."""
    return [(found or repo, int(number)) for found, number in REF.findall(text or "")]


def word(text, allowed):
    first = re.split(r"[\s,;(|/]+", (text or "").strip().lower(), maxsplit=1)[0]
    return first if first in allowed else "not given"


def is_codex(user):
    return "codex" in ((user or {}).get("login") or "").lower()


def codex_summary(comments):
    """(head commit, had findings) of Codex's last completed code review, from its summary comment."""
    for comment in reversed(comments):
        match = re.search(r"codex-review-state:v1 (\{.*?\}) -->", comment.get("body") or "")
        if is_codex(comment.get("user")) and match:
            review = json.loads(match.group(1)).get("code_review") or {}
            if review.get("status") == "completed":
                found = bool(review.get("has_any_findings") or review.get("has_unresolved_findings"))
                return review.get("commit_sha"), found
    return None, False


def review_facts(head, reviews, commits, comments, reactions, check_runs):
    """What the API shows about one PR's review: rework rounds, a clean Codex review on head, CI on head.

    A Codex review object means findings (a clean review is only a 👍 and the summary comment), so only a
    completed summary with no findings counts as clean, as in `merge_check.py`.
    A rework round is a Codex review followed by a non-merge commit.
    """
    finding_times = sorted(r["submitted_at"] for r in reviews if is_codex(r.get("user")) and r.get("submitted_at"))
    summary_sha, summary_found = codex_summary(comments)
    seen = bool(finding_times) or bool(summary_sha) or any(
        is_codex(r.get("user")) and r.get("content") == "+1" for r in reactions)
    own = [c["commit"]["committer"]["date"] for c in commits
           if len(c.get("parents") or []) < 2 and not c["commit"]["message"].startswith("Merge ")]
    rounds = sum(1 for i, t in enumerate(finding_times)
                 if any(t < d and (i + 1 == len(finding_times) or d <= finding_times[i + 1]) for d in own))
    with_findings = {r.get("commit_id") for r in reviews if is_codex(r.get("user"))}
    clean = {summary_sha} - with_findings if summary_sha and not summary_found else set()
    tail = [c["sha"] for c in commits if len(c.get("parents") or []) < 2][-1:]
    # A head that only merges main into the branch keeps the verdict on the branch's last own commit.
    on_head = head in clean or (bool(tail) and tail[0] in clean and all(
        len(c.get("parents") or []) > 1 for c in commits[[c["sha"] for c in commits].index(tail[0]) + 1:]))
    ci = bool(check_runs) and all(run.get("conclusion") in ("success", "neutral", "skipped") for run in check_runs)
    # Claude marks each merge it makes with this comment (D-027).
    by_claude = any((c.get("body") or "").startswith("Merged by Claude") for c in comments)
    return {"rework": rounds if seen else None, "codex_clean_on_head": on_head, "ci_passed": ci, "by_claude": by_claude}


def first_pass_verdict(first, known, unknown, target=TARGET_FIRST_PASS):
    """("met" | "missed" | "inconclusive", lowest share, highest share) once unknowns resolve either way."""
    total = known + unknown
    if not total:
        return "inconclusive", None, None
    low, high = first / total, (first + unknown) / total
    verdict = "met" if low >= target else "missed" if high < target else "inconclusive"
    return verdict, low, high


def summarise(prs, origins=None):
    """prs: dicts with repo, number, title, created_at, merged_at, body, and optionally "api"
    (review_facts output). origins: {(repo, number): tier} for fixed PRs outside the week."""
    origins = dict(origins or {})
    rows, open_hours = [], []
    for pr in prs:
        block = metrics_block(pr["body"])
        origins.setdefault((pr["repo"], pr["number"]), word(block.get("Tier"), TIERS))
    for pr in prs:
        block = metrics_block(pr["body"])
        minutes, kind = juan_minutes(block.get("Juan's active minutes"))
        rounds = rework_rounds(block.get("Review rounds"))
        api = pr.get("api")
        if api and api["rework"] is not None:
            rounds = max(api["rework"], rounds or 0)
        opened = dt.datetime.fromisoformat(pr["created_at"].replace("Z", "+00:00"))
        merged = dt.datetime.fromisoformat(pr["merged_at"].replace("Z", "+00:00"))
        open_hours.append((merged - opened).total_seconds() / 3600)
        fixed = [(ref, origins.get(ref, "not given")) for ref in fixes(block.get("Fixes"), pr["repo"])]
        rows.append({"repo": pr["repo"], "number": pr["number"], "title": pr["title"], "block": bool(block),
                     "minutes": minutes, "kind": kind, "rounds": rounds,
                     "verified": (api["ci_passed"] and api["codex_clean_on_head"]) if api else None,
                     "reviewed": bool(api and api["rework"] is not None),
                     "clean": bool(api and api["codex_clean_on_head"]),
                     "by_claude": bool(api and api.get("by_claude")),
                     "extra": extra_spend(block.get("Extra spend")), "fixes": fixed,
                     "tier": word(block.get("Tier"), TIERS), "purpose": word(block.get("Purpose"), PURPOSES)})
    known = [r for r in rows if r["minutes"] is not None]
    total_minutes = sum(r["minutes"] for r in known)
    known_verified = sum(1 for r in known if r["verified"])
    rounds = [r["rounds"] for r in rows if r["rounds"] is not None]
    first = sum(1 for r in rounds if r == 0)
    verdict, low, high = first_pass_verdict(first, len(rounds), len(rows) - len(rounds))
    count = lambda key, values: {v: sum(1 for r in rows if r[key] == v) for v in values}  # noqa: E731
    return {
        "merged": len(rows),
        "verified": sum(1 for r in rows if r["verified"]),
        "verified_checked": sum(1 for r in rows if r["verified"] is not None),
        "reviewed": sum(1 for r in rows if r["reviewed"]),
        "clean": sum(1 for r in rows if r["clean"]),
        "by_claude": sum(1 for r in rows if r["by_claude"]),
        "with_block": sum(1 for r in rows if r["block"]),
        "juan_minutes_total": total_minutes,
        "minutes_reported": sum(r["minutes"] for r in known if r["kind"] == "reported"),
        "minutes_estimate": sum(r["minutes"] for r in known if r["kind"] == "estimate"),
        "minutes_elsewhere": sum(1 for r in known if r["kind"] == "elsewhere"),
        "minutes_known": len(known),
        "prs_per_juan_hour": round(len(known) / (total_minutes / 60), 1) if total_minutes else None,
        "verified_per_juan_hour": round(known_verified / (total_minutes / 60), 1) if total_minutes else None,
        "juan_minutes_per_pr": round(total_minutes / len(known), 1) if known else None,
        "first_pass": first,
        "rounds_known": len(rounds),
        "first_pass_verdict": verdict,
        "first_pass_range": (low, high),
        "extra_given": sum(1 for r in rows if r["extra"] is not None),
        "extra": {c: sum(r["extra"].get(c, 0) for r in rows if r["extra"]) for c in
                  sorted({c for r in rows if r["extra"] for c in r["extra"]})},
        "escaped": [(r["repo"], r["number"], ref, tier) for r in rows for ref, tier in r["fixes"]],
        # One earlier PR fixed by several PRs, or named twice, is one defect.
        "defects": sorted({(ref, tier) for r in rows for ref, tier in r["fixes"]}),
        "tiers": count("tier", TIERS + ("not given",)),
        "purposes": count("purpose", PURPOSES + ("not given",)),
        "median_open_hours": round(statistics.median(open_hours), 1) if open_hours else None,
        "rows": rows,
    }


def when(stamp):
    return dt.datetime.fromisoformat(stamp.replace("Z", "+00:00"))


def stage_cycles(issues, start, end, now):
    """Stage issues ("S6 ...", not "S6.2 ...") grouped per repo and stage. A stage is done when all its
    issues are closed; its cycle runs from the first opened to the last closed (D-022)."""
    groups = {}
    for issue in issues:
        found = STAGE.match(issue["title"])
        if found:
            groups.setdefault((issue["repo"], f"S{found.group(1)}"), []).append(issue)
    first = dt.datetime.combine(dt.date.fromisoformat(str(start)), dt.time.min, ZONE)
    last = dt.datetime.combine(dt.date.fromisoformat(str(end)), dt.time.max, ZONE)
    done, waiting = [], []
    for (repo, stage), group in sorted(groups.items()):
        opened = min(when(i["created_at"]) for i in group)
        numbers = sorted(i["number"] for i in group)
        if all(i.get("closed_at") for i in group):
            closed = max(when(i["closed_at"]) for i in group)
            if first <= closed <= last:
                done.append({"repo": repo, "stage": stage, "issues": numbers, "opened": opened,
                             "closed": closed, "days": round((closed - opened).total_seconds() / 86400, 1)})
        else:
            waiting.append({"repo": repo, "stage": stage, "issues": numbers,
                            "days": round((now - opened).total_seconds() / 86400, 1)})
    days = [d["days"] for d in done]
    return {"done": done, "waiting": sorted(waiting, key=lambda w: -w["days"]),
            "median_days": round(statistics.median(days), 1) if days else None}


def labelled(issue, name):
    return any(label["name"] == name for label in issue.get("labels", []))


def form_field(body, heading):
    """The text under a form heading, without HTML comments; "" when missing or a placeholder."""
    found = re.search(rf"^### {re.escape(heading)}[ \t]*\n(.*?)(?=^### |\Z)", body, re.M | re.S)
    text = re.sub(r"<!--.*?-->", "", found.group(1), flags=re.S).strip() if found else ""
    return "" if text.strip("_*-. \n").lower() in NOT_FILLED else text


def acceptance_gaps(issue, release):
    """What a closed acceptance form still lacks as evidence (S5.2); [] when it is complete.

    It checks that the evidence is there and fits together, not that it is true.
    """
    body = (issue.get("body") or "").replace("\r\n", "\n")
    commit = FULL_COMMIT.search(form_field(body, "Tested commit"))
    vision = BOX.findall(form_field(body, "Vision acceptance list"))
    unticked = BOX.findall(body).count(" ")
    checks = [
        (release, "published release for the tag"),
        (commit, "full tested commit"),
        (not (release and commit) or release.get("commit") == commit.group(), "tag on the tested commit"),
        (vision, "ticked vision list"),
        (not unticked, f"{unticked} box{'es' if unticked > 1 else ''} unticked"),
        (len(BOX.findall(form_field(body, "Juan confirms"))) >= CONFIRMATIONS, f"Juan's {CONFIRMATIONS} confirmations"),
        (EVIDENCE_LINK.search(form_field(body, "Independent review")), "link to the review or its waiver"),
        (form_field(body, "First use on Juan's own data"), "first use"),
        (form_field(body, "Extra work by Juan"), "Juan's answer on extra work"),
    ]
    return [gap for ok, gap in checks if not ok]


def accepted_release(repo, issues, releases):
    """(acceptance issue, release, gaps) of the first release Juan accepted, or (None, None, gaps).

    Accepted means an issue labelled release-acceptance, closed as completed by the repo owner, whose form names a
    published release and is complete. The earliest such issue wins, so later ones cannot rewrite it. Without one,
    gaps says what the newest closed form lacks.
    """
    owner = repo.split("/")[0]
    done = sorted((i for i in issues if labelled(i, ACCEPTANCE) and i.get("closed_at")
                   and i.get("state_reason") == "completed"
                   and (i.get("closed_by") or {}).get("login") == owner), key=lambda i: i["closed_at"])
    gaps = []
    for issue in done:
        tag = RELEASE_TAG.search(issue.get("body") or "")
        release = next((r for r in releases if tag and r.get("tag_name") == tag.group(1)
                        and r.get("published_at") and not r.get("draft")), None)
        gaps = acceptance_gaps(issue, release)
        if not gaps:
            return issue, release, []
    return None, None, gaps


def calendar_days(start, end):
    """Auckland calendar days from start to end: opened 17 Dec, released 31 Dec is 14."""
    return (end.astimezone(ZONE).date() - start.astimezone(ZONE).date()).days


def goal1_progress(issues, releases, now):
    """Per product repo, in order of its first stage issue: the D-026 success test.

    Days run from the first stage issue to the accepted release, or to now while acceptance is pending.
    Step-ins (label juan-stepped-in or factory-fix) count up to the acceptance, so later ones cannot change a
    finished result. A factory fix is a step-in the factory caused, so it counts as one without the other label.
    """
    rows = []
    for repo in sorted({i["repo"] for i in issues} - {FACTORY_REPO}):
        mine = [i for i in issues if i["repo"] == repo]
        opened = [when(i["created_at"]) for i in mine if STAGE.match(i["title"])]
        if not opened:
            continue
        acceptance, release, gaps = accepted_release(repo, mine, releases.get(repo, []))
        published = sorted(when(r["published_at"]) for r in releases.get(repo, [])
                           if r.get("published_at") and not r.get("draft"))
        start = min(opened)
        if acceptance:
            end, cutoff, status = when(release["published_at"]), when(acceptance["closed_at"]), "accepted"
        else:
            end, cutoff = now, now
            status = "released, acceptance pending" if published else "not released"
        step_ins = [i for i in mine if (labelled(i, STEP_IN) or labelled(i, FACTORY_FIX))
                    and when(i["created_at"]) <= cutoff]
        rows.append({"repo": repo, "start": start, "end": end, "status": status, "gaps": gaps,
                     "accepted_at": cutoff if acceptance else None, "days": calendar_days(start, end),
                     "step_ins": len(step_ins), "factory_fixes": sum(1 for i in step_ins if labelled(i, FACTORY_FIX))})
    rows.sort(key=lambda r: r["start"])
    for row, limits in zip(rows, GOAL1_LIMITS):
        days, step_ins, fixes_allowed = limits
        row["limits"] = limits
        if row["status"] != "accepted":
            row["verdict"] = "pending"
        else:
            ok = row["days"] <= days and row["step_ins"] <= step_ins and (
                fixes_allowed is None or row["factory_fixes"] <= fixes_allowed)
            # Cost has no target in D-026, so this is not a full pass: a product's vision may add one.
            row["verdict"] = "limits met" if ok else "limits missed"
    for row in rows[len(GOAL1_LIMITS):]:
        row["limits"], row["verdict"] = None, "no limits (after product 2)"
    return rows


def goal1_rows(products, fees):
    lines = ["", "Goal 1 success test (D-026, D-035): per product, first stage issue to the release Juan accepted.", "",
             "| Product | Days (limit) | Step-ins (limit) | Factory fixes (limit) | Status | Result "
             "| Fees + extra spend for those days |",
             "| --- | --- | --- | --- | --- | --- | --- |"]
    for p in products:
        days, step_ins, fixes_allowed = p.get("limits") or ("-", "-", None)
        cost = fees_for(fees, p["start"].astimezone(ZONE).date(), p["end"].astimezone(ZONE).date())
        for currency, amount in (p.get("extra") or {}).items():
            cost[currency] = cost.get(currency, 0) + amount
        missing = p.get("extra_missing")
        note = f" ({missing} PRs without a figure)" if missing else ""
        status = p["status"] + (f" {p['accepted_at'].astimezone(ZONE):%d %b}" if p["accepted_at"] else "")
        status += f"; closed form lacks: {', '.join(p['gaps'])}" if p.get("gaps") else ""
        lines.append(f"| {p['repo']} | {p['days']} ({days}) | {p['step_ins']} ({step_ins}) | "
                     f"{p['factory_fixes']} ({'any' if fixes_allowed is None else fixes_allowed}) | {status} | "
                     f"{p['verdict']} | {money(cost)}{note} |")
    if not products:
        lines.append("| no product started yet | | | | | | |")
    lines += ["", "A product stays pending until Juan closes its `release-acceptance` issue as completed and the form is",
              "complete: tag on the tested commit, every box ticked, review linked, first use and his answer on extra",
              "work filled in. This checks that the evidence is there, not that it is true. Days are Auckland calendar",
              "days. Step-ins after the acceptance do not count. An issue labelled `factory-fix` is a step-in the",
              "factory caused, with or without `juan-stepped-in`. \"Limits met\" covers",
              "days, step-ins and factory fixes only: cost has no D-026 target, so check any cost limit in the",
              "product's own vision before Juan records the result."]
    return lines


def stage_rows(stages):
    median = ("n/a" if stages["median_days"] is None
              else f"{stages['median_days']} days ({len(stages['done'])} stages)")
    waiting = stages["waiting"]
    oldest = (f"{len(waiting)}; oldest {waiting[0]['repo']} {waiting[0]['stage']}, {waiting[0]['days']} days"
              if waiting else "0")
    return [f"| **Cycle time: stage issue opened to closed**, median | {median} | measured only |",
            f"| Stages still open | {oldest} | measured only |"]


def shares(counts, total):
    return ", ".join(f"{k} {v} ({round(100 * v / total)}%)" for k, v in counts.items() if v) if total else "none"


def cost_rows(s, fees, start, end, outcomes):
    fixed = {f["currency"]: 0 for f in fees["fees"]}
    for fee in fees["fees"]:
        fixed[fee["currency"]] += fee["amount"]
    week_total = fees_for(fees, dt.date.fromisoformat(str(start)), dt.date.fromisoformat(str(end)))
    for currency, amount in s["extra"].items():
        week_total[currency] = week_total.get(currency, 0) + amount
    return [
        f"| Plan fees per month | {money(fixed)} | measured only |",
        f"| Cost this week (fees for these days + extra spend {money(s['extra'])}) | {money(week_total)} "
        "| measured only |",
        f"| Cost per merged PR | {money(week_total, s['merged'])} | measured only |",
        f"| Cost per accepted outcome (issues closed as completed: {outcomes}) | {money(week_total, outcomes)} "
        "| measured only |",
        f"| PRs giving an `Extra spend:` line | {s['extra_given']} of {s['merged']} | every PR |",
    ]


def render(summary, start, end, bugs, red_bugs=0, fees=None, outcomes=0, stages=None, products=None):
    s = summary
    hours = UNAVAILABLE if s["median_open_hours"] is None else f"{s['median_open_hours']} h"
    known_of = f"from {s['minutes_known']} of {s['merged']} PRs"
    per_pr = UNAVAILABLE if s["juan_minutes_per_pr"] is None else f"{s['juan_minutes_per_pr']} ({known_of})"
    per_hour = UNAVAILABLE if s["prs_per_juan_hour"] is None else f"{s['prs_per_juan_hour']} ({known_of})"
    verified_hour = (UNAVAILABLE if s["verified_per_juan_hour"] is None
                     else f"{s['verified_per_juan_hour']} ({known_of}; unchecked PRs count as not verified)")
    split = (f"total {s['juan_minutes_total']:g}: reported {s['minutes_reported']:g}, "
             f"estimated {s['minutes_estimate']:g}; {s['minutes_elsewhere']} PRs counted on another PR")
    low, high = s["first_pass_range"]
    if s["rounds_known"]:
        first = f"{s['first_pass']} of {s['rounds_known']} known, {s['merged'] - s['rounds_known']} unknown"
        first += f": {s['first_pass_verdict']}"
        if s["first_pass_verdict"] == "inconclusive":
            first += f" (between {round(100 * low)}% and {round(100 * high)}%)"
    else:
        first = UNAVAILABLE
    verified = (f"{s['verified']} of {s['verified_checked']} checked" if s["verified_checked"]
                else f"{UNAVAILABLE} (none checked)")
    funnel = (f"reviewed {s['reviewed']}, clean on head {s['clean']}, eligible {s['verified']}, "
              f"merged {s['verified_checked']}" if s["verified_checked"] else f"{UNAVAILABLE} (none checked)")
    red_escaped = sum(1 for d in s["defects"] if d[1] == "red")
    escaped = f"{len(s['defects'])} (red tier {red_escaped}; {len(s['escaped'])} links)"
    lines = [
        f"Week {start} to {end} (Auckland time). Generated by `tools/metrics.py` from the GitHub API.",
        "",
        "| Metric | This week | v1 target |",
        "| --- | --- | --- |",
        f"| **Merged PRs per hour of Juan's time** (primary) | {per_hour} | not set |",
        f"| Verified merged PRs per hour of Juan's time (the plan's primary metric) | {verified_hour} | not set |",
        f"| Merged PRs | {s['merged']} | 5 or more |",
        f"| Verified merges (head commit passed CI and Codex finished with no findings) | {verified} | every PR |",
        f"| Review to merge, API-checked PRs: Codex reviewed, clean review on head, eligible (CI + clean), "
        f"actually merged | {funnel} | eligible = merged |",
        f"| Merged by Claude after the merge check (D-027); the rest Juan merged | {s['by_claude']} of {s['merged']} | "
        "most PRs |",
        f"| Juan's active minutes per PR | {per_pr}; {split} | 15 or fewer |",
        f"| First-pass acceptance (0 rework rounds) | {first} | 70% or more |",
        f"| Escaped defects: earlier merged PRs fixed by a later one (`Fixes:` line), each counted once | {escaped} "
        "| 0 red tier |",
        f"| Bug issues opened in red-tier code (labels bug + tier:red) | {red_bugs} | 0 |",
        f"| Bug issues opened, all tiers | {bugs} | measured only |",
        *(stage_rows(stages) if stages else []),
        f"| PR open to merge, median | {hours} | measured only |",
        f"| PRs with a metrics block | {s['with_block']} of {s['merged']} | every PR |",
        f"| PRs by tier | {shares(s['tiers'], s['merged'])} | measured only |",
        f"| PRs by purpose | {shares(s['purposes'], s['merged'])} | mostly product |",
        *(cost_rows(s, fees, start, end, outcomes) if fees else []),
        "",
        "| PR | Title | Juan min | Kind | Rework rounds | Verified |",
        "| --- | --- | --- | --- | --- | --- |",
    ]
    mark = {True: "yes", False: "no", None: "?"}
    for r in s["rows"]:
        minutes = "?" if r["minutes"] is None else f"{r['minutes']:g}"
        rounds = "?" if r["rounds"] is None else f"{r['rounds']:g}"
        lines.append(f"| {r['repo']}#{r['number']} | {r['title'].replace('|', '/')} | {minutes} | "
                     f"{r['kind'] or '?'} | {rounds} | {mark[r['verified']]} |")
    if not s["rows"]:
        lines.append("| none | | | | | |")
    if stages and stages["done"]:
        lines += ["", "| Stage finished this week | Issues | Opened | Closed | Days |",
                  "| --- | --- | --- | --- | --- |"]
        lines += [f"| {d['repo']} {d['stage']} | {', '.join(f'#{n}' for n in d['issues'])} | "
                  f"{d['opened'].astimezone(ZONE):%d %b} | {d['closed'].astimezone(ZONE):%d %b} | {d['days']} |"
                  for d in stages["done"]]
    if products is not None and fees:
        lines += goal1_rows(products, fees)
    if s["escaped"]:
        lines += ["", "Escaped defects:", ""]
        lines += [f"- {repo}#{number} fixes {ref[0]}#{ref[1]} ({tier} tier)" for repo, number, ref, tier in s["escaped"]]
    lines += ["", "Juan's minutes come from each PR's metrics block; `?` means missing or not final (\"so far\").",
              "Only a leading number or a number before \"min\" counts; \"counted on PR 76\" is 0 here.",
              "Rework rounds: Codex reviews with findings followed by a new commit (from the API), or the block's",
              "number if higher (it also covers ChatGPT reviews). First pass is \"met\" or \"missed\" only when the",
              "unknowns cannot change the result.",
              *(["Cycle time: a stage issue's title starts with its label and no step number (\"S6 ...\").",
                 "A stage counts once all its issues are closed, from the first opened to the last closed (D-022)."]
                if stages else []),
              *([f"Cost: plan fees from `tools/fees.json`, each day 1/days-in-month of the monthly fee, plus extra "
                 f"spend from PR blocks; currencies are not converted. {fees['allocation']}"] if fees else []),
              "",
              "**Juan:** about how many hours did you spend on factory and product work this week? Reply with one",
              "number; it checks the PR sum above."]
    return "\n".join(lines) + "\n"


def week(end=None, now=None):
    """The 7 Auckland days ending on `end` (YYYY-MM-DD), or ending yesterday in Auckland."""
    if end:
        last = dt.date.fromisoformat(end)
    else:
        last = (now or dt.datetime.now(dt.timezone.utc)).astimezone(ZONE).date() - dt.timedelta(days=1)
    return last - dt.timedelta(days=6), last


def search_window(start, end):
    """GitHub search range covering whole Auckland days, with explicit UTC offsets."""
    first = dt.datetime.combine(start, dt.time.min, ZONE)
    last = dt.datetime.combine(end, dt.time(23, 59, 59), ZONE)
    return f"{first.isoformat()}..{last.isoformat()}"


def get(path, token):
    request = urllib.request.Request(f"{API}/{path}", headers={
        "Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)


def get_all(path, token, key=None):
    items, page = [], 1
    while True:
        sep = "&" if "?" in path else "?"
        data = get(f"{path}{sep}per_page=100&page={page}", token)
        batch = data[key] if key else data
        items += batch
        if len(batch) < 100:
            return items
        page += 1


def search(query, token):
    return get_all("search/issues?" + urllib.parse.urlencode({"q": query}), token, "items")


def latest_runs(runs):
    """The newest CI run (pull_request trigger) of each workflow; board and merge-gate bookkeeping runs do not count."""
    latest = {}
    for run in runs:
        if run.get("event") != "pull_request":
            continue
        key = run.get("workflow_id", run.get("name"))
        if key not in latest or run.get("run_number", 0) > latest[key].get("run_number", 0):
            latest[key] = run
    return list(latest.values())


def fetch_facts(repo, number, token):
    head = get(f"repos/{repo}/pulls/{number}", token)["head"]["sha"]
    return review_facts(
        head,
        get_all(f"repos/{repo}/pulls/{number}/reviews", token),
        get_all(f"repos/{repo}/pulls/{number}/commits", token),
        get_all(f"repos/{repo}/issues/{number}/comments", token),
        get_all(f"repos/{repo}/issues/{number}/reactions", token),
        # Workflow runs, not check runs: the read-only metrics token cannot read checks (D-032, token-check).
        latest_runs(get_all(f"repos/{repo}/actions/runs?head_sha={head}", token, "workflow_runs")),
    )


def tag_commit(repo, tag, token):
    """The commit a tag points to now, or None when GitHub does not have the tag."""
    try:
        return get(f"repos/{repo}/commits/tags/{urllib.parse.quote(tag, safe='')}", token)["sha"]
    except urllib.error.HTTPError as error:
        if error.code in (404, 422):
            return None
        raise


def origin_tiers(prs, token):
    """Tiers of PRs named in `Fixes:` lines that merged before this week."""
    inside = {(pr["repo"], pr["number"]) for pr in prs}
    tiers = {}
    for pr in prs:
        for ref in fixes(metrics_block(pr["body"]).get("Fixes"), pr["repo"]):
            if ref not in inside and ref not in tiers:
                body = get(f"repos/{ref[0]}/pulls/{ref[1]}", token).get("body")
                tiers[ref] = word(metrics_block(body).get("Tier"), TIERS)
    return tiers


def product_extra(product, token):
    """Add the extra spend stated on the product's PRs merged between its first stage issue and its end."""
    found = search(f"repo:{product['repo']} is:pr is:merged "
                   f"merged:{product['start'].isoformat()}..{product['end'].isoformat()}", token)
    spends = [extra_spend(metrics_block(item.get("body")).get("Extra spend")) for item in found]
    product["extra"] = {c: sum(s.get(c, 0) for s in spends if s) for c in {c for s in spends if s for c in s}}
    product["extra_missing"] = sum(1 for s in spends if s is None)


def main(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument("--end", help="last day of the week, YYYY-MM-DD (default: yesterday in Auckland)")
    parser.add_argument("--merged-before", help="ignore PRs merged at or after this UTC time, to rerun an old report")
    args = parser.parse_args(argv)
    start, end = week(args.end)
    window = search_window(start, end)
    token = os.environ.get("GH_TOKEN") or sys.exit("GH_TOKEN is not set")
    prs, bugs, red_bugs, outcomes, issues, releases = [], 0, 0, 0, [], {}
    for repo in repos():
        for item in search(f"repo:{repo} is:pr is:merged merged:{window}", token):
            merged_at = item["pull_request"]["merged_at"]
            if args.merged_before and merged_at >= args.merged_before:
                continue
            prs.append({"repo": repo, "number": item["number"], "title": item["title"],
                        "created_at": item["created_at"], "merged_at": merged_at,
                        "body": item.get("body") or "", "api": fetch_facts(repo, item["number"], token)})
        bugs += len(search(f"repo:{repo} is:issue label:bug created:{window}", token))
        outcomes += len(search(f"repo:{repo} is:issue is:closed reason:completed closed:{window}", token))
        red_bugs += len(search(f'repo:{repo} is:issue label:bug label:"tier:red" created:{window}', token))
        for i in get_all(f"repos/{repo}/issues?state=all", token):
            if "pull_request" in i:
                continue
            if labelled(i, ACCEPTANCE) and i.get("closed_at"):
                # The issue list leaves out who closed it; acceptance must be Juan's own (D-035).
                i = get(f"repos/{repo}/issues/{i['number']}", token)
            issues.append(dict(i, repo=repo))
        if repo != FACTORY_REPO:
            releases[repo] = [dict(r, commit=None if r.get("draft") else tag_commit(repo, r["tag_name"], token))
                              for r in get_all(f"repos/{repo}/releases", token)]
    summary = summarise(sorted(prs, key=lambda p: p["merged_at"]), origin_tiers(prs, token))
    now = dt.datetime.now(dt.timezone.utc)
    stages = stage_cycles(issues, start, end, now)
    products = goal1_progress(issues, releases, now)
    for product in products:
        product_extra(product, token)
    sys.stdout.write(render(summary, start, end, bugs, red_bugs, load_fees(), outcomes, stages, products))


if __name__ == "__main__":
    main()
