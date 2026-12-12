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

- implement (run 2): stack ran locally (backend + vite on run DB, Playwright Chromium). Task 4: axe found only primary-button contrast (3.6:1 light, 2.9:1 dark); fixed in index.css (light `--primary` L0.5; dark `--primary-foreground` dark; light `--ring` L0.6, about 3.5:1 on white; dark ring about 4.1:1 on background). Task 5: lint and build pass; theme.spec.ts 36/36 pass; full suite 94 pass, 3 fail (2 reset-password tests need mailpit, not available here; unrelated).
- Deviation: `main.tsx` had `defaultTheme="dark"`, contradicting spec (default `system`) and the new inline script (flash). Changed to `system` (AC3). Existing user-settings test assumed dark default; made it explicit. Test fixes: AC1 aborts main.tsx, AC4b throws only for the theme key (other app code reads storage), `choose` waits for menu close.

## Needs human
- Reset-password e2e (2 tests) need mailpit; CI-verified only. Note the default theme changed from dark to system for new visitors (matches spec/Q1.5 intent).

- verify: lint, build pass; Playwright 95 pass, 2 fail (reset-password, need mailpit; unrelated). Details in verify.md.
