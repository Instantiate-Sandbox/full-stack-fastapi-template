# Progress: issue #6 Light/dark mode

Type: feature · Priority: p2 · Branch: asdlc/issue-6

## Done
- intake: issue body normalised, labels set (asdlc:feature, p2, asdlc:clarify), REQ-1 drafted.

- clarify: round 1 answered (all proposed defaults accepted); REQ-1 marked ready.

- spec: spec.md written (12 ACs, frontend only); awaiting approval.

- plan: plan.md written (5 tasks, TDD; covers AC1-AC12).

- implement: Task 1 (axe dep, theme.spec.ts, helper), Task 2 (inline no-flash script, readStoredTheme, color-scheme) and Task 3 (palette classes -> tokens; AC9 test passes) done. Lint and build pass.

## Next
Phase: implement. Prior: plan. Scope: gaps only (no-flash inline script, hardcoded colours, AA contrast, Playwright + axe tests); browser-only persistence.

## Resume here (obsolete)
Phase: clarify. Key question: a ThemeProvider + Appearance switcher already exist in the frontend. Ask what is missing (unthemed components, contrast, flash on load, server-side persistence per user, placement of the toggle).

## Needs human
- Playwright browsers are not installed here and there is no docker/backend stack, so AC1-AC8, AC10, AC11 specs have never been run (only AC9 ran, passing). Task 4 (AA contrast token fixes in src/index.css, ring 3:1 check) needs an axe scan and is NOT done. Run `bunx playwright install chromium`, start the stack, run `bunx playwright test theme.spec.ts`, then do Task 4 and Task 5 step 2.
