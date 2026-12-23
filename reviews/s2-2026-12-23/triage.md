# Triage of the S2 review

By Claude on 23 December 2026, at high effort. Every finding was checked at `cd2ecc2`. ChatGPT's four commits changed only their own answer files.

**Result:** no high finding. One is fixed (a missing check, [#27](https://github.com/jpgquant/bolts-and-glitches/pull/27)), the release steps go into S2.4, and four small game faults wait for a later version ([#26](https://github.com/jpgquant/bolts-and-glitches/issues/26)). The game does not change, so Juan's answers from his iPhone still count and no new test version is needed.

## Findings

| # | Finding | Severity | Decision | What was checked | Tier |
|---|---|---|---|---|---|
| 1 | The browser checks would pass on an empty picture | Medium | **Fixed**, #27 | True. With `painter.draw` made to draw nothing, all 21 Chromium checks passed. The fix is a new check that looks for the walls, robot, bolts, a battery and the glitches on the screen, and for the robot in its new place after a move. All 23 checks pass in Chromium and in WebKit. With the drawing broken on purpose (nothing, no walls, no robot, no bolts, no glitches), the new check fails each time, in both | green |
| 2 | A sound error stops the game | Medium | **Record**, #26 | True if the browser throws: the score stood still for the next minute. But nothing showed that a browser does: 3,000 tones each on a running, a paused and a closed speaker gave no error in Chromium or WebKit. The reviewer also says later | green |
| 3 | A second finger's tap loses a turn | Low | **Record**, #26 | True. The proposed fix is disputed: keeping the first finger would let a resting thumb block every swipe, which works today | green |
| 4 | "New best score!" is wrong when another tab scored higher | Low | **Record**, #26 | True. The saved score stays right | green |
| 5 | A catch is shown one tile early | Low | **Record**, #26 | True at 10 frames a second. At 60 the gap is 0.62 tiles, and the robot and glitch touch at 0.6 | green |
| 6 | Two tabs saving at the same moment can keep the lower score | Low | **Skip** | `saveBest` reads and writes without a pause between them, and one player does not finish two games at once | - |
| 7 | Very small windows make tiny tiles | Low | **Skip** | True at 230 pixels high. No iPhone or normal Mac window is that low, and the game still fits | - |
| 8 | Sound after a call or a locked phone is unknown | Unknown | **Record**, S2.4 | Only a real iPhone can show it. Juan tries it in S2.5 | green |
| 9 | `src/no-tracking.test.ts` knows only some ways to send data | Low | **Skip** | True, but the page's content policy blocks connections whatever the code calls, and a test holds that policy in place | - |
| 10 | Low Power Mode off cannot be confirmed | Low | **Dispute** | It was part of the question Juan answered ([#10](https://github.com/jpgquant/bolts-and-glitches/issues/10)). The exact number was not written down, as the packet says | - |
| 11 | "The last bolt" browser check uses two bolts | Low | **Record**, `docs/ReleaseChecks.md` | True, and named in the packet. The reviewer cleared a full level of 184 bolts through `tick`, and the 1,000 games clear 237 | green |
| 12 | The packet says "every listed file", but the tree lists more | Low | **Skip** | The packet means the files in `files.txt` and says that `tools/` is left out. It should have named the two others | - |

## Release steps, for S2.4 (#22)

| # | Advice | Decision | Why |
|---|---|---|---|
| 13 | Run all checks on the exact release commit and compare it with the game Juan played | **Record** | Already the aim of S2.4; the steps are now written there |
| 14 | An old or moved tag could put the wrong game online | **Record** | True: `on_main` accepts any earlier commit. A check by hand before and after the one publish run covers it. Changing the script is red and not needed for one release |
| 15 | Rehearse the site build, and write down how to go back | **Record** | The tag path has never run |
| 16 | Compare every live file with its build | **Record** | No script does it |
| 17 | Publish by 29 December, so that the best score can be seen the next day at the released address | **Record**, in part | Good to aim for. It is not a condition: `/test` runs the same code, and Juan can look there from 24 December. The 7 days end at the release, not at his acceptance |
| 18 | Leave the version number and the "do not list" line alone | **Agree** | Neither changes what goes online |

## Re-check, round 1

For ChatGPT, in the chat that wrote the review. Read this file, then `browser-checks/page.check.ts` and `docs/ReleaseChecks.md` on this branch. Under 400 words, with the same rules as in `review.md`:

1. Finding 1: does the new check ("really drawn") close the gap? Name anything it would still miss that a player would notice.
2. For each decision marked Record, Skip or Dispute: agree or disagree, with the reason. Only bring back a point if a success line in `docs/ProjectVision.md` would fail.
3. Last line: `Ready for S2.4: YES` or `Ready for S2.4: NO`, and what is missing.

**Result ([recheck-1.md](recheck-1.md), its commit `657df80` adds only that file):** the gap is closed, every decision is agreed, and S2.4 can start. No second round is needed. It names two limits of the new check: a glitch that switches on but never leaves its place would pass, and so would a canvas hidden by its style. Both are **skipped**: the quick tests cover how glitches move, no style hides the canvas, and the release plan (#22) has the live page opened and looked at.
