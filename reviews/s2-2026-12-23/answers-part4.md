# Part 4 — Release decision

Gate MET WITH FIXES  
Ready for the release step YES WITH CHANGES

Keep the game and difficulty as played. The rules held up through 1,000 games. Prioritise publishing the exact build tested and preserving overnight evidence. This review grants no approval. S2 remains open under `docs/Roadmap.md` — S2.5.

## Recommendations in priority order

S means small and M means medium. Green assumes an approved issue. Work outside it needs an amber plan. Each publish or rollback requires separate red approval under `docs/FactoryRules.md` §3 and `AGENTS.md` — Product rules.

| Priority and action | Why and how to check | Effort | Tier | Changes game | When |
|---|---|---|---|---|---|
| 1. Start the overnight check | `src/screen/store.ts` — `newStore` separates paths. Save, close and reopen next day in the same browser on both devices. Keep that path available. For evidence at `/` by 30 December, publish and score by 29 December. | S | Green | No | Plan before release, confirm next day |
| 2. Tie the checks to one commit | `skills/stage-review.md` — Triage and Re-check. Resolve findings before leaving draft. Match the 13 files to the tested build and repeat the checks in `docs/ReleaseChecks.md` — The runs. | M | Green | No | Before release |
| 3. Verify visible play | `browser-checks/page.check.ts` — `drawing` can accept two blank frames. Compare the robot before and after steering down in both engines. | S | Green | No | Before release |
| 4. Get approval for both site choices | `scripts/publish-site.sh` — `on_main` allows old tags. Rehearse both inputs, check the tag target, record both rollback inputs, then verify both addresses and all live bytes after `.github/workflows/publish.yml` — `deploy`. | M | Red | No | Before and at release |
| 5. Complete acceptance | `docs/ReleaseChecks.md` lines 1, 7, 9 and 10. Confirm the three browser openings, overnight result and power setting. Finish a game on each device. Only the owner closes acceptance. | S | Green | No | After release |
| 6. Keep sound errors from stopping play | Force `createOscillator` to throw on a bolt. Guard `src/screen/sound.ts` — `playTone` so `src/main.ts` — `frame` continues silently. | S | Green | Yes | Later unless reproduced on device |
| 7. Preserve steering | `src/screen/controls.ts` — `listen`. Keep the first finger active through a second tap to avoid losing a turn. | S | Green | Yes | Later |

I would change the game now only for a confirmed freeze, blank maze or other fault that breaks a success line. Any game change requires a newly approved test publish and another iPhone check.

## Limits

I ran adapted tests and simulations in memory. I did not run project commands, browser checks or device tests. CANNOT TELL live behaviour, CI results, hosting settings, omitted checks or asset origins from this packet.
