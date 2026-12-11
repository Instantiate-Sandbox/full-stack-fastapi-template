# Sandbox cannot run the full verify suite

Fact: The run sandbox has no node_modules (`npm ci` unavailable), Python 3.14, bun or docker. Frontend build/lint, backend pytest and Playwright cannot run locally; CI is the only real gate.
Why: Issue #1 verify skipped all of them; PR #5 stayed unverified at `observe` autonomy.
How to apply: Record skipped suites in verify.md and "Needs human" up front. Do not claim green. Check CI via `gh pr checks` (the GitHub GraphQL API returned 502/504 intermittently, so retry).
