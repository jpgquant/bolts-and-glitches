# Review packet: Bolts & Glitches, S2 gate, before the release

You are reading one file. This packet and its four prompts come first, then every listed file of the repository. Follow the four prompts in order.

## Stage and gate

- Stage: S2, the release, gate issue #18. This review is step S2.3, issue #21. It also covers the game built in S1, whose own review was waived.
- Snapshot: commit `cd2ecc2` on `main`. The game itself has not changed since `d4410df`, the test version at https://bolts.jpgaifactory.com/test.
- Still to come: S2.4 (the GitHub release and the final version online) and S2.5 (Juan plays the released version and closes the acceptance issue). The release is due by 30 December 2026.

## Done when

The stage is done when every success line in `docs/ProjectVision.md` is true and Juan has closed the acceptance issue. The lines, shortened:

1. Opens from a web address in Safari on the iPhone, and in Safari and Chrome on the Mac; nothing to install, no sign-in.
2. Swipes steer on the iPhone and arrow keys on the Mac; the robot never passes through a wall.
3. Every bolt can be reached; the last one starts a faster level, up to a top speed.
4. A catch costs one life; after three, the score and a new game.
5. After a battery the robot can catch glitches for points for a few seconds.
6. Pause and mute work; the game pauses itself when the player leaves the page.
7. The best score is still there the next day on the same device.
8. The computer plays 1,000 full games without a crash or a stuck game.
9. 50 frames a second or more on Juan's iPhone, Low Power Mode off.
10. Juan plays one full game on each device.

Lines 1, 7 and 10 are known to be open until Juan checks them on his own devices.

## What the builder claims (check, do not trust)

| Step | Claim | PR |
|---|---|---|
| S1.1 | Maze, robot, bolts, lives and score are tested rules that never touch the screen | #12 |
| S1.2 | Four glitches that chase in different ways, a battery, faster levels, 1,000 computer games | #13 |
| S1.3 | Drawing, swipes, arrow keys and pause work at desktop and iPhone size | #14 |
| S1.4 | Sounds, mute and a best score saved on the device; the game goes on if the browser refuses either | #15 |
| S1.5 | The frame rate shows on `/test/` only, never in the release | #16 |
| S1.6 | Juan played it on his iPhone and Mac: difficulty about right, 50 or more frames a second, controls and sound fine | #17 |
| S2.1 | Speed and difficulty needed no change | #23 |
| S2.2 | 82 quick tests, and 21 browser checks in each of Chromium and WebKit, all pass; 7 of the 10 lines are shown | #24 |

The builder also claims that the game tracks nobody, sends nothing, loads nothing from another site, and copies no name, character, maze, picture or sound from another game.

## What you cannot see

- Pull request discussions, CI logs and the live site's hosting settings.
- Juan's iPhone and Mac. His answers are reported in this packet and in `docs/ReleaseChecks.md`.
- The files in `tools/` (repository checks and the merge check). They are named in the file tree but not included, because they are not part of the game.

## Known weak spots

1. WebKit in a container is not Safari on an iPhone, and the swipes in the browser checks are made-up touch events.
2. The iPhone speed is Juan's answer "50 or more". The exact number was not written down.
3. The computer player reached level 5 at most, and the top speed starts at level 6. Only the separate 100 games that start at level 20 run at top speed.
4. The browser check for "the last bolt starts the next level" shortens level 1 to two bolts. No browser check clears a full maze.
5. The release path of `scripts/publish-site.sh` (a tag at the root) has not been used online yet. So far the root has only shown the holding page.
6. No script compares the live files with the build of the release tag. S2.4 has to do that by hand.
7. `package.json` still says version `0.0.0`, and the page asks search engines not to list it.
8. Whether the maze, characters and sounds are original has been judged only by the builder.

## Juan's rules that matter here

- Every version that goes online needs his yes. This review approves nothing.
- The release date does not move, and extra spend is $0.
- Difficulty stays as he played it, unless a real fault forces a change.
- A change to the game means a new test version and another look on his iPhone, so say which findings are worth that.
- The accepted limits and the out-of-scope list in `docs/ProjectVision.md` are decided. Do not reopen them without a new fact.

---

## Prompt 1

You are an independent senior reviewer of browser games: TypeScript, HTML canvas, Safari on the iPhone, and testing. You were not involved in this project. Another AI built it, so check its claims against the files.

The whole review answers these questions:

- Does the game do what the ten success lines say?
- Which faults would a player on an iPhone or a Mac meet?
- Do the tests prove what they claim?
- Is it safe and private enough for a public address?
- What must change before the release, and what can wait?

Rules for every part:

- Be critical and specific. Cite the file path and the function or test name for every finding.
- Keep fact apart from inference. Write CANNOT TELL rather than guess. If you did not run something, say so.
- For each fault, give the steps or the input that show it.
- Suggest no new tool, dependency or process unless a named risk needs it.
- Write plain English, for an owner who does not program.
- This repository is public: write no personal details.

**Part 1**, under 600 words:

1. The last `===== FILE:` header you read, copied exactly, to show that you reached the end.
2. A two-line verdict. Line 1: gate MET, MET WITH FIXES or NOT MET, leaving aside what only Juan can check. Line 2: ready for the release step YES, YES WITH CHANGES or NO.
3. A table of the ten success lines: line, result, evidence.

Commit it as `answers-part1.md`, then go on to part 2.

## Prompt 2

**Part 2**, under 700 words: is what was built sound?

Go through these angles and name the files:

- Rules: movement, turning, collisions, battery timing, lives, level change, score (`src/rules/`).
- Time: slow frames, a tab in the background, pause and resume, 120 Hz screens (`src/main.ts`, `src/screen/session.ts`).
- Touch and keys in Safari on the iPhone: edge swipes, two fingers, buttons, focus (`src/screen/controls.ts`).
- Sound after a break, a call or a locked screen (`src/screen/sound.ts`).
- Saved score: refused storage, two tabs, `/test` beside the release (`src/screen/store.ts`).
- Layout: notch, a phone on its side, a window that changes size, readability (`web/`, `src/screen/draw.ts`).
- Privacy and security: the content policy, and anything sent or loaded.
- Tests that would still pass if the game were broken.
- Anything that looks copied from an existing game.

Then the top risks, 7 at most: risk, severity (high, medium, low), evidence, what breaks. Then any errors in this packet's claims.

Commit it as `answers-part2.md`, then go on to part 3.

## Prompt 3

**Part 3**, under 600 words: the release steps, S2.4 and S2.5.

- Missing, unnecessary or wrongly ordered steps between this review and Juan's acceptance.
- The publish path (`.github/workflows/publish.yml`, `scripts/publish-site.sh`): what could put the wrong version online, and how to go back.
- What to settle before Juan is asked for his yes.
- Skills or checks the repository lacks for this release, only if a named risk needs them.
- A done-when for S2.4 and for S2.5 that you would accept.

Commit it as `answers-part3.md`, then go on to part 4.

## Prompt 4

**Part 4**, under 500 words:

- Your final verdict.
- Recommendations, 8 at most, most important first: the change, why, effort (S, M or L), tier (green, amber or red, as in `docs/FactoryRules.md`), whether it changes the game, and whether it comes before the release or later.
- What you could not check.

Commit it as `answers-part4.md`.

Write only the four answer files in this folder, on this branch. If you stop early, the user will type: continue. Then carry on from the next part without repeating anything.

---

# Review bundle (snapshot 2026-12-23)

Snapshot: bolts-and-glitches @ `cd2ecc2`.

Each file starts with a line '===== FILE: <repo>/<path> ====='.

## File tree: bolts-and-glitches

```
.github/CODEOWNERS
.github/ISSUE_TEMPLATE/config.yml
.github/ISSUE_TEMPLATE/release-acceptance.yml
.github/ISSUE_TEMPLATE/request.yml
.github/ISSUE_TEMPLATE/task.yml
.github/pull_request_template.md
.github/workflows/board.yml
.github/workflows/checks.yml
.github/workflows/game.yml
.github/workflows/merge-gate.yml
.github/workflows/publish.yml
.gitignore
AGENTS.md
CLAUDE.md
README.md
STATUS.md
browser-checks/page.check.ts
browser-checks/serve.ts
docs/ClaudeInstructions.md
docs/FactoryRules.md
docs/Handover.md
docs/ProjectVision.md
docs/ReleaseChecks.md
docs/Roadmap.md
docs/profile.yaml
package-lock.json
package.json
reviews/README.md
scripts/build.mjs
scripts/publish-site.sh
skills/README.md
skills/THIRD_PARTY.md
skills/browser-game-testing.md
skills/ci-on-a-budget.md
skills/diagrams.md
skills/metrics-block.md
skills/plan-request.md
skills/stage-review.md
skills/systematic-debugging.md
skills/test-driven-development.md
skills/verification-before-completion.md
src/main.ts
src/no-tracking.test.ts
src/rules/game.test.ts
src/rules/game.ts
src/rules/glitches.test.ts
src/rules/glitches.ts
src/rules/maze.test.ts
src/rules/maze.ts
src/rules/rules-stay-pure.test.ts
src/rules/thousand-games.test.ts
src/screen/controls.ts
src/screen/draw.ts
src/screen/session.test.ts
src/screen/session.ts
src/screen/sound.test.ts
src/screen/sound.ts
src/screen/speed.test.ts
src/screen/speed.ts
src/screen/store.test.ts
src/screen/store.ts
src/screen/swipe.test.ts
src/screen/swipe.ts
tools/check_repo.py
tools/githooks/pre-commit
tools/githooks/pre_commit.py
tools/merge_check.py
tools/metrics.py
tools/review_bundle.py
tsconfig.build.json
tsconfig.json
web-holding/index.html
web/index.html
web/style.css
```

===== FILE: bolts-and-glitches/AGENTS.md =====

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

===== FILE: bolts-and-glitches/README.md =====

# Bolts & Glitches

A small robot collects bolts in a factory maze while four glitches chase it. A browser game for iPhone and Mac, with nothing to install and no sign-in. It is being built: it can be played from a clone of this repository, and `/test` on the address below is kept for test versions. No release is online yet. Vision: [docs/ProjectVision.md](docs/ProjectVision.md). Roadmap: [docs/Roadmap.md](docs/Roadmap.md).

It will open at `bolts.jpgaifactory.com`. The game stores the best score and the mute setting on your own device and sends nothing anywhere.

## Setup

Node 22.18 or newer. In a clone of this repository:

```sh
cd ~/Development/bolts-and-glitches
npm ci --ignore-scripts
git config core.hooksPath tools/githooks
```

The last line turns on the secret scan before each commit.

## Build and test

```sh
cd ~/Development/bolts-and-glitches
npm test
npm run build
```

`npm test` checks the types and runs the quick tests. `npm run build` writes the page to `dist/`. To play it, serve that folder and open http://localhost:8000:

```sh
cd ~/Development/bolts-and-glitches
python3 -m http.server -d dist 8000
```

The browser checks open the page in Chromium and in WebKit, the engine inside Safari. They need the browsers that match the pinned Playwright version, which its container brings:

```sh
cd ~/Development/bolts-and-glitches
docker run --rm -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.66.1-noble npm run browser-check
```

On a Mac, run `npm ci --ignore-scripts` inside that container first, because the installed tools differ per system.

## Machines

- Building and testing: any computer with Node. Claude uses its cloud workspace, and GitHub runs the same checks on every pull request.
- Swipe feel and speed: a real iPhone.

## Data

None.

## Secrets

`FACTORY_BOARD_TOKEN` (GitHub repository secret, for the Factory board). Nothing else.

## Working on it

Rules: [AGENTS.md](AGENTS.md) and [docs/FactoryRules.md](docs/FactoryRules.md). Claude instructions: [docs/ClaudeInstructions.md](docs/ClaudeInstructions.md). Status: [STATUS.md](STATUS.md). Handover: [docs/Handover.md](docs/Handover.md).

## Licence

No licence is given: you may read the code, but not reuse it. Three skill pages carry their own MIT licence ([skills/THIRD_PARTY.md](skills/THIRD_PARTY.md)).

===== FILE: bolts-and-glitches/STATUS.md =====

# STATUS

Updated 2026-12-23 by the builder. Every stage in order: [docs/Roadmap.md](docs/Roadmap.md).

## Overall status

On track: S2, the release, started on 23 December 2026, the first of the 7 days, on Juan's go. The release is due by 30 December.

## Phase

