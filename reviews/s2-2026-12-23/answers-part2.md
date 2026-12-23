# Part 2 — What a player can trust

I ran the bundled logic in memory and simulated input, storage, sound failure and animation frames. I did not run browsers or devices.

## Game and screen

- `src/rules/game.ts` — `steer` queues blocked turns and allows reversal between tiles. `moveRobot` checks each tile. `slice` checks contact at most 20 ms apart. At top speed the fastest head-on approach per slice is (6 + 4.5) × 1.5 × 0.02 = 0.315 tiles against a 0.6 contact distance. A final bolt or battery wins a tie. `meet` charges one life or awards increasing points. `collect` restarts the six-second timer and bonus. `nextLevel` keeps score and lives. `src/rules/glitches.ts` — `goalOf` gives four distinct targets or search behaviours.
- `src/main.ts` — `frame` uses elapsed time. `src/screen/session.ts` — `tick` caps it at 100 ms, so stalls slow play. Pausing freezes the rules while drawing continues. Down for half a second scored 20 at simulated 30, 60 and 120 Hz.
- `src/screen/controls.ts` — `listen` pauses when the page is hidden, the player leaves or the window loses focus. It ignores starts on buttons, cancels other touch starts and listens for arrows across the window. `src/main.ts` — `show` focuses Play or Go on. `browser-checks/page.check.ts` — `swipe` dispatches ordinary events with invented touches. CANNOT TELL whether Safari intercepts an edge swipe.
- On resume, `goOn` in `src/main.ts` calls `wake` in `src/screen/sound.ts` (`newSpeaker`). A refused start can leave play silent. Lock or take a call, return, press Go on and collect a bolt. CANNOT TELL whether sound returns.
- `src/screen/store.ts` — `newStore`, `saveBest` tolerate refusal, leaving the score in memory. Test and root keys differ. `src/screen/store.test.ts` — “a lower one never replaces it” checks sequential saves. Overlapping reads followed by writes of 120 then 50 can leave 50. I forced that order in memory.
- `web/style.css` — `body` pads around the notch. `src/main.ts` — `fit` observes resizing. `src/screen/draw.ts` — `painter.fit` scales 23 rows to fit. Rotate with a saved best or shrink the window. At 230 pixels high the stage allows only 230 ÷ 23 = 10 pixels per tile. `browser-checks/page.check.ts` — `fits` checks only bounds.
- Reasonable page privacy. `web/index.html` — Content-Security-Policy restricts assets to this site and blocks connection requests and form submissions. I found no tracking. `src/no-tracking.test.ts` — `SENDS` checks known names only. Normal page requests still reach the host. CANNOT TELL what it logs.
- Familiar maze chase. I found no obvious copied name or asset in `web/index.html` — title, `src/rules/maze.ts` — `MAZE`, `src/screen/draw.ts` — `drawRobot`, `outline`, or `src/screen/sound.ts` — `TONES`. CANNOT TELL provenance from code alone.

## Top risks

| Risk | Severity | Evidence, reproduction and consequence |
|---|---|---|
| Invisible play | Medium | If `src/screen/draw.ts` — `painter.draw` returns without drawing, `browser-checks/page.check.ts` — `drawing` compares two paused images only. Scores and identical blank images can pass. |
| Sound stops play | Medium | With a running sound context, make `createOscillator` throw on the first bolt. `src/screen/sound.ts` — `playTone` lets it escape `src/main.ts` — `show`. I saw zero further frames queued by `frame`. CANNOT TELL whether this happens on devices. |
| Lost turn | Low | `src/screen/controls.ts` — `listen`. Hold one finger, tap elsewhere on the maze with another, then move the first 30 pixels. I got no turn until touching again. |
| False record | Low | `src/main.ts` — `show`, `bestLine`. Pause tab A at 20, score 40 in B, finish A at 20. I saw “New best score!” in A. Storage still held 40. |
| Misleading catch | Low | `src/screen/session.ts` — `tick` freezes the previous frame. Seed 1, idle, 71 × 100 ms showed centres one tile apart on losing a life. |

## Claim corrections

`docs/ReleaseChecks.md` run counts reconcile (82 cases and 8 + 4 + 3 + 1 + 3 + 2 = 21 checks per engine). Its seven shown lines mix tests and reports. `browser-checks/page.check.ts` — “the last bolt” substitutes two bolts. “Has no sound” removes the sound API, missing the failure above. The packet’s “every listed file” overstates coverage. Its tree also lists `package-lock.json` and `docs/profile.yaml` without contents.
