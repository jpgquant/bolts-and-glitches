# Stage review (independent ChatGPT review at a stage gate)

Use when a stage's last build step is merged (D-010), without being asked, or when Juan asks: "external review" or "review this phase" means the stage just finished; "review the whole project" means everything. Unclear: ask on a card. Each repo runs its own reviews (D-018).

Tier: green to prepare; findings are tiered one by one.

**A release stays a GitHub draft until its review is triaged**, or Juan's waiver is recorded (D-040). Target the reviewed commit; publishing tags it.

## Where it lives

One folder per review: `reviews/<stage>-<date>/` in a product repo, `reviews/<project>/<stage>-<date>/` in JPGAIFactory.

| File | Who writes it | What |
| --- | --- | --- |
| `review.md` | Claude | The packet and the four prompts. |
| `files.txt` | Claude | `<repo>:<path or glob>` per line. Never data or licensed files. |
| `bundle.md` | `tools/review_bundle.py` | `review.md` on top, then every listed file. Never edited. |
| `answers-part1.md` to `-part4.md` | ChatGPT, committed itself | Its four answers (D-028). |
| `triage.md` | Claude | The triage (below). |
| `recheck-<n>.md` | ChatGPT | Its re-check of the fixes, round n. |

## Make the bundle

```
cd ~/Development/<repo>
D=reviews/<stage>-<date>
python3 tools/review_bundle.py --repo <repo>=. --list $D/files.txt --packet $D/review.md --out $D/bundle.md
```

It refuses files that look like secrets. Keep it under 400 KB. Open a PR from the review branch with `Part of #<stage gate issue>`, and subscribe to it, so ChatGPT's push wakes Claude.

A review PR changes only `reviews/`; the merge check fails anything else. `STATUS.md` and roadmap changes go in a follow-up PR after the triage (exception to D-036).

## Juan's step

Juan opens a fresh ChatGPT chat, GitHub app on, his chosen model, and pastes:

```
Using the GitHub app, open <folder>/bundle.md in jpgquant/<repo> on the branch <review branch>. Read it in full and follow the instructions at its top. Write each part into its own file in <folder>/ on that branch: answers-part1.md to answers-part4.md, one commit each, message "review: ChatGPT answers part N". Never touch another file, branch or pull request.
```

If it stops early, Juan types `continue`. If it cannot write, he pastes them and Claude commits.

## Check ChatGPT's commits

Its commits show Juan as author. Before triage, list the files each commit changed. Revert anything outside the review folder and tell Juan.

## Triage

High effort (D-019): tell Juan first, back to medium after. Check every finding at the snapshot commit. Each gets fix, record, dispute or skip in `triage.md`, with what was checked and the tier. Fixes go in their own PRs.

## Re-check

If fixes were made, Claude gives one prompt for the same chat: read `triage.md` and the fix PRs, then write `recheck-<n>.md` with the same rules. At most 3 rounds. A skipped or disputed high finding, or a third round, goes to Juan on a card. Juan accepts the stage after triage. Link the folder from the step.