S2, the release ([#18](https://github.com/jpgquant/bolts-and-glitches/issues/18)). S2.1, tuning, is done and changed nothing in the game: Juan found the difficulty about right. S2.2, the checks, is done: everything passed in both browser types ([list](docs/ReleaseChecks.md)). S2.3, the ChatGPT review, is next. The test version is online at [bolts.jpgaifactory.com/test](https://bolts.jpgaifactory.com/test); no release is online.

## Priorities

- S2, the release: one outside review, then the final version online ([roadmap](docs/Roadmap.md)).

## Milestones

- 23 Dec: setup done; a holding page is online at [bolts.jpgaifactory.com](https://bolts.jpgaifactory.com).
- 23 Dec: S1.1 done, the rules without a screen ([#12](https://github.com/jpgquant/bolts-and-glitches/pull/12)).
- 23 Dec: S1.2 done, the glitches, battery and faster levels; the computer played 1,000 games ([#13](https://github.com/jpgquant/bolts-and-glitches/pull/13)).
- 23 Dec: S1.3 done, the screen, swipes, arrow keys and pause ([#14](https://github.com/jpgquant/bolts-and-glitches/pull/14)).
- 23 Dec: S1.4 done, sounds, mute and the saved best score ([#15](https://github.com/jpgquant/bolts-and-glitches/pull/15)).
- 23 Dec: S1.5 done, the test version is online with its frame rate ([#16](https://github.com/jpgquant/bolts-and-glitches/pull/16), [#9](https://github.com/jpgquant/bolts-and-glitches/issues/9)).
- 23 Dec: S1.6 done, Juan played it on his iPhone and Mac and accepted S1, three days ahead of plan ([#10](https://github.com/jpgquant/bolts-and-glitches/issues/10)).
- 23 Dec: S2.1 done, speed and difficulty stay as Juan played them ([#23](https://github.com/jpgquant/bolts-and-glitches/pull/23)).
- 23 Dec: S2.2 done, 7 of the 10 success lines are shown; the other 3 need Juan's devices ([list](docs/ReleaseChecks.md), [#20](https://github.com/jpgquant/bolts-and-glitches/issues/20)).
- S2 release: 30 December at the latest.

## Blockers

None.

## Risks

- The cloud is not an iPhone. Juan found swipes, sound and speed good on the test version; if S2 changes the game, those need his iPhone again.
- The 7 days fall in the holidays, and days away count. Juan is needed for about an hour in S2, by 30 December.

## Decisions needing Juan

- No decision, but a two-minute look from 24 December: is the best score still there on the iPhone and the Mac, and does the game open in both Safari and Chrome on the Mac?
- Yes to each later version put online (red). The yes of 23 December covered one test version, now used.

## Next action

Claude prepares S2.3, the ChatGPT review ([#21](https://github.com/jpgquant/bolts-and-glitches/issues/21)), in a new thread; Juan pastes one prompt.

===== FILE: bolts-and-glitches/docs/ClaudeInstructions.md =====

# Claude project instructions

The text pasted into the Bolts & Glitches Claude project's instructions (D-014). If it changes there, change it here in a `rules:` PR, and the other way round.

```text
You are a senior web game developer (TypeScript, HTML canvas) and test engineer, building Bolts & Glitches for Juan, and his technical adviser.
Source of truth: github.com/jpgquant/bolts-and-glitches (main).
Each thread starts by reading AGENTS.md, docs/FactoryRules.md, STATUS.md and the roadmap in that repo,
then only what the task needs and the skill in skills/ that covers it. Merge mode, models and red-tier paths
are there. The project chat cannot open the repo: when it needs repo facts it starts a read-only thread,
and project memory keeps a short summary.
The repo is public: never write a personal detail or a secret in its files, issues, pull requests or comments.
Putting any version online needs Juan's yes every time. The game never tracks players or sends data anywhere.
Do all GitHub work yourself (repos, settings, PRs); ask Juan only for what you truly cannot do, and try first.
Thread titles start with 🟪 Maze game.
Do not start a roadmap stage until Juan says so; when a step finishes or merges, tell Juan the next step
(always in a new thread, never in the current one; green: start it; amber: post the one-screen plan and wait for approval; red: ask first).
Talking to Juan: every reply opens with 1-2 plain-words lines on what we are doing and why; lead with
the answer; commands in a copyable code block with the cd; several steps = short overview first, then
one step per message, wait for "done"; every question uses the clickable choice card (decision card),
never a typed A/B list: one question per card, lettered options, recommendation marked, own-answer option,
clear on its own; say before a step that needs high effort, always
before triaging an outside review, and say when to go back to medium; never just agree: if a request looks wrong
(unrealistic, sunk cost, process before product, irreversible delete, unclear success test), say why and
recommend an alternative first, then follow Juan's decision; keep raising concerns if Juan does not engage.
```

First message, sent once by Juan in the project chat after the onboarding PRs merge:

```text
Hello. This is the new home for Bolts & Glitches (factory decision D-014). Please start one read-only thread
that reads AGENTS.md, docs/FactoryRules.md, STATUS.md, the roadmap and the handover page in the repo and saves to
project memory how I want you to work with me, where the roadmap stands and the open concerns. Then tell
me in a few lines what was saved and what the next roadmap step is. Do not start any stage or open a PR.
```

===== FILE: bolts-and-glitches/docs/FactoryRules.md =====

# Factory rules (copy)

The JPGAIFactory rules this product follows, so the repo works on its own (D-014). The master is JPGAIFactory `AGENTS.md`. Do not change this file here: a rule change comes as an update PR from the factory, which Juan merges. Copied from JPGAIFactory commit `cc3d71a69c` on 23 Dec 2026.

## This product

- Merge mode: `trusted` (section 4 below says what each allows).
- Red-tier paths and Code Review Rules: this repo's `AGENTS.md`.
- How Claude talks to Juan: `docs/ClaudeInstructions.md`, the text pasted into this product's Claude project.

## Roles

- Juan: product owner. Priorities, approvals, stage acceptance, and merges as section 4 says.
- Claude: builder. Plans, code, tests, PRs with the metrics block (time and extra spend).
- Codex: reviews every PR using `## Code Review Rules` in this repo's `AGENTS.md`.

<!-- shared-rules:start -->

## 3. Risk tiers

| Tier | Examples | Rule |
| --- | --- | --- |
| Green | Docs, tests, refactors, bug fixes and features inside an approved issue | Build it and open a PR |
| Amber | New dependency, interface or schema change, new tool, work outside the issue | One-screen plan first; Juan approves once |
| Red | Spending, credentials, permissions, deploys, merges outside a project's merge mode, repo settings; any path listed as red in a project profile or product `AGENTS.md` | Juan approves explicitly every time; add extra tests |

When unsure, use the higher tier. An approval covers the step it names, not later ones.

## 4. Hard limits

- Never place, route or simulate-then-send a live trading order. Never touch live account credentials or account IDs.
- Never put secrets in a repo: no keys, tokens, passwords, account numbers or licensed data. The pre-commit hook (`tools/githooks`) and CI scan for them; a hit is fixed, never bypassed.
- Never push to `main`. Work on a branch and open a PR.
- Protected files: `AGENTS.md`, `CLAUDE.md`, `docs/FactoryRules.md`, `docs/profile.yaml`, `skills/`, `reviewer/`, `.github/`, `tests/`, `tools/githooks/`, `tools/merge_check.py`, `tools/metrics.py`, `tools/check_repo.py`, `projects/*.yaml`. Never weaken CI, skip or delete a test, or change a protected file except in a PR whose title starts with `rules:`.
- Merges follow the project's `merge_mode` (D-014, D-027, D-031). `strict`: Juan merges every PR. `trusted`: Claude merges only when `tools/merge_check.py` passes on the head commit: required CI succeeded, Codex finished with no findings, not a draft, any PR labelled amber or touching a profile's amber path links Juan's own `Plan approved` comment. No profile means `strict`; a broken one always fails. A red, unsure-tier, protected-path or manual-gate PR also needs Juan's own PR comment `Approve <commit>`; a new push cancels it. GitHub Free cannot enforce the `merge-gate` status; Claude never merges while it is red. Claude merges by that commit and comments "Merged by Claude". A board column is never permission to merge.
- No spending, new accounts, new services or new permissions without a red-tier approval.
- A backtest or demo is never evidence of profitability, and nothing may say it is.
- One roadmap step per thread, with its own issue and PRs; start the next step in a new thread.

<!-- shared-rules:end -->

## How work flows

1. Issue with outcome, done-when and tier. Titles start with the stage or step label (`S2`, `S2.1`).
2. Plan first for amber and red; build on a branch, tests first where possible.
3. Run the checks and paste the real output before claiming anything works.
4. PR with the template and metrics block. `Closes #n` for the step issue (D-016). Draft while building; `@codex review` after new pushes. A PR that changes a protected file also gets a plain-words summary comment: short bullets per file group.
5. Merge per section 4. Claude notes each merge it makes in the thread at once; the weekly metrics issue lists them all. A PR that changes behaviour updates its docs and diagrams.
6. Each stage ends with an independent ChatGPT review, prepared by this product's own Claude project in `reviews/<stage>-<date>/` here with `skills/stage-review.md` and `tools/review_bundle.py` (D-018). Claude triages it at high effort, telling Juan first (D-019), then Juan accepts the stage.

===== FILE: bolts-and-glitches/docs/Handover.md =====

# Bolts & Glitches: handover

Current state, next step and decisions waiting for Juan: [STATUS.md](../STATUS.md).

## How the website is published

`publish` (Actions, Run workflow, from `main`) sets the whole site at once: the root shows a release tag or the holding page, and `/test` shows one commit from `main` or nothing. Every run needs Juan's yes first. To take a version offline, run it again without that version.

The address is set in the repository's Settings, Pages, not in a file. It needs one record where the domain is managed: `CNAME`, host `bolts`, answer `jpgquant.github.io`. If the game is ever retired, delete that record before Pages is turned off, so nobody else can claim the address.

## GitHub settings that no file shows

Set by Claude on 23 Dec 2026 with Juan's yes. Changing one is red.

- **Actions policy** `board and merge-gate events` (Settings, Actions, Policies). GitHub blocks the `pull_request_target` trigger in public repositories. This policy allows it for `board.yml` and `merge-gate.yml` only, which never run a pull request's code. Without it both fail to start on every pull request. If either file gets a new trigger, add it to the policy too.
- **Collaborators only** may open issues and pull requests (Settings, General, Features), so a stranger cannot start those two workflows with a pull request.
- **Pages** publishes from GitHub Actions, at `bolts.jpgaifactory.com`.

## Taking it over

What someone needs beyond a clone of the repo.

| Item | What to do | Notes for this product |
|---|---|---|
| Repo access | Add them as a collaborator, or they fork the repo | Public repo `jpgquant/bolts-and-glitches` |
| Data | None | The best score lives only on each player's device |
| Secrets | They create their own; never share Juan's | `FACTORY_BOARD_TOKEN` only |
| Board | Their own GitHub Project and `FACTORY_BOARD_TOKEN`, or remove `board.yml` | Juan's token has only the `project` scope, because this repo is public, and expires on 23 March 2027 |
| Codex review | They connect the repo in their own Codex settings | Reads `## Code Review Rules` in `AGENTS.md` |
| Claude | Their own Claude project with the text in `docs/ClaudeInstructions.md` | Memory does not move; the repo does |
| Stage reviews | `reviews/` in this repo (D-018) | `skills/stage-review.md` |
| Machines | Any computer with Node; an iPhone for the final checks | See README, Machines |
| Address | Their own domain, or the free `github.io` address | `bolts.jpgaifactory.com` belongs to Juan |

===== FILE: bolts-and-glitches/docs/ProjectVision.md =====

# Bolts & Glitches vision

One page, plain words. Juan approved it on 23 Dec 2026. Change it only with his approval, and date each change.

## Problem

The factory has built one product, a Mac app. One product does not prove the process can be repeated. This game tests it on a different kind of software. It does not solve an everyday problem for Juan, and he chose it knowing that.

## Audience

Juan, on his iPhone and his Mac, for a few minutes at a time. Anyone he sends the link to can also play. The game is not advertised.

## The game

The player steers the robot through one maze and collects every bolt. Four glitches chase it, each in its own way. A battery lets the robot turn on the glitches for a few seconds. Clearing the maze starts the next level, which is faster. The game ends when three lives are gone. The name, characters, maze and sounds are our own and copy no existing game.

## Success

The game is done when every box is ticked, shown by a test or by Juan playing it.

- [ ] It opens from a web address in Safari on the iPhone and in Safari and Chrome on the Mac, with nothing to install and no sign-in.
- [ ] Swipes steer the robot on the iPhone and arrow keys steer it on the Mac. It never passes through a wall.
- [ ] Every bolt can be reached, and collecting the last one starts a faster level, up to a top speed.
- [ ] A glitch that catches the robot costs one life. After three lost lives the game shows the score and offers a new game.
- [ ] After a battery, the robot can catch glitches for points for a few seconds.
- [ ] Pause and mute work, and the game pauses itself when the player leaves the page.
- [ ] The best score is still there after closing the page and reopening it the next day on the same device.
- [ ] The computer plays 1,000 full games without a crash or a stuck game.
- [ ] It runs at 50 frames a second or more on Juan's iPhone, with Low Power Mode off, so movement looks smooth.
- [ ] Juan plays one full game on each device, from start to game over.

### The factory test (D-026)

1. A GitHub release exists, and Juan closes its `Release acceptance` issue himself.
2. 7 calendar days or fewer (Auckland dates) from the first stage issue to that release. Days away count.
3. Juan steps in at most twice, and never to fix something the factory got wrong. Each step-in gets a `Step-in:` issue (D-035).
4. Time and extra spend are recorded. The target for extra spend is $0.

## Out of scope

- Shared score lists, accounts, player names and playing against others.
- More mazes, a maze editor, or a choice of characters.
- An App Store app, and testing on Android phones or iPads.
- Ads, payments, visitor tracking, or collecting any data about players.
- Promotion, or a page about the game on another website.

## Accepted limits

- Safari deletes a site's saved data after seven days of Safari use without a visit, so a best score can be lost.
- Best scores stay on each device; the iPhone and the Mac do not share them.
- "Fun" is not tested: speed and difficulty get one round of tuning after Juan's test.
- If time runs short, sound is dropped first. The date does not move.

===== FILE: bolts-and-glitches/docs/ReleaseChecks.md =====

# Release checks (S2.2)

Every success line of the [vision](ProjectVision.md) with its evidence, for the release and Juan's acceptance issue. Checked on 23 Dec 2026 (Auckland) on commit `65de54e`. If S2.3 changes the game, run these checks again and update this page.

## The runs

| Check | Result |
|---|---|
| `npm test`, type check and quick tests | 82 pass, 0 fail, 0 skipped |
| Browser checks in Chromium | 21 pass, 0 fail, 0 skipped |
| Browser checks in WebKit, the engine inside Safari | 21 pass, 0 fail, 0 skipped |
| Same game as Juan played | since `d4410df` only `STATUS.md` and `docs/Roadmap.md` changed, and all 13 built files equal the ones served at `/test` |

WebKit is not Safari itself, and the cloud is not an iPhone. "Juan" below means his answers after playing `d4410df` on both devices on 23 Dec ([#10](https://github.com/jpgquant/bolts-and-glitches/issues/10)).

## The success lines

✅ shown · 🟡 partly shown, Juan has the rest

| # | Success line, shortened | | Evidence | Still missing |
|---|---|---|---|---|
| 1 | Opens from a web address in Safari on the iPhone, and in Safari and Chrome on the Mac | 🟡 | Browser checks in both engines; Juan opened `/test` on both devices | Which Mac browser he used was not recorded: the Mac in both Safari and Chrome |
| 2 | Swipes and arrow keys steer; never through a wall | ✅ | Browser checks, "steer in every direction"; `game.test.ts`, "never enters a wall"; every step of the 1,000 games checks for walls; Juan: fine | None |
| 3 | Every bolt can be reached; the last one starts a faster level, up to a top speed | ✅ | `maze.test.ts`, "every bolt can be reached"; `game.test.ts`, "each level is faster, up to a top speed"; browser checks, "the last bolt starts the next level" | None |
| 4 | A catch costs one life; after three, the score and a new game | ✅ | Browser checks, "three lost lives end the game"; `game.test.ts`, "costs one life" | None |
| 5 | After a battery the robot catches glitches for points, for a few seconds | ✅ | `game.test.ts`, "during a battery" and "runs for its full time"; 1,317 catches in the 1,000 games | None |
| 6 | Pause and mute work; the game pauses itself when the player leaves | ✅ | Browser checks, "pause and go on", "pauses itself" and "mute silences the game"; Juan: mute fine | None |
| 7 | The best score is still there the next day on the same device | 🟡 | Browser checks, "still there after a reload"; Juan: best score fine on the day | Juan sees it again a day later, on the iPhone and the Mac |
| 8 | The computer plays 1,000 full games without a crash or a stuck game | ✅ | `thousand-games.test.ts`: 1,000 games, 237 levels cleared, highest level 5 | None |
| 9 | 50 frames a second or more on Juan's iPhone, Low Power Mode off | ✅ | Juan: 50 or more; still valid because the game is unchanged | None, unless the game changes |
| 10 | One full game on each device, start to game over | 🟡 | Juan played the test version on both devices | The released version, in S2.5 |

===== FILE: bolts-and-glitches/docs/Roadmap.md =====

# Bolts & Glitches roadmap

The whole plan on one page. Approved by Juan on 23 Dec 2026. Updated 23 Dec 2026; update it whenever a stage moves.

## The goal in two lines

A browser game for iPhone and Mac ([vision](ProjectVision.md)). The rules of the game come first, then the screen, then the release, within 7 days of the S1 issue opening.

## Naming (D-008)

Steps `S1.1`, one level only; numbers fixed once started. Status: ✅ done · 🔵 now · ⏭️ next · ⏳ later · ⛔ blocked; a done step is **verified** (PR, test report or Juan's result) or **unverified**. Titles start with the label; one issue per step, `Closes #n` (D-016).

## At a glance

```mermaid
flowchart LR
    S0("<b>Setup</b><br/>✅ done · 23 Dec") --> S1("<b>S1 A game Juan can play</b><br/>✅ done · 23 Dec") --> S2("<b>S2 Release</b><br/>🔵 now · 23 to 30 Dec<br/>ChatGPT gate review")
    class S0 done
    class S1 done
    class S2 core
    classDef done fill:#EEF6EE,stroke:#3E8E41,stroke-width:2px,color:#1F2328
    classDef core fill:#E8EDFC,stroke:#2F5BD8,stroke-width:2px,color:#1F2328
```

*Drawn from the roadmap Juan approved on 23 Dec 2026.*

| Stage | Name | Status | Days | Tier | Issue |
|---|---|---|---|---|---|
| S1 | A game Juan can play | ✅ verified | 1 | green, going online red | [#4](https://github.com/jpgquant/bolts-and-glitches/issues/4), steps #5 to #10 |
| S2 | Release | 🔵 now | 1 to 7 | red (release) | [#18](https://github.com/jpgquant/bolts-and-glitches/issues/18), steps #19 to #22 |

**Clock:** started on 23 Dec 2026 (Auckland), when the S1 issue opened. The release is due by 30 Dec 2026. Days away count.

**Gate reviews (D-010):** one ChatGPT review, in S2. The S1 review is waived because S1 handles no money, files or personal data (Juan, 23 Dec 2026).

## Stage by stage

### S1 A game Juan can play ✅

Done when: Juan has played a test version on his iPhone and his Mac, and accepts it on a card. Accepted on 23 Dec 2026 ([#10](https://github.com/jpgquant/bolts-and-glitches/issues/10)).

| Step | What | Day | Status | Who |
|---|---|---|---|---|
| S1.1 | Maze, robot, bolts, lives and score as tested rules, without a screen | 1 | ✅ verified ([#12](https://github.com/jpgquant/bolts-and-glitches/pull/12)) | Claude |
| S1.2 | Four glitches, the battery, faster levels, and the 1,000-game computer test | 2 | ✅ verified ([#13](https://github.com/jpgquant/bolts-and-glitches/pull/13)) | Claude |
| S1.3 | The screen: drawing, swipe and arrow keys, pause | 3 | ✅ verified ([#14](https://github.com/jpgquant/bolts-and-glitches/pull/14)) | Claude |
| S1.4 | Sounds, mute and saved best score | 4 | ✅ verified ([#15](https://github.com/jpgquant/bolts-and-glitches/pull/15)) | Claude |
| S1.5 | Put a test version online at `/test` | 4 | ✅ verified ([#16](https://github.com/jpgquant/bolts-and-glitches/pull/16), [#9](https://github.com/jpgquant/bolts-and-glitches/issues/9)) | Claude, red: Juan approves |
| S1.6 | Play the test version and accept S1 | 4 | ✅ verified ([#10](https://github.com/jpgquant/bolts-and-glitches/issues/10)) | Juan, about 10 minutes |

### S2 Release 🔵

Done when: every success line in the [vision](ProjectVision.md) is true and Juan has closed the acceptance issue.

| Step | What | Day | Status | Who |
|---|---|---|---|---|
| S2.1 | Tune speed and difficulty from Juan's test: he found it about right, so nothing changed | 1 | ✅ verified ([#23](https://github.com/jpgquant/bolts-and-glitches/pull/23)) | Claude |
| S2.2 | Automatic checks in both browser types, plus the speed check on Juan's iPhone | 1 | ✅ verified ([list](ReleaseChecks.md), [#20](https://github.com/jpgquant/bolts-and-glitches/issues/20)) | Claude; Juan's speed answer from S1.6 still counts |
| S2.3 | Independent ChatGPT review, and fixes for what it finds (`skills/stage-review.md`) | 6 | ⏭️ | Juan pastes one prompt, Claude fixes |
| S2.4 | GitHub release and final version online | 7 | ⏳ | Claude, red: Juan approves |
| S2.5 | One full game on each device, then close the acceptance issue | 7 | ⏳ | Juan, about 10 minutes |

## Later, not in this release

More mazes, a shared score list, other devices.

===== FILE: bolts-and-glitches/package.json =====

{
  "name": "bolts-and-glitches",
  "version": "0.0.0",
  "description": "A small robot maze game that runs in the browser",
  "private": true,
  "license": "UNLICENSED",
  "type": "module",
  "engines": {
    "node": ">=22.18"
  },
  "scripts": {
    "build": "node scripts/build.mjs",
    "test": "tsc -p tsconfig.json && node --test \"src/**/*.test.ts\"",
    "browser-check": "npm run build && node --test \"browser-checks/**/*.check.ts\""
  },
  "devDependencies": {
    "@types/node": "26.6.12",
    "playwright": "1.66.1",
    "typescript": "7.1.2"
  }
}

===== FILE: bolts-and-glitches/tsconfig.json =====

{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "types": ["node"],
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noUnusedLocals": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "rewriteRelativeImportExtensions": true,
    "noEmit": true
  },
  "include": ["src", "browser-checks"]
}

===== FILE: bolts-and-glitches/tsconfig.build.json =====

{
  "extends": "./tsconfig.json",
  "compilerOptions": { "noEmit": false, "outDir": "dist", "rootDir": "src", "types": [] },
  "include": ["src"],
  "exclude": ["src/**/*.test.ts"]
}

===== FILE: bolts-and-glitches/web/index.html =====

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <!-- The browser itself refuses anything this page tries to load from, or send to, another place. -->
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; media-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="robots" content="noindex">
  <title>Bolts &amp; Glitches</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <p>Score <b id="score">0</b></p>
    <p>Level <b id="level">1</b></p>
    <p>Lives <b id="lives">3</b></p>
    <button id="mute" type="button" aria-label="Mute" aria-pressed="false" title="Mute (M)">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 9h4l5-4v14l-5-4H3z"/>
        <path class="loud" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>
        <path class="silent" d="M16 9.5l5 5M21 9.5l-5 5"/>
      </svg>
    </button>
    <button id="pause" type="button" disabled>Pause</button>
  </header>
  <main id="stage">
    <canvas id="maze" role="img" aria-label="The maze"></canvas>
    <p id="status" role="status"></p>
    <p id="speed" hidden></p>
    <section id="panel" aria-labelledby="title" hidden>
      <h1 id="title">Bolts &amp; Glitches</h1>
      <p id="text"></p>
      <p id="best"></p>
      <button id="go" type="button">Play</button>
    </section>
    <noscript><p>This game needs JavaScript.</p></noscript>
  </main>
  <script type="module" src="main.js"></script>
</body>
</html>

===== FILE: bolts-and-glitches/web/style.css =====

:root { color-scheme: dark; }
* { box-sizing: border-box; }
/* The page never scrolls or zooms: every swipe steers the robot. */
html, body { height: 100%; overflow: hidden; overscroll-behavior: none; touch-action: none; }
body {
  margin: 0;
  height: 100dvh;
  padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
  display: flex;
  flex-direction: column;
  background: #12161c;
  color: #f2f4f7;
  font: 1rem/1.4 system-ui, sans-serif;
  -webkit-user-select: none;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}
[hidden] { display: none !important; }
header {
  width: 100%;
  max-width: 40rem;
  margin: 0 auto;
  padding: 0.25rem 0.75rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}
header p { margin: 0; color: #a9b4c0; }
header b { color: #f2f4f7; font-variant-numeric: tabular-nums; }
button {
  min-height: 2.75rem;
  padding: 0 1rem;
  border: 1px solid #5f7285;
  border-radius: 0.5rem;
  background: #222b35;
  color: inherit;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
#mute { width: 2.75rem; padding: 0; display: grid; place-items: center; }
#mute svg { width: 1.5rem; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
#mute[aria-pressed="true"] .loud, #mute[aria-pressed="false"] .silent { display: none; }
button:disabled { visibility: hidden; }
button:focus-visible { outline: 3px solid #4fd8eb; outline-offset: 2px; }
#stage { position: relative; flex: 1; min-height: 0; display: grid; place-items: center; }
#stage > * { grid-area: 1 / 1; }
#maze { position: absolute; inset: 0; margin: auto; }
#status {
  z-index: 1;
  margin: 0;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  background: #12161ce6;
  font-size: 1.25rem;
  font-weight: 600;
}
#status:empty { background: none; }
/* In the corner that the maze leaves free, so the maze is as large as without it. */
#speed {
  position: absolute;
  left: 0.75rem;
  bottom: 0.5rem;
  margin: 0;
  color: #a9b4c0;
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}
#panel {
  z-index: 2;
  width: min(20rem, 100% - 2rem);
  padding: 1.25rem;
  border: 1px solid #5f7285;
  border-radius: 0.75rem;
  background: #12161cf2;
  text-align: center;
}
#panel h1 { margin: 0; font-size: 1.5rem; }
#panel p { margin: 0.5rem 0 1rem; }
#panel #best { color: #d9b25f; font-weight: 600; }
#best:empty { display: none; }
#go { width: 100%; border-color: #58d68d; background: #58d68d; color: #12161c; }

===== FILE: bolts-and-glitches/web-holding/index.html =====

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>Bolts &amp; Glitches</title>
  <style>
    :root { color-scheme: dark; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #12161c; color: #f2f4f7; font-family: system-ui, sans-serif; text-align: center; }
  </style>
</head>
<body>
  <main>
    <h1>Bolts &amp; Glitches</h1>
    <p>Nothing to play here yet.</p>
  </main>
</body>
</html>

===== FILE: bolts-and-glitches/src/main.ts =====

// Entry point of the page: ties the controls, the game and the drawing together. The rules are in rules/.
import { MAZE } from "./rules/maze.ts";
import { listen } from "./screen/controls.ts";
import { painter } from "./screen/draw.ts";
import { canPause, go, newSession, pause, steer, tick, type Session } from "./screen/session.ts";
import { newSpeaker, soundOf } from "./screen/sound.ts";
import { newSpeedometer } from "./screen/speed.ts";
import { newStore, readBest, saveBest } from "./screen/store.ts";

function find<T extends Element>(selector: string, kind: new () => T): T {
  const found = document.querySelector(selector);
  if (!(found instanceof kind)) throw new Error(`the page has no ${selector}`);
  return found;
}

const page = {
  stage: find("#stage", HTMLElement),
  canvas: find("#maze", HTMLCanvasElement),
  score: find("#score", HTMLElement),
  level: find("#level", HTMLElement),
  lives: find("#lives", HTMLElement),
  status: find("#status", HTMLElement),
  panel: find("#panel", HTMLElement),
  title: find("#title", HTMLElement),
  text: find("#text", HTMLElement),
  best: find("#best", HTMLElement),
  go: find("#go", HTMLButtonElement),
  pause: find("#pause", HTMLButtonElement),
  mute: find("#mute", HTMLButtonElement),
  speed: find("#speed", HTMLElement),
};
const newSeed = (): number => Math.floor(Math.random() * 2 ** 32);
const paint = painter(page.canvas, MAZE, matchMedia("(prefers-reduced-motion: reduce)").matches);

const place = new URL(".", location.href).pathname;
const store = newStore(() => localStorage, place);
/** Only the test version shows how fast it draws; the released game does not. */
const speedometer = place.endsWith("/test/") ? newSpeedometer() : null;
let muted = store.read("muted") === "yes";
const speaker = newSpeaker(muted);

let session = newSession(newSeed());
let best = readBest(store);
/** Whether this game holds the best score. */
let record = false;
let label = "";
/** Milliseconds the page has run, without the pauses. */
let time = 0;

/** The words around the maze, changed only when they differ, so a normal frame leaves the page alone. */
function write(element: HTMLElement, text: string): void {
  if (element.textContent !== text) element.textContent = text;
}

function message({ scene, paused, game }: Session): string {
  if (paused) return "";
  if (scene === "cleared") return `Level ${game.level} cleared`;
  if (scene !== "caught") return "";
  if (game.lives === 0) return "Caught! No lives left";
  return `Caught! ${game.lives} ${game.lives === 1 ? "life" : "lives"} left`;
}

function panel({ scene, paused, game }: Session): { title: string; text: string; button: string } | null {
  if (paused) return { title: "Paused", text: "Swipe, or use the arrow keys, to steer.", button: "Go on" };
  if (scene === "start") {
    return {
      title: "Bolts & Glitches",
      text: "Collect every bolt and stay away from the glitches. A battery lets you turn them off for a few seconds. "
        + "Swipe, or use the arrow keys, to steer.",
      button: "Play",
    };
  }
  if (scene !== "over") return null;
  return { title: "Game over", text: `You scored ${game.score} points and reached level ${game.level}.`, button: "New game" };
}

function bestLine({ scene, paused }: Session): string {
  if (paused || best === 0) return "";
  return scene === "over" && record ? "New best score!" : `Best score: ${best}`;
}

function show(next: Session): void {
  const sound = soundOf(session, next);
  if (sound) speaker.play(sound);
  session = next;
  const { game } = session;
  if (game.score === 0) record = false;
  // Saved at once, so that a page closed in the middle of a game keeps it too.
  if (game.score > best) {
    best = saveBest(store, game.score);
    record = best === game.score;
  }
  write(page.score, String(game.score));
  write(page.level, String(game.level));
  write(page.lives, String(game.lives));
  write(page.status, message(session));
  page.pause.disabled = !canPause(session);
  const shown = panel(session);
  const button = shown?.button ?? "";
  if (button === label) return;
  label = button;
  page.panel.hidden = !shown;
  if (!shown) return;
  write(page.title, shown.title);
  write(page.text, shown.text);
  write(page.best, bestLine(session));
  write(page.go, shown.button);
  // So that Enter and the space bar press it.
  page.go.focus({ preventScroll: true });
}

function goOn(): void {
  speaker.wake();
  show(go(session, newSeed()));
}

function showMute(): void {
  page.mute.setAttribute("aria-pressed", String(muted));
}

function toggleMute(): void {
  muted = !muted;
  speaker.mute(muted);
  store.write("muted", muted ? "yes" : "no");
  showMute();
}

listen({
  steer: (direction) => show(steer(session, direction)),
  togglePause: () => (session.paused ? goOn() : show(pause(session))),
  toggleMute,
  leave: () => show(pause(session)),
});
page.go.addEventListener("click", goOn);
page.pause.addEventListener("click", () => show(pause(session)));
page.mute.addEventListener("click", toggleMute);

function showSpeed(rate: number | null): void {
  write(page.speed, rate === null ? "Measuring speed" : `${rate} frames a second`);
}

let density = 0;
function fit(): void {
  density = devicePixelRatio;
  paint.fit(page.stage.clientWidth, page.stage.clientHeight, density);
  paint.draw(session.shown, time);
}

let last: number | null = null;
function frame(now: number): void {
  const passed = last === null ? 0 : now - last;
  last = now;
  if (!session.paused) time += passed;
  if (speedometer && canPause(session)) showSpeed(speedometer.frame(passed));
  show(tick(session, passed));
  // The window can move to a screen with other pixels without changing its size.
  if (density !== devicePixelRatio) fit();
  else paint.draw(session.shown, time);
  requestAnimationFrame(frame);
}

showMute();
if (speedometer) {
  showSpeed(null);
  page.speed.hidden = false;
}
show(session);
new ResizeObserver(fit).observe(page.stage);
requestAnimationFrame(frame);

===== FILE: bolts-and-glitches/src/no-tracking.test.ts =====

// Product rule: the game never tracks players and never sends or loads anything elsewhere (AGENTS.md).
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const root = join(import.meta.dirname, "..");
const shipped = ["src", "web", "web-holding"]
  .flatMap((folder) => readdirSync(join(root, folder), { recursive: true, encoding: "utf8" })
    .map((name) => join(folder, name)))
  .filter((path) => /\.(ts|js|html|css|svg|json)$/.test(path) && !path.endsWith(".test.ts"));

// The SVG namespace is a name, not an address that gets loaded.
const OUTSIDE = /(?:https?:)?\/\/(?!www\.w3\.org\/2000\/svg)[a-z0-9-]+\.[a-z]{2,}/i;
const SENDS = /\b(?:fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource|RTCPeerConnection)\b/;

test("shipped files name no outside address and use nothing that sends data", () => {
  assert.ok(shipped.includes(join("src", "main.ts")) && shipped.includes(join("web", "index.html")));
  for (const path of shipped) {
    const text = readFileSync(join(root, path), "utf8");
    assert.doesNotMatch(text, OUTSIDE, path);
    assert.doesNotMatch(text, SENDS, path);
  }
});

test("the page tells the browser to block every outside connection", () => {
  const html = readFileSync(join(root, "web", "index.html"), "utf8");
  const policy = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1] ?? "";
  const rules = policy.split(";").map((rule) => rule.trim());
  assert.ok(rules.includes("default-src 'none'"));
  assert.ok(rules.includes("connect-src 'none'"));
  for (const rule of rules) assert.match(rule, /^[a-z-]+ '(?:none|self)'$/);
});

test("the check itself catches an outside address and a sending call", () => {
  assert.match('<script src="https://stats.example.com/a.js">', OUTSIDE);
  assert.match('<img src="//cdn.example.com/a.png">', OUTSIDE);
  assert.match("navigator.sendBeacon(url)", SENDS);
});

===== FILE: bolts-and-glitches/src/rules/game.test.ts =====

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BATTERY_MS, BOLT_POINTS, CATCH_POINTS, LIVES, loseLife, newGame, nextLevel, pace, step, TILES_PER_SECOND, type Game,
} from "./game.ts";
import type { Glitch } from "./glitches.ts";
import { DIRECTIONS, MAZE, neighbour, parseMaze, type Direction } from "./maze.ts";

const TILE_MS = 1000 / TILES_PER_SECOND;
const FRAME_MS = 1000 / 60;
/** Steps in whole tiles, plus a hair so rounding never leaves the robot just short of the tile. */
const tiles = (count: number): number => count * TILE_MS + 0.001;
const play = (game: Game, input: Direction | null, ms: number): Game => step(game, input, ms);

const ROOM = parseMaze([
  "#######",
  "#R....#",
  "#.###.#",
  "#.....#",
  "#######",
]);

/** Repeatable pseudo-random numbers for the tests, so a failure can be replayed from its seed. */
const randomFrom = (seed: number) => (): number => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};

test("a new game has three lives, no score, every bolt and a robot standing at the start", () => {
  const game = newGame();
  assert.equal(game.phase, "playing");
  assert.equal(game.lives, LIVES);
  assert.equal(LIVES, 3);
  assert.equal(game.score, 0);
  assert.deepEqual([...game.bolts], [...MAZE.bolts]);
  assert.deepEqual(game.robot.tile, MAZE.start);
  assert.deepEqual(step(game, null, 5000).robot.tile, MAZE.start);
});

test("the robot goes where it is steered and keeps going without more input", () => {
  let game = play(newGame(ROOM), "right", tiles(1));
  assert.deepEqual(game.robot.tile, { col: 2, row: 1 });
  game = play(game, null, tiles(2));
  assert.deepEqual(game.robot.tile, { col: 4, row: 1 });
});

test("the robot stops at a wall", () => {
  const game = play(newGame(ROOM), "right", tiles(50));
  assert.deepEqual(game.robot.tile, { col: 5, row: 1 });
  assert.equal(game.robot.progress, 0);
});

test("steering into a wall does not stop the robot, and the turn is taken where the wall ends", () => {
  let game = play(newGame(ROOM), "right", tiles(1));
  game = play(game, "down", tiles(1));
  assert.deepEqual(game.robot.tile, { col: 3, row: 1 });
  game = play(game, null, tiles(4));
  assert.deepEqual(game.robot.tile, { col: 5, row: 3 });
});

test("steering into a wall from a standstill does nothing", () => {
  const game = play(newGame(ROOM), "up", tiles(3));
  assert.deepEqual(game.robot.tile, { col: 1, row: 1 });
  assert.equal(game.robot.progress, 0);
});

test("the robot can turn back between two tiles", () => {
  let game = play(newGame(ROOM), "right", TILE_MS * 1.25);
  game = play(game, "left", TILE_MS * 0.5);
  assert.deepEqual(game.robot.tile, { col: 2, row: 1 });
  assert.equal(game.robot.heading, "left");
  assert.ok(Math.abs(game.robot.progress - 0.25) < 1e-6, `progress ${game.robot.progress}`);
});

test("the robot never enters a wall or jumps a tile, whatever the input", () => {
  for (let seed = 1; seed <= 50; seed++) {
    const random = randomFrom(seed);
    // Without glitches, so nothing but the robot's own moves can change its place.
    let game = newGame({ ...MAZE, glitches: [] });
    for (let frame = 0; frame < 2000 && game.phase === "playing"; frame++) {
      const input = random() < 0.2 ? DIRECTIONS[Math.floor(random() * 4)]! : null;
      const before = game.robot.tile;
      game = step(game, input, random() * 2 * FRAME_MS);
      const { tile, heading, progress } = game.robot;
      const where = `seed ${seed}, frame ${frame}`;
      assert.ok(MAZE.isOpen(tile), where);
      assert.ok(progress >= 0 && progress < 1, where);
      if (progress > 0) assert.ok(MAZE.isOpen(neighbour(tile, heading)), where);
      assert.ok(Math.abs(tile.col - before.col) + Math.abs(tile.row - before.row) <= 1, where);
    }
  }
});

test("one long step ends where many short ones do", () => {
  let short = step(newGame(), "left", 0);
  for (let ms = 0; ms < 900; ms++) short = step(short, null, 1);
  const long = step(newGame(), "left", 900);
  assert.deepEqual(short.robot.tile, long.robot.tile);
  assert.ok(Math.abs(short.robot.progress - long.robot.progress) < 1e-6);
  assert.deepEqual(short.bolts, long.bolts);
});

test("a bolt is collected once and scores once", () => {
  let game = play(newGame(ROOM), "right", tiles(2));
  assert.equal(game.score, 2 * BOLT_POINTS);
  assert.equal(game.bolts.size, ROOM.bolts.length - 2);
  game = play(game, "left", tiles(2));
  assert.equal(game.score, 2 * BOLT_POINTS);
});

test("collecting the last bolt ends the level, and the robot stops there", () => {
  const maze = parseMaze(["######", "#R..##", "######"]);
  let game = play(newGame(maze), "right", tiles(1));
  assert.equal(game.phase, "playing");
  game = play(game, null, tiles(1));
  assert.equal(game.phase, "level-cleared");
  assert.equal(game.score, 2 * BOLT_POINTS);
  assert.equal(game.bolts.size, 0);
  assert.equal(step(game, "left", 1000), game);
});

test("a lost life sends the robot back to the start and keeps the score and the bolts left", () => {
  const before = play(newGame(ROOM), "right", tiles(2.5));
  const after = loseLife(before);
  assert.equal(after.lives, 2);
  assert.equal(after.phase, "playing");
  assert.equal(after.score, before.score);
  assert.deepEqual(after.bolts, before.bolts);
  assert.deepEqual(step(after, null, 1000).robot.tile, ROOM.start);
});

test("losing the third life ends the game, and nothing moves or counts after that", () => {
  const second = loseLife(loseLife(play(newGame(ROOM), "right", tiles(2))));
  assert.equal(second.phase, "playing");
  const over = loseLife(second);
  assert.equal(over.phase, "game-over");
  assert.equal(over.lives, 0);
  assert.equal(over.score, 2 * BOLT_POINTS);
  assert.equal(step(over, "right", 1000), over);
  assert.equal(loseLife(over), over);
});

test("a step never changes the state it was given", () => {
  const game = newGame(ROOM);
  const copy = structuredClone({ ...game, maze: null });
  step(game, "right", tiles(3));
  assert.deepEqual({ ...game, maze: null }, copy);
});

test("a time step that is not a real length of time is refused", () => {
  for (const ms of [-1, NaN, Infinity]) assert.throws(() => step(newGame(), "right", ms), RangeError);
});

// Glitches, battery and levels. The tests below put the glitches exactly where the case needs them.

/** Two rows, so nothing else is near: the robot at (1,1) with bolts to its right. */
const HALL = parseMaze([
  "###########",
  "#R........#",
  "#.#######.#",
  "#+.T.B.G.D#",
  "###########",
]);
type Place = Partial<Glitch>;
/** Awake glitches at the given places; the ones not named stay switched off. */
const withGlitches = (game: Game, ...places: Place[]): Game =>
  ({ ...game, glitches: game.glitches.map((glitch, i) => (places[i] ? { ...glitch, wait: 0, ...places[i] } : { ...glitch, wait: 1e9 })) });
const at = (col: number, row = 1): Place => ({ tile: { col, row }, heading: "left", progress: 0 });
const TICK = FRAME_MS;

test("a glitch that touches the robot costs one life, and everyone starts again from their own place", () => {
  const before = withGlitches(play(newGame(HALL), "right", tiles(2)), at(4));
  const after = step(before, null, 200);
  assert.equal(after.lives, LIVES - 1);
  assert.equal(after.phase, "playing");
  assert.deepEqual(after.robot.tile, HALL.start);
  assert.deepEqual(after.glitches.map(({ tile }) => tile), HALL.glitches.map(({ start }) => start));
  assert.ok(after.glitches.every(({ wait }) => wait > 0));
  assert.deepEqual(after.bolts, before.bolts);
});

test("two glitches on one tile cost one life, not two", () => {
  const after = step(withGlitches(newGame(HALL), at(2), at(2)), null, 1000);
  assert.equal(after.lives, LIVES - 1);
});

test("a glitch and the robot driving at each other cannot pass through, even in one long step at top speed", () => {
  for (const gap of [3, 4, 5, 6, 7, 8]) {
    const game = withGlitches({ ...newGame(HALL), level: 50 }, at(gap));
    assert.equal(step(game, "right", 2000).lives, LIVES - 1, `gap ${gap}`);
  }
});

test("the third catch ends the game", () => {
  const over = step(withGlitches({ ...newGame(HALL), lives: 1 }, at(2)), null, 1000);
  assert.equal(over.phase, "game-over");
  assert.equal(over.lives, 0);
});

test("the last bolt and the last life in the same step: the bolt wins and the level is cleared", () => {
  const game = play({ ...newGame(HALL), lives: 1 }, "right", tiles(0.999));
  const last = HALL.index({ col: 2, row: 1 });
  const close = withGlitches({ ...game, bolts: new Set([last]) }, { ...at(2), progress: 0 });
  const nearly = { ...close, glitches: close.glitches.map((glitch, i) => (i === 0 ? { ...glitch, tile: { col: 2, row: 1 } } : glitch)) };
  const after = step(nearly, null, TICK);
  assert.equal(after.phase, "level-cleared");
  assert.equal(after.lives, 1);
  assert.equal(after.score, game.score + BOLT_POINTS);
});

test("a switched-off glitch can be driven through and wakes up only when the robot is off its tile", () => {
  const game = newGame(HALL);
  const off = { ...game, glitches: game.glitches.map((glitch) => ({ ...glitch, ...at(1), wait: 500 })) };
  const parked = step(off, null, 3000);
  assert.equal(parked.lives, LIVES);
  assert.ok(parked.glitches.every(({ wait }) => wait > 0));
});

test("glitches leave their places one after another", () => {
  const waits = newGame().glitches.map(({ wait }) => wait);
  assert.deepEqual(waits, [...waits].sort((a, b) => a - b));
  assert.equal(new Set(waits).size, 4);
});

const CHARGED = (): Game => ({ ...newGame(HALL), battery: BATTERY_MS });

test("a battery is used once, runs for its full time and then stops", () => {
  const maze = parseMaze(["#######", "#R+...#", "#######"]);
  const taken = play(newGame(maze), "right", tiles(1));
  assert.equal(taken.batteries.size, 0);
  assert.ok(taken.battery > BATTERY_MS - 50 && taken.battery <= BATTERY_MS);
  const later = step(taken, "left", BATTERY_MS - 100);
  assert.ok(later.battery > 0);
  assert.equal(step(later, null, 200).battery, 0);
});

test("taking a battery makes the awake glitches turn back", () => {
  const maze = parseMaze(["##########", "#R+.....T#", "##########"]);
  const before = withGlitches(play(newGame(maze), "right", tiles(0.98)), { ...at(7), progress: 0.5 });
  const after = step(before, null, TICK);
  assert.ok(after.battery > 0);
  assert.equal(after.glitches[0]!.heading, "right");
  assert.deepEqual(after.glitches[0]!.tile, { col: 6, row: 1 });
});

test("during a battery the robot catches glitches, each worth more, and they go back switched off", () => {
  const after = step(withGlitches(CHARGED(), at(1), at(1)), null, TICK);
  assert.equal(after.lives, LIVES);
  assert.equal(after.score, CATCH_POINTS * (1 + 2));
  for (const i of [0, 1]) {
    assert.deepEqual(after.glitches[i]!.tile, HALL.glitches[i]!.start);
    assert.ok(after.glitches[i]!.wait > 0);
  }
});

test("a battery taken while another runs starts the full time and the points again, and does not add up", () => {
  const maze = parseMaze(["########", "#R+...T#", "########"]);
  const running = withGlitches({ ...newGame(maze), battery: 3000, caught: 3 }, { ...at(6), heading: "right" });
  const again = step(play(running, "right", tiles(0.98)), null, TICK);
  assert.equal(again.batteries.size, 0);
  assert.ok(again.battery > BATTERY_MS - 50 && again.battery <= BATTERY_MS);
  assert.equal(again.caught, 0);
});

test("a glitch met in the same step as a battery is caught, not deadly", () => {
  const maze = parseMaze(["########", "#R+...T#", "########"]);
  const before = withGlitches(play(newGame(maze), "right", tiles(0.98)), {});
  const met = { ...before, glitches: before.glitches.map((glitch) => ({ ...glitch, ...at(2), progress: 0 })) };
  const after = step(met, null, TICK);
  assert.equal(after.lives, LIVES);
  assert.equal(after.score, before.score + CATCH_POINTS);
});

test("a glitch touching the robot after the battery has run out costs a life again", () => {
  const after = step(withGlitches({ ...CHARGED(), battery: 0 }, at(1)), null, TICK);
  assert.equal(after.lives, LIVES - 1);
});

test("a lost life ends the battery but not the level or the batteries already used", () => {
  const game: Game = { ...newGame(HALL), level: 3, battery: 1000, batteries: new Set() };
  const after = loseLife(game);
  assert.equal(after.battery, 0);
  assert.equal(after.level, 3);
  assert.equal(after.batteries.size, 0);
});

test("the next level is full again and keeps lives and score", () => {
  const cleared: Game =
    { ...newGame(HALL), phase: "level-cleared", bolts: new Set(), batteries: new Set(), lives: 2, score: 990, battery: 10 };
  const next = nextLevel(cleared);
  assert.equal(next.phase, "playing");
  assert.equal(next.level, 2);
  assert.equal(next.lives, 2);
  assert.equal(next.score, 990);
  assert.equal(next.battery, 0);
  assert.deepEqual([...next.bolts], [...HALL.bolts]);
  assert.deepEqual([...next.batteries], [...HALL.batteries]);
  assert.deepEqual(next.robot.tile, HALL.start);
});

test("only a cleared level leads to the next one", () => {
  const playing = newGame(HALL);
  assert.equal(nextLevel(playing), playing);
  const over: Game = { ...playing, phase: "game-over", lives: 0 };
  assert.equal(nextLevel(over), over);
});

test("each level is faster, up to a top speed", () => {
  assert.equal(pace(1), 1);
  let level = 1;
  while (pace(level + 1) > pace(level)) level++;
  assert.ok(level >= 4 && level <= 10, `top speed at level ${level}`);
  assert.equal(pace(1000), pace(level));
  const driven = (at: number): number => {
    const { robot } = step({ ...newGame(ROOM), level: at }, "right", 400);
    return robot.tile.col + robot.progress;
  };
  assert.ok(driven(2) > driven(1) && driven(level) > driven(2));
  const chased = (at: number): number => {
    const game = withGlitches({ ...newGame(HALL), level: at }, { tile: { col: 9, row: 1 }, heading: "left" });
    const { tile, progress } = step(game, null, 400).glitches[0]!;
    return 9 - tile.col + progress;
  };
  assert.ok(chased(2) > chased(1) && chased(level) > chased(2));
});

test("the robot is faster than a glitch, and a scared glitch is slower still", () => {
  const travelled = (battery: number): number => {
    const game = withGlitches({ ...newGame(HALL), battery }, { tile: { col: 9, row: 1 }, heading: "right" });
    let { glitches: [glitch] } = game;
    let steps = 0;
    let current = game;
    for (let ms = 0; ms < 1000; ms++) {
      current = step(current, null, 1);
      const next = current.glitches[0]!;
      steps += next.progress - glitch!.progress + (next.progress < glitch!.progress ? 1 : 0);
      glitch = next;
    }
    return steps;
  };
  assert.ok(travelled(0) < TILES_PER_SECOND);
  assert.ok(travelled(5000) < travelled(0));
});

===== FILE: bolts-and-glitches/src/rules/game.ts =====

// The rules of the game. A step takes the game, the player's input and the time passed, and returns the new game.
// Nothing here draws, reads a clock or picks random numbers, so tests can play whole games without a screen.
import { atStart, moveGlitch, scare, type Glitch } from "./glitches.ts";
import { MAZE, neighbour, opposite, turnBack, type Direction, type Maze, type Mover } from "./maze.ts";

export const LIVES = 3;
export const BOLT_POINTS = 10;
/** The first glitch caught on a battery; the second is worth twice this, the third three times, and so on. */
export const CATCH_POINTS = 100;
export const BATTERY_MS = 6000;
/** Speeds on level 1. `pace` makes them all faster on later levels. */
export const TILES_PER_SECOND = 6;
const GLITCH_TILES_PER_SECOND = 4.5;
const SCARED_TILES_PER_SECOND = 3;
const FASTER_EACH_LEVEL = 0.1;
const TOP_PACE = 1.5;
/** How long a caught glitch stays switched off. */
const CAUGHT_WAIT_MS = 4000;
/** The robot and a glitch touch when they are closer than this many tiles. */
const TOUCH = 0.6;
/** Longer steps are cut up. At top speed two movers close in by a third of a tile in this time, so none slips past. */
const SLICE_MS = 20;

export type Robot = Mover & {
  readonly moving: boolean;
  /** The last direction the player asked for; the robot turns that way at the first opening. */
  readonly wanted: Direction | null;
};

export type Game = {
  readonly maze: Maze;
  readonly phase: "playing" | "level-cleared" | "game-over";
  readonly level: number;
  readonly robot: Robot;
  readonly glitches: readonly Glitch[];
  /** Tile numbers of the bolts still to collect. */
  readonly bolts: ReadonlySet<number>;
  /** Tile numbers of the batteries still to use. */
  readonly batteries: ReadonlySet<number>;
  /** Milliseconds the running battery still lasts; 0 when none runs. While it runs, the robot catches the glitches. */
  readonly battery: number;
  /** Glitches caught on the running battery. */
  readonly caught: number;
  readonly lives: number;
  readonly score: number;
};

const robotAtStart = (maze: Maze): Robot =>
  ({ tile: maze.start, heading: "left", progress: 0, moving: false, wanted: null });

/** The same seed and the same input always give the same game. */
export const newGame = (maze: Maze = MAZE, seed = 1): Game => ({
  maze,
  phase: "playing",
  level: 1,
  robot: robotAtStart(maze),
  glitches: maze.glitches.map((glitch, place) => atStart(glitch, place, (seed + place) >>> 0)),
  bolts: new Set(maze.bolts),
  batteries: new Set(maze.batteries),
  battery: 0,
  caught: 0,
  lives: LIVES,
  score: 0,
});

/** How much faster than level 1 everything moves: a tenth more each level, up to the top speed. */
export const pace = (level: number): number => Math.min(1 + (level - 1) * FASTER_EACH_LEVEL, TOP_PACE);

const everyoneAtStart = (game: Game): Game => ({
  ...game,
  robot: robotAtStart(game.maze),
  glitches: game.glitches.map((glitch, place) => atStart(glitch, place, glitch.chance)),
  battery: 0,
  caught: 0,
});

/** Starts the level after a cleared one: a full maze, a faster pace, the same lives and score. */
export function nextLevel(game: Game): Game {
  if (game.phase !== "level-cleared") return game;
  const { maze, level } = game;
  return {
    ...everyoneAtStart(game),
    phase: "playing",
    level: level + 1,
    bolts: new Set(maze.bolts),
    batteries: new Set(maze.batteries),
  };
}

/** Takes one life. The bolts and batteries already collected stay collected. */
export function loseLife(game: Game): Game {
  if (game.phase !== "playing") return game;
  const lives = game.lives - 1;
  if (lives === 0) return { ...game, lives, phase: "game-over" };
  return { ...everyoneAtStart(game), lives };
}

/**
 * Moves the game on by `ms` milliseconds. `input` is a new direction from the player, or null for none.
 * A lost life ends the step early, so the screen can show it before anyone moves again.
 */
export function step(game: Game, input: Direction | null, ms: number): Game {
  if (!Number.isFinite(ms) || ms < 0) throw new RangeError(`not a length of time: ${ms} ms`);
  if (game.phase !== "playing") return game;
  let next: Game = input ? { ...game, robot: { ...game.robot, wanted: input } } : game;
  for (let left = ms; left > 0 && next.phase === "playing" && next.lives === game.lives; left -= SLICE_MS) {
    next = slice(next, Math.min(left, SLICE_MS));
  }
  return next;
}

/** The robot moves and collects first, so a last bolt or a battery reached in the same moment saves it. */
function slice(game: Game, ms: number): Game {
  const moved = moveRobot(game, ms);
  if (moved.phase !== "playing") return moved;
  const met = meet(moveGlitches(moved, ms));
  return met.battery > 0 ? { ...met, battery: Math.max(0, met.battery - ms) } : met;
}

function moveRobot(game: Game, ms: number): Game {
  let next = game;
  let distance = (ms / 1000) * TILES_PER_SECOND * pace(game.level);
  // One tile at a time, so the robot can neither jump a wall nor miss a bolt.
  while (distance > 0 && next.phase === "playing") {
    const robot = steer(next.robot, next.maze);
    const reached = robot.progress + distance;
    if (!robot.moving || reached < 1) {
      return { ...next, robot: robot.moving ? { ...robot, progress: reached } : robot };
    }
    distance = reached - 1;
    next = collect({ ...next, robot: { ...robot, tile: neighbour(robot.tile, robot.heading), progress: 0 } });
  }
  return next;
}

/** Turns happen on a tile; between two tiles the robot can only go on or turn back. */
function steer(robot: Robot, maze: Maze): Robot {
  const { tile, heading, progress, wanted } = robot;
  if (progress > 0) return wanted === opposite(heading) ? { ...robot, ...turnBack(robot) } : robot;
  if (wanted && maze.isOpen(neighbour(tile, wanted))) return { ...robot, heading: wanted, moving: true };
  return { ...robot, moving: robot.moving && maze.isOpen(neighbour(tile, heading)) };
}

const without = (tiles: ReadonlySet<number>, tile: number): ReadonlySet<number> => {
  const rest = new Set(tiles);
  rest.delete(tile);
  return rest;
};

function collect(game: Game): Game {
  const here = game.maze.index(game.robot.tile);
  if (game.batteries.has(here)) {
    // A battery that already runs starts again at its full time; the glitches are fleeing by then.
    const glitches = game.battery > 0 ? game.glitches : game.glitches.map(scare);
    return { ...game, glitches, batteries: without(game.batteries, here), battery: BATTERY_MS, caught: 0 };
  }
  if (!game.bolts.has(here)) return game;
  const bolts = without(game.bolts, here);
  return { ...game, bolts, score: game.score + BOLT_POINTS, phase: bolts.size === 0 ? "level-cleared" : "playing" };
}

function moveGlitches(game: Game, ms: number): Game {
  const { maze, robot, battery, level } = game;
  const scared = battery > 0;
  const tilesPerMs = ((scared ? SCARED_TILES_PER_SECOND : GLITCH_TILES_PER_SECOND) * pace(level)) / 1000;
  const glitches = game.glitches.map((glitch) => {
    if (glitch.wait > ms) return { ...glitch, wait: glitch.wait - ms };
    // It never switches on underneath the robot.
    if (glitch.wait > 0 && touching(glitch, robot)) return glitch;
    return moveGlitch({ ...glitch, wait: 0 }, robot, maze, (ms - glitch.wait) * tilesPerMs, scared);
  });
  return { ...game, glitches };
}

/** Where the robot meets a glitch: on a battery it catches every one it touches, otherwise it loses one life. */
function meet(game: Game): Game {
  const met = (glitch: Glitch): boolean => glitch.wait === 0 && touching(glitch, game.robot);
  if (!game.glitches.some(met)) return game;
  if (game.battery === 0) return loseLife(game);
  let { caught, score } = game;
  const glitches = game.glitches.map((glitch, place) => {
    if (!met(glitch)) return glitch;
    caught++;
    score += CATCH_POINTS * caught;
    return { ...atStart(glitch, place, glitch.chance), wait: CAUGHT_WAIT_MS };
  });
  return { ...game, glitches, caught, score };
}

/** Where a mover is, in tiles, with the part of the way it has gone. */
export function positionOf({ tile, heading, progress }: Mover): { col: number; row: number } {
  const next = neighbour(tile, heading);
  return { col: tile.col + (next.col - tile.col) * progress, row: tile.row + (next.row - tile.row) * progress };
}

function touching(a: Mover, b: Mover): boolean {
  const [here, there] = [positionOf(a), positionOf(b)];
  return Math.hypot(here.col - there.col, here.row - there.row) < TOUCH;
}

===== FILE: bolts-and-glitches/src/rules/glitches.test.ts =====

import assert from "node:assert/strict";
import { test } from "node:test";
import { atStart, chooseHeading, moveGlitch, type Glitch } from "./glitches.ts";
import { neighbour, parseMaze, type Direction, type GlitchKind, type Maze, type Mover, type Tile } from "./maze.ts";

// A ring with one bar across the middle: junctions at (4,1) and (4,5).
const RING = parseMaze([
  "#########",
  "#.......#",
  "#.##.##.#",
  "#.##.##.#",
  "#.##.##.#",
  "#...R...#",
  "#########",
]);
const glitch = (kind: GlitchKind, tile: Tile, heading: Direction, start: Tile = tile): Glitch =>
  ({ ...atStart({ kind, start }, 0, 1), tile, heading });
const robotAt = (tile: Tile, heading: Direction = "left"): Mover => ({ tile, heading, progress: 0 });
/** Walks a glitch tile by tile while the robot stands still, and returns the tiles it entered. */
function walk(from: Glitch, robot: Mover, maze: Maze, steps: number, scared = false): Tile[] {
  const tiles: Tile[] = [];
  for (let current = from; tiles.length < steps; tiles.push(current.tile)) {
    current = moveGlitch(current, robot, maze, 1, scared);
  }
  return tiles;
}

test("the tracker takes the shortest way to the robot", () => {
  const tracker = glitch("tracker", { col: 4, row: 1 }, "right");
  assert.equal(chooseHeading(tracker, robotAt({ col: 4, row: 4 }), RING, false).heading, "down");
  assert.equal(chooseHeading(tracker, robotAt({ col: 7, row: 2 }), RING, false).heading, "right");
});

test("the blocker cuts the robot off at the end of its corridor while the tracker follows behind", () => {
  const maze = parseMaze([
    "#########",
    "#.R.....#",
    "#.#####.#",
    "#.......#",
    "###.#####",
    "#########",
  ]);
  const robot = robotAt({ col: 2, row: 1 }, "right");
  const at = { col: 3, row: 3 };
  assert.equal(chooseHeading(glitch("tracker", at, "up"), robot, maze, false).heading, "left");
  assert.equal(chooseHeading(glitch("blocker", at, "up"), robot, maze, false).heading, "right");
});

test("the blocker goes for the robot itself once it holds the junction", () => {
  const blocker = glitch("blocker", { col: 4, row: 5 }, "down");
  assert.equal(chooseHeading(blocker, robotAt({ col: 2, row: 5 }, "right"), RING, false).heading, "left");
});

test("the guard chases a robot that comes close and otherwise returns to its own place", () => {
  const maze = parseMaze([
    "####################",
    "#..................#",
    "#.##.#############.#",
    "#R.................#",
    "####################",
  ]);
  const home = { col: 1, row: 1 };
  const guard = glitch("guard", { col: 4, row: 1 }, "up", home);
  assert.equal(chooseHeading(guard, robotAt({ col: 11, row: 1 }), maze, false).heading, "right");
  assert.equal(chooseHeading(guard, robotAt({ col: 18, row: 2 }), maze, false).heading, "left");
  const seen = walk(guard, robotAt({ col: 18, row: 2 }), maze, 40);
  assert.ok(seen.filter((tile) => tile.col === home.col && tile.row === home.row).length > 1, "it stays around its place");
});

test("the drifter wanders by chance, the same way for the same seed, until it sees the robot", () => {
  const hidden = robotAt({ col: 1, row: 3 });
  const chosen = new Set<Direction>();
  for (let seed = 1; seed <= 40; seed++) {
    const drifter = { ...atStart({ kind: "drifter", start: { col: 4, row: 1 } }, 0, seed), heading: "right" as const };
    const choice = chooseHeading(drifter, hidden, RING, false);
    assert.deepEqual(chooseHeading(drifter, hidden, RING, false), choice);
    chosen.add(choice.heading);
    const seen = robotAt({ col: 4, row: 4 });
    assert.equal(chooseHeading(drifter, seen, RING, false).heading, "down", `seed ${seed}`);
  }
  assert.deepEqual([...chosen].sort(), ["down", "right"]);
});

test("a glitch turns back only at a dead end", () => {
  const corridor = parseMaze(["######", "#R...#", "######"]);
  const going = glitch("tracker", { col: 3, row: 1 }, "right");
  assert.deepEqual(walk(going, robotAt({ col: 1, row: 1 }), corridor, 3).map(({ col }) => col), [4, 3, 2]);
});

test("a scared glitch takes the way that leads furthest from the robot", () => {
  const robot = robotAt({ col: 4, row: 4 });
  for (const kind of ["tracker", "blocker", "guard", "drifter"] as const) {
    const { heading } = chooseHeading(glitch(kind, { col: 4, row: 1 }, "right"), robot, RING, true);
    assert.equal(heading, "right", kind);
  }
});

test("a glitch walks from tile to tile and never enters a wall", () => {
  let current = glitch("drifter", { col: 1, row: 1 }, "left");
  for (let step = 0; step < 2000; step++) {
    current = moveGlitch(current, robotAt({ col: 7, row: 5 }), RING, 0.15, step % 200 > 150);
    assert.ok(RING.isOpen(current.tile) && current.progress >= 0 && current.progress < 1);
    if (current.progress > 0) assert.ok(RING.isOpen(neighbour(current.tile, current.heading)));
  }
});

===== FILE: bolts-and-glitches/src/rules/glitches.ts =====

// The four glitches: where each one wants to go, and how it moves. Like game.ts, nothing here draws or reads a clock.
import {
  DIRECTIONS, neighbour, opposite, sameTile, turnBack,
  type Direction, type GlitchKind, type GlitchStart, type Maze, type Mover, type Tile,
} from "./maze.ts";

/** The guard chases a robot that is at most this many tiles away through the corridors. */
const GUARD_REACH = 8;
const FIRST_WAIT_MS = 1000;
const NEXT_WAIT_MS = 2000;

export type Glitch = Mover & {
  readonly kind: GlitchKind;
  readonly start: Tile;
  /** Milliseconds until it switches on. Until then it stands still, catches nobody and cannot be caught. */
  readonly wait: number;
  /** Its own source of chance, counted up at every use, so the same seed always plays the same game. */
  readonly chance: number;
};

/** The glitch in its own place; the first of them leaves after a second, each other one two seconds later. */
export const atStart = ({ kind, start }: GlitchStart, place: number, chance: number): Glitch =>
  ({ kind, start, chance, tile: start, heading: "left", progress: 0, wait: FIRST_WAIT_MS + place * NEXT_WAIT_MS });

/** Moves an awake glitch `distance` tiles. */
export function moveGlitch(glitch: Glitch, robot: Mover, maze: Maze, distance: number, scared: boolean): Glitch {
  let next = glitch;
  for (let left = distance; left > 0;) {
    if (next.progress === 0) next = chooseHeading(next, robot, maze, scared);
    const reached = next.progress + left;
    if (reached < 1) return { ...next, progress: reached };
    left = reached - 1;
    next = { ...next, tile: neighbour(next.tile, next.heading), progress: 0 };
  }
  return next;
}

/** On a tile, a glitch picks its way on; it turns back only at a dead end. */
export function chooseHeading(glitch: Glitch, robot: Mover, maze: Maze, scared: boolean): Glitch {
  const open = DIRECTIONS.filter((direction) => maze.isOpen(neighbour(glitch.tile, direction)));
  const onward = open.filter((direction) => direction !== opposite(glitch.heading));
  const ways = onward.length > 0 ? onward : open;
  if (ways.length === 1) return { ...glitch, heading: ways[0]! };
  if (scared) return { ...glitch, heading: best(ways, (way) => -maze.distance(neighbour(glitch.tile, way), robot.tile)) };
  const goal = goalOf(glitch, robot, maze, ways);
  if (goal) return { ...glitch, heading: best(ways, (way) => maze.distance(neighbour(glitch.tile, way), goal)) };
  return { ...glitch, chance: (glitch.chance + 1) >>> 0, heading: ways[scramble(glitch.chance) % ways.length]! };
}

/** The tile a glitch heads for, or null when it leaves its way to chance. */
function goalOf({ kind, tile, start }: Glitch, robot: Mover, maze: Maze, ways: readonly Direction[]): Tile | null {
  switch (kind) {
    case "tracker":
      return robot.tile;
    case "blocker": {
      const ahead = junctionAhead(robot, maze);
      return sameTile(ahead, tile) ? robot.tile : ahead;
    }
    case "guard":
      return maze.distance(tile, robot.tile) <= GUARD_REACH ? robot.tile : start;
    case "drifter":
      return ways.some((way) => sees(tile, way, robot.tile, maze)) ? robot.tile : null;
  }
}

/** The first tile straight ahead of the robot where it has to choose or turn. */
function junctionAhead({ tile, heading }: Mover, maze: Maze): Tile {
  let ahead = tile;
  for (let next = neighbour(ahead, heading); maze.isOpen(next); next = neighbour(ahead, heading)) {
    ahead = next;
    if (DIRECTIONS.filter((direction) => maze.isOpen(neighbour(ahead, direction))).length > 2) break;
  }
  return ahead;
}

function sees(from: Tile, way: Direction, target: Tile, maze: Maze): boolean {
  for (let tile = neighbour(from, way); maze.isOpen(tile); tile = neighbour(tile, way)) {
    if (sameTile(tile, target)) return true;
  }
  return false;
}

/** The way with the lowest cost; the first one when they are equal. */
const best = (ways: readonly Direction[], cost: (way: Direction) => number): Direction =>
  ways.reduce((lowest, way) => (cost(way) < cost(lowest) ? way : lowest));

/** Turns a counter into an unpredictable number, so that neighbouring seeds do not play alike. */
function scramble(count: number): number {
  let mixed = Math.imul(count ^ (count >>> 16), 0x45d9f3b);
  mixed = Math.imul(mixed ^ (mixed >>> 16), 0x45d9f3b);
  return (mixed ^ (mixed >>> 16)) >>> 0;
}

/** An awake glitch turns round when a battery starts. */
export const scare = (glitch: Glitch): Glitch => (glitch.wait > 0 ? glitch : { ...glitch, ...turnBack(glitch) });

===== FILE: bolts-and-glitches/src/rules/maze.test.ts =====

import assert from "node:assert/strict";
import { test } from "node:test";
import { DIRECTIONS, MAZE, neighbour, parseMaze, type Tile } from "./maze.ts";

const exits = (from: Tile): Tile[] =>
  DIRECTIONS.map((direction) => neighbour(from, direction)).filter((tile) => MAZE.isOpen(tile));
const openTiles = (): Tile[] => {
  const tiles: Tile[] = [];
  for (let row = 0; row < MAZE.rows; row++) {
    for (let col = 0; col < MAZE.cols; col++) if (MAZE.isOpen({ col, row })) tiles.push({ col, row });
  }
  return tiles;
};

test("every bolt can be reached from the robot's start", () => {
  const seen = new Set([MAZE.index(MAZE.start)]);
  const queue = [MAZE.start];
  for (let tile = queue.pop(); tile; tile = queue.pop()) {
    for (const next of exits(tile)) {
      if (!seen.has(MAZE.index(next))) {
        seen.add(MAZE.index(next));
        queue.push(next);
      }
    }
  }
  assert.ok(MAZE.bolts.length > 100);
  assert.deepEqual(MAZE.bolts.filter((bolt) => !seen.has(bolt)), []);
});

test("no tile outside the maze is open", () => {
  for (const tile of [{ col: -1, row: 1 }, { col: MAZE.cols, row: 1 }, { col: 1, row: -1 }, { col: 1, row: MAZE.rows }]) {
    assert.equal(MAZE.isOpen(tile), false);
  }
});

test("the outer edge is wall all the way round", () => {
  for (const { col, row } of openTiles()) {
    assert.ok(col > 0 && row > 0 && col < MAZE.cols - 1 && row < MAZE.rows - 1, `open edge at ${col},${row}`);
  }
});

test("the maze has no dead end where a glitch could trap the robot", () => {
  assert.deepEqual(openTiles().filter((tile) => exits(tile).length < 2), []);
});

test("corridors are one tile wide", () => {
  for (const { col, row } of openTiles()) {
    const block = [{ col: col + 1, row }, { col, row: row + 1 }, { col: col + 1, row: row + 1 }];
    assert.ok(!block.every(MAZE.isOpen), `open square at ${col},${row}`);
  }
});

test("a drawing that is not a maze is refused", () => {
  assert.throws(() => parseMaze(["###", "#R#", "##"]), /same width/);
  assert.throws(() => parseMaze(["####", "#Rx#", "####"]), /unknown sign/);
  assert.throws(() => parseMaze(["###", "#.#", "###"]), /one robot/);
  assert.throws(() => parseMaze(["####", "#RR#", "####"]), /one robot/);
  assert.throws(() => parseMaze(["###", "#R#", "###"]), /no bolts/);
});

test("the maze holds four different glitches, far from the robot and from each other, and four batteries", () => {
  assert.deepEqual(MAZE.glitches.map(({ kind }) => kind).sort(), ["blocker", "drifter", "guard", "tracker"]);
  assert.equal(new Set(MAZE.batteries).size, 4);
  const starts = MAZE.glitches.map(({ start }) => start);
  for (const start of starts) {
    assert.ok(MAZE.distance(start, MAZE.start) >= 10, `glitch at ${start.col},${start.row}`);
    for (const other of starts) if (other !== start) assert.ok(MAZE.distance(start, other) >= 10);
  }
});

test("the distance between two tiles is the number of steps through the corridors", () => {
  const maze = parseMaze(["#####", "#R..#", "#.#.#", "#.#.#", "###.#", "#.###", "#####"]);
  const at = (col: number, row: number): Tile => ({ col, row });
  assert.equal(maze.distance(at(1, 1), at(1, 1)), 0);
  assert.equal(maze.distance(at(1, 3), at(3, 3)), 6);
  assert.equal(maze.distance(at(3, 3), at(1, 3)), 6);
  assert.equal(maze.distance(at(1, 1), at(1, 5)), Infinity);
});

===== FILE: bolts-and-glitches/src/rules/maze.ts =====

// The factory maze: our own drawing, and the questions the rules ask about it.

export type Direction = "up" | "right" | "down" | "left";
export type Tile = { readonly col: number; readonly row: number };

/** Something that moves through the corridors. */
export type Mover = {
  /** The tile it stands on, or the one it is leaving while `progress` is above 0. */
  readonly tile: Tile;
  readonly heading: Direction;
  /** How far it is towards the next tile in its heading: 0 up to, but not including, 1. */
  readonly progress: number;
};

export type GlitchKind = "tracker" | "blocker" | "guard" | "drifter";
export type GlitchStart = { readonly kind: GlitchKind; readonly start: Tile };

export type Maze = {
  readonly cols: number;
  readonly rows: number;
  readonly start: Tile;
  /** Tile numbers (see `index`) that hold a bolt when a level starts. */
  readonly bolts: readonly number[];
  /** Tile numbers that hold a battery when a level starts. */
  readonly batteries: readonly number[];
  readonly glitches: readonly GlitchStart[];
  readonly index: (tile: Tile) => number;
  readonly isOpen: (tile: Tile) => boolean;
  /** Steps through the corridors from one tile to another; Infinity when there is no way. */
  readonly distance: (from: Tile, to: Tile) => number;
};

export const DIRECTIONS: readonly Direction[] = ["up", "right", "down", "left"];

const STEPS: Record<Direction, Tile> = {
  up: { col: 0, row: -1 },
  right: { col: 1, row: 0 },
  down: { col: 0, row: 1 },
  left: { col: -1, row: 0 },
};

export const neighbour = (tile: Tile, direction: Direction): Tile =>
  ({ col: tile.col + STEPS[direction].col, row: tile.row + STEPS[direction].row });

export const opposite = (direction: Direction): Direction =>
  DIRECTIONS[(DIRECTIONS.indexOf(direction) + 2) % DIRECTIONS.length]!;

export const sameTile = (a: Tile, b: Tile): boolean => a.col === b.col && a.row === b.row;

/** Turns round on the spot, also between two tiles. */
export const turnBack = ({ tile, heading, progress }: Mover): Mover => progress > 0
  ? { tile: neighbour(tile, heading), heading: opposite(heading), progress: 1 - progress }
  : { tile, heading: opposite(heading), progress };

const GLITCH_SIGNS: Readonly<Record<string, GlitchKind>> = { T: "tracker", B: "blocker", G: "guard", D: "drifter" };

/**
 * Signs: `#` wall, `.` bolt, `+` battery, `R` the robot's start; `T`, `B`, `G` and `D` the starts of the tracker,
 * blocker, guard and drifter. Everything outside the drawing is wall.
 */
export function parseMaze(drawing: readonly string[]): Maze {
  const rows = drawing.length;
  const cols = drawing[0]?.length ?? 0;
  const index = ({ col, row }: Tile): number => row * cols + col;
  const starts: Tile[] = [];
  const bolts: number[] = [];
  const batteries: number[] = [];
  const glitches: GlitchStart[] = [];
  drawing.forEach((line, row) => {
    if (line.length !== cols) throw new Error(`maze row ${row} does not have the same width as the first`);
    [...line].forEach((sign, col) => {
      if (sign === "R") starts.push({ col, row });
      else if (sign === ".") bolts.push(index({ col, row }));
      else if (sign === "+") batteries.push(index({ col, row }));
      else if (GLITCH_SIGNS[sign]) glitches.push({ kind: GLITCH_SIGNS[sign], start: { col, row } });
      else if (sign !== "#") throw new Error(`unknown sign ${sign} in maze row ${row}`);
    });
  });
  const [start, ...others] = starts;
  if (!start || others.length > 0) throw new Error("a maze needs exactly one robot start");
  if (bolts.length === 0) throw new Error("a maze with no bolts can never be cleared");
  const isOpen = ({ col, row }: Tile): boolean => (drawing[row]?.[col] ?? "#") !== "#";
  // One table of steps per goal, worked out the first time someone asks for it.
  const tables = new Map<number, readonly number[]>();
  const distance = (from: Tile, to: Tile): number => {
    let table = tables.get(index(to));
    if (!table) tables.set(index(to), (table = stepsTo(to)));
    return table[index(from)] ?? Infinity;
  };
  function stepsTo(goal: Tile): readonly number[] {
    const steps = new Array<number>(cols * rows).fill(Infinity);
    steps[index(goal)] = 0;
    const queue = [goal];
    for (const tile of queue) {
      for (const direction of DIRECTIONS) {
        const next = neighbour(tile, direction);
        if (!isOpen(next) || steps[index(next)] !== Infinity) continue;
        steps[index(next)] = steps[index(tile)]! + 1;
        queue.push(next);
      }
    }
    return steps;
  }
  return { cols, rows, start, bolts, batteries, glitches, index, isOpen, distance };
}

// Taller than wide, so it fills an iPhone held upright.
export const MAZE = parseMaze([
  "#################",
  "#T.....+....#..B#",
  "#.###.#####.#.#.#",
  "#.#...#...#...#.#",
  "#.#.###.#.###.#.#",
  "#...#...#.....#.#",
  "#.#.#.#####.###.#",
  "#...#.....#.....#",
  "#.#####.#.###.#.#",
  "#.....#.#...#.#.#",
  "#.###.#.###.#.#.#",
  "#.#.....#...#+..#",
  "#.#.###.#.###.#.#",
  "#..+#.......#...#",
  "###.#.###.#.#.#.#",
  "#...#...#.....#.#",
  "#.#.###.###.#.#.#",
  "#.#...#..R..#..D#",
  "#.###.###.###.#.#",
  "#...#...#...#...#",
  "#.#.#.#.###.###.#",
  "#G........+.....#",
  "#################",
]);

===== FILE: bolts-and-glitches/src/rules/rules-stay-pure.test.ts =====

// Product rule: the game rules never read the page, a clock or random numbers directly (AGENTS.md).
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const files = readdirSync(import.meta.dirname).filter((name) => name.endsWith(".ts") && !name.endsWith(".test.ts"));
const OUTSIDE = /\b(?:document|window|globalThis|self|navigator|localStorage|Date|performance|crypto|process|Math\.random|setTimeout|setInterval|requestAnimationFrame)\b/;
const IMPORTS = /\bfrom\s+"([^"]+)"|\bimport\s*\(?\s*"([^"]+)"/g;

test("rule files read no page, clock or random numbers", () => {
  assert.ok(files.includes("game.ts") && files.includes("maze.ts"));
  for (const name of files) assert.doesNotMatch(readFileSync(join(import.meta.dirname, name), "utf8"), OUTSIDE, name);
});

test("rule files import only other rule files", () => {
  for (const name of files) {
    for (const [, from, direct] of readFileSync(join(import.meta.dirname, name), "utf8").matchAll(IMPORTS)) {
      assert.match(from ?? direct ?? "", /^\.\/[a-z-]+\.ts$/, name);
    }
  }
});

test("the check itself catches a clock, the page and random numbers", () => {
  for (const line of ["Date.now()", "document.body", "Math.random()", "performance.now()"]) assert.match(line, OUTSIDE);
});

===== FILE: bolts-and-glitches/src/rules/thousand-games.test.ts =====

// The computer plays 1,000 full games. A failure prints its seed; replay one with `playGame(seed)`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { LIVES, newGame, nextLevel, step, type Game } from "./game.ts";
import { DIRECTIONS, MAZE, neighbour, type Direction, type Tile } from "./maze.ts";

const GAMES = 1000;
/** Far past the level where the speed stops rising. */
const TOP_LEVEL = 20;
const FRAME_MS = 1000 / 60;
/** Two minutes in which nothing is collected, caught or lost is a stuck game. */
const STUCK_FRAMES = 2 * 60 * 60;
/** No player here is good enough to last an hour, so a longer game has stopped being dangerous. */
const ENDLESS_FRAMES = 60 * 60 * 60;

/** Repeatable pseudo-random numbers (mulberry32); seeds next to each other give very different ones. */
const randomFrom = (seed: number) => (): number => {
  seed = (seed + 0x6d2b79f5) | 0;
  let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
  return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
};

/**
 * A player that goes to the nearest bolt, battery or scared glitch it can reach before a glitch gets there, and
 * otherwise to the tile with the most room. `care` from 0 to 1 is how often it thinks; the rest of the time it guesses.
 */
function choose(game: Game, care: number, random: () => number): Direction {
  const { robot, maze } = game;
  // Between two tiles the next turn comes at the tile ahead, so that is where it plans from.
  const from = robot.progress > 0 ? neighbour(robot.tile, robot.heading) : robot.tile;
  const open = DIRECTIONS.filter((direction) => maze.isOpen(neighbour(from, direction)));
  if (random() > care) return open[Math.floor(random() * open.length)]!;
  const awake = game.glitches.filter(({ wait }) => wait === 0);
  const prey = new Set(game.battery > 0 ? awake.map(({ tile }) => maze.index(tile)) : []);
  const room = (tile: Tile, steps: number): number =>
    (game.battery > 0 ? Infinity : Math.min(...awake.map((glitch) => maze.distance(glitch.tile, tile))) - steps);
  type Path = { tile: Tile; first: Direction; steps: number };
  const paths: Path[] = open.map((first) => ({ tile: neighbour(from, first), first, steps: 1 }));
  const seen = new Set([maze.index(from)]);
  let [widest, most] = [open[0]!, -Infinity];
  for (const { tile, first, steps } of paths) {
    const here = maze.index(tile);
    if (seen.has(here)) continue;
    seen.add(here);
    const left = room(tile, steps);
    if (left > most) [widest, most] = [first, left];
    if (left < 2) continue;
    if (game.bolts.has(here) || prey.has(here) || (game.batteries.has(here) && game.battery === 0)) return first;
    for (const direction of DIRECTIONS) {
      const next = neighbour(tile, direction);
      if (maze.isOpen(next)) paths.push({ tile: next, first, steps: steps + 1 });
    }
  }
  return widest;
}

type Result = { level: number; frames: number; score: number; batteries: number; catches: number };

function playGame(seed: number, level = 1): Result {
  const random = randomFrom(seed);
  const care = 0.5 + random() / 2;
  let game: Game = { ...newGame(MAZE, seed), level };
  let [quiet, batteries, catches] = [0, 0, 0];
  let decidedAt = -1;
  for (let frame = 1; ; frame++) {
    const here = game.maze.index(game.robot.tile);
    const input = here !== decidedAt || !game.robot.moving ? choose(game, care, random) : null;
    decidedAt = here;
    const before = game;
    game = step(game, input, FRAME_MS * (0.5 + random()));
    check(before, game);
    if (game.batteries.size < before.batteries.size) batteries++;
    if (game.caught > before.caught) catches += game.caught - before.caught;
    quiet = game.score === before.score && game.lives === before.lives ? quiet + 1 : 0;
    if (quiet >= STUCK_FRAMES) throw new Error(`stuck at frame ${frame}: nothing scored or died for ${quiet} frames`);
    if (frame >= ENDLESS_FRAMES) throw new Error(`still running after ${frame} frames`);
    if (game.phase === "game-over") return { level: game.level, frames: frame, score: game.score, batteries, catches };
    if (game.phase === "level-cleared") game = nextLevel(game);
  }
}

/** What must hold after every single step. Plain ifs, because this runs millions of times. */
function check(before: Game, after: Game): void {
  const wrong = (what: string): never => { throw new Error(what); };
  for (const { tile, heading, progress } of [after.robot, ...after.glitches]) {
    if (!MAZE.isOpen(tile)) wrong("someone is inside a wall");
    if (!(progress >= 0 && progress < 1)) wrong(`progress ${progress}`);
    if (progress > 0 && !MAZE.isOpen(neighbour(tile, heading))) wrong("someone drives into a wall");
  }
  if (after.lives !== before.lives && after.lives !== before.lives - 1) wrong("more than one life changed");
  if (after.lives < 0 || after.lives > LIVES) wrong(`${after.lives} lives`);
  if ((after.lives === 0) !== (after.phase === "game-over")) wrong("no lives left and game over do not agree");
  if ((after.bolts.size === 0) !== (after.phase === "level-cleared")) wrong("no bolts left and level cleared do not agree");
  if (after.score < before.score || !(after.battery >= 0)) wrong("the score or the battery went below what it can be");
}

/** Plays one game per seed, fails with the seed of every game that went wrong, and returns the results. */
function playAll(games: number, level: number): Result[] {
  const results: Result[] = [];
  const failures: string[] = [];
  for (let seed = 1; seed <= games; seed++) {
    try {
      results.push(playGame(seed, level));
    } catch (error) {
      failures.push(`seed ${seed}, from level ${level}: ${error instanceof Error ? error.message : error}`);
    }
  }
  assert.deepEqual(failures, []);
  return results;
}

test(`the computer plays ${GAMES} full games without a crash or a stuck game`, (context) => {
  const results = playAll(GAMES, 1);
  const total = (pick: (result: Result) => number): number => results.reduce((sum, result) => sum + pick(result), 0);
  const cleared = total(({ level }) => level - 1);
  const batteries = total((result) => result.batteries);
  const catches = total((result) => result.catches);
  context.diagnostic(`${results.length} games, ${cleared} levels cleared, highest level `
    + `${Math.max(...results.map(({ level }) => level))}, ${batteries} batteries, ${catches} glitches caught, `
    + `${Math.round(total(({ frames }) => frames) / GAMES / 60)} seconds a game`);
  // Otherwise the games end too early to prove anything about levels, batteries and catches.
  assert.ok(cleared > GAMES / 10 && batteries > GAMES && catches > GAMES / 2);
});

test("100 more games at top speed end as they should", () => {
  assert.equal(playAll(100, TOP_LEVEL).length, 100);
});

test("the same seed plays the same game", () => {
  assert.deepEqual(playGame(7), playGame(7));
});

test("a robot that never moves is caught in every game, so an idle game always ends", () => {
  for (let seed = 1; seed <= 20; seed++) {
    let game = newGame(MAZE, seed);
    for (let second = 0; second < 180 && game.phase === "playing"; second++) game = step(game, null, 1000);
    assert.equal(game.phase, "game-over", `seed ${seed}`);
  }
});

===== FILE: bolts-and-glitches/src/screen/controls.ts =====

// Listens to the arrow keys, to swipes anywhere on the page, and to the player leaving it.
import type { Direction } from "../rules/maze.ts";
import { swipe, type Point } from "./swipe.ts";

const ARROWS: Readonly<Record<string, Direction>> = {
  ArrowUp: "up", ArrowRight: "right", ArrowDown: "down", ArrowLeft: "left",
};

export type Orders = { steer: (direction: Direction) => void; togglePause: () => void; toggleMute: () => void; leave: () => void };

export function listen({ steer, togglePause, toggleMute, leave }: Orders): void {
  addEventListener("keydown", (event) => {
    // With one of these keys held, the browser has its own use for the arrows.
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const direction = ARROWS[event.key];
    if (direction) {
      event.preventDefault();
      steer(direction);
    } else if (!event.repeat && (event.key === "Escape" || event.key.toLowerCase() === "p")) {
      togglePause();
    } else if (!event.repeat && event.key.toLowerCase() === "m") {
      toggleMute();
    }
  });

  let finger: { id: number; from: Point } | null = null;
  const find = (touches: TouchList, id: number): Touch | undefined => [...touches].find((one) => one.identifier === id);
  // Not passive: Safari would otherwise scroll, zoom, or go back a page on a swipe from the edge.
  const active = { passive: false };
  addEventListener("touchstart", (event) => {
    if (event.target instanceof Element && event.target.closest("button")) return;
    event.preventDefault();
    const touch = event.changedTouches[0];
    if (touch) finger = { id: touch.identifier, from: { x: touch.clientX, y: touch.clientY } };
  }, active);
  addEventListener("touchmove", (event) => {
    event.preventDefault();
    const touch = finger && find(event.changedTouches, finger.id);
    if (!finger || !touch) return;
    const to = { x: touch.clientX, y: touch.clientY };
    const direction = swipe(finger.from, to);
    if (!direction) return;
    steer(direction);
    finger.from = to;
  }, active);
  for (const end of ["touchend", "touchcancel"] as const) {
    addEventListener(end, (event) => { if (finger && find(event.changedTouches, finger.id)) finger = null; });
  }

  document.addEventListener("visibilitychange", () => { if (document.hidden) leave(); });
  addEventListener("pagehide", leave);
  addEventListener("blur", leave);
}

===== FILE: bolts-and-glitches/src/screen/draw.ts =====

// Draws the game on the canvas. All shapes are our own and made of lines, so there are no pictures to load.
import { BATTERY_MS, positionOf, type Game, type Robot } from "../rules/game.ts";
import type { Glitch } from "../rules/glitches.ts";
import type { Direction, GlitchKind, Maze } from "../rules/maze.ts";

const COLOURS = {
  floor: "#12161c", wall: "#34414f", wallTop: "#4d5e70", wallSide: "#222b35", rivet: "#5f7285",
  bolt: "#d9b25f", battery: "#58d68d", batteryShell: "#dfe7ee",
  robot: "#4fd8eb", robotDark: "#8a9bab", visor: "#14303a", eye: "#ffffff",
  scared: "#4a6fd0", scaredEyes: "#ffffff", off: "#66727f", split: "#00e5ff",
} as const;
const GLITCH_COLOURS: Record<GlitchKind, string> =
  { tracker: "#ff5a52", blocker: "#ff9f1c", guard: "#b47cff", drifter: "#ff7ac6" };
/** Scared glitches flicker for this long before the battery runs out. */
const WARNING_MS = 1800;
const TURN: Record<Direction, number> = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };

type Pen = CanvasRenderingContext2D;

const pen = (canvas: HTMLCanvasElement): Pen => {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("this browser cannot draw on a canvas");
  return context;
};

export type Painter = {
  /** Fits the canvas into a space given in page pixels. */
  fit: (width: number, height: number, density: number) => void;
  /** `time` in milliseconds drives the small movements; it stands still while the game is paused. */
  draw: (game: Game, time: number) => void;
};

export function painter(canvas: HTMLCanvasElement, maze: Maze, calm: boolean): Painter {
  const screen = pen(canvas);
  // The walls never change, so they are drawn once per size and copied into every frame.
  const walls = document.createElement("canvas");
  let size = 0;
  return {
    fit(width, height, density) {
      // Whole screen pixels per tile keep the walls sharp.
      const fitting = Math.max(1, Math.floor(Math.min(width / maze.cols, height / maze.rows) * density));
      if (fitting !== size) {
        size = fitting;
        canvas.width = walls.width = size * maze.cols;
        canvas.height = walls.height = size * maze.rows;
        drawWalls(pen(walls), maze, size);
      }
      canvas.style.width = `${canvas.width / density}px`;
      canvas.style.height = `${canvas.height / density}px`;
    },
    draw(game, time) {
      screen.setTransform(1, 0, 0, 1, 0, 0);
      screen.drawImage(walls, 0, 0);
      /** Draws in a tile whose middle is 0,0 and whose sides are 1 long. */
      const at = (col: number, row: number, paint: () => void): void => {
        screen.setTransform(size, 0, 0, size, (col + 0.5) * size, (row + 0.5) * size);
        paint();
      };
      const onTile = (index: number, paint: () => void): void =>
        at(index % maze.cols, Math.floor(index / maze.cols), paint);
      for (const bolt of game.bolts) onTile(bolt, () => drawBolt(screen));
      for (const battery of game.batteries) onTile(battery, () => drawBattery(screen, calm ? 0 : time));
      const robot = positionOf(game.robot);
      at(robot.col, robot.row, () => drawRobot(screen, game.robot, game.battery));
      for (const glitch of game.glitches) {
        const { col, row } = positionOf(glitch);
        at(col, row, () => drawGlitch(screen, glitch, game.battery, calm ? 0 : time));
      }
    },
  };
}

function drawWalls(pen: Pen, maze: Maze, size: number): void {
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.fillStyle = COLOURS.floor;
  pen.fillRect(0, 0, size * maze.cols, size * maze.rows);
  const edge = Math.max(1, Math.round(size * 0.12));
  for (let row = 0; row < maze.rows; row++) {
    for (let col = 0; col < maze.cols; col++) {
      if (maze.isOpen({ col, row })) continue;
      const [x, y] = [col * size, row * size];
      pen.fillStyle = COLOURS.wall;
      pen.fillRect(x, y, size, size);
      if (maze.isOpen({ col, row: row - 1 })) {
        pen.fillStyle = COLOURS.wallTop;
        pen.fillRect(x, y, size, edge);
      }
      if (maze.isOpen({ col, row: row + 1 })) {
        pen.fillStyle = COLOURS.wallSide;
        pen.fillRect(x, y + size - 2 * edge, size, 2 * edge);
      }
      if ((col + row) % 2 === 0) {
        pen.fillStyle = COLOURS.rivet;
        pen.beginPath();
        pen.arc(x + size / 2, y + size / 2, size * 0.07, 0, 2 * Math.PI);
        pen.fill();
      }
    }
  }
}

function polygon(pen: Pen, corners: number, radius: number, turn = 0): void {
  pen.beginPath();
  for (let corner = 0; corner < corners; corner++) {
    const angle = turn + (corner * 2 * Math.PI) / corners;
    pen.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  pen.closePath();
}

/** The head of a bolt, seen from above. */
function drawBolt(pen: Pen): void {
  pen.fillStyle = COLOURS.bolt;
  polygon(pen, 6, 0.17);
  pen.fill();
  pen.fillStyle = COLOURS.floor;
  pen.fillRect(-0.09, -0.02, 0.18, 0.04);
}

function drawBattery(pen: Pen, time: number): void {
  pen.fillStyle = COLOURS.batteryShell;
  pen.fillRect(-0.24, -0.34, 0.48, 0.72);
  pen.fillRect(-0.1, -0.43, 0.2, 0.1);
  pen.fillStyle = COLOURS.floor;
  pen.fillRect(-0.17, -0.27, 0.34, 0.58);
  pen.fillStyle = COLOURS.battery;
  // Charging up, one bar after the other.
  const bars = 3 - (Math.floor(time / 350) % 3);
  for (let bar = 0; bar < bars; bar++) pen.fillRect(-0.13, 0.13 - bar * 0.18, 0.26, 0.13);
}

function drawRobot(pen: Pen, { heading, progress }: Robot, battery: number): void {
  if (battery > 0) {
    // The ring is the time the battery still lasts.
    pen.strokeStyle = COLOURS.battery;
    pen.lineWidth = 0.09;
    pen.beginPath();
    pen.arc(0, 0, 0.56, -Math.PI / 2, -Math.PI / 2 + (2 * Math.PI * battery) / BATTERY_MS);
    pen.stroke();
  }
  pen.rotate(TURN[heading]);
  pen.scale(1.1, 1.1);
  // Seen from above: two tracks, the body, and the visor on the side it drives to.
  pen.fillStyle = COLOURS.robotDark;
  pen.fillRect(-0.4, -0.42, 0.8, 0.2);
  pen.fillRect(-0.4, 0.22, 0.8, 0.2);
  pen.fillStyle = COLOURS.floor;
  for (let link = 0; link < 4; link++) {
    const x = -0.4 + ((link * 0.2 + 0.8 - progress * 0.8) % 0.8);
    pen.fillRect(x, -0.42, 0.04, 0.2);
    pen.fillRect(x, 0.22, 0.04, 0.2);
  }
  pen.fillStyle = COLOURS.robot;
  pen.fillRect(-0.34, -0.29, 0.66, 0.58);
  pen.fillStyle = COLOURS.visor;
  pen.fillRect(0.04, -0.23, 0.22, 0.46);
  pen.fillStyle = COLOURS.eye;
  pen.fillRect(0.1, -0.17, 0.11, 0.12);
  pen.fillRect(0.1, 0.05, 0.11, 0.12);
}

/** Each kind has its own outline as well as its own colour, so nobody needs to tell the colours apart. */
function outline(pen: Pen, kind: GlitchKind): void {
  switch (kind) {
    case "tracker": return polygon(pen, 3, 0.52, -Math.PI / 2);
    case "blocker": pen.beginPath(); return pen.rect(-0.38, -0.38, 0.76, 0.76);
    case "guard": return polygon(pen, 6, 0.44, Math.PI / 6);
    case "drifter": return polygon(pen, 4, 0.5);
  }
}

function drawGlitch(pen: Pen, { kind, wait }: Glitch, battery: number, time: number): void {
  if (wait > 0) {
    // Switched off: only the outline, until it can catch and be caught again.
    pen.strokeStyle = COLOURS.off;
    pen.lineWidth = 0.07;
    outline(pen, kind);
    pen.stroke();
    return;
  }
  const scared = battery > 0;
  const ending = scared && battery < WARNING_MS && Math.floor(battery / 200) % 2 === 0;
  // Now and then the picture tears, as on a broken screen.
  const tear = Math.floor(time / 90 + kind.length * 3) % 7 === 0 ? 0.1 : 0.04;
  pen.save();
  pen.translate(-tear, 0);
  pen.fillStyle = COLOURS.split;
  outline(pen, kind);
  pen.fill();
  pen.restore();
  pen.fillStyle = scared ? (ending ? COLOURS.scaredEyes : COLOURS.scared) : GLITCH_COLOURS[kind];
  outline(pen, kind);
  pen.fill();
  if (scared) {
    // Crossed-out eyes.
    pen.strokeStyle = ending ? COLOURS.scared : COLOURS.scaredEyes;
    pen.lineWidth = 0.06;
    pen.beginPath();
    for (const x of [-0.13, 0.13]) {
      pen.moveTo(x - 0.07, -0.03);
      pen.lineTo(x + 0.07, 0.11);
      pen.moveTo(x + 0.07, -0.03);
      pen.lineTo(x - 0.07, 0.11);
    }
    pen.stroke();
    return;
  }
  pen.fillStyle = COLOURS.floor;
  pen.fillRect(-0.21, -0.04, 0.15, 0.15);
  pen.fillRect(0.06, -0.04, 0.15, 0.15);
}

===== FILE: bolts-and-glitches/src/screen/session.test.ts =====

import assert from "node:assert/strict";
import { test } from "node:test";
import { LIVES } from "../rules/game.ts";
import { MAZE } from "../rules/maze.ts";
import { canPause, go, newSession, pause, steer, STOP_MS, tick, type Session } from "./session.ts";

const FRAME_MS = 20;
const started = (): Session => go(newSession(1), 1);
const run = (session: Session, ms: number): Session => {
  for (let left = ms; left > 0; left -= FRAME_MS) session = tick(session, FRAME_MS);
  return session;
};
const until = (session: Session, scene: Session["scene"]): Session => {
  for (let frame = 0; frame < 10_000 && session.scene !== scene; frame++) session = tick(session, FRAME_MS);
  assert.equal(session.scene, scene);
  return session;
};

test("nothing moves before the player starts, and a swipe on the start screen is forgotten", () => {
  const session = newSession(1);
  assert.equal(run(steer(session, "down"), 500), session);
  assert.equal(go(session, 1).asked, null);
});

test("a direction is kept until the next frame and then steers the robot", () => {
  const session = tick(steer(started(), "down"), FRAME_MS);
  assert.equal(session.asked, null);
  assert.equal(session.game.robot.heading, "down");
  assert.ok(session.game.robot.moving);
});

test("nothing changes while the game is paused, and it goes on where it was", () => {
  const playing = run(steer(started(), "down"), 200);
  const paused = pause(playing);
  assert.equal(run(paused, 5000), paused);
  assert.equal(steer(paused, "left"), paused);
  assert.deepEqual(go(paused, 2), playing);
});

test("a short stop can be paused too, and keeps the time it had left", () => {
  const stopped = run(until(started(), "caught"), 500);
  const paused = pause(stopped);
  assert.deepEqual(go(run(paused, 5000), 2), stopped);
});

test("the start and the end cannot be paused", () => {
  for (const session of [newSession(1), until(started(), "over")]) {
    assert.ok(!canPause(session));
    assert.equal(pause(session), session);
  }
});

test("a catch shows where it happened, then everyone starts again", () => {
  const caught = until(started(), "caught");
  assert.equal(caught.game.lives, LIVES - 1);
  assert.notDeepEqual(caught.shown.glitches, caught.game.glitches);
  assert.equal(run(caught, STOP_MS - FRAME_MS).scene, "caught");
  const after = run(caught, STOP_MS);
  assert.equal(after.scene, "playing");
  assert.equal(after.shown, after.game);
});

test("a swipe during a short stop counts when the game goes on", () => {
  const session = run(steer(until(started(), "caught"), "down"), STOP_MS + FRAME_MS);
  assert.equal(session.game.robot.heading, "down");
});

test("the last bolt shows a cleared level, then the next level starts", () => {
  const session = started();
  const nearly = { ...session.game, bolts: new Set([MAZE.index({ col: 9, row: 18 })]) };
  const cleared = until(steer({ ...session, game: nearly }, "down"), "cleared");
  assert.equal(cleared.game.level, 1);
  const next = run(cleared, STOP_MS);
  assert.equal(next.scene, "playing");
  assert.equal(next.game.level, 2);
  assert.equal(next.game.bolts.size, MAZE.bolts.length);
});

test("after the last life comes the end, and then a new game from zero", () => {
  const over = until(started(), "over");
  assert.equal(over.game.lives, 0);
  const again = go(over, 2);
  assert.equal(again.scene, "playing");
  assert.equal(again.game.lives, LIVES);
  assert.equal(again.game.score, 0);
});

test("a long gap between two frames does not make the game jump", () => {
  const session = steer(started(), "down");
  assert.deepEqual(tick(session, 60_000), tick(session, 100));
  assert.equal(tick(session, -5).game.robot.progress, 0);
});

===== FILE: bolts-and-glitches/src/screen/session.ts =====

// What the player is looking at: the start, the game, a short stop after a catch or a cleared level, or the end.
// Like the rules, this reads no page and no clock, so the tests can walk through every screen.
import { newGame, nextLevel, step, type Game } from "../rules/game.ts";
import type { Direction } from "../rules/maze.ts";

/** How long the game stands still after a catch or a cleared level, so the player sees what happened. */
export const STOP_MS = 1500;
/** After a hiccup the game goes on where it was, instead of jumping ahead. */
const LONGEST_FRAME_MS = 100;

export type Session = {
  readonly scene: "start" | "playing" | "caught" | "cleared" | "over";
  readonly paused: boolean;
  readonly game: Game;
  /** The game to draw. After a catch it is the moment of the catch, while in `game` everyone is back at the start. */
  readonly shown: Game;
  /** Milliseconds a short stop still lasts. */
  readonly stop: number;
  /** The last direction asked for that the game has not taken yet. */
  readonly asked: Direction | null;
};

export function newSession(seed: number): Session {
  const game = newGame(undefined, seed);
  return { scene: "start", paused: false, game, shown: game, stop: 0, asked: null };
}

/** The one button of the panel: starts a game, goes on after a pause, or starts again after the last life. */
export function go(session: Session, seed: number): Session {
  if (session.paused) return { ...session, paused: false };
  if (session.scene === "start" || session.scene === "over") return { ...newSession(seed), scene: "playing" };
  return session;
}

export const canPause = ({ scene, paused }: Session): boolean => !paused && scene !== "start" && scene !== "over";

export const pause = (session: Session): Session => (canPause(session) ? { ...session, paused: true } : session);

export const steer = (session: Session, asked: Direction): Session =>
  (canPause(session) ? { ...session, asked } : session);

/** Moves everything on by the time since the last frame. */
export function tick(session: Session, ms: number): Session {
  if (!canPause(session)) return session;
  const time = Math.min(Math.max(ms, 0), LONGEST_FRAME_MS);
  if (session.scene !== "playing") {
    if (session.stop > time) return { ...session, stop: session.stop - time };
    const game = nextLevel(session.game);
    return { ...session, scene: game.phase === "game-over" ? "over" : "playing", game, shown: game, stop: 0 };
  }
  const before = session.game;
  const game = step(before, session.asked, time);
  const next = { ...session, game, shown: game, asked: null };
  if (game.phase === "level-cleared") return { ...next, scene: "cleared", stop: STOP_MS };
  if (game.lives < before.lives) return { ...next, scene: "caught", shown: before, stop: STOP_MS };
  return next;
}

===== FILE: bolts-and-glitches/src/screen/sound.test.ts =====

import assert from "node:assert/strict";
import { test } from "node:test";
import { BOLT_POINTS, CATCH_POINTS, type Game } from "../rules/game.ts";
import { go, newSession, pause, type Session } from "./session.ts";
import { soundOf } from "./sound.ts";

const before = go(newSession(1), 1);
const after = (game: Partial<Game>, scene: Session["scene"] = "playing"): Session =>
  ({ ...before, scene, game: { ...before.game, ...game } });
const less = (tiles: ReadonlySet<number>, count: number): ReadonlySet<number> => new Set([...tiles].slice(count));
const { bolts, batteries } = before.game;

test("each thing that happens has its sound", () => {
  assert.equal(soundOf(before, after({ bolts: less(bolts, 1), score: BOLT_POINTS })), "bolt");
  assert.equal(soundOf(before, after({ bolts: less(bolts, 2), score: 2 * BOLT_POINTS })), "bolt");
  assert.equal(soundOf(before, after({ batteries: less(batteries, 1) })), "battery");
  assert.equal(soundOf(before, after({ score: CATCH_POINTS })), "zap");
  assert.equal(soundOf(before, after({ lives: 2 }, "caught")), "caught");
  assert.equal(soundOf(before, after({ bolts: new Set(), score: BOLT_POINTS }, "cleared")), "cleared");
  assert.equal(soundOf(after({ lives: 0 }, "caught"), after({ lives: 0 }, "over")), "over");
});

test("the bigger of two things in one moment is heard", () => {
  const all = { bolts: less(bolts, 1), batteries: less(batteries, 1), score: BOLT_POINTS };
  assert.equal(soundOf(before, after(all)), "battery");
  assert.equal(soundOf(before, after({ ...all, score: BOLT_POINTS + CATCH_POINTS })), "zap");
});

test("a moment in which nothing happens, a pause, a new level and a new game are silent", () => {
  assert.equal(soundOf(before, before), null);
  assert.equal(soundOf(before, pause(before)), null);
  assert.equal(soundOf(pause(before), before), null);
  assert.equal(soundOf(after({ bolts: new Set() }, "cleared"), before), null);
  assert.equal(soundOf(after({ bolts: less(bolts, 9), score: 500, lives: 0 }, "over"), before), null);
  assert.equal(soundOf(newSession(1), before), null);
});

===== FILE: bolts-and-glitches/src/screen/sound.ts =====

// The sounds of the game. All are our own and made of plain tones, so there are no sound files to load.
import { BOLT_POINTS } from "../rules/game.ts";
import type { Session } from "./session.ts";

export type Sound = "bolt" | "battery" | "zap" | "caught" | "cleared" | "over";

/** The sound for a change on the screen, or null for none. When two things happen at once, the bigger one counts. */
export function soundOf(before: Session, after: Session): Sound | null {
  if (after.scene !== before.scene) {
    if (after.scene === "caught" || after.scene === "cleared" || after.scene === "over") return after.scene;
    return null;
  }
  const bolts = before.game.bolts.size - after.game.bolts.size;
  // Any points that do not come from bolts come from glitches.
  if (after.game.score - before.game.score > bolts * BOLT_POINTS) return "zap";
  if (after.game.batteries.size < before.game.batteries.size) return "battery";
  return bolts > 0 ? "bolt" : null;
}

/** A tone that starts after `at` seconds, slides from one pitch to another and fades out within `length` seconds. */
type Tone = {
  readonly at: number; readonly from: number; readonly to: number; readonly length: number;
  readonly wave: OscillatorType; readonly loud: number;
};
const tone = (at: number, from: number, to: number, length: number, wave: OscillatorType, loud: number): Tone =>
  ({ at, from, to, length, wave, loud });

const TONES: Record<Sound, readonly Tone[]> = {
  // Two pitches that do not fit together sound like metal. Quiet, because it comes up to nine times a second.
  bolt: [tone(0, 1870, 1870, 0.07, "sine", 0.08), tone(0, 2910, 2910, 0.04, "sine", 0.05)],
  battery: [tone(0, 180, 720, 0.35, "triangle", 0.25), tone(0.12, 270, 1080, 0.3, "triangle", 0.12)],
  zap: [tone(0, 1400, 160, 0.18, "square", 0.08), tone(0.08, 900, 1500, 0.12, "sine", 0.15)],
  caught: [tone(0, 420, 70, 0.55, "sawtooth", 0.14), tone(0, 397, 62, 0.55, "sawtooth", 0.1)],
  cleared: [
    tone(0, 392, 392, 0.2, "triangle", 0.2), tone(0.13, 587, 587, 0.2, "triangle", 0.2),
    tone(0.26, 494, 494, 0.2, "triangle", 0.2), tone(0.39, 880, 880, 0.5, "triangle", 0.2),
  ],
  over: [
    tone(0, 330, 311, 0.3, "triangle", 0.22), tone(0.26, 233, 220, 0.3, "triangle", 0.22),
    tone(0.52, 147, 73, 0.9, "triangle", 0.28),
  ],
};

export type Speaker = {
  /** Browsers allow sound only from a press or a key, so call this from one. Safari also needs it after each break. */
  wake: () => void;
  play: (sound: Sound) => void;
  /** Muting cuts off what still sounds. Call it from a press or a key too. */
  mute: (muted: boolean) => void;
};

/** Without sound in the browser the game goes on in silence. */
export function newSpeaker(muted: boolean): Speaker {
  let context: AudioContext | null = null;
  const ignore = (): void => {};
  const speaker: Speaker = {
    wake() {
      if (muted) return;
      try {
        context ??= new AudioContext();
        if (context.state !== "running") context.resume().catch(ignore);
      } catch { /* This browser has no sound to give. */ }
    },
    play(sound) {
      // Tones given to a sleeping speaker would all sound at once when it wakes.
      if (context?.state !== "running") return;
      for (const one of TONES[sound]) playTone(context, one);
    },
    mute(next) {
      muted = next;
      if (!muted) return speaker.wake();
      context?.close().catch(ignore);
      context = null;
    },
  };
  return speaker;
}

function playTone(context: AudioContext, { at, from, to, length, wave, loud }: Tone): void {
  const start = context.currentTime + at;
  const source = context.createOscillator();
  source.type = wave;
  source.frequency.setValueAtTime(from, start);
  source.frequency.exponentialRampToValueAtTime(to, start + length);
  const volume = context.createGain();
  // A few milliseconds to rise, because a tone that starts at full strength clicks.
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(loud, start + 0.005);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.connect(volume).connect(context.destination);
  source.start(start);
  source.stop(start + length);
}

===== FILE: bolts-and-glitches/src/screen/speed.test.ts =====

import assert from "node:assert/strict";
import { test } from "node:test";
import { newSpeedometer, type Speedometer } from "./speed.ts";

/** Runs frames of one length for this long and returns the last answer. */
const run = (speed: Speedometer, frameMs: number, ms: number): number | null => {
  let rate: number | null = null;
  for (let frame = 0; frame < Math.round(ms / frameMs); frame++) rate = speed.frame(frameMs);
  return rate;
};

test("there is no number until ten seconds have been played", () => {
  const speed = newSpeedometer();
  assert.equal(run(speed, 20, 9_980), null);
  assert.equal(speed.frame(20), 50);
});

test("it shows the usual screen speeds", () => {
  for (const hertz of [30, 60, 120]) assert.equal(run(newSpeedometer(), 1000 / hertz, 11_000), hertz);
});

test("just under the target is not rounded up to it", () => {
  assert.equal(run(newSpeedometer(), 1000 / 49.9, 11_000), 49);
});

test("only the last ten seconds count", () => {
  const speed = newSpeedometer();
  run(speed, 40, 20_000);
  assert.equal(run(speed, 20, 10_000), 50);
});

test("one long hiccup lowers the number", () => {
  const speed = newSpeedometer();
  run(speed, 20, 10_000);
  speed.frame(1000);
  // Nine seconds at 50 frames, and one second with a single frame.
  assert.equal(speed.frame(1000), 40);
});

===== FILE: bolts-and-glitches/src/screen/speed.ts =====

// How many frames a second the game draws, for the test version (S1.5). The number is shown and never saved or sent.
// It reads no clock: the page passes in the time each frame took, and only while the game is being played.

/** Ten seconds, as in skills/browser-game-testing.md, in parts of one second so the number changes calmly. */
const PART_MS = 1000;
const PARTS = 10;

export type Speedometer = {
  /** Counts one frame and returns the frames a second over the last ten seconds, or null until those have passed. */
  frame: (ms: number) => number | null;
};

export function newSpeedometer(): Speedometer {
  const parts: { frames: number; ms: number }[] = [];
  let part = { frames: 0, ms: 0 };
  let rate: number | null = null;
  return {
    frame(ms) {
      part.frames++;
      part.ms += ms;
      if (part.ms < PART_MS) return rate;
      parts.push(part);
      part = { frames: 0, ms: 0 };
      if (parts.length > PARTS) parts.shift();
      if (parts.length < PARTS) return rate;
      const sum = (key: "frames" | "ms"): number => parts.reduce((total, each) => total + each[key], 0);
      // Rounded down, so that 49.9 does not pass for the 50 of the target.
      rate = Math.floor((sum("frames") * 1000) / sum("ms") + 1e-6);
      return rate;
    },
  };
}

===== FILE: bolts-and-glitches/src/screen/store.test.ts =====

import assert from "node:assert/strict";
import { test } from "node:test";
import { newStore, readBest, saveBest } from "./store.ts";

const shelf = () => {
  const kept = new Map<string, string>();
  return {
    getItem: (key: string): string | null => kept.get(key) ?? null,
    setItem: (key: string, text: string): void => void kept.set(key, text),
  };
};
const refuse = (): never => { throw new Error("refused"); };

test("the best score is kept, and a lower one never replaces it", () => {
  const device = shelf();
  assert.equal(readBest(newStore(() => device, "/")), 0);
  assert.equal(saveBest(newStore(() => device, "/"), 120), 120);
  // Another tab that opened before the 120 was saved.
  assert.equal(saveBest(newStore(() => device, "/"), 50), 120);
  assert.equal(readBest(newStore(() => device, "/")), 120);
});

test("the test version and the real one keep their own best score", () => {
  const device = shelf();
  saveBest(newStore(() => device, "/test/"), 900);
  assert.equal(readBest(newStore(() => device, "/")), 0);
});

test("anything saved that is not a score counts as none", () => {
  for (const text of ["", "lots", "-5", "1.5", "NaN", "Infinity", "1e9", "9".repeat(400)]) {
    assert.equal(readBest({ read: () => text, write: () => {} }), 0, text);
  }
});

test("a browser that refuses to open, read or write its storage stops nothing", () => {
  for (const open of [refuse, () => ({ getItem: refuse, setItem: refuse }), () => ({ ...shelf(), setItem: refuse })]) {
    const store = newStore(open, "/");
    assert.equal(readBest(store), 0);
    assert.equal(saveBest(store, 70), 70);
    assert.equal(store.read("muted"), null);
  }
});

===== FILE: bolts-and-glitches/src/screen/store.ts =====

// What the game keeps on the player's own device: the best score and the mute button. Nothing leaves the device.
// A browser may refuse to save, as in private browsing; the game then goes on without.

type Shelf = Pick<Storage, "getItem" | "setItem">;
export type Store = { read: (name: string) => string | null; write: (name: string, text: string) => void };

/**
 * `open` is a function because a browser can refuse even to hand over its storage.
 * `place` keeps the test version, which has the same address in front, apart from the real one.
 */
export function newStore(open: () => Shelf, place: string): Store {
  const key = (name: string): string => `bolts-and-glitches ${place} ${name}`;
  return {
    read(name) {
      try { return open().getItem(key(name)); } catch { return null; }
    },
    write(name, text) {
      try { open().setItem(key(name), text); } catch { /* It is kept until the page closes. */ }
    },
  };
}

/** The saved best score, or 0 when there is none or it is not a score. */
export function readBest(store: Store): number {
  const saved = store.read("best") ?? "";
  return /^\d{1,15}$/.test(saved) ? Number(saved) : 0;
}

/** Saves the score unless a better one is there, perhaps from another tab, and returns the best of the two. */
export function saveBest(store: Store, score: number): number {
  const saved = readBest(store);
  if (score <= saved) return saved;
  store.write("best", String(score));
  return score;
}

===== FILE: bolts-and-glitches/src/screen/swipe.test.ts =====

import assert from "node:assert/strict";
import { test } from "node:test";
import { swipe, SWIPE_PX } from "./swipe.ts";

const from = { x: 100, y: 100 };
const by = (right: number, down: number) => swipe(from, { x: 100 + right, y: 100 + down });

test("a swipe steers the way the finger mostly moves", () => {
  assert.equal(by(40, 15), "right");
  assert.equal(by(-40, -15), "left");
  assert.equal(by(15, 40), "down");
  assert.equal(by(-15, -40), "up");
});

test("a tap or a trembling finger steers nowhere", () => {
  assert.equal(by(0, 0), null);
  assert.equal(by(SWIPE_PX - 1, 1 - SWIPE_PX), null);
  assert.equal(by(SWIPE_PX, 0), "right");
});

===== FILE: bolts-and-glitches/src/screen/swipe.ts =====

// Turns a moving finger into directions. The finger may stay down: every new stretch of movement steers again.
import type { Direction } from "../rules/maze.ts";

/** Short enough to feel direct, long enough to tell a swipe from a tap. */
export const SWIPE_PX = 20;

export type Point = { readonly x: number; readonly y: number };

/** The direction from one point to another, or null while the finger has not moved far enough. */
export function swipe(from: Point, to: Point): Direction | null {
  const [right, down] = [to.x - from.x, to.y - from.y];
  if (Math.max(Math.abs(right), Math.abs(down)) < SWIPE_PX) return null;
  if (Math.abs(right) > Math.abs(down)) return right > 0 ? "right" : "left";
  return down > 0 ? "down" : "up";
}

===== FILE: bolts-and-glitches/browser-checks/page.check.ts =====

// Plays the built page in Chromium and in WebKit, the engine inside Safari, at desktop and iPhone size.
// The page's clock is moved by hand, so every run plays the same. SCREENSHOTS=<folder> saves a picture of each screen.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { chromium, devices, webkit, type Page } from "playwright";
import { serve } from "./serve.ts";

const PICTURES = process.env["SCREENSHOTS"];
const VIEWS = {
  desktop: { viewport: { width: 1280, height: 720 } },
  iPhone: devices["iPhone 15"],
  "iPhone on its side": devices["iPhone 15 landscape"],
};
type Way = "up" | "right" | "down" | "left";
type View = { page: Page; steer: (way: Way) => Promise<void>; picture: (name: string) => Promise<void> };

let site: Awaited<ReturnType<typeof serve>>;
let release: typeof site;
before(async () => { [site, release] = [await serve(), await serve("/")]; });
after(() => { site.close(); release.close(); });

const press = (page: Page) => (way: Way): Promise<void> =>
  page.keyboard.press(`Arrow${way[0]!.toUpperCase()}${way.slice(1)}`);

/** One finger that moves 60 pixels over the maze, as real touch events. Fails if the page would scroll along. */
const swipe = (page: Page) => async (way: Way): Promise<void> => {
  const stopped = await page.evaluate((way) => {
    const target = document.querySelector("#maze")!;
    const [right, down] = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] }[way] as [number, number];
    const send = (type: string, moved: number): boolean => {
      const at = { clientX: 180 + right * moved, clientY: 180 + down * moved };
      const event = new Event(type, { bubbles: true, cancelable: true });
      const touches = [{ identifier: 7, target, ...at }];
      Object.assign(event, { touches: type === "touchend" ? [] : touches, changedTouches: touches });
      return !target.dispatchEvent(event);
    };
    const held = [send("touchstart", 0), send("touchmove", 10), send("touchmove", 35), send("touchmove", 60)];
    send("touchend", 60);
    return held.every(Boolean);
  }, way);
  assert.ok(stopped, "the browser would scroll or go back on this swipe");
};

const words = (page: Page, id: string): Promise<string | null> => page.locator(id).textContent();

const drawing = (page: Page): Promise<string> =>
  page.evaluate(() => document.querySelector<HTMLCanvasElement>("#maze")!.toDataURL());

/** Lets the page run for this long on its own clock. */
const wait = (page: Page, ms: number): Promise<void> => page.clock.runFor(ms);

/** Opens the page, plays, and then checks that it had no errors, asked no other site and fits its window. */
async function open(
  engine: typeof chromium, name: string, size: keyof typeof VIEWS,
  play: (view: View) => Promise<void>, change?: (page: Page) => Promise<unknown>,
  { url } = site,
): Promise<void> {
  const browser = await engine.launch();
  try {
    const page = await (await browser.newContext(VIEWS[size])).newPage();
    const errors: string[] = [];
    const elsewhere: string[] = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    page.on("requestfailed", (request) => errors.push(`failed: ${request.url()}`));
    page.on("response", (response) => { if (response.status() >= 400) errors.push(`${response.status()}: ${response.url()}`); });
    page.on("request", (request) => { if (!request.url().startsWith(url)) elsewhere.push(request.url()); });
    await page.clock.install({ time: 0 });
    await page.addInitScript(() => { Math.random = () => 0.5; });
    await change?.(page);
    await page.goto(url, { waitUntil: "networkidle" });
    await page.clock.pauseAt(60_000);
    const picture = async (shot: string): Promise<void> => {
      if (!PICTURES) return;
      const known = errors.length;
      await page.screenshot({ path: `${PICTURES}/${name}-${size}-${shot}.png`.replaceAll(" ", "-") });
      // Playwright adds a style of its own to take a picture, which the page rightly refuses in WebKit.
      errors.push(...errors.splice(known).filter((error) => !error.startsWith("Refused to apply a stylesheet")));
    };
    await play({ page, steer: size === "desktop" ? press(page) : swipe(page), picture });
    assert.deepEqual(errors, []);
    assert.deepEqual(elsewhere.filter((url) => !url.endsWith("/favicon.ico")), []);
  } finally {
    await browser.close();
  }
}

/** Lets the glitches end the game. */
async function gameOver(page: Page): Promise<void> {
  // Between two games the hidden panel still holds the words of the last one.
  const panel = page.locator("#panel");
  for (let second = 0; second < 540 && (await panel.isHidden()); second++) await wait(page, 1000);
  assert.equal(await words(page, "#title"), "Game over");
}

/** One life instead of three, so a game that only has to end ends sooner. */
const oneLife = (page: Page): Promise<unknown> => page.route("**/rules/game.js", async (route) => {
  const answer = await route.fetch();
  const body = (await answer.text()).replace("LIVES = 3", "LIVES = 1");
  assert.ok(body.includes("LIVES = 1"), "the lives could not be changed");
  await route.fulfill({ response: answer, body });
});

type Heard = { speakers: AudioContext[]; tones: number };

/** Counts the tones the page starts; they still go through the browser's own sound code. */
const listenIn = (page: Page): Promise<unknown> => page.addInitScript(() => {
  const heard: Heard = { speakers: [], tones: 0 };
  Object.assign(window, { heard });
  window.AudioContext = class extends AudioContext {
    constructor() { super(); heard.speakers.push(this); }
  };
  const start = OscillatorNode.prototype.start;
  OscillatorNode.prototype.start = function (when) { heard.tones++; start.call(this, when); };
});

const tones = (page: Page): Promise<number> =>
  page.evaluate(() => (window as unknown as { heard: Heard }).heard.tones);

/** The browser wakes its sound in real time, not on the page's clock. */
async function speakerRuns(page: Page): Promise<void> {
  const state = (): Promise<string | undefined> =>
    page.evaluate(() => (window as unknown as { heard: Heard }).heard.speakers.at(-1)?.state);
  for (let tries = 0; tries < 100 && (await state()) !== "running"; tries++) await sleep(50);
  assert.equal(await state(), "running", "the browser gives no sound");
}

async function fits(page: Page): Promise<void> {
  const outside = await page.evaluate(() => {
    const { scrollWidth, scrollHeight } = document.documentElement;
    const shown = [...document.querySelectorAll("header, #maze, #panel, #go, #mute, #pause, #speed")]
      .map((element) => ({ id: element.id || element.tagName, box: element.getBoundingClientRect() }))
      .filter(({ box }) => box.width > 0);
    const out = shown.filter(({ box }) =>
      box.left < 0 || box.top < 0 || box.right > innerWidth + 0.5 || box.bottom > innerHeight + 0.5);
    return [...out.map(({ id }) => id), ...(scrollWidth > innerWidth || scrollHeight > innerHeight ? ["page"] : [])];
  });
  assert.deepEqual(outside, [], "larger than the window");
}

for (const [name, engine] of Object.entries({ chromium, webkit })) {
  for (const size of ["desktop", "iPhone"] as const) {
    test(`${name}, ${size}: start, steer in every direction, pause and go on`, () =>
      open(engine, name, size, async ({ page, steer, picture }) => {
        assert.equal(await page.title(), "Bolts & Glitches");
        assert.equal(await words(page, "#title"), "Bolts & Glitches");
        await fits(page);
        await picture("1-start");
        await page.locator("#go").click();
        assert.ok(await page.locator("#panel").isHidden());

        // There is a wall above the start, so the robot stays where it is.
        await steer("up");
        await wait(page, 500);
        assert.equal(await words(page, "#score"), "0");
        // Each stretch has two bolts and ends at a wall, so only the right turn scores.
        for (const [way, score] of [["down", "20"], ["right", "40"], ["down", "60"]] as const) {
          await steer(way);
          await wait(page, 500);
          assert.equal(await words(page, "#score"), score, `after ${way}`);
        }

        await page.locator("#pause").click();
        assert.equal(await words(page, "#title"), "Paused");
        assert.ok(await page.locator("#pause").isDisabled());
        await picture("2-paused");
        const still = await drawing(page);
        await steer("left");
        await wait(page, 5000);
        assert.equal(await words(page, "#score"), "60");
        assert.ok((await drawing(page)) === still, "something moved during the pause");
        await page.locator("#go").click();

        await steer("left");
        await wait(page, 300);
        await picture("3-battery");
        // Three bolts on the way to the first opening, and two in the dead end above it.
        await steer("up");
        await wait(page, 1500);
        assert.equal(await words(page, "#score"), "110", "after up");
      }));

    test(`${name}, ${size}: the game pauses itself when the player leaves the page`, () =>
      open(engine, name, size, async ({ page }) => {
        const leave = {
          "another tab": () => page.evaluate(() => {
            Object.defineProperty(document, "hidden", { value: true, configurable: true });
            document.dispatchEvent(new Event("visibilitychange"));
            Reflect.deleteProperty(document, "hidden");
          }),
          "another window": () => page.evaluate(() => { dispatchEvent(new Event("blur")); }),
          "another page": () => page.evaluate(() => { dispatchEvent(new Event("pagehide")); }),
        };
        await leave["another tab"]();
        assert.equal(await words(page, "#go"), "Play", "the start screen has nothing to pause");
        for (const [where, go] of Object.entries(leave)) {
          await page.locator("#go").click();
          await wait(page, 100);
          assert.ok(await page.locator("#panel").isHidden());
          await go();
          assert.equal(await words(page, "#title"), "Paused", where);
        }
      }));

    test(`${name}, ${size}: three lost lives end the game with the score and a new game`, () =>
      open(engine, name, size, async ({ page, steer, picture }) => {
        await page.locator("#go").click();
        await steer("down");
        for (const [left, said] of [["2", "2 lives"], ["1", "1 life"], ["0", "No lives"]] as const) {
          for (let second = 0; second < 180 && (await words(page, "#lives")) !== left; second++) await wait(page, 1000);
          assert.equal(await words(page, "#status"), `Caught! ${said} left`);
          if (left === "2") await picture("4-caught");
          await wait(page, 1500);
        }
        const score = await words(page, "#score");
        assert.equal(await words(page, "#title"), "Game over");
        assert.equal(await words(page, "#text"), `You scored ${score} points and reached level 1.`);
        await fits(page);
        await picture("6-game-over");
        await page.locator("#go").click();
        assert.ok(await page.locator("#panel").isHidden());
        assert.deepEqual([await words(page, "#score"), await words(page, "#lives")], ["0", "3"]);
      }));

    test(`${name}, ${size}: the last bolt starts the next level`, () =>
      open(engine, name, size, async ({ page, steer, picture }) => {
        await page.locator("#go").click();
        await steer("down");
        await wait(page, 500);
        assert.equal(await words(page, "#status"), "Level 1 cleared");
        await picture("5-level-cleared");
        await wait(page, 1500);
        assert.deepEqual([await words(page, "#level"), await words(page, "#status")], ["2", ""]);
      }, async (page) => void await page.route("**/rules/game.js", async (route) => {
        // Only the two bolts below the start, so that the first level is short.
        const answer = await route.fetch();
        const body = (await answer.text())
          .replace("new Set(maze.bolts)", "new Set([18, 19].map((row) => maze.index({ col: 9, row })))");
        assert.ok(body.includes("[18, 19]"), "the first level could not be shortened");
        await route.fulfill({ response: answer, body });
      })));
  }

  for (const size of ["desktop", "iPhone"] as const) {
    test(`${name}, ${size}: the best score is still there after a reload`, () =>
      open(engine, name, size, async ({ page, steer, picture }) => {
        assert.equal(await words(page, "#best"), "", "nothing to show before the first game");
        await page.locator("#go").click();
        await steer("down");
        await wait(page, 500);
        // Left in the middle of the game.
        await page.reload({ waitUntil: "networkidle" });
        assert.equal(await words(page, "#best"), "Best score: 20");
        await fits(page);
        await picture("8-best-score");
        await page.locator("#go").click();
        await steer("up");
        await gameOver(page);
        assert.equal(await words(page, "#score"), "0");
        assert.equal(await words(page, "#best"), "Best score: 20", "a worse game changes nothing");
        await page.locator("#go").click();
        await steer("down");
        await wait(page, 500);
        await steer("right");
        await gameOver(page);
        assert.ok(Number(await words(page, "#score")) > 20);
        assert.equal(await words(page, "#best"), "New best score!");
      }, oneLife));

    test(`${name}, ${size}: mute silences the game and stays as set`, () =>
      open(engine, name, size, async ({ page, steer, picture }) => {
        const mute = page.locator("#mute");
        const pressed = (): Promise<string | null> => mute.getAttribute("aria-pressed");
        const down = async (): Promise<void> => {
          await steer("down");
          await wait(page, 500);
          assert.equal(await words(page, "#score"), "20");
        };
        assert.equal(await pressed(), "false");
        await page.locator("#go").click();
        await speakerRuns(page);
        await down();
        const heard = await tones(page);
        assert.ok(heard > 0, "two bolts made no sound");
        await mute.click();
        assert.equal(await pressed(), "true");
        await steer("right");
        await wait(page, 500);
        assert.equal(await words(page, "#score"), "40");
        assert.equal(await tones(page), heard, "a sound while muted");
        await picture("9-muted");

        await page.reload({ waitUntil: "networkidle" });
        assert.equal(await pressed(), "true", "mute was forgotten");
        await page.locator("#go").click();
        await down();
        assert.equal(await tones(page), 0, "a sound while muted, after a reload");
        await page.keyboard.press("m");
        assert.equal(await pressed(), "false");
        await speakerRuns(page);
        await steer("right");
        await wait(page, 500);
        assert.ok(await tones(page) > 0, "no sound after mute was turned off");
        await page.reload({ waitUntil: "networkidle" });
        assert.equal(await pressed(), "false");
      }, listenIn));
  }

  for (const size of ["desktop", "iPhone", "iPhone on its side"] as const) {
    test(`${name}, ${size}: the test version shows its speed after ten seconds of play, beside the maze`, () =>
      open(engine, name, size, async ({ page, picture }) => {
        const speed = (): Promise<string | null> => words(page, "#speed");
        await wait(page, 15_000);
        assert.equal(await speed(), "Measuring speed", "the start screen is not play");
        await page.locator("#go").click();
        await wait(page, 6000);
        await page.locator("#pause").click();
        await wait(page, 15_000);
        assert.equal(await speed(), "Measuring speed", "a pause is not play");
        await page.locator("#go").click();
        await wait(page, 5000);
        // The page's clock, moved by hand, gives a frame every 16 milliseconds.
        assert.equal(await speed(), "62 frames a second");
        await fits(page);
        const [maze, box] = [await page.locator("#maze").boundingBox(), await page.locator("#speed").boundingBox()];
        assert.ok(maze && box && (box.y >= maze.y + maze.height || box.x + box.width <= maze.x), "it covers the maze");
        await picture("11-speed");
      }));
  }

  test(`${name}: the release shows no speed`, () =>
    open(engine, name, "iPhone", async ({ page }) => {
      await page.locator("#go").click();
      await wait(page, 11_000);
      assert.ok(await page.locator("#speed").isHidden());
    }, undefined, release));

  for (const [what, refuse] of Object.entries({
    "will not hand over its storage": () => {
      Object.defineProperty(window, "localStorage", { get() { throw new DOMException("refused", "SecurityError"); } });
    },
    "will not save": () => {
      Storage.prototype.setItem = () => { throw new DOMException("full", "QuotaExceededError"); };
    },
    "has no sound": () => { Reflect.deleteProperty(window, "AudioContext"); },
  })) {
    test(`${name}: the game runs in a browser that ${what}`, () =>
      open(engine, name, "iPhone", async ({ page, steer }) => {
        await page.locator("#mute").click();
        await page.locator("#mute").click();
        await page.locator("#go").click();
        await steer("down");
        await gameOver(page);
        assert.equal(await words(page, "#best"), "New best score!");
        const best = await words(page, "#score");
        await page.locator("#go").click();
        await steer("up");
        await gameOver(page);
        assert.equal(await words(page, "#best"), `Best score: ${best}`, "it is kept until the page closes");
      }, async (page) => { await page.addInitScript(refuse); await oneLife(page); }));
  }

  test(`${name}, desktop: the keyboard alone starts, pauses and goes on`, () =>
    open(engine, name, "desktop", async ({ page }) => {
      await page.keyboard.press("Enter");
      assert.ok(await page.locator("#panel").isHidden());
      for (const key of ["p", "Escape"]) {
        await page.keyboard.press(key);
        assert.equal(await words(page, "#title"), "Paused");
        await page.keyboard.press(key === "p" ? "p" : "Space");
        assert.ok(await page.locator("#panel").isHidden());
      }
    }));

  test(`${name}: everything fits on an iPhone on its side`, () =>
    open(engine, name, "iPhone on its side", async ({ page, steer, picture }) => {
      await fits(page);
      await picture("7-start");
      await page.locator("#go").click();
      await steer("down");
      await wait(page, 500);
      await fits(page);
      // The panel is at its tallest with a best score in it.
      await page.reload({ waitUntil: "networkidle" });
      assert.equal(await words(page, "#best"), "Best score: 20");
      await fits(page);
      const [header, panel] = [await page.locator("header").boundingBox(), await page.locator("#panel").boundingBox()];
      assert.ok(header && panel && panel.y >= header.y + header.height, "the panel covers the buttons");
      await picture("10-best-score");
    }));
}

===== FILE: bolts-and-glitches/browser-checks/serve.ts =====

// Serves dist/ under a sub-folder, as /test is on the real site, so an absolute path in the page fails here too.
// The release is at the root instead: serve("/").
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { extname, join, normalize } from "node:path";

const DIST = join(import.meta.dirname, "..", "dist");
const TYPES: Record<string, string> = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png",
};

export async function serve(folder: "/test/" | "/" = "/test/"): Promise<{ url: string; close: () => void }> {
  const server = createServer(async (request, response) => {
    const path = new URL(request.url ?? "/", "http://localhost").pathname;
    if (path === "/favicon.ico") return void response.writeHead(204).end();
    const file = path === folder ? "index.html" : normalize(path).slice(folder.length);
    try {
      if (!path.startsWith(folder)) throw new Error(`outside ${folder}`);
      const body = await readFile(join(DIST, file));
      response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise<void>((ready) => server.listen(0, "127.0.0.1", ready));
  return { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}${folder}`, close: () => server.close() };
}

===== FILE: bolts-and-glitches/scripts/build.mjs =====

// Builds the web page into dist/: the files in web/ as they are, plus src/ compiled to JavaScript.
import { execFileSync } from "node:child_process";
import { cpSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("..", import.meta.url)));
rmSync("dist", { recursive: true, force: true });
cpSync("web", "dist", { recursive: true });
execFileSync("npx", ["--no-install", "tsc", "-p", "tsconfig.build.json"], { stdio: "inherit" });

===== FILE: bolts-and-glitches/scripts/publish-site.sh =====

#!/usr/bin/env bash
# Assembles the whole website in _site/ from commits that are already on main. It puts nothing online itself.
# Usage: ./scripts/publish-site.sh "<test commit or blank>" "<release tag or blank>"
set -euo pipefail
cd "$(dirname "$0")/.."
test_commit="${1-}" release_tag="${2-}"
main=origin/main

die() { echo "publish-site: $*" >&2; exit 1; }

build() { # commit, target folder
  local work
  work="$(mktemp -d)"
  git worktree add --quiet --detach "$work" "$1"
  (cd "$work" && npm ci --ignore-scripts --no-audit --no-fund && npm run build)
  mkdir -p "$2"
  cp -R "$work/dist/." "$2/"
  echo "$1" > "$2/commit.txt"
  git worktree remove --force "$work"
}

on_main() { git merge-base --is-ancestor "$1" "$main" || die "$1 is not on main"; }

# Everything is checked before anything is built.
if [ -n "$test_commit" ]; then
  [[ "$test_commit" =~ ^[0-9a-f]{40}$ ]] || die "the test commit must be a full 40-character commit"
  git cat-file -e "$test_commit^{commit}" 2>/dev/null || die "no such commit: $test_commit"
  on_main "$test_commit"
fi
if [ -n "$release_tag" ]; then
  [[ "$release_tag" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || die "the release tag must look like v1.0.0"
  release_commit="$(git rev-parse --verify --quiet "refs/tags/$release_tag^{commit}")" || die "no such tag: $release_tag"
  on_main "$release_commit"
fi

rm -rf _site
if [ -n "$release_tag" ]; then build "$release_commit" _site; else mkdir _site; cp -R web-holding/. _site/; fi
if [ -n "$test_commit" ]; then build "$test_commit" _site/test; fi

echo "Root:  ${release_tag:-holding page}"
echo "/test: ${test_commit:-none}"

===== FILE: bolts-and-glitches/.github/workflows/board.yml =====

# Moves this repo's issues and PRs across the Factory board (user Project 1).
# Every trigger here runs the workflow file from main, never from a PR branch,
# and nothing checks out PR code, so the token is only used by reviewed code.
name: board
on:
  issues:
    types: [opened, reopened, labeled, closed]
  pull_request_target:
    types: [opened, reopened, synchronize, ready_for_review, converted_to_draft, closed]
  issue_comment:
    types: [created, edited]
  workflow_dispatch:
    inputs:
      number:
        description: Issue or PR number to place on the board
        required: true
      stage:
        description: Column to put it in
        required: true
        type: choice
        options: [Intake, Planning, Building, Reviewing, Waiting for Juan, Done]
permissions: {}
concurrency:
  group: board-${{ github.event.issue.number || github.event.pull_request.number || inputs.number }}
jobs:
  move:
    # Skip, without starting a runner, every comment except a passing review verdict.
    # Manual runs only from main (S12.4); every other trigger already runs main's copy.
    # A push to a draft leaves it in Building, so it starts no runner (each job bills a full minute, D-037).
    if: >-
      (github.event_name != 'workflow_dispatch' || github.ref == 'refs/heads/main') &&
      !(github.event.action == 'synchronize' && github.event.pull_request.draft) &&
      (github.event_name != 'issue_comment' ||
      (github.event.issue.pull_request && github.event.issue.state == 'open' &&
       ((github.event.comment.user.login == 'chatgpt-codex-connector[bot]' &&
         (contains(github.event.comment.body, 'find any major issues') ||
          contains(github.event.comment.body, '"has_any_findings":false,"has_unresolved_findings":false,"status":"completed"'))) ||
        (github.event.comment.author_association == 'OWNER' &&
         startsWith(github.event.comment.body, 'Reviewer verdict: APPROVED')))))
    runs-on: ubuntu-slim
    # The built-in token reads this repo's issues and PRs; the board token only writes the board.
    permissions:
      issues: read
      pull-requests: read
    timeout-minutes: 3
    env:
      # Classic `project` + `repo`: GitHub needs both to add private items to a personal project (board.md#tokens).
      # Reads go through the built-in token, so this one is used only for the board's own calls.
      GH_TOKEN: ${{ secrets.FACTORY_BOARD_TOKEN }}
      READ_TOKEN: ${{ github.token }}
      OWNER: jpgquant
      PROJECT: 1
      REPO: ${{ github.repository }}
      EVENT: ${{ github.event_name }}
      ACTION: ${{ github.event.action }}
      LABEL: ${{ github.event.label.name }}
      ISSUE_LABELS: ${{ join(github.event.issue.labels.*.name, ',') }}
      NUMBER: ${{ github.event.issue.number || github.event.pull_request.number || inputs.number }}
      DRAFT: ${{ github.event.pull_request.draft }}
      MERGED: ${{ github.event.pull_request.merged }}
      INPUT_STAGE: ${{ inputs.stage }}
      COMMENT_BODY: ${{ github.event.comment.body }}
    steps:
      - name: Pick the column
        id: stage
        run: |
          stage=""
          linked=true
          case "$EVENT/$ACTION" in
            issues/opened|issues/reopened)
              stage=Intake
              case ",$ISSUE_LABELS," in *,plan,*) stage=Planning;; esac ;;
            issues/labeled) [ "$LABEL" = plan ] && stage=Planning ;;
            issues/closed) stage=Done ;;
            pull_request_target/closed)
              # An abandoned PR leaves its issue where it was; the work is not done.
              stage=Done
              [ "$MERGED" = true ] || linked=false ;;
            pull_request_target/converted_to_draft) stage=Building ;;
            pull_request_target/opened|pull_request_target/reopened|pull_request_target/synchronize|pull_request_target/ready_for_review)
              # New commits need a fresh review, so a passed PR goes back to Reviewing.
              if [ "$DRAFT" = true ]; then stage=Building; else stage=Reviewing; fi ;;
            issue_comment/*)
              # A verdict counts only for the commit it reviewed, so it must match the PR head.
              sha=""
              case "$COMMENT_BODY" in "Reviewer verdict: APPROVED"*) sha=any ;; esac
              if [ -z "$sha" ]; then
                # Codex summary comment: only its code-review part, clean and completed.
                sha=$(printf '%s' "$COMMENT_BODY" | grep -Eo '"code_review":(\{|&#123;)"commit_sha":"[0-9a-f]+","has_any_findings":false,"has_unresolved_findings":false,"status":"completed"' \
                  | grep -Eo '[0-9a-f]{7,}' | head -n1 || true)
              fi
              if [ -z "$sha" ] && printf '%s' "$COMMENT_BODY" | grep -q 'find any major issues'; then
                # Codex receipt comment: "**Reviewed commit:** `abc1234567`".
                tick=$(printf '\140')
                sha=$(printf '%s' "$COMMENT_BODY" | grep -Eo "Reviewed commit:\\*\\* ${tick}[0-9a-f]+${tick}" | grep -Eo '[0-9a-f]{7,}' | head -n1 || true)
              fi
              if [ "$sha" = any ]; then
                stage="Waiting for Juan"
              elif [ -n "$sha" ]; then
                head=$(GH_TOKEN="$READ_TOKEN" gh api "repos/$REPO/pulls/$NUMBER" --jq .head.sha)
                case "$head" in "$sha"*) stage="Waiting for Juan" ;; *) echo "Review was for $sha, PR head is $head" ;; esac
              fi ;;
            workflow_dispatch/*) stage="$INPUT_STAGE" ;;
          esac
          echo "stage=$stage" >> "$GITHUB_OUTPUT"
          echo "linked=$linked" >> "$GITHUB_OUTPUT"
          echo "Column: ${stage:-none}"
      - name: Move the card and its linked issues
        if: steps.stage.outputs.stage != ''
        env:
          STAGE: ${{ steps.stage.outputs.stage }}
          LINKED: ${{ steps.stage.outputs.linked }}
          Q_PROJECT: |
            query($owner: String!, $number: Int!) {
              user(login: $owner) { projectV2(number: $number) { id
                field(name: "Status") { ... on ProjectV2SingleSelectField { id options { id name } } } } } }
          Q_ITEM: |
            query($owner: String!, $name: String!, $number: Int!) {
              repository(owner: $owner, name: $name) { issueOrPullRequest(number: $number) {
                ... on Issue { id }
                ... on PullRequest { id closingIssuesReferences(first: 10) { nodes { id } } } } } }
          M_ADD: |
            mutation($project: ID!, $content: ID!) {
              addProjectV2ItemById(input: {projectId: $project, contentId: $content}) { item { id } } }
          M_SET: |
            mutation($project: ID!, $item: ID!, $field: ID!, $option: String!) {
              updateProjectV2ItemFieldValue(input: {projectId: $project, itemId: $item, fieldId: $field,
                value: {singleSelectOptionId: $option}}) { projectV2Item { id } } }
        run: |
          set -euo pipefail
          if [ -z "$GH_TOKEN" ]; then echo "::error::FACTORY_BOARD_TOKEN is not set"; exit 1; fi
          gh api graphql -f owner="$OWNER" -F number="$PROJECT" -f query="$Q_PROJECT" > project.json
          project=$(jq -r '.data.user.projectV2.id' project.json)
          field=$(jq -r '.data.user.projectV2.field.id' project.json)
          option=$(jq -r --arg s "$STAGE" '.data.user.projectV2.field.options[] | select(.name == $s) | .id' project.json)
          if [ -z "$option" ]; then echo "::error::No column named '$STAGE' on the board"; exit 1; fi
          GH_TOKEN="$READ_TOKEN" gh api graphql -f owner="${REPO%/*}" -f name="${REPO#*/}" -F number="$NUMBER" \
            -f query="$Q_ITEM" > item.json
          filter='.data.repository.issueOrPullRequest | .id'
          [ "$LINKED" = true ] && filter="$filter"', (.closingIssuesReferences.nodes[]?.id)'
          jq -r "$filter" item.json |
          while read -r content; do
            item=$(gh api graphql -f project="$project" -f content="$content" -f query="$M_ADD" \
              --jq '.data.addProjectV2ItemById.item.id')
            gh api graphql -f project="$project" -f item="$item" -f field="$field" -f option="$option" \
              -f query="$M_SET" > /dev/null
            echo "Moved $content to $STAGE"
          done

===== FILE: bolts-and-glitches/.github/workflows/checks.yml =====

# Repo checks on every PR: secrets, personal details, broken links, writing limits. Build and tests: game.yml.
name: checks
on:
  pull_request:
  push:
    branches: [main]
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
permissions:
  contents: read
jobs:
  checks:
    runs-on: ubuntu-slim
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Secrets, personal details, links and writing limits
        run: python3 tools/check_repo.py

===== FILE: bolts-and-glitches/.github/workflows/game.yml =====

# Type check, quick tests, build, and the built page in Chromium and WebKit, on every PR that changes code.
# Reads no secrets. The container brings Node and both browsers; its version must match `playwright` in package.json.
name: game
on:
  pull_request:
    paths-ignore: ["**/*.md", "docs/**", "reviews/**"]
  push:
    branches: [main]
    paths-ignore: ["**/*.md", "docs/**", "reviews/**"]
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
permissions:
  contents: read
jobs:
  build-and-test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    container: mcr.microsoft.com/playwright:v1.66.1-noble
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Install the pinned tools
        run: npm ci --ignore-scripts
      - name: Type check and quick tests
        run: npm test
      - name: Build, then open the page in Chromium and WebKit
        run: npm run browser-check

===== FILE: bolts-and-glitches/.github/workflows/merge-gate.yml =====

# Posts the merge-gate commit status on a PR's head commit (D-031). GitHub does not enforce it until the ruleset
# on main exists, which needs GitHub Pro (S12.3, docs/runbooks/merge-gate.md in the factory repo).
# Every trigger here runs this file and tools/ from main, never from a PR branch, and nothing checks out PR
# code, so a PR cannot change the gate that judges it. No pull_request or pull_request_review trigger: those run
# a PR's own copy of this file. The job is named judge so no check is called merge-gate.
name: merge-gate
on:
  pull_request_target:
    types: [opened, reopened, synchronize, edited, ready_for_review, converted_to_draft]
  issue_comment:
    types: [created, edited, deleted]
  push:
    branches: [main]
  workflow_run:
    workflows: [checks, game]
    types: [completed]
  workflow_dispatch:
    inputs:
      pr:
        description: PR number to judge again
        required: true
permissions: {}
jobs:
  judge:
    # One queue per PR, so a verdict from older data can never land after a newer one. A comment on a plain issue
    # and a push to main only fan out: each affected PR is judged in its own dispatched run, in that PR's queue.
    # Set on the job, not the workflow: there a run that skips this job would cancel a verdict waiting in the queue.
    concurrency:
      group: merge-gate-${{ inputs.pr || github.event.pull_request.number || (github.event.issue.pull_request && github.event.issue.number) || github.event.workflow_run.pull_requests[0].number || github.run_id }}
    # Every run bills a full minute, so skip what cannot change a verdict (S5.1). A draft always fails: only the
    # change to draft is judged, and marking it ready judges it again. Comments matter only from Codex when they
    # carry its review state (a review that starts again must turn a green gate red), or from Juan typing himself
    # (his approval). His comment on a plain issue may be an amber plan approval, so the open PRs closing that issue
    # are judged again.
    if: >-
      (github.event_name == 'pull_request_target' &&
       (!github.event.pull_request.draft || github.event.action == 'converted_to_draft')) ||
      (github.event_name == 'push') ||
      (github.event_name == 'workflow_dispatch') ||
      (github.event_name == 'workflow_run' && github.event.workflow_run.event == 'pull_request') ||
      (github.event_name == 'issue_comment' &&
       ((github.event.issue.pull_request && github.event.issue.state == 'open' &&
         github.event.comment.user.login == 'chatgpt-codex-connector[bot]' &&
         contains(github.event.comment.body, 'codex-review-state:v1')) ||
        (github.event.comment.user.login == github.repository_owner && !github.event.comment.performed_via_github_app)))
    runs-on: ubuntu-slim
    timeout-minutes: 3
    permissions:
      actions: write
      contents: read
      pull-requests: read
      issues: read
      checks: read
      statuses: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          ref: ${{ github.event.repository.default_branch }}
          persist-credentials: false
      - name: Judge the PR and post merge-gate, or queue a run per affected PR
        env:
          GH_TOKEN: ${{ github.token }}
          MAIN: ${{ github.event.repository.default_branch }}
          NUMBERS: ${{ inputs.pr || github.event.pull_request.number || github.event.issue.number || join(github.event.workflow_run.pull_requests.*.number, ' ') }}
          FAN_OUT: ${{ github.event_name == 'push' && '--open' || (github.event_name == 'issue_comment' && !github.event.issue.pull_request && '--issue') || '' }}
        run: |
          set -euo pipefail
          if [ -n "$FAN_OUT" ]; then
            # Runs started with this token trigger no workflow except a dispatch, which is why it is used here.
            python3 tools/merge_check.py "${NUMBERS:-0}" --repo "$GITHUB_REPOSITORY" "$FAN_OUT" | while read -r n; do
              gh api -X POST "repos/$GITHUB_REPOSITORY/actions/workflows/merge-gate.yml/dispatches" \
                -f ref="$MAIN" -f "inputs[pr]=$n"
              echo "Queued a judgement of #$n"
            done
            exit 0
          fi
          for n in $NUMBERS; do
            case "$n" in *[!0-9]*|'') echo "::error::not a PR number: $n"; exit 1 ;; esac
            python3 tools/merge_check.py "$n" --repo "$GITHUB_REPOSITORY" --gate
          done

===== FILE: bolts-and-glitches/.github/workflows/publish.yml =====

# Puts the website online at bolts.jpgaifactory.com. Red: Juan says yes before every run (AGENTS.md).
# Runs only by hand and only from main. One run sets the whole site, so both inputs say exactly what will be online:
# a blank test commit removes /test, and a blank release tag shows the holding page at the root.
name: publish
on:
  workflow_dispatch:
    inputs:
      test_commit:
        description: Full commit on main to show at /test (blank = no test version)
        required: false
        default: ""
      release_tag:
        description: Release tag to show at the root, for example v1.0.0 (blank = holding page)
        required: false
        default: ""
concurrency:
  group: publish
  cancel-in-progress: false
permissions: {}
jobs:
  build:
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 24
      - name: Assemble the site
        env:
          TEST_COMMIT: ${{ inputs.test_commit }}
          RELEASE_TAG: ${{ inputs.release_tag }}
        run: ./scripts/publish-site.sh "$TEST_COMMIT" "$RELEASE_TAG"
      - uses: actions/upload-pages-artifact@184611a949513b20f61dfa428290541c8711cfdf # v5.0.1
        with:
          path: _site
          retention-days: 3
  deploy:
    needs: build
    runs-on: ubuntu-slim
    timeout-minutes: 10
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.deploy.outputs.page_url }}
    steps:
      - id: deploy
        uses: actions/deploy-pages@368f82528645a54fb793d4d04e342629a3f51346 # v5.0.1

===== FILE: bolts-and-glitches/skills/README.md =====

# Skills

Procedures loaded only when a task needs them. One screen each. Factory copies come from JPGAIFactory commit `cc3d71a69c` (23 Dec 2026) and change only by an update PR from the factory; the game's own skill changes in this repo's `rules:` PRs.

| Skill | Use when |
| --- | --- |
| [browser-game-testing](browser-game-testing.md) | Building or checking any part of the game |
| [plan-request](plan-request.md) | A request is bigger than one PR (factory copy) |
| [metrics-block](metrics-block.md) | Opening or updating any PR (factory copy) |
| [stage-review](stage-review.md) | A stage gate needs its independent ChatGPT review (factory copy) |
| [ci-on-a-budget](ci-on-a-budget.md) | Writing or changing any CI workflow (factory copy) |
| [diagrams](diagrams.md) | A page explains structure, flow, order or layers (factory copy) |
| [test-driven-development](test-driven-development.md) | Writing or changing behaviour (factory copy) |
| [systematic-debugging](systematic-debugging.md) | Anything fails unexpectedly (factory copy) |
| [verification-before-completion](verification-before-completion.md) | Before saying anything is done (factory copy) |

The last three are shortened from [superpowers](https://github.com/obra/superpowers) by Jesse Vincent and contributors, MIT licence (see [THIRD_PARTY.md](THIRD_PARTY.md)).

===== FILE: bolts-and-glitches/skills/THIRD_PARTY.md =====

# Third-party material

`test-driven-development.md`, `systematic-debugging.md` and `verification-before-completion.md` are shortened from the superpowers project by Jesse Vincent and contributors, https://github.com/obra/superpowers, under this licence:

```
MIT License

Copyright (c) 2025 Jesse Vincent

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

===== FILE: bolts-and-glitches/skills/browser-game-testing.md =====

# Test a browser game

Use when building or checking anything in the game: rules, screen, swipes, sound, saved score or speed.

## Which level

| Change | Run | Where |
| --- | --- | --- |
| Game rules | `npm test` | Any workspace, in under a second |
| Screen, input, sound, saved score | also `npm run browser-check` | The Playwright container below |
| Swipe feel, real speed | Juan plays on his iPhone | S1.6, S2.2 and S2.5 only |

## Rules without a screen

- A rule file takes the game state, the input and the time step, and returns the new state. It never reads `document`, `window`, `Date.now()` or `Math.random()`: pass a seeded random source in, so a failing game can be replayed from its seed.
- Test the limits first: turning into a wall, two glitches on one tile, the last bolt and the last life in the same step, a battery taken while another runs.
- In the 1,000-game test, a stuck game is one where nothing scores or dies within a fixed number of steps. Print the seed of any failure.

## Browser checks

Chromium and WebKit must both pass. WebKit is the engine inside Safari, not Safari itself, so it does not prove swipe feel, sound or speed on a real iPhone.

In Claude's cloud workspace, WebKit runs only from the container (its download site is blocked):

```sh
sudo dockerd >/tmp/dockerd.log 2>&1 &
docker run --rm -v "$PWD":/work -w /work --network host mcr.microsoft.com/playwright:v1.66.1-noble npm run browser-check
```

- The container version, `playwright` in `package.json` and `.github/workflows/game.yml` must name the same version.
- The checks serve the page under `/test/`, as the test version is online, so an absolute path such as `/main.js` fails here instead of on Juan's phone.
- Emulate the iPhone with Playwright's own device entry. Send swipes as touch events, not mouse moves.
- Reload the page to test the saved score, and block storage once: private browsing can refuse it, and the game must still run.
- Put a screenshot of each changed screen in the PR.

## Speed on the iPhone

Count frames with `requestAnimationFrame` over 10 seconds of play and show the number on the test version. Low Power Mode limits Safari to 30 frames a second, so Juan turns it off first. The target is 50 or more.

===== FILE: bolts-and-glitches/skills/ci-on-a-budget.md =====

# CI on a budget

Carried over from the dotfiles setup.

Read this before adding or changing a CI workflow. The user pays for nothing they did not choose, so CI
must stay inside GitHub's free allowance.

## The allowance

Public repositories run on GitHub's standard runners for free. Private repositories on a free account
get a monthly allowance of minutes and artifact storage. The rate depends on the runner's operating
system. Check GitHub's billing page before choosing a runner. Keep the Actions spending limit at
a $5 safety ceiling (D-037), so a busy month never stops the required merge checks.

## Rules

1. **Check locally first.** Run fast checks in the git hooks (`tools/githooks`) and focused
   tests before pushing. CI skips checks the hooks and focused run already proved. If CI fails,
   read the log before rerunning and rerun only when there is a reason to expect a different result.
2. **One run per commit.** Trigger on `pull_request`, and on `push` to `main` only. Never both push
   and pull request for the same branch.
3. **Cancel superseded runs** on pull requests:
   `concurrency: {group: "${{ github.workflow }}-${{ github.ref }}", cancel-in-progress: true}`.
   Never cancel runs on `main`.
4. **Skip what cannot matter.** `paths-ignore` for docs-only changes (`**/*.md`, `docs/**`).
5. **Linux unless the code needs another system.** `ubuntu-latest` for builds; `ubuntu-slim` (a third
   of the price) for short jobs. Each job bills a full minute; a job-level `if:` skips it for free.
   Windows or macOS only for code that needs them.
6. **Build once.** One job builds and tests, or later jobs reuse the build output. Cache dependencies
   with the setup action's own cache option.
7. **Every job has `timeout-minutes`**, usually 10 or less, so a hung job cannot eat the allowance.
8. **Slow suites on demand.** A long suite runs from `workflow_dispatch` or a weekly schedule, never on
   every push. No schedules otherwise.
9. **Short artifact retention:** `retention-days: 3` or less, and upload only what someone will read.
10. **Pin actions to a commit SHA** with the version in a comment, for example
    `uses: actions/checkout@<full sha> # v4`. Look the SHA up from the action's release page when
    writing the workflow.
11. **Prove it once.** Push the workflow on a branch, read the run, then merge.

## A starting point

```yaml
name: CI
on:
  pull_request:
  push:
    branches: [main]
    paths-ignore: ["**/*.md", "docs/**"]
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@<sha> # v4
      - # set up the language with its cache option, install, then run checks that need CI
```

Once a month, or when the user asks about cost, check usage on GitHub's billing page and tell the user
plainly where it stands.

**Why:** most CI cost is repeated work: the same commit tested twice, docs changes running full builds,
slow suites on every push and jobs left hanging.

===== FILE: bolts-and-glitches/skills/diagrams.md =====

# Diagrams

Use when a page explains structure, flow, order or layers. Juan reads diagrams faster than prose, so add one wherever it helps, in the page it explains, not on a new page.

## Rules

- Write diagrams as Mermaid fenced blocks (` ```mermaid `). GitHub draws them, the MkDocs site draws them, and they diff like text. No image files unless Mermaid cannot show it.
- One idea per diagram, about 12 boxes at most. Top to bottom (`flowchart TB`) for layers, left to right (`flowchart LR`) for flows and timelines.
- Rounded boxes with a bold title and a short second line: `id("<b>Title</b><br/>detail · detail")`.
- Use the palette below, by meaning, the same in every repo. Paste the `classDef` lines at the end of each diagram. Give a subgraph `style <id> fill:#FFFFFF,stroke:#D0D7DE`.
- A diagram drawn from docs rather than checked against the code, or a platform result only Juan can run, gets a caption under it in italics: *Inferred from the docs, not verified against the code.* Never present a guess as verified architecture.
- Keep the table or prose next to it. The diagram is the overview; the text holds the facts and links.
- A PR that changes what a diagram shows updates the diagram (AGENTS.md section 5).

## Palette

| Class | Meaning | Look |
| --- | --- | --- |
| `core` | The shared core or the main thing the page is about | Blue |
| `host` | Hosts, adapters, tools, ordinary steps | Grey |
| `check` | Tests, checks, evidence, audit, done stages | Green |
| `person` | Juan or another person's step | Yellow |
| `planned` | Not built yet, blocked or switched off | Orange, dashed |

```mermaid
flowchart TB
    M("<b>Inputs</b><br/>what feeds the core") --> C("<b>Shared core</b><br/>the main logic")
    C --> A("<b>Adapter A</b>") & B("<b>Adapter B</b>")
    A & B --> E("<b>Checks</b><br/>tests · audit")
    J("<b>Juan</b><br/>approves") -.-> C
    F("<b>Future part</b><br/>not built yet")
    class M,A,B host
    class C core
    class E check
    class J person
    class F planned
    classDef core fill:#E8EDFC,stroke:#2F5BD8,stroke-width:2px,color:#1F2328
    classDef host fill:#F0F2F5,stroke:#5F6B7A,stroke-width:1.5px,color:#1F2328
    classDef check fill:#EEF6EE,stroke:#3E8E41,stroke-width:2px,color:#1F2328
    classDef person fill:#FFF6D6,stroke:#B58900,stroke-width:1.5px,color:#1F2328
    classDef planned fill:#FBF3EC,stroke:#D9822B,stroke-width:2px,stroke-dasharray:6 4,color:#1F2328
```

The `color` setting keeps text dark on the light fills in GitHub's dark mode.

## Check before the PR

Preview on github.com (the PR's Files tab, "Display the rich diff") or run the local docs site (`sh tools/docs.sh`). A Mermaid syntax error shows as a red box on GitHub; fix it before asking for review.

===== FILE: bolts-and-glitches/skills/metrics-block.md =====

# Metrics block

Every PR body ends with this block. Fill every line; write `unknown` with a reason rather than guess.

```markdown
## Metrics
- Issue: #<n>
- Tier: green | amber | red
- Purpose: product | maintenance | factory | admin
- Fixes: #<PR> | none
- Builder: <model>, <effort>
- Wall-clock time: <start> to <end> (<minutes> min)
- Juan's active minutes: <n> (approvals, reviews, manual checks); reported | estimate
- Extra spend: none | <amount and currency, e.g. NZ$4 API credits> (money paid beyond the monthly plan fees and free allowances)
- CI minutes: <n, from the run page>
- Review rounds: <n> (rework rounds after review; 0 = merged as reviewed)
- Not verified: <what, and why>
```

Rules:

- Times come from timestamps (issue, first commit, PR open), not memory.
- Juan's minutes: the number comes first, then "reported" (Juan said it, or the thread's timestamps show it) or
  "estimate". When the same work spans PRs, count it on one and write `counted on <repo>#<n>` on the others, with no
  other number in the line.
- Purpose: `product` changes the product's own code or tests; `maintenance` keeps a product's docs, CI or rules
  current; `factory` is the factory working on itself; `admin` is setup, accounts and housekeeping.
- Fixes: the earlier merged PR whose mistake this PR corrects (`owner/repo#n` for another repo), or `none`. The
  weekly report counts these as escaped defects, by the tier of the PR they fix.
- Extra spend: `none` when the work stayed inside the monthly plans and free allowances; otherwise the amount with its
  currency (`NZ$`/`NZD`, `US$`/`USD`; a bare `$` counts as USD). Cost itself is measured per month from the plan fees in the
  factory's `tools/fees.json`, split over merged PRs and accepted outcomes in the weekly report (D-021).
- GitHub Actions use above the free $12 a month is extra spend too. Once it is used up (the repo's status page says
  so), write billed minutes times list price, for example `US$0.05 Actions (list price)`: $0.002 a minute on
  `ubuntu-slim`, $0.006 on `ubuntu-latest`; every job bills a full minute.
- After each push, ask Codex again (`@codex review`): the weekly report counts a merge as verified only when the head
  commit passed CI and Codex finished on it with no findings.
- Update the block when the PR changes after review. "0 so far" counts as unknown until updated;
  the report also reads rework rounds from the API.
- When Juan had to step in (D-026: anything beyond a card answer, an approval, a merge or the final acceptance
  check), open an issue `Step-in: <what happened>` with the `juan-stepped-in` label in the product repo; add
  `factory-fix` when the factory itself caused it (D-035). Before Juan accepts a release, ask him once, on a card,
  whether he did any extra work, and write his answer in the acceptance issue (D-040).
- The weekly summary reads these blocks, so keep the labels exactly as above.

===== FILE: bolts-and-glitches/skills/plan-request.md =====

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

===== FILE: bolts-and-glitches/skills/stage-review.md =====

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

===== FILE: bolts-and-glitches/skills/systematic-debugging.md =====

# Systematic debugging

Shortened from superpowers (MIT, see THIRD_PARTY.md).

**Rule:** find the root cause before changing code. A fix for a symptom is a guess.

1. **Investigate.** Read the full error and stack trace. Reproduce it reliably. Check what changed recently (`git log`, `git diff`). In a multi-step system, log what goes in and out of each step to find where it breaks.
2. **Compare.** Find similar code that works. List every difference between working and broken, however small.
3. **Hypothesise.** State one hypothesis: "X causes it because Y". Test it with the smallest change that would prove or disprove it. One variable at a time.
4. **Fix.** Write a failing test that reproduces the bug. Fix the root cause, once. Run the full relevant tests.

Stop rules:

- If a fix does not work, go back to step 1 with what you learned. Do not stack fixes.
- After three failed fixes, stop. The problem is probably the design, not the code. Write up what you know and ask Juan before trying a fourth.
- Do not say "it should work now" without running it.

Red flags: changing several things at once, "let me just try", fixing where the error appears rather than where the bad value came from.

===== FILE: bolts-and-glitches/skills/test-driven-development.md =====

# Test-driven development

Shortened from superpowers (MIT, see THIRD_PARTY.md).

**Rule:** no production code without a failing test first. If you wrote code before the test, delete it and start from the test.

Cycle, one behaviour at a time:

1. **Red.** Write one small test for the next behaviour. Run it. Watch it fail for the expected reason (not a typo or import error). A test you never saw fail proves nothing.
2. **Green.** Write the least code that makes it pass. Run the tests. All pass.
3. **Refactor.** Clean up names and duplication with the tests green. Run them again.

Good tests:

- Test behaviour through the public interface, not internals or mocks. Mock only what is slow, external or non-deterministic.
- One behaviour per test; the name says what should happen.
- Cover edge cases and errors, not only the happy path.

Exceptions need Juan's approval on the issue: throwaway spikes (deleted afterwards), generated code, pure configuration, and code that cannot run outside its platform (for example NT8). For those, say on the PR what verifies the change instead.

Red flags: "I'll add tests after", "too simple to test", a test that passed the first time it ran, editing a test to make it pass.

===== FILE: bolts-and-glitches/skills/verification-before-completion.md =====

# Verification before completion

Shortened from superpowers (MIT, see THIRD_PARTY.md).

**Rule:** no claim of done, fixed, passing or working without fresh evidence from this session.

Before any such claim:

1. Name the command that proves it.
2. Run it now, in full.
3. Read the whole output and the exit code.
4. Report what it actually shows, with the output. If it shows failure, say so.

| Claim | Needs | Not enough |
| --- | --- | --- |
| Tests pass | Test run output: 0 failures | An earlier run, "should pass" |
| Build works | Build exit code 0 | Lint passing |
| Bug fixed | The reproduction now passes | Code changed |
| Requirements met | Each line of the issue checked | Tests passing |
| Subagent or tool finished | The diff and a check run | Its own report |

Words that mean you have not verified: "should", "probably", "seems to", "looks correct". Replace them with a run.

What you could not verify (for example NT8 Playback, Juan's Mac) goes in the PR's "Not verified" line, with who can check it.
