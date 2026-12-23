# Bolts & Glitches: handover

Current state, next step and decisions waiting for Juan: [STATUS.md](../STATUS.md).

## How the website is published

`publish` (Actions, Run workflow, from `main`) sets the whole site at once: the root shows a release tag or the holding page, and `/test` shows one commit from `main` or nothing. Every run needs Juan's yes first. To take a version offline, run it again without that version.

The address is set in the repository's Settings, Pages, not in a file. It needs one record where the domain is managed: `CNAME`, host `bolts`, answer `jpgquant.github.io`. If the game is ever retired, delete that record before Pages is turned off, so nobody else can claim the address.

## Taking it over

What someone needs beyond a clone of the repo.

| Item | What to do | Notes for this product |
|---|---|---|
| Repo access | Add them as a collaborator, or they fork the repo | Public repo `jpgquant/bolts-and-glitches` |
| Data | None | The best score lives only on each player's device |
| Secrets | They create their own; never share Juan's | `FACTORY_BOARD_TOKEN` only |
| Board | Their own GitHub Project and `FACTORY_BOARD_TOKEN`, or remove `board.yml` | Juan's token has only the `project` scope, because this repo is public, and expires after 90 days |
| Codex review | They connect the repo in their own Codex settings | Reads `## Code Review Rules` in `AGENTS.md` |
| Claude | Their own Claude project with the text in `docs/ClaudeInstructions.md` | Memory does not move; the repo does |
| Stage reviews | `reviews/` in this repo (D-018) | `skills/stage-review.md` |
| Machines | Any computer with Node; an iPhone for the final checks | See README, Machines |
| Address | Their own domain, or the free `github.io` address | `bolts.jpgaifactory.com` belongs to Juan |
