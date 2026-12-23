# Release checks (S2.2)

Every success line of the [vision](ProjectVision.md) with its evidence, for the release and Juan's acceptance issue. Checked on 23 Dec 2026 (Auckland) on commit `65de54e`, and again in S2.3 after one check was added. The [ChatGPT review](../reviews/s2-2026-12-23/triage.md) changed nothing in the game. S2.4 ran everything once more on the release commit `8c023da` with the same results, and every file online equals its build ([#29](https://github.com/jpgquant/bolts-and-glitches/pull/29)).

## The runs

| Check | Result |
|---|---|
| `npm test`, type check and quick tests | 82 pass, 0 fail, 0 skipped |
| Browser checks in Chromium | 23 pass, 0 fail, 0 skipped |
| Browser checks in WebKit, the engine inside Safari | 23 pass, 0 fail, 0 skipped |
| Same game as Juan played | since `d4410df` only documents and one browser check changed, and all 13 built files equal the ones served at `/test` |

WebKit is not Safari itself, and the cloud is not an iPhone. "Juan" below means his answers after playing `d4410df` on both devices on 23 Dec ([#10](https://github.com/jpgquant/bolts-and-glitches/issues/10)).

## The success lines

✅ shown · 🟡 partly shown, Juan has the rest

| # | Success line, shortened | | Evidence | Still missing |
|---|---|---|---|---|
| 1 | Opens from a web address in Safari on the iPhone, and in Safari and Chrome on the Mac | ✅ | Browser checks in both engines; Juan opened the released version on the iPhone and in both Mac browsers on 23 Dec ([#31](https://github.com/jpgquant/bolts-and-glitches/issues/31)) | None |
| 2 | Swipes and arrow keys steer; never through a wall | ✅ | Browser checks, "steer in every direction"; `game.test.ts`, "never enters a wall"; every step of the 1,000 games checks for walls; Juan: fine | None |
| 3 | Every bolt can be reached; the last one starts a faster level, up to a top speed | ✅ | `maze.test.ts`, "every bolt can be reached"; `game.test.ts`, "each level is faster, up to a top speed"; browser checks, "the last bolt starts the next level", with a level cut to two bolts; the 1,000 games clear 237 full ones | None |
| 4 | A catch costs one life; after three, the score and a new game | ✅ | Browser checks, "three lost lives end the game"; `game.test.ts`, "costs one life" | None |
| 5 | After a battery the robot catches glitches for points, for a few seconds | ✅ | `game.test.ts`, "during a battery" and "runs for its full time"; 1,317 catches in the 1,000 games | None |
| 6 | Pause and mute work; the game pauses itself when the player leaves | ✅ | Browser checks, "pause and go on", "pauses itself" and "mute silences the game"; Juan: mute fine | None |
| 7 | The best score is still there the next day on the same device | 🟡 | Browser checks, "still there after a reload"; Juan: best score fine on the day | Not checked: Juan's look a day later. He waived it on 23 Dec and accepted the game as it is ([#31](https://github.com/jpgquant/bolts-and-glitches/issues/31)) |
| 8 | The computer plays 1,000 full games without a crash or a stuck game | ✅ | `thousand-games.test.ts`: 1,000 games, 237 levels cleared, highest level 5 | None |
| 9 | 50 frames a second or more on Juan's iPhone, Low Power Mode off | ✅ | Juan: 50 or more; still valid because the game is unchanged | None, unless the game changes |
| 10 | One full game on each device, start to game over | ✅ | Juan played the released version on both devices on 23 Dec ([#31](https://github.com/jpgquant/bolts-and-glitches/issues/31)) | None |
