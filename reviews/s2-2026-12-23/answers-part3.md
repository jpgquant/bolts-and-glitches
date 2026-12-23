# Part 3 — From review to acceptance

I read the publish code without building or deploying. CANNOT TELL live settings, required reviewers, tag targets or served content.

## Before asking for a release decision

1. Keep the release in draft until triage. Follow `skills/stage-review.md` — Triage and Re-check. Check each finding against `cd2ecc2`, record the decision and tier, and put fixes in separate changes. Recheck fixes. Escalate a skipped or disputed high finding or a third round to the owner.
2. Resolve the timing risk now. `docs/Roadmap.md` puts S2.4 and S2.5 on day seven. `src/screen/store.ts` — `newStore` gives `/test/` and `/` different scores. Record a score on each device, close the page and reopen that same path in the same browser next day. For an unchanged build, label any 23–24 December result as `/test/` evidence. For direct release evidence, aim to publish and score by 29 December Auckland time. A first visit on the 30th cannot establish overnight retention that day.
3. Name the exact reviewed commit on main. `docs/ReleaseChecks.md` reports runs on `65de54e`. Compare the candidate's 13 built files against the checked game. Run `npm test` and `npm run browser-check` with screenshots on the candidate. Confirm the maze appears and the robot moves. `browser-checks/page.check.ts` — `drawing` accepts an unchanged blank picture. For any game change, get a separate yes for a new test publish and repeat S2.2 including iPhone speed, controls and sound.
4. Leave `package.json` (`0.0.0`, private) and `web/index.html` (`noindex`) alone. Neither selects the release. No dependency, new skill or tuning round is needed.

## Control the whole site

`.github/workflows/publish.yml` — `build` requires a manual run from main. `scripts/publish-site.sh` — `on_main` accepts any ancestor. An older valid tag or a moved tag can therefore ship the wrong game. The workflow skips game tests and never checks the approved commit against the tag.

Rehearse the script offline with a local tag at the candidate and both proposed inputs. Show the owner the tag, full commit, both site choices, check results, remaining risks and rollback pair. Require explicit approval for the release and this one publish run (`AGENTS.md`, Product rules). Publish the GitHub release against that commit, verify the resulting tag resolves to it, then dispatch once from main. Stop on any mismatch. `STATUS.md` records the previous approval as used.

| Script input | Value | Blank means |
|---|---|---|
| First, `test_commit` | Full 40-character commit | Remove `/test/` |
| Second, `release_tag` | Approved tag such as `v1.0.0` | Restore holding page |

**Rollback.** For a wrong build or broken start, obtain fresh approval and rerun with the prior verified pair. For this first release that means a blank tag and the previous full test commit if keeping it. Verify both addresses again. Editing release notes cannot undo a deployment.

## Done when

**S2.4.** By 30 December, the release exists and `.github/workflows/publish.yml` — `deploy` succeeded. Verify both addresses, including intended absences. Match each live `commit.txt` from `scripts/publish-site.sh` — `build` to the expected commit. Compare every game file byte for byte with its build. Open the root, start, steer, score and verify no speed display. Link evidence in Release acceptance.

**S2.5.** Confirm all ten `docs/ProjectVision.md` success lines including all three browser openings, overnight results and two full release games. Apply `skills/metrics-block.md` — Rules. Ask once about extra work and record the answer, time and actual spend against $0. Check the seven-day limit and at most two step-ins, none correcting factory errors. The owner alone closes Release acceptance.
