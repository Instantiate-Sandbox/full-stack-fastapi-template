# Light/dark mode gaps Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (strategy: inline) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Close the remaining theme gaps: no flash on load, no hardcoded colours, AA contrast in both modes, Playwright coverage.

**Architecture:** Frontend only. An inline script in `index.html` mirrors the resolution in `theme-provider.tsx`. Hardcoded palette classes become shadcn tokens. Contrast fixes go in `src/index.css`. Tests live in `frontend/tests/theme.spec.ts` with an axe helper.

**Tech Stack:** React, Vite, TS, Tailwind/shadcn, Playwright, `@axe-core/playwright`, bun, biome.

**Spec:** `docs/asdlc/work/issue-6/spec.md`

## Global Constraints
- Storage key `vite-ui-theme`; values `light` | `dark` | `system`; default `system` (unchanged).
- No backend, API, migration or generated-client changes; no `.github/workflows/**` edits.
- WCAG 2.2 AA: 4.5:1 text, 3:1 UI components, light and dark.
- No hardcoded palette classes (`bg-zinc-*`, `bg-green-*`, `bg-gray-*`, `text-white`) outside `components/ui/`.
- Reuse existing shadcn tokens; add colours only to fix contrast.
- Keep a cross-reference comment in both `index.html` and `theme-provider.tsx`.
- Test commands run from `frontend/`: `bun run lint`, `bun run build`, `bunx playwright test <file>`.

## Review Focus
- localStorage throws (privacy mode): inline script and provider must not crash (Task 2, test AC4b).
- Stored value `foo`: provider must not add class `foo` (Task 2, test AC4a).
- `light` stored while OS is dark: `dark` must never appear on `<html>` (Task 2, AC2 test).
- Hardcoded `text-green-500` in `Items/columns.tsx` (found by grep, low contrast on light): fix in Task 3 and cover via axe on items.
- Dropdown and tooltip content are not scanned by default axe runs: Task 4 opens the Appearance menu before one scan.

---

### Task 1: Add axe dependency and failing theme tests

**Files:**
- Modify: `frontend/package.json`, `bun.lock` (via `bun add -d @axe-core/playwright --filter frontend`, proxy)
- Create: `frontend/tests/utils/axe.ts`, `frontend/tests/theme.spec.ts`
- Modify: `frontend/src/components/Common/Appearance.tsx` (add `data-testid="system-mode"` to both System items)

**Interfaces:**
- Produces: `expectNoContrastViolations(page: Page): Promise<void>` in `tests/utils/axe.ts` (runs `AxeBuilder` with tags `wcag2aa`, `wcag22aa`, rule `color-contrast` enabled, asserts `violations` is `[]`); `htmlClass(page): Promise<string>`.

- [ ] **Step 1:** Install the dependency and commit lockfile with it.
- [ ] **Step 2:** Write `theme.spec.ts` with these tests (signed-out ones use `test.use({ storageState: { cookies: [], origins: [] } })` in their own `describe`):
  - `AC1 stored dark beats OS light`: `addInitScript` sets storage `dark`; `page.route` stalls `**/src/main.tsx*` ; at `domcontentloaded` `document.documentElement.classList.contains("dark")` is true. Emulate `colorScheme: "light"`.
  - `AC2 stored light, OS dark never adds dark`: init script installs a MutationObserver on `documentElement` recording every class value; after load, no record contains `dark`.
  - `AC3 no stored theme follows OS` (parametrised dark/light): class equals the emulated scheme.
  - `AC4a invalid stored value`: storage `foo`; class is `light` or `dark` per OS and does not contain `foo`.
  - `AC4b storage throws`: init script overrides `Storage.prototype.getItem` to throw; no `pageerror`; page renders the login form.
  - `AC5 switching`: signed-in, via `theme-button` choose `light-mode`, `dark-mode`, `system-mode`; assert class and `localStorage` each time (`system` stored).
  - `AC6 persistence`: choose dark, reload, class `dark`.
  - `AC7 system follows OS`: theme `system`, `page.emulateMedia({ colorScheme: "dark" })` then `"light"`, class follows without reload.
  - `AC8 auth pages toggle` for `/login`, `/signup`, `/recover-password`, `/reset-password?token=x`: choose dark, class `dark`, storage `dark`.
  - `AC10 contrast` over routes `/login`, `/signup`, `/recover-password`, `/reset-password?token=x` (signed out) and `/`, `/items`, `/admin`, `/settings` (signed in), plus an error route and `/does-not-exist` (not-found), each in `light` and `dark` (set via init script), calling `expectNoContrastViolations`. One signed-in case opens the sidebar Appearance menu before scanning.
  - `AC11 focus`: `focus()` the `theme-button` via keyboard Tab; assert accessible name matches `/toggle theme/i` and computed outline/box-shadow is non-empty (3:1 judged by axe-free manual token check in Task 4).
