# Spec: issue #6 Light/dark mode (close gaps)

## Goal
A `ThemeProvider` (light/dark/system, localStorage `vite-ui-theme`) and an `Appearance` switcher already exist. This work closes the remaining gaps so the theme feature is reliable and accessible: no flash of the wrong theme on load, no hardcoded colours that ignore the theme, WCAG 2.2 AA contrast in both modes on every route, and automated Playwright coverage.

## Scope
1. Inline pre-hydration script in `frontend/index.html` that applies the stored/system theme class to `<html>` before React mounts.
2. Replace hardcoded colours with theme tokens: `components/Sidebar/User.tsx` (bg-zinc-600/text-white), `components/Admin/columns.tsx` (bg-green-500/bg-gray-400), `components/Common/AuthLayout.tsx` (`dark:bg-zinc-900`), plus any other found by grep.
3. Contrast audit and token fixes in `src/index.css` so all routes meet AA (4.5:1 text, 3:1 UI components) in light and dark.
4. Playwright tests: switching, persistence, system-follows-OS, no flash, axe contrast.
5. Dev dependency `@axe-core/playwright` (approved, Q1.7).

## Non-goals
- Server-side per-user persistence, backend fields, API or migration changes (Q1.2).
- UI redesign or toggle relocation; placement stays sidebar footer (signed in) and auth layout corner (signed out) (Q1.4).
- Visual regression screenshots (Q1.6).
- Changing the default (`system`) (Q1.5).

## Acceptance criteria
AC1. Given localStorage `vite-ui-theme=dark` and OS preference light, when any page is loaded, then `<html>` has class `dark` before the app bundle executes (verified by an init-script/`page.route` delaying `main.tsx`, or by reading the class at `domcontentloaded`).
AC2. Given localStorage `vite-ui-theme=light` and OS preference dark, when the page loads, then `<html>` has class `light` and never `dark` at any point (observed via MutationObserver injected at document start).
AC3. Given no stored theme and emulated `colorScheme: dark` (resp. light), when the page loads, then `<html>` has class `dark` (resp. `light`).
AC4. Given a stored value that is invalid (e.g. `foo`) or localStorage throws, when the page loads, then the inline script falls back to `system` without throwing, and the provider behaves identically.
AC5. Given a signed-in user, when they choose Light, Dark, then System in the Appearance menu, then `<html>` class and `localStorage["vite-ui-theme"]` update accordingly each time (System stores `system`).
AC6. Given theme `dark` chosen, when the page is reloaded, then dark remains and the Appearance selection reflects it.
AC7. Given theme `system` and the OS scheme changes at runtime (`page.emulateMedia`), then `<html>` class follows without reload.
AC8. Given a signed-out visitor on login, signup, recover-password and reset-password pages, when they use the Appearance toggle in the auth layout, then the theme changes and persists to the same storage key.
AC9. Given the user avatar/menu in the sidebar (`User.tsx`) and the admin user table status badges (`Admin/columns.tsx`), when rendered in either mode, then no hardcoded palette colour classes (`bg-zinc-*`, `bg-green-*`, `bg-gray-*`, `text-white`) are used outside `components/ui/`; they use theme tokens, and badges remain distinguishable (active vs inactive) in both modes.
AC10. Given each route (login, signup, recover-password, reset-password, items, admin, user settings, sidebar, error component, not-found) in light and in dark, when scanned with axe `color-contrast` (plus `wcag2aa`, `wcag22aa` tags), then there are zero violations.
AC11. Given keyboard-only use, when the Appearance trigger is focused, then it has a visible focus indicator meeting 3:1 in both modes and an accessible name.
AC12. Given the existing Playwright suite, when run after changes, then all pre-existing tests still pass and `bun run --filter frontend lint` and `cd frontend && bun run build` succeed.

## UX notes
- No new screens. Appearance remains a dropdown (Light / Dark / System).
- Loading: the inline script removes the flash; the page background should come from CSS tokens so the first paint is correct.
- Error and not-found pages must follow the theme (covered by AC10).
- Brand: this is the template's own look; reuse existing shadcn tokens, do not introduce new colours except to fix contrast.

## Design notes
- Inline script (in `<head>`, before the module script), wrapped in try/catch: read `vite-ui-theme`; if not `light`/`dark`, use `matchMedia('(prefers-color-scheme: dark)')`; set class on `document.documentElement`. Must mirror `theme-provider.tsx` resolution logic; keep a comment in both places pointing to the other.
- Optionally set `color-scheme` on `:root`/`.dark` so native controls and scrollbars match.
- Status badges: use tokens or `dark:` variants with sufficient contrast, or the shadcn `Badge` variants.
- Contrast fixes happen in `src/index.css` token values; prefer minimal changes to keep the look.
- Tests: new `frontend/tests/theme.spec.ts`; axe helper in `frontend/tests/utils/`. Signed-out cases use `test.use({ storageState: { cookies: [], origins: [] } })` like login.spec.ts.

## Data and API changes
None. The generated client does not change, so no `generate-client.sh` run. No migrations.

## Security and privacy impact
Minimal. The inline script reads only a localStorage key and writes a CSS class. No user data, no network. If a CSP is introduced later, the inline script would need a hash/nonce (note only; no CSP exists now, to be confirmed in the plan). New dev dependency `@axe-core/playwright` is test-only; install via the proxy and commit the lockfile update.

## Risks and open assumptions
- Axe can flag pre-existing contrast issues in third-party shadcn/ui components, which could grow the fix list. Mitigation: fix tokens first; any exclusions must be documented in the test with a reason.
- Axe `color-contrast` is unreliable on gradients, images and hover states; it is complemented by token-level checks, and the audit covers default states only.
- Playwright and the full backend stack (docker, Postgres) are not available in the sandbox (CLAUDE.md gotcha). The e2e tests may not be runnable locally; implement/verify must run lint, `tsc`/build, and flag e2e as CI-verified. If e2e cannot run, that goes to "Needs human" at verify time.
- `bun` and Playwright browsers may need installation through the proxy.
- Assumes the existing key `vite-ui-theme` and storage values stay unchanged (backwards compatible with users' saved choice).

## Repos touched and order of work
Single repo (this one), frontend only:
1. Add `@axe-core/playwright`; write the failing theme tests (AC1–AC8, AC10, AC11) first (TDD).
2. Inline no-flash script (AC1–AC4).
3. Replace hardcoded colours (AC9).
4. Token/contrast fixes until axe passes (AC10, AC11).
5. Lint, build, full e2e run (AC12).
