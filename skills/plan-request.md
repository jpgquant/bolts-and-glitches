# Plan a request

Use when a request is bigger than one PR. Tier: amber (Juan approves the plan once).

1. Restate the request in one sentence. List open questions; answer what you can from the repo, and ask Juan only what you cannot.
2. Write the plan as a GitHub issue labelled `plan`, one screen:
   - **Outcome** and **done-when** (how a person checks it).
   - **Scope** and **exclusions**.
   - **Tests**: what proves it, including manual checks only Juan can run.
   - **Risks** and **red-tier items** (each needs its own approval).
   - **Cost estimate**: sessions, CI minutes, anything paid. Label it an estimate.
   - **Issues**: the ordered list of PR-sized issues, one per roadmap step, titled with its label (D-016).
3. Wait for Juan's approval on the issue. Then create the child issues from the template, as sub-issues of the plan or stage issue; each PR says `Closes #n`. A stage issue is opened when the stage is first planned, not when work starts (D-022).
4. At the end, run a final acceptance check against the original request, including manual checks.

Request-specific risks to surface: file deletion goes to the Trash with preview and dry run, and any delete path is red; Pine Script ports are checked for bar-close timing, repainting and lookahead; Apple signing and distribution cost money and are red; a backtest is never evidence of profitability.
