# STATUS

Updated 2026-12-23 by the builder. Every stage in order: [docs/Roadmap.md](docs/Roadmap.md).

## Overall status

On track: S2, the release, started on 23 December 2026, the first of the 7 days, on Juan's go. The release is due by 30 December.

## Phase

S2, the release ([#18](https://github.com/jpgquant/bolts-and-glitches/issues/18)). S2.1, tuning, is done and changed nothing in the game: Juan found the difficulty about right. S2.2, the checks, is done: everything passed in both browser types ([list](docs/ReleaseChecks.md)). S2.3, the ChatGPT review, is done: nothing serious, nothing changed in the game, and its re-check says ready for release ([triage](reviews/s2-2026-12-23/triage.md)). S2.4, the release, is prepared and tested; nothing goes online before Juan's yes. The test version is online at [bolts.jpgaifactory.com/test](https://bolts.jpgaifactory.com/test); no release is online.

## Priorities

- S2, the release: put version `v1.0.0` online, then Juan's acceptance ([roadmap](docs/Roadmap.md)).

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
- 23 Dec: S2.3 done, the ChatGPT review and its re-check: 18 points, none serious; one missing check added, release steps written into S2.4, four small faults kept for later ([#26](https://github.com/jpgquant/bolts-and-glitches/issues/26)).
- S2 release: 30 December at the latest; aim for the 29th.

## Blockers

None.

## Risks

- The cloud is not an iPhone. Juan found swipes, sound and speed good on the test version; if S2 changes the game, those need his iPhone again.
- The 7 days fall in the holidays, and days away count. Juan is needed for about an hour in S2, by 30 December.

## Decisions needing Juan

- No decision, but a two-minute look from 24 December: is the best score still there on the iPhone and the Mac, and does the game open in both Safari and Chrome on the Mac?
- Yes to putting `v1.0.0` online (red). The yes of 23 December covered one test version, now used.

## Next action

Juan says yes or no to putting `v1.0.0` online, on a card in the S2.4 thread ([#22](https://github.com/jpgquant/bolts-and-glitches/issues/22)). After the release comes S2.5: he plays one full game on each device and closes the acceptance issue.
