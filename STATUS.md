# STATUS

Updated 2026-12-23 by the builder. Every stage in order: [docs/Roadmap.md](docs/Roadmap.md).

## Overall status

On track: setup is done and the 7 days started on 23 December 2026.

## Phase

S1, a game Juan can play ([#4](https://github.com/jpgquant/bolts-and-glitches/issues/4)). The game can be played in a browser, with swipes or arrow keys, pause, sounds and a mute button. It keeps the best score on the device. The test version also shows how many frames a second it draws. No release is online.

## Priorities

- S1.5, a test version online ([#9](https://github.com/jpgquant/bolts-and-glitches/issues/9)). Juan said yes on 23 December to one test version at [bolts.jpgaifactory.com/test](https://bolts.jpgaifactory.com/test).
- Then S1.6, Juan plays the test version ([#10](https://github.com/jpgquant/bolts-and-glitches/issues/10)).

## Milestones

- 23 Dec: setup done; a holding page is online at [bolts.jpgaifactory.com](https://bolts.jpgaifactory.com).
- 23 Dec: S1.1 done, the rules without a screen ([#12](https://github.com/jpgquant/bolts-and-glitches/pull/12)).
- 23 Dec: S1.2 done, the glitches, battery and faster levels; the computer played 1,000 games ([#13](https://github.com/jpgquant/bolts-and-glitches/pull/13)).
- 23 Dec: S1.3 done, the screen, swipes, arrow keys and pause ([#14](https://github.com/jpgquant/bolts-and-glitches/pull/14)).
- 23 Dec: S1.4 done, sounds, mute and the saved best score ([#15](https://github.com/jpgquant/bolts-and-glitches/pull/15)).
- S1 test version for Juan: 26 December.
- S2 release: 30 December at the latest.

## Blockers

None.

## Risks

- The cloud is not an iPhone: swipe feel, sound and speed are proven only when Juan plays the test version.
- The 7 days fall in the holidays, and days away count. Juan is needed for about an hour between 26 and 30 December.

## Decisions needing Juan

- S1.6: play the test version on the iPhone and the Mac, and accept S1 or not.
- Yes to each later version put online (red). The yes of 23 December covers one test version only.

## Next action

Claude publishes the version with the frame rate at `/test` (S1.5) as soon as its pull request has merged, and closes #9 once it is online. Then Juan plays it (S1.6).
