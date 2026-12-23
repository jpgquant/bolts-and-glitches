# Bolts & Glitches

A small robot collects bolts in a factory maze while four glitches chase it. A browser game for iPhone and Mac, with nothing to install and no sign-in. Play it at [bolts.jpgaifactory.com](https://bolts.jpgaifactory.com); the version there is [`v1.0.0`](https://github.com/jpgquant/bolts-and-glitches/releases/tag/v1.0.0), and `/test` on that address is kept for test versions. Vision: [docs/ProjectVision.md](docs/ProjectVision.md). Roadmap: [docs/Roadmap.md](docs/Roadmap.md).

The game stores the best score and the mute setting on your own device and sends nothing anywhere.

## Setup

Node 22.18 or newer. In a clone of this repository:

```sh
cd ~/Development/bolts-and-glitches
npm ci --ignore-scripts
git config core.hooksPath tools/githooks
```

The last line turns on the secret scan before each commit.

## Build and test

```sh
cd ~/Development/bolts-and-glitches
npm test
npm run build
```

`npm test` checks the types and runs the quick tests. `npm run build` writes the page to `dist/`. To play it, serve that folder and open http://localhost:8000:

```sh
cd ~/Development/bolts-and-glitches
python3 -m http.server -d dist 8000
```

The browser checks open the page in Chromium and in WebKit, the engine inside Safari. They need the browsers that match the pinned Playwright version, which its container brings:

```sh
cd ~/Development/bolts-and-glitches
docker run --rm -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.66.1-noble npm run browser-check
```

On a Mac, run `npm ci --ignore-scripts` inside that container first, because the installed tools differ per system.

## Machines

- Building and testing: any computer with Node. Claude uses its cloud workspace, and GitHub runs the same checks on every pull request.
- Swipe feel and speed: a real iPhone.

## Data

None.

## Secrets

`FACTORY_BOARD_TOKEN` (GitHub repository secret, for the Factory board). Nothing else.

## Working on it

Rules: [AGENTS.md](AGENTS.md) and [docs/FactoryRules.md](docs/FactoryRules.md). Claude instructions: [docs/ClaudeInstructions.md](docs/ClaudeInstructions.md). Status: [STATUS.md](STATUS.md). Handover: [docs/Handover.md](docs/Handover.md).

## Licence

No licence is given: you may read the code, but not reuse it. Three skill pages carry their own MIT licence ([skills/THIRD_PARTY.md](skills/THIRD_PARTY.md)).
