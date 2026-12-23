# Bolts & Glitches roadmap

The whole plan on one page. Approved by Juan on 23 Dec 2026. Updated 23 Dec 2026; update it whenever a stage moves.

## The goal in two lines

A browser game for iPhone and Mac ([vision](ProjectVision.md)). The rules of the game come first, then the screen, then the release, within 7 days of the S1 issue opening.

## Naming (D-008)

Steps `S1.1`, one level only; numbers fixed once started. Status: ✅ done · 🔵 now · ⏭️ next · ⏳ later · ⛔ blocked; a done step is **verified** (PR, test report or Juan's result) or **unverified**. Titles start with the label; one issue per step, `Closes #n` (D-016).

## At a glance

```mermaid
flowchart LR
    S0("<b>Setup</b><br/>✅ done · 23 Dec") --> S1("<b>S1 A game Juan can play</b><br/>✅ done · 23 Dec") --> S2("<b>S2 Release</b><br/>✅ done · 23 Dec<br/>ChatGPT gate review")
    class S0 done
    class S1 done
    class S2 done
    classDef done fill:#EEF6EE,stroke:#3E8E41,stroke-width:2px,color:#1F2328
```

*Drawn from the roadmap Juan approved on 23 Dec 2026.*

| Stage | Name | Status | Days | Tier | Issue |
|---|---|---|---|---|---|
| S1 | A game Juan can play | ✅ verified | 1 | green, going online red | [#4](https://github.com/jpgquant/bolts-and-glitches/issues/4), steps #5 to #10 |
| S2 | Release | ✅ unverified: one line not checked | 1 | red (release) | [#18](https://github.com/jpgquant/bolts-and-glitches/issues/18), steps #19 to #22 and #31 |

**Clock:** started on 23 Dec 2026 (Auckland), when the S1 issue opened. The release was due by 30 Dec 2026 and went out on 23 Dec 2026. Days away count.

**Gate reviews (D-010):** one ChatGPT review, in S2. The S1 review is waived because S1 handles no money, files or personal data (Juan, 23 Dec 2026).

## Stage by stage

### S1 A game Juan can play ✅

Done when: Juan has played a test version on his iPhone and his Mac, and accepts it on a card. Accepted on 23 Dec 2026 ([#10](https://github.com/jpgquant/bolts-and-glitches/issues/10)).

| Step | What | Day | Status | Who |
|---|---|---|---|---|
| S1.1 | Maze, robot, bolts, lives and score as tested rules, without a screen | 1 | ✅ verified ([#12](https://github.com/jpgquant/bolts-and-glitches/pull/12)) | Claude |
| S1.2 | Four glitches, the battery, faster levels, and the 1,000-game computer test | 2 | ✅ verified ([#13](https://github.com/jpgquant/bolts-and-glitches/pull/13)) | Claude |
| S1.3 | The screen: drawing, swipe and arrow keys, pause | 3 | ✅ verified ([#14](https://github.com/jpgquant/bolts-and-glitches/pull/14)) | Claude |
| S1.4 | Sounds, mute and saved best score | 4 | ✅ verified ([#15](https://github.com/jpgquant/bolts-and-glitches/pull/15)) | Claude |
| S1.5 | Put a test version online at `/test` | 4 | ✅ verified ([#16](https://github.com/jpgquant/bolts-and-glitches/pull/16), [#9](https://github.com/jpgquant/bolts-and-glitches/issues/9)) | Claude, red: Juan approves |
| S1.6 | Play the test version and accept S1 | 4 | ✅ verified ([#10](https://github.com/jpgquant/bolts-and-glitches/issues/10)) | Juan, about 10 minutes |

### S2 Release ✅

Done when: every success line in the [vision](ProjectVision.md) is true and Juan has closed the acceptance issue. Closed by Juan's choice on 23 Dec 2026 with one line not checked: the best score a day later ([#31](https://github.com/jpgquant/bolts-and-glitches/issues/31)).

| Step | What | Day | Status | Who |
|---|---|---|---|---|
| S2.1 | Tune speed and difficulty from Juan's test: he found it about right, so nothing changed | 1 | ✅ verified ([#23](https://github.com/jpgquant/bolts-and-glitches/pull/23)) | Claude |
| S2.2 | Automatic checks in both browser types, plus the speed check on Juan's iPhone | 1 | ✅ verified ([list](ReleaseChecks.md), [#20](https://github.com/jpgquant/bolts-and-glitches/issues/20)) | Claude; Juan's speed answer from S1.6 still counts |
| S2.3 | Independent ChatGPT review, and fixes for what it finds ([triage](../reviews/s2-2026-12-23/triage.md), [#21](https://github.com/jpgquant/bolts-and-glitches/issues/21)) | 1 | ✅ verified ([#27](https://github.com/jpgquant/bolts-and-glitches/pull/27), [re-check](../reviews/s2-2026-12-23/recheck-1.md)) | Juan pastes one prompt, Claude fixes |
| S2.4 | GitHub release and final version online ([#22](https://github.com/jpgquant/bolts-and-glitches/issues/22)) | 1 | ✅ verified ([`v1.0.0`](https://github.com/jpgquant/bolts-and-glitches/releases/tag/v1.0.0), [#29](https://github.com/jpgquant/bolts-and-glitches/pull/29)) | Claude, red: Juan approves |
| S2.5 | One full game on each device, then close the acceptance issue ([#31](https://github.com/jpgquant/bolts-and-glitches/issues/31)) | 1 | ✅ unverified: best score a day later not checked | Juan, about 10 minutes |

## Later, not in this release

More mazes, a shared score list, other devices. Four small game faults from the S2.3 review ([#26](https://github.com/jpgquant/bolts-and-glitches/issues/26)).
