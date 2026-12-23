# Test a browser game

Use when building or checking anything in the game: rules, screen, swipes, sound, saved score or speed.

## Which level

| Change | Run | Where |
| --- | --- | --- |
| Game rules | `npm test` | Any workspace, in under a second |
| Screen, input, sound, saved score | also `npm run browser-check` | The Playwright container below |
| Swipe feel, real speed | Juan plays on his iPhone | S1.6, S2.2 and S2.5 only |

## Rules without a screen

- A rule file takes the game state, the input and the time step, and returns the new state. It never reads `document`, `window`, `Date.now()` or `Math.random()`: pass a seeded random source in, so a failing game can be replayed from its seed.
- Test the limits first: turning into a wall, two glitches on one tile, the last bolt and the last life in the same step, a battery taken while another runs.
- In the 1,000-game test, a stuck game is one where nothing scores or dies within a fixed number of steps. Print the seed of any failure.

## Browser checks

Chromium and WebKit must both pass. WebKit is the engine inside Safari, not Safari itself, so it does not prove swipe feel, sound or speed on a real iPhone.

In Claude's cloud workspace, WebKit runs only from the container (its download site is blocked):

```sh
sudo dockerd >/tmp/dockerd.log 2>&1 &
docker run --rm -v "$PWD":/work -w /work --network host mcr.microsoft.com/playwright:v1.66.1-noble npm run browser-check
```

- The container version, `playwright` in `package.json` and `.github/workflows/game.yml` must name the same version.
- The checks serve the page under `/test/`, as the test version is online, so an absolute path such as `/main.js` fails here instead of on Juan's phone.
- Emulate the iPhone with Playwright's own device entry. Send swipes as touch events, not mouse moves.
- Reload the page to test the saved score, and block storage once: private browsing can refuse it, and the game must still run.
- Put a screenshot of each changed screen in the PR.

## Speed on the iPhone

Count frames with `requestAnimationFrame` over 10 seconds of play and show the number on the test version. Low Power Mode limits Safari to 30 frames a second, so Juan turns it off first. The target is 50 or more.
