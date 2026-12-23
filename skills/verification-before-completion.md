# Verification before completion

Shortened from superpowers (MIT, see THIRD_PARTY.md).

**Rule:** no claim of done, fixed, passing or working without fresh evidence from this session.

Before any such claim:

1. Name the command that proves it.
2. Run it now, in full.
3. Read the whole output and the exit code.
4. Report what it actually shows, with the output. If it shows failure, say so.

| Claim | Needs | Not enough |
| --- | --- | --- |
| Tests pass | Test run output: 0 failures | An earlier run, "should pass" |
| Build works | Build exit code 0 | Lint passing |
| Bug fixed | The reproduction now passes | Code changed |
| Requirements met | Each line of the issue checked | Tests passing |
| Subagent or tool finished | The diff and a check run | Its own report |

Words that mean you have not verified: "should", "probably", "seems to", "looks correct". Replace them with a run.

What you could not verify (for example NT8 Playback, Juan's Mac) goes in the PR's "Not verified" line, with who can check it.
