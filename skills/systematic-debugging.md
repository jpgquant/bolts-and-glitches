# Systematic debugging

Shortened from superpowers (MIT, see THIRD_PARTY.md).

**Rule:** find the root cause before changing code. A fix for a symptom is a guess.

1. **Investigate.** Read the full error and stack trace. Reproduce it reliably. Check what changed recently (`git log`, `git diff`). In a multi-step system, log what goes in and out of each step to find where it breaks.
2. **Compare.** Find similar code that works. List every difference between working and broken, however small.
3. **Hypothesise.** State one hypothesis: "X causes it because Y". Test it with the smallest change that would prove or disprove it. One variable at a time.
4. **Fix.** Write a failing test that reproduces the bug. Fix the root cause, once. Run the full relevant tests.

Stop rules:

- If a fix does not work, go back to step 1 with what you learned. Do not stack fixes.
- After three failed fixes, stop. The problem is probably the design, not the code. Write up what you know and ask Juan before trying a fourth.
- Do not say "it should work now" without running it.

Red flags: changing several things at once, "let me just try", fixing where the error appears rather than where the bad value came from.
