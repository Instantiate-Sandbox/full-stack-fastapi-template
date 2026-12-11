# Rename app display text to "Instantiate Template" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (strategy: inline) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the user-facing product name with "Instantiate Template" in UI, docs and `.env`, leaving URLs, CI guards, LICENSE, release notes and identifiers untouched.

**Architecture:** Text-only edits in three groups (config/docs, frontend text, README/CONTRIBUTING), then a guard script/grep that enforces the spec's acceptance criteria 1 and 6, then the existing test suites.

**Tech Stack:** FastAPI backend, React/Vite/TS frontend (TanStack Router), Playwright, bash/git grep.

**Spec:** `docs/asdlc/work/issue-1/spec.md` (answers in `qa.md`)

## Global Constraints

- New name is exactly `Instantiate Template`.
- Route titles keep order `<Page> - Instantiate Template` (e.g. `Log In - Instantiate Template`).
- Doc headings: `Instantiate Template - Development|Deployment|Backend|Frontend|Docker Compose Deployment`.
- Do NOT change: `LICENSE`, `release-notes.md`, `.github/workflows/*`, any `github.com/fastapi/...` URL, `.vscode/launch.json` debug config name (identifier), STACK_NAME, package names, `full-stack-fastapi-project`, docker/compose names, DOCKER_IMAGE.
- No code/logic changes. `backend/app/core/config.py` has no PROJECT_NAME default; do not edit.
- Attribution line in README: `Based on Full Stack FastAPI Template by Sebastián Ramírez.`

## Review Focus

- Route title strings are not covered by any existing test: Task 2 adds a title check over all eight route files.
- `.vscode/launch.json` contains "FastAPI Project" but is an identifier/debug label: must stay unchanged (Task 4 grep allowlist).
- README attribution line intentionally contains the old name: grep guard must allow exactly that line.
- Old name inside URLs/link targets (CONTRIBUTING, README, db.py comment) must survive: Task 4 diff check on `github.com/fastapi`.
- Generated frontend client / email templates might embed the name: Task 4 greps them.

---

### Task 1: Config and doc headings

**Files:**
- Modify: `.env:4`, `deployment-docker-compose.md:1,27`, `deployment.md:1`, `development.md:1`, `backend/README.md:1`, `frontend/README.md:1`

**Interfaces:** none.

- [ ] **Step 1: Failing check** — Run `git grep -n -E "FastAPI Project" -- .env '*.md' ':!release-notes.md' ':!docs/asdlc'`. Expected: 7 matches (currently failing the goal).
- [ ] **Step 2: Edit** — `.env` → `PROJECT_NAME="Instantiate Template"`; `deployment-docker-compose.md` line 1 → `# Instantiate Template - Docker Compose Deployment`, line 27 → `export PROJECT_NAME="Instantiate Template"`; the four other headings → `# Instantiate Template - Deployment|Development|Backend|Frontend`.
- [ ] **Step 3: Verify** — rerun the Step 1 command. Expected: no output.
- [ ] **Step 4: Commit** — `git commit -am "chore: rename PROJECT_NAME and doc headings to Instantiate Template"`

### Task 2: Frontend titles and footer (with test)

**Files:**
- Test: the title/footer assertions live in `scripts/check-branding.sh` (created in Task 4; write its frontend section first here, since Playwright needs a running stack).
- Modify: `frontend/index.html:7`, `frontend/src/components/Common/Footer.tsx:25`, route files `_layout/admin.tsx:33`, `_layout/index.tsx:10`, `_layout/items.tsx:25`, `_layout/settings.tsx:20`, `login.tsx:47`, `recover-password.tsx:45`, `reset-password.tsx:63`, `signup.tsx:54`.

**Interfaces:** none.

- [ ] **Step 1: Failing check** — test/script asserts each of the eight route files contains `- Instantiate Template",` and no `FastAPI Template`; `index.html` contains `<title>Instantiate Template</title>`; `Footer.tsx` contains `Instantiate Template - {currentYear}`. Run it; expected FAIL.
- [ ] **Step 2: Edit** — change those strings exactly (route titles `<Page> - Instantiate Template`, keeping existing page names).
- [ ] **Step 3: Verify** — rerun check (PASS), then `cd frontend && npm run build` (and `npm run lint` if defined). Expected: success.
- [ ] **Step 4: Check Playwright tests** — `git grep -n "FastAPI" frontend/tests`; update any assertion on old names. Expected: none remain.
- [ ] **Step 5: Commit** — `git commit -am "chore: rename frontend titles and footer to Instantiate Template"`

### Task 3: README and CONTRIBUTING

**Files:**
- Modify: `README.md:1,88` (+ attribution line right after line 88), `CONTRIBUTING.md:3`

**Interfaces:** none.

- [ ] **Step 1: Edit** — README title `# Instantiate Template`; line 88 → `Instantiate Template is licensed under the terms of the MIT license.`; add on the next line `Based on Full Stack FastAPI Template by Sebastián Ramírez.`; CONTRIBUTING line 3 → `...contributing to Instantiate Template! 🙇`. Leave all URLs.
- [ ] **Step 2: Verify** — `git grep -n -E "Full Stack FastAPI" README.md CONTRIBUTING.md`. Expected: only the attribution line. Then `git diff -U0 | grep -E "^[-+].*github.com/fastapi"` → no output.
- [ ] **Step 3: Commit** — `git commit -am "docs: rename README/CONTRIBUTING to Instantiate Template with attribution"`

### Task 4: Repo-wide guard and test suites

**Files:**
- Create: `scripts/check-branding.sh` (executable; exit 1 on violation)

**Interfaces:**
- Produces: `scripts/check-branding.sh` — exits 0 when `git grep -I -E "Full Stack FastAPI|FastAPI Template|FastAPI Project"` over tracked files, excluding `LICENSE`, `release-notes.md`, `docs/asdlc/`, `.vscode/launch.json`, `scripts/check-branding.sh`, and the single attribution line in README.md, finds nothing; also asserts the eight route titles/index.html/Footer from Task 2 (so Task 2's check lives here).

- [ ] **Step 1: Write the script** to the Interfaces contract; run it. Expected: PASS after Tasks 1–3 (if Task 2's check was created earlier, move it here).
- [ ] **Step 2: Identifier/URL guard** — `git diff master --stat -- LICENSE release-notes.md .github` → empty; `git diff master -U0 | grep -E "^[-+].*(github.com/fastapi|STACK_NAME|DOCKER_IMAGE)"` → empty.
- [ ] **Step 3: Email/client check** — `git grep -n -i "fastapi" backend/app/email-templates frontend/src/client` → no display-name hits (note any in verify.md; update minimally only if a display name).
- [ ] **Step 4: Tests** — backend `cd backend && uv run pytest` (or per `.asdlc/repo.yaml`/CLAUDE.md commands); frontend `npm run build`/lint; Playwright only if a stack is available, else record as skipped in verify.md.
- [ ] **Step 5: Commit** — `git add scripts/check-branding.sh && git commit -m "test: add branding guard script"`

## Self-review notes
Spec coverage: criteria 1,5,6,7 → Tasks 3–4; 2 → Task 1; 3,4 → Task 2; 8,9 → Task 4. Spec's "eight routes" matches the eight files above.
