# Metrics block

Every PR body ends with this block. Fill every line; write `unknown` with a reason rather than guess.

```markdown
## Metrics
- Issue: #<n>
- Tier: green | amber | red
- Purpose: product | maintenance | factory | admin
- Fixes: #<PR> | none
- Builder: <model>, <effort>
- Wall-clock time: <start> to <end> (<minutes> min)
- Juan's active minutes: <n> (approvals, reviews, manual checks); reported | estimate
- Extra spend: none | <amount and currency, e.g. NZ$4 API credits> (money paid beyond the monthly plan fees and free allowances)
- CI minutes: <n, from the run page>
- Review rounds: <n> (rework rounds after review; 0 = merged as reviewed)
- Not verified: <what, and why>
```

Rules:

- Times come from timestamps (issue, first commit, PR open), not memory.
- Juan's minutes: the number comes first, then "reported" (Juan said it, or the thread's timestamps show it) or
  "estimate". When the same work spans PRs, count it on one and write `counted on <repo>#<n>` on the others, with no
  other number in the line.
- Purpose: `product` changes the product's own code or tests; `maintenance` keeps a product's docs, CI or rules
  current; `factory` is the factory working on itself; `admin` is setup, accounts and housekeeping.
- Fixes: the earlier merged PR whose mistake this PR corrects (`owner/repo#n` for another repo), or `none`. The
  weekly report counts these as escaped defects, by the tier of the PR they fix.
- Extra spend: `none` when the work stayed inside the monthly plans and free allowances; otherwise the amount with its
  currency (`NZ$`/`NZD`, `US$`/`USD`; a bare `$` counts as USD). Cost itself is measured per month from the plan fees in the
  factory's `tools/fees.json`, split over merged PRs and accepted outcomes in the weekly report (D-021).
- GitHub Actions use above the free $12 a month is extra spend too. Once it is used up (the repo's status page says
  so), write billed minutes times list price, for example `US$0.05 Actions (list price)`: $0.002 a minute on
  `ubuntu-slim`, $0.006 on `ubuntu-latest`; every job bills a full minute.
- After each push, ask Codex again (`@codex review`): the weekly report counts a merge as verified only when the head
  commit passed CI and Codex finished on it with no findings.
- Update the block when the PR changes after review. "0 so far" counts as unknown until updated;
  the report also reads rework rounds from the API.
- When Juan had to step in (D-026: anything beyond a card answer, an approval, a merge or the final acceptance
  check), open an issue `Step-in: <what happened>` with the `juan-stepped-in` label in the product repo; add
  `factory-fix` when the factory itself caused it (D-035). Before Juan accepts a release, ask him once, on a card,
  whether he did any extra work, and write his answer in the acceptance issue (D-040).
- The weekly summary reads these blocks, so keep the labels exactly as above.
