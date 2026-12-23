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
