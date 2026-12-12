# Q&A: issue #6 Light/dark mode

Findings: `ThemeProvider` (light/dark/system, localStorage `vite-ui-theme`, tracks OS changes) and `Appearance` switcher (sidebar + auth layout) already exist. Gaps seen: no inline script in `index.html` (likely flash of wrong theme before React mounts); no Playwright test for theme switching (only a mention in user-settings.spec.ts); a few hardcoded colours (`User.tsx` bg-zinc-600/text-white, `Admin/columns.tsx` bg-green-500/bg-gray-400); contrast in dark mode unaudited.

## Round 1 · 2026-12-11
Q1.1 [blocking] Is the scope "close the gaps in the existing theme feature" rather than building a new one?
  Proposed default: Yes. Fix gaps only: no-flash on load, hardcoded colours, AA contrast audit, Playwright coverage.
Q1.2 [blocking] Should the theme choice persist per user on the server (new backend field + API + migration) or stay browser-only in localStorage?
  Proposed default: Browser-only (localStorage). Issue says frontend only, no backend change.
Q1.3 [blocking] Which pages must meet WCAG 2.2 AA in both modes?
  Proposed default: All routes: login, signup, recover/reset password, items, admin, user settings, sidebar, error/not-found pages.
Q1.4 [nice-to-know] Is the toggle placement OK (sidebar footer when signed in, corner of auth layout when signed out)?
  Proposed default: Keep the current placement; no UI redesign.
Q1.5 [nice-to-know] Should the default for new visitors remain "system"?
  Proposed default: Yes.
Q1.6 [nice-to-know] Are visual regression screenshots required, or only functional Playwright tests (switch, persist, system follows OS via emulated colorScheme, no flash)?
  Proposed default: Functional tests only, plus an automated axe contrast check if @axe-core/playwright is acceptable as a new dev dependency.
Q1.7 [nice-to-know] Is adding a dev dependency (@axe-core/playwright) acceptable?
  Proposed default: Yes.

## Answers
Q1.1: Yes. Fix gaps only: no-flash on load, hardcoded colours, AA contrast audit, Playwright coverage. (proposed default accepted)
Q1.2: Browser-only (localStorage). Issue says frontend only, no backend change. (proposed default accepted)
Q1.3: All routes: login, signup, recover/reset password, items, admin, user settings, sidebar, error/not-found pages. (proposed default accepted)
Q1.4: Keep the current placement; no UI redesign. (proposed default accepted)
Q1.5: Yes. (proposed default accepted)
Q1.6: Functional tests only, plus an automated axe contrast check if @axe-core/playwright is acceptable as a new dev dependency. (proposed default accepted)
Q1.7: Yes. (proposed default accepted)

READY
