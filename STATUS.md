# STATUS

Updated 2026-12-23 by the builder. Every stage in order: [docs/Roadmap.md](docs/Roadmap.md).

## Overall status

On track: the game is released. `v1.0.0` went online on 23 December 2026, the first of the 7 days and a week before the deadline. Juan has played it on both devices; his best-score check on 24 December and his acceptance are left.

## Phase

S2, the release ([#18](https://github.com/jpgquant/bolts-and-glitches/issues/18)). S2.1, tuning, is done and changed nothing in the game: Juan found the difficulty about right. S2.2, the checks, is done: everything passed in both browser types ([list](docs/ReleaseChecks.md)). S2.3, the ChatGPT review, is done: nothing serious, nothing changed in the game, and its re-check says ready for release ([triage](reviews/s2-2026-12-23/triage.md)). S2.4, the release, is done: [`v1.0.0`](https://github.com/jpgquant/bolts-and-glitches/releases/tag/v1.0.0) is online at [bolts.jpgaifactory.com](https://bolts.jpgaifactory.com), the same game Juan played, and [/test](https://bolts.jpgaifactory.com/test) still shows the test version. S2.5, Juan's acceptance ([#31](https://github.com/jpgquant/bolts-and-glitches/issues/31)), is under way: one full game on each device, both Mac browsers and the sound after locking the iPhone are done.

## Priorities

- S2.5: Juan looks whether his best score is still there a day later, then closes the acceptance issue ([#31](https://github.com/jpgquant/bolts-and-glitches/issues/31)).

## Milestones

- 23 Dec: setup done; a holding page went online at [bolts.jpgaifactory.com](https://bolts.jpgaifactory.com).
- 23 Dec: S1.1 done, the rules without a screen ([#12](https://github.com/jpgquant/bolts-and-glitches/pull/12)).
- 23 Dec: S1.2 done, the glitches, battery and faster levels; the computer played 1,000 games ([#13](https://github.com/jpgquant/bolts-and-glitches/pull/13)).
- 23 Dec: S1.3 done, the screen, swipes, arrow keys and pause ([#14](https://github.com/jpgquant/bolts-and-glitches/pull/14)).
- 23 Dec: S1.4 done, sounds, mute and the saved best score ([#15](https://github.com/jpgquant/bolts-and-glitches/pull/15)).
- 23 Dec: S1.5 done, the test version is online with its frame rate ([#16](https://github.com/jpgquant/bolts-and-glitches/pull/16), [#9](https://github.com/jpgquant/bolts-and-glitches/issues/9)).
- 23 Dec: S1.6 done, Juan played it on his iPhone and Mac and accepted S1, three days ahead of plan ([#10](https://github.com/jpgquant/bolts-and-glitches/issues/10)).
- 23 Dec: S2.1 done, speed and difficulty stay as Juan played them ([#23](https://github.com/jpgquant/bolts-and-glitches/pull/23)).
- 23 Dec: S2.2 done, 7 of the 10 success lines are shown; the other 3 need Juan's devices ([list](docs/ReleaseChecks.md), [#20](https://github.com/jpgquant/bolts-and-glitches/issues/20)).
- 23 Dec: S2.3 done, the ChatGPT review and its re-check: 18 points, none serious; one missing check added, release steps written into S2.4, four small faults kept for later ([#26](https://github.com/jpgquant/bolts-and-glitches/issues/26)).
- 23 Dec: S2.4 done, `v1.0.0` released and online; every live file equals its tested build ([#22](https://github.com/jpgquant/bolts-and-glitches/issues/22), [#29](https://github.com/jpgquant/bolts-and-glitches/pull/29)).
- 23 Dec: S2.5 started, Juan played one full game of `v1.0.0` on his iPhone and one on his Mac ([#31](https://github.com/jpgquant/bolts-and-glitches/issues/31)).
- S2.5: Juan's acceptance, from 24 December.

## Blockers

None.

## Risks

- Only Juan's devices can show the last point, the best score a day later. If it fails, the game needs a fix and a new version, and his iPhone again.
- Claude cannot create release tags, so Juan published the release: one of the two step-ins the factory test allows is used ([#30](https://github.com/jpgquant/bolts-and-glitches/issues/30)). A second version would need his click again.

## Decisions needing Juan

- Acceptance of `v1.0.0`, a few minutes from 24 December: whether the best score is still there on the iPhone and the Mac, each in the browser it was set in, then the boxes in the acceptance issue.
- Yes to each later version put online (red). The yes for `v1.0.0` is used.

## Next action

From 24 December Juan checks his best score on both devices, then ticks the boxes in the acceptance issue ([#31](https://github.com/jpgquant/bolts-and-glitches/issues/31)) and closes it.
