# CLAUDE.md

Read `AGENTS.md`, then `docs/FactoryRules.md`, `STATUS.md` and `docs/Handover.md`. Those files hold every rule for this repository; this file adds only the STATUS lines below.

Whoever works in this project keeps the eight dashboard headings in `STATUS.md` current, in order: Overall status, Phase, Priorities, Milestones, Blockers, Risks, Decisions needing Juan, Next action (D-033, D-034).

Open a pull request as soon as a piece of work starts, as a draft until it is ready, and keep the eight headings current in that same pull request as the work moves on; the dashboard reads STATUS.md on `main` and in open pull requests (D-036). Change only the STATUS.md lines about that work. If STATUS.md conflicts after another merge, take `main`'s version and add your lines back. Before asking Juan for `Approve <commit>`, write those lines as they should read once merged, because a new push cancels his approval. Codex reviews a draft only once it is marked ready, so mark it ready when the work is done. Never open a pull request only to update STATUS.md, except the daily one below.

When Juan decides something outside a pull request (a card answer or a chat message) that changes what STATUS.md says, the change rides on the open PR for that work. If there is none, the project chat's Claude adds it to one draft pull request for the day titled `status: <date>`: opened at the first such decision, later ones pushed to it, marked ready when that working session ends. A thread does the same for its own work, in its own PR (D-038).
