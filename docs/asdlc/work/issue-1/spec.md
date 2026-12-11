# Spec – issue #1: rename app display text to "Instantiate Template"

## Goal
Replace the user-facing product name ("Full Stack FastAPI Template/Project", "FastAPI Template/Project") with "Instantiate Template" across UI, docs and the default `PROJECT_NAME`, while preserving upstream links, CI guards, LICENSE, release notes and all code identifiers (per qa.md Q1.1–Q1.7).

## Scope (display text only)
- `.env`: `PROJECT_NAME="Instantiate Template"`.
- `deployment-docker-compose.md`: heading → "Instantiate Template - Docker Compose Deployment"; `export PROJECT_NAME="Instantiate Template"`.
- `frontend/index.html`: `<title>Instantiate Template</title>`.
- `frontend/src/components/Common/Footer.tsx`: "Instantiate Template - {currentYear}".
- Route titles `X - FastAPI Template` → `X - Instantiate Template` in: login, signup, recover-password, reset-password, _layout/index, items, admin, settings. (Q1.4's "Login - Instantiate Template" ordering is read as the example of the new name; existing "X - Name" order is kept, so "Log In - Instantiate Template".)
- Doc headings: `development.md`, `deployment.md`, `backend/README.md`, `frontend/README.md` → "Instantiate Template - Development/Deployment/Backend/Frontend".
- `README.md`: title → "# Instantiate Template"; licence sentence → "Instantiate Template is licensed under the terms of the MIT license."; add line "Based on Full Stack FastAPI Template by Sebastián Ramírez."
- `CONTRIBUTING.md`: "Instantiate Template" in the intro sentence.
- Other README prose mentions of the template name (link text only; URLs unchanged) found by a final grep.

## Non-goals
- No change to github.com/fastapi/... URLs, `github.repository == 'fastapi/...'` CI guards, LICENSE, `release-notes.md`.
- No renaming of identifiers: package names, `full-stack-fastapi-project`, docker/compose names, `STACK_NAME`, `DOCKER_IMAGE`.
- No code/logic changes; `PROJECT_NAME` in `backend/app/core/config.py` has no default (required setting), so nothing to edit there.

## Acceptance criteria
1. Given the repo after the change, when grepping tracked files (excluding LICENSE, release-notes.md, node_modules, `docs/asdlc/`, and the intentional attribution line) for `Full Stack FastAPI|FastAPI Template|FastAPI Project` in non-URL text, then there are no matches.
2. Given `.env` and `deployment-docker-compose.md`, when read, then `PROJECT_NAME` is "Instantiate Template".
3. Given the frontend is served, when any of the eight routes is opened, then `document.title` is "<Page> - Instantiate Template"; and `index.html` title is "Instantiate Template". (Verified by Playwright title assertions or a grep-based unit check on the route files.)
4. Given any page with the footer, when rendered, then it shows "Instantiate Template - <year>".
5. Given README.md, when read, then the title is "Instantiate Template", the licence sentence uses the new name, and the attribution line to Sebastián Ramírez is present.
6. Given the diff, when inspected, then `LICENSE`, `release-notes.md`, `.github/workflows/*`, and all `github.com/fastapi/...` URLs are unchanged.
7. Given the diff, when inspected, then no identifier/slug (STACK_NAME, package names, compose service names) changed.
8. Given the backend, when emails are generated with `PROJECT_NAME="Instantiate Template"`, then no hardcoded old name appears in email templates (grep `backend/app/email-templates` finds none) and backend tests pass.
9. Given the existing test suites, when run (backend pytest, frontend lint/build, Playwright if available), then they pass; any test asserting old names is updated.

## UX notes
No layout changes; text only. Browser tab titles and footer show the new name. No new states.

## Data/API
None. OpenAPI title derives from `PROJECT_NAME`; generated client is not regenerated unless it embeds the name (check during implementation; if so, update minimally).

## Security/privacy
None. Preserving LICENSE and attribution maintains MIT compliance.

## Risks / assumptions
- Title format: keep "<Page> - <Name>" order (see Scope note).
- Environments with their own `PROJECT_NAME` (deployed secrets) keep old value until updated; out of scope.
- Playwright tests may need a running stack; if unavailable, criteria 3–4 are verified by grep/build and recorded in verify.md.

## Repos / order
Single repo (this one). Order: .env/docs → frontend text → README/CONTRIBUTING + attribution → grep check → tests.
