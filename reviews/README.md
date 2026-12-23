# Stage reviews

Independent ChatGPT reviews at stage gates (D-010). Each repo keeps its own here, one folder per review, made with [skills/stage-review.md](../skills/stage-review.md) (D-018).

## The packet (`review.md`)

Stage and gate issue; done-when, copied from the roadmap; snapshot commit; what the builder claims, step by step with PR numbers ("check, do not trust"); what the reviewer cannot see (PR history, CI logs, Juan's iPhone and Mac); known weak spots, numbered; Juan's rules that live outside the repo; then the four prompts.

## The four prompts

ChatGPT cuts long answers off, so the review runs in four parts. ChatGPT commits each part as its own file, `answers-part<N>.md`, in the review folder on the review branch, then goes on to the next part without waiting (D-028).

- **Prompt 1:** who the reviewer is (independent senior reviewer, not involved; another AI built it, check its claims against the files), the context, the gate and its done-when, the questions the whole review answers, the rules for every part (critical and specific, cite file paths, fact separate from inference, CANNOT TELL rather than guess, no new tools or process without need, a backtest is never evidence of profitability, plain English), then **part 1**, under 600 words: the last `===== FILE:` header read, a 2-line verdict (gate MET / MET WITH FIXES / NOT MET, ready for the next stage YES / YES WITH CHANGES / NO) and a done-when table (line, result, evidence). "Commit it as `answers-part1.md`, then go on to part 2."
- **Prompt 2**, under 700 words: soundness of what the stage built, with named files and a checklist of angles; top risks (max 7: risk, severity, evidence, what breaks); errors in the packet's claims.
- **Prompt 3**, under 600 words: the next stage: missing, unnecessary or mis-ordered steps; red-tier steps to design first; skills the product lacks for it; a done-when the reviewer would accept.
- **Prompt 4**, under 500 words: final verdict, recommendations (max 8: change, why, effort S/M/L, tier, before accepting or later), what could not be checked.

Triage of the answers is high effort: Claude tells Juan before it starts, then back to medium (D-019).

End `review.md` with: "Write only the four answer files in this folder, on this branch. If you stop early, the user will type: continue. Then carry on from the next part without repeating anything." Worked example: JPGAIFactory `reviews/factory/s4-gate-2026-12-14/review.md`.

The file list for this repo's reviews starts from `AGENTS.md`, `docs/*.md`, `skills/*.md`, `.github/workflows/*.yml`, `package.json`, `scripts/**`, `src/**`, `browser-checks/**` and `web/**`, as `bolts-and-glitches:<path>` lines. Never list build output. This repository is public, so the packet and the answers are public too: no personal details in either.
