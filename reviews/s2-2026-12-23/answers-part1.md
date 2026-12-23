===== FILE: bolts-and-glitches/skills/verification-before-completion.md =====

Gate MET WITH FIXES  
Ready for the release step YES WITH CHANGES

This verdict sets aside the checks only the owner can make. Keep the game and difficulty as played. Before publishing, tie the checks to the exact release build, verify that the maze actually draws (`browser-checks/page.check.ts` — `drawing` only compares paused frames) and plan the overnight score check. A passing review gives no permission to publish. S2 stays open until all ten lines and owner acceptance are recorded (`docs/Roadmap.md`, S2).

| Line | Result | Evidence |
|---|---|---|
| 1. Open by link without setup | Open | `web/index.html` loads the game directly. `browser-checks/page.check.ts` — `open` uses two engines. `docs/ReleaseChecks.md` line 1 does not identify the Mac browser tested. Confirm the public root in iPhone Safari and Mac Safari and Chrome. |
| 2. Steer and stay inside walls | Supported | `src/screen/controls.ts` — `listen` handles arrows and swipes. `src/rules/game.test.ts` — “never enters a wall” checks both ends of moves. Device feedback in `docs/ReleaseChecks.md` line 2 supports ordinary steering. Two fingers can interrupt it (part 2). |
| 3. Reach every bolt and speed up | Verified in logic | `src/rules/maze.test.ts` — “every bolt can be reached”. I also fed seed 2 from `src/rules/thousand-games.test.ts` — `choose` through `src/screen/session.ts` — `tick`. All 184 bolts cleared. Level 2 restored 184, keeping 1,940 points and one life. `src/rules/game.ts` — `pace` rises from 1 to 1.5 by level 6. |
| 4. Three lives, score and restart | Supported | `src/rules/game.ts` — `meet` takes one life even on double contact. `browser-checks/page.check.ts` — “three lost lives” checks the score, then zero points and three lives on restart. |
| 5. Battery catches score | Verified in logic | `src/rules/game.ts` — `collect`, `meet`, `slice` give six seconds of game time, with 100 points for the first catch, 200 for the second. I counted 1,317 catches. |
| 6. Pause, leave and mute | Supported | `src/screen/session.ts` — `pause`, `tick` freeze play. `browser-checks/page.check.ts` — “pauses itself” sends simulated events and “mute silences” counts tone starts. Actual call recovery is unverified. |
| 7. Best score tomorrow | Open | `src/screen/store.ts` — `newStore` separates `/test/` and `/`. “Still there after a reload” in `browser-checks/page.check.ts` covers one visit. Reopen the same path and browser next day on both devices. |
| 8. 1,000 complete games | Verified in logic | `src/rules/thousand-games.test.ts` — `playAll`, `check`. I reproduced 1,000 finishes without a failure, 237 levels cleared, highest level 5. All 100 separate level-20 starts finished. |
| 9. At least 50 frames per second | Reported | `docs/ReleaseChecks.md` line 9 reports the threshold on the test game. `src/screen/speed.ts` — `newSpeedometer` rounds down. CANNOT TELL the exact reading or whether Low Power Mode was off. |
| 10. Two full games | Open | `docs/Roadmap.md` S2.5 requires the owner to play from start to game over on both devices after release. |

I read the whole `cd2ecc2` packet. I ran the 82 bundled test cases in memory with types removed, substitute assertions and bundled text for file checks. All passed there. I did not run the project commands, type check, build, browsers or devices. Browser results are reported in `docs/ReleaseChecks.md` for `65de54e`.
