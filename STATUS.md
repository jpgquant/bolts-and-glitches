# STATUS

Updated 2026-12-23 by the builder. Every stage in order: [docs/Roadmap.md](docs/Roadmap.md).

## Overall status

Done: the game is released and the project is closed. `v1.0.0` went online on 23 December 2026, the first of the 7 days. Juan closed the acceptance issue the same day with one line not checked, the best score a day later ([#31](https://github.com/jpgquant/bolts-and-glitches/issues/31)).

## Phase

S2, the release, is closed ([#18](https://github.com/jpgquant/bolts-and-glitches/issues/18)). S2.1, tuning, is done and changed nothing in the game: Juan found the difficulty about right. S2.2, the checks, is done: everything passed in both browser types ([list](docs/ReleaseChecks.md)). S2.3, the ChatGPT review, is done: nothing serious, nothing changed in the game, and its re-check says ready for release ([triage](reviews/s2-2026-12-23/triage.md)). S2.4, the release, is done: [`v1.0.0`](https://github.com/jpgquant/bolts-and-glitches/releases/tag/v1.0.0) is online at [bolts.jpgaifactory.com](https://bolts.jpgaifactory.com), the same game Juan played, and [/test](https://bolts.jpgaifactory.com/test) still shows the test version. S2.5, Juan's acceptance ([#31](https://github.com/jpgquant/bolts-and-glitches/issues/31)), is closed: he played one full game on each device, opened it in both Mac browsers and heard the sound come back after locking the iPhone. He chose not to wait for the next-day look at the best score.

## Priorities

None. Work on the game has stopped; Juan continues with JPGAIFactory.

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
- 23 Dec: S2.5 closed, Juan played `v1.0.0` on his iPhone and his Mac and closed the acceptance issue; the best score a day later was not checked ([#31](https://github.com/jpgquant/bolts-and-glitches/issues/31)).

## Blockers

None.

## Risks

- Nobody has seen a best score survive to the next day on a real device. The browser checks show it survives a reload.
- While that line is open, the factory's weekly report shows this product as "released, acceptance pending", not as accepted.
- Claude cannot create release tags, so a second version would need Juan's click again ([#30](https://github.com/jpgquant/bolts-and-glitches/issues/30)); one of the two step-ins the factory test allows is used.

## Decisions needing Juan

- Optional, any later day: if the best score is still there on the iPhone and the Mac, tick the two open boxes in [#31](https://github.com/jpgquant/bolts-and-glitches/issues/31). The acceptance is then complete.
- Yes to each later version put online (red). The yes for `v1.0.0` is used.

## Next action

None. Four small game faults are written down in case the game is picked up again ([#26](https://github.com/jpgquant/bolts-and-glitches/issues/26)).
