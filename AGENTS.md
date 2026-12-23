# AGENTS.md: Bolts & Glitches

Rules for working on Bolts & Glitches, a small browser game: a robot collects bolts in a factory maze while four glitches chase it. Shared factory rules: `docs/FactoryRules.md`; they apply here, and where the two differ the stricter rule wins.

Start of every thread: read this file, `docs/FactoryRules.md`, `STATUS.md` and `docs/Roadmap.md`, then only what the task needs and the skill in `skills/` that covers it ([skills/README.md](skills/README.md)).

## Product rules

- **This repository is public.** Anyone can read the code, issues, pull requests, comments and review notes, and copies may remain after a deletion. Never write a personal detail in any of them: no email or home address, phone number, real file paths, account details or anything about Juan's life. `tools/check_repo.py` scans files; nothing scans issues and comments, so read them before posting.
- Stack (approved 23 Dec 2026): TypeScript drawing on an HTML canvas. No game engine and no outside code inside the game. TypeScript, its Node types and Playwright are tools used only to build and test.
- The game rules stay apart from the screen: rule files never touch `document`, `window` or a clock, so a test can play 1,000 games without drawing.
- Quick tests: `npm test`. Build: `npm run build`. Browser checks in Chromium and WebKit: `npm run browser-check` (`skills/browser-game-testing.md`). CI runs all three on every PR that changes code.
- Tests sit beside the code as `src/**/*.test.ts`, and the browser checks in `browser-checks/`. Neither folder is protected, so adding a test waits for nobody; removing or weakening one is still P0.
- Test gate by change type: docs only = `checks`; game rules = quick tests; anything on the screen = browser checks with a screenshot in the PR; swipe feel and speed = Juan's own iPhone.
- Red-tier paths (Juan approves every change): `.github/workflows/` and `scripts/*publish*`, because they put the game online. Also red, with no file of their own: every run of the `publish` workflow, and any change to the address bolts.jpgaifactory.com.
- Amber paths (one-screen plan first, `Plan approved` by Juan): `package.json` and `package-lock.json`, because that is where outside code comes in.
- Never: track players or send or load anything from another site; show ads; copy a name, character, maze, picture or sound from another game.
- Merge mode: `trusted` (`docs/FactoryRules.md` section 4). Profile: JPGAIFactory `projects/bolts-and-glitches.yaml`, copied to `docs/profile.yaml`, which `tools/merge_check.py` reads.

## Code Review Rules

For the automatic reviewer (Codex).

- Read the issue the PR closes. A done-when item the diff does not meet, or work the issue did not ask for, is P1.
- P0: a secret, credential, account ID or personal detail; a skipped, deleted or weakened test or CI check; a change to a protected file (`docs/FactoryRules.md` section 4) in a PR whose title does not start with `rules:`; a merge by Claude that `docs/FactoryRules.md` section 4 does not allow; anything that tracks players, or sends or loads data from another site; a workflow that runs code from a pull request with a secret or a write token.
- P1: a red-tier path changed without `Tier: red` in the metrics block; a game rule file that reads the screen or a clock; art, sound, names or a maze that look copied from an existing game; a "works" or "passes" claim without command output; a metrics block line left blank.