- [ ] **Step 3:** Run `bunx playwright test theme.spec.ts`. Expected: AC1, AC2 (flash), AC4, AC9-related and some AC10 fail; if the stack cannot run here, record that in `progress.md` and rely on CI.
- [ ] **Step 4:** `git commit -m "test: add failing theme specs and axe helper"`; push.

### Task 2: No-flash inline script and provider hardening (AC1-AC4)

**Files:**
- Modify: `frontend/index.html`, `frontend/src/components/theme-provider.tsx`

**Interfaces:**
- Produces: in `theme-provider.tsx`, `readStoredTheme(storageKey: string, fallback: Theme): Theme` (returns a valid `Theme`, catches storage errors, rejects values not in `light|dark|system`). Provider's `useState` initialiser and `setTheme` (wrap `setItem` in try/catch) use it.

- [ ] **Step 1:** Add an inline `<script>` in `<head>` before the module script: in try/catch, read `vite-ui-theme`; if not `light`/`dark`, resolve via `matchMedia("(prefers-color-scheme: dark)")`; `classList.remove("light","dark")` then add resolved class. Comment pointing to `theme-provider.tsx`; matching comment in the provider.
- [ ] **Step 2:** Implement `readStoredTheme` and use it in the provider.
- [ ] **Step 3:** Add `color-scheme: light` / `dark` to `:root` / `.dark` in `src/index.css`; ensure `body` uses `bg-background` so first paint matches.
- [ ] **Step 4:** Run `bunx playwright test theme.spec.ts -g "AC[1-7]"`. Expected: PASS.
- [ ] **Step 5:** `git commit -m "feat(frontend): apply theme before hydration"`; push.

### Task 3: Replace hardcoded colours (AC9)

**Files:**
- Modify: `frontend/src/components/Sidebar/User.tsx:31` (use `bg-primary text-primary-foreground` or `bg-muted`), `frontend/src/components/Admin/columns.tsx:59` (active: `bg-emerald` replaced by token-based dot, e.g. `bg-primary`; inactive: `bg-muted-foreground`; keep the text label so state is not colour-only), `frontend/src/components/Common/AuthLayout.tsx:12` (drop `dark:bg-zinc-900`, use `bg-muted`), `frontend/src/components/Items/columns.tsx:25` (`text-green-500` to a token).
- Test: add to `theme.spec.ts` `AC9 no hardcoded palette classes`: node `fs` greps `src/` excluding `components/ui/` for `/(bg|text)-(zinc|green|gray)-\d+|text-white/` and expects no matches.

- [ ] **Step 1:** Run the AC9 test; expect FAIL listing four files.
- [ ] **Step 2:** Make the four edits above; badges must differ in both modes (assert in the admin test that active and inactive dots have different computed background).
- [ ] **Step 3:** Run the AC9 test; expect PASS. Run `bun run lint`.
- [ ] **Step 4:** `git commit -m "fix(frontend): use theme tokens instead of palette colours"`; push.

### Task 4: Contrast token fixes (AC10, AC11)

**Files:**
- Modify: `frontend/src/index.css` (token values only, minimal), plus component class tweaks only if a token cannot fix it.

- [ ] **Step 1:** Run the AC10 matrix; list failing route/mode/selector triples in `progress.md`.
- [ ] **Step 2:** Adjust tokens (typically `--muted-foreground`, `--ring`, `--border` for UI components, `--destructive` text) until zero violations. Any axe exclusion must carry a comment with the reason.
- [ ] **Step 3:** Verify `--ring` against `--background` is at least 3:1 in both modes (compute and note the ratios in `progress.md`); satisfies AC11.
- [ ] **Step 4:** Run `bunx playwright test theme.spec.ts`. Expected: all PASS.
- [ ] **Step 5:** `git commit -m "fix(frontend): meet AA contrast in light and dark"`; push.

### Task 5: Regression gate (AC12)

- [ ] **Step 1:** `bun run --filter frontend lint`; `cd frontend && bun run build`. Expected: success.
- [ ] **Step 2:** Run the full Playwright suite (needs the docker stack; if unavailable, write "Needs human: e2e CI-verified only" to `progress.md`).
- [ ] **Step 3:** Checkpoint commit `wip: implement complete for issue 6`; push.

## Self-review notes
- AC1-4 Task 2 (tests Task 1); AC5-8 behaviour exists, tests Task 1; AC9 Task 3; AC10-11 Task 4; AC12 Task 5.
- No CSP exists in `index.html` or the nginx config in this repo as far as inspected; the inline script needs no nonce now. Confirm in Task 2 with `grep -ri "content-security" frontend/ deployment 2>/dev/null`.
- Sandbox likely cannot run Playwright with the full backend; this is flagged at verify.
