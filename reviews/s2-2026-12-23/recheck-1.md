# S2 re-check, round 1

**1. Fixed.** PR #27 changes only tests and documents. In `browser-checks/page.check.ts`, “really drawn” samples a wall, bolts, a battery and four outlines. After Down it requires the robot at (9,19) and clear floor behind.

I ran the assertions with simulated pixels. A blank canvas, missing battery and stationary robot each failed. A red tracker stuck at (1,1) passed because `corridor` includes home. Setting canvas opacity to zero would hide play while `share` still reads the pixels. These are test limits. I did not run browsers or devices. `docs/ReleaseChecks.md` reports 23 passes per engine.

## Decisions

- **2 Agree.** Forcing `playTone` in `src/screen/sound.ts` to throw stops play. Triage reports no natural failure.
- **3 Agree.** A second tap takes control in `src/screen/controls.ts` (`listen`). Keeping the first finger risks a resting thumb blocking swipes.
- **4 Agree.** Score 20, then 40 in another tab. `src/main.ts` (`bestLine`) can still announce 20 as a record. The higher save survives.
- **5 Agree.** `src/screen/session.ts` (`tick`) freezes the previous frame. The catch still costs one life.
- **6 Agree to skip.** `src/main.ts` (`show`) saves midgame, so simultaneous finishes are unnecessary. Overlapping `src/screen/store.ts` (`saveBest`) writes remain hypothetical on devices.
- **7 Agree.** At 230 pixels high, `src/screen/draw.ts` (`painter.fit`) preserves all rows.
- **8 Agree.** Only device play can confirm sound. Lock the iPhone, resume (`src/main.ts`, `goOn`) and collect a bolt.
- **9 Agree.** The content policy in `web/index.html` blocks connection requests independently of `src/no-tracking.test.ts` (`SENDS`).
- **10 Agree.** Triage says the question specified Low Power Mode off. `docs/ReleaseChecks.md` line 9 reports the threshold. CANNOT TELL the exact rate.
- **11 Agree.** `docs/ReleaseChecks.md` line 3 distinguishes the two-bolt test from 237 full clears.
- **12 Agree.** The file list wording in `bundle.md` affects no success line.
- **13 Agree.** Repeat `docs/ReleaseChecks.md` checks on the release commit and compare all 13 files for changes.
- **14 Agree.** Verify the tag because `scripts/publish-site.sh` (`on_main`) accepts older commits.
- **15 Agree.** Rehearse `scripts/publish-site.sh` (`build`) and rollback. A blank tag restores the holding page.
- **16 Agree.** Compare live files. `scripts/publish-site.sh` (`build`) labels the commit without verifying served bytes.
- **17 Agree.** `src/screen/store.ts` (`newStore`) separates paths. Reopening the unchanged `/test/` game next day counts. The deadline covers release.

Ready for S2.4: YES — Publication needs approval. Acceptance awaits Mac browser confirmation, overnight scores and full release games on both devices.
