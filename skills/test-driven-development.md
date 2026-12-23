# Test-driven development

Shortened from superpowers (MIT, see THIRD_PARTY.md).

**Rule:** no production code without a failing test first. If you wrote code before the test, delete it and start from the test.

Cycle, one behaviour at a time:

1. **Red.** Write one small test for the next behaviour. Run it. Watch it fail for the expected reason (not a typo or import error). A test you never saw fail proves nothing.
2. **Green.** Write the least code that makes it pass. Run the tests. All pass.
3. **Refactor.** Clean up names and duplication with the tests green. Run them again.

Good tests:

- Test behaviour through the public interface, not internals or mocks. Mock only what is slow, external or non-deterministic.
- One behaviour per test; the name says what should happen.
- Cover edge cases and errors, not only the happy path.

Exceptions need Juan's approval on the issue: throwaway spikes (deleted afterwards), generated code, pure configuration, and code that cannot run outside its platform (for example NT8). For those, say on the PR what verifies the change instead.

Red flags: "I'll add tests after", "too simple to test", a test that passed the first time it ran, editing a test to make it pass.
