# CI on a budget

Carried over from the dotfiles setup.

Read this before adding or changing a CI workflow. The user pays for nothing they did not choose, so CI
must stay inside GitHub's free allowance.

## The allowance

Public repositories run on GitHub's standard runners for free. Private repositories on a free account
get a monthly allowance of minutes and artifact storage. The rate depends on the runner's operating
system. Check GitHub's billing page before choosing a runner. Keep the Actions spending limit at
a $5 safety ceiling (D-037), so a busy month never stops the required merge checks.

## Rules

1. **Check locally first.** Run fast checks in the git hooks (`tools/githooks`) and focused
   tests before pushing. CI skips checks the hooks and focused run already proved. If CI fails,
   read the log before rerunning and rerun only when there is a reason to expect a different result.
2. **One run per commit.** Trigger on `pull_request`, and on `push` to `main` only. Never both push
   and pull request for the same branch.
3. **Cancel superseded runs** on pull requests:
   `concurrency: {group: "${{ github.workflow }}-${{ github.ref }}", cancel-in-progress: true}`.
   Never cancel runs on `main`.
4. **Skip what cannot matter.** `paths-ignore` for docs-only changes (`**/*.md`, `docs/**`).
5. **Linux unless the code needs another system.** `ubuntu-latest` for builds; `ubuntu-slim` (a third
   of the price) for short jobs. Each job bills a full minute; a job-level `if:` skips it for free.
   Windows or macOS only for code that needs them.
6. **Build once.** One job builds and tests, or later jobs reuse the build output. Cache dependencies
   with the setup action's own cache option.
7. **Every job has `timeout-minutes`**, usually 10 or less, so a hung job cannot eat the allowance.
8. **Slow suites on demand.** A long suite runs from `workflow_dispatch` or a weekly schedule, never on
   every push. No schedules otherwise.
9. **Short artifact retention:** `retention-days: 3` or less, and upload only what someone will read.
10. **Pin actions to a commit SHA** with the version in a comment, for example
    `uses: actions/checkout@<full sha> # v4`. Look the SHA up from the action's release page when
    writing the workflow.
11. **Prove it once.** Push the workflow on a branch, read the run, then merge.

## A starting point

```yaml
name: CI
on:
  pull_request:
  push:
    branches: [main]
    paths-ignore: ["**/*.md", "docs/**"]
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@<sha> # v4
      - # set up the language with its cache option, install, then run checks that need CI
```

Once a month, or when the user asks about cost, check usage on GitHub's billing page and tell the user
plainly where it stands.

**Why:** most CI cost is repeated work: the same commit tested twice, docs changes running full builds,
slow suites on every push and jobs left hanging.
