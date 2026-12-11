# Health Endpoint Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (brief says `strategy: inline`) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an unauthenticated `GET /health` liveness route returning `{"status": "ok", "version": "<v>"}`.

**Architecture:** One handler in `backend/app/main.py`, registered with `@app.get("/health", include_in_schema=False)` before the `app.frontend("/", ...)` root mount. No dependencies (no DB). Version comes from `importlib.metadata.version("app")` with a `"unknown"` fallback on `PackageNotFoundError`.

**Tech Stack:** FastAPI 0.165, Starlette, pytest + TestClient, ruff, mypy, ty.

**Spec:** `docs/asdlc/work/issue-2/spec.md`

## Global Constraints

- Route path is root `/health`, not under `/api/v1`.
- Body is exactly `{"status": "ok", "version": "<v>"}`, no other keys.
- `include_in_schema=False`; `frontend/openapi.json` and the generated client stay unchanged.
- No DB, auth, rate limiting, env override or git SHA.
- Version source is `importlib.metadata.version("app")` (`backend/pyproject.toml`, currently `0.1.0`).
- Fallback version string is `"unknown"` on `PackageNotFoundError`.
- Verify commands: `backend/scripts/lint.sh` (mypy, ty, ruff check, ruff format --check) and `backend/scripts/test.sh` (pytest). `.asdlc/repo.yaml` does not exist in this repo, so these come from `backend/scripts`.

## Review Focus

- `POST /health` (non-GET): expect 405, or whatever the frontend mount returns; the test records the actual behaviour.
- `GET /api/v1/health`: must not return the health payload.
- Package not installed (`PackageNotFoundError`): returns 200 with `"unknown"`, not 500.
- DB unreachable: still 200 (handler has no DB dependency).
- Frontend mount shadowing `/health`: `app/frontend` dir does not exist in the checkout, so confirm the mount does not break import or tests.

---

### Task 1: `/health` route with tests

**Files:**
- Create: `backend/tests/api/routes/test_health.py`
- Modify: `backend/app/main.py` (add handler after `app.include_router(...)`, before `app.frontend(...)`)

**Interfaces:**
- Consumes: `client` fixture (`TestClient`, module scope) from `backend/tests/conftest.py`; `app` from `app.main`.
- Produces: `app.main.get_version() -> str` and the route `GET /health`.

- [ ] **Step 1: Write the failing tests** in `backend/tests/api/routes/test_health.py`, one function per criterion, using the `client` fixture and no auth headers:
  - `test_health_ok`: `GET /health` → 200, `content-type` starts with `application/json`, `r.json() == {"status": "ok", "version": importlib.metadata.version("app")}` (covers criteria 1–3).
  - `test_health_version_matches_pyproject`: parse `backend/pyproject.toml` with `tomllib` (path relative to `Path(__file__).parents[3]`), assert `r.json()["version"] == pyproject["project"]["version"]`.
  - `test_health_unknown_version_fallback`: `monkeypatch.setattr("app.main.version", raise_pnf)`, where `raise_pnf` raises `importlib.metadata.PackageNotFoundError`. Assert 200 and `r.json()["version"] == "unknown"`.
  - `test_health_no_db_dependency`: set `app.dependency_overrides[get_db]` to a function that raises `RuntimeError` (`get_db` from `app.api.deps`; confirm the name there), assert 200, and clear the override in a `finally`.
  - `test_health_not_in_openapi`: `GET /api/v1/openapi.json`, assert `"/health" not in r.json()["paths"]`.
  - `test_health_not_under_api_prefix`: `GET /api/v1/health`, assert `r.json() != {...health payload}`. Guard for non-JSON bodies with `try/except ValueError`, since the frontend mount may return HTML.
  - `test_health_post_method`: `POST /health`, assert `status_code == 405`. If the frontend mount returns something else, change the assertion to the observed code and note it in a comment (criterion 8).

- [ ] **Step 2: Run the tests to verify they fail**

Run: `cd backend && FASTAPI_ENV=development pytest tests/api/routes/test_health.py -v`
Expected: the tests fail (404 or non-health body, and `app.main.version` missing). If the run errors on import because `app/frontend` is missing, record that in `progress.md`. Don't work around it in the app.

- [ ] **Step 3: Implement the route in `backend/app/main.py`.**
  - Add `from importlib.metadata import PackageNotFoundError, version`.
  - Add `def get_version() -> str`: return `version("app")`, or `"unknown"` on `PackageNotFoundError`. Tests patch `app.main.version`, so `get_version` must call that module-level name.
  - Add `@app.get("/health", include_in_schema=False)` with `def health() -> dict[str, str]`: return `{"status": "ok", "version": get_version()}`. No dependencies. Place it before `app.frontend("/", directory=FRONTEND_DIR)`.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `cd backend && FASTAPI_ENV=development pytest tests/api/routes/test_health.py -v`
Expected: 7 passed. Adjust the criteria 6 and 8 assertions only to match the observed behaviour that the spec allows.

- [ ] **Step 5: Run the full verification**

Run: `cd backend && bash scripts/lint.sh && bash scripts/test.sh`
Expected: lint clean, all tests pass. Then run `git status` and confirm `frontend/openapi.json` is unchanged.

- [ ] **Step 6: Commit and push**

```bash
git add backend/app/main.py backend/tests/api/routes/test_health.py
git commit -m "feat: add GET /health liveness endpoint"
git push origin asdlc/issue-2
```

---

## Notes for the implement phase

- **Proxy routing (spec risk):** compose/Traefik routing of `/health` to the backend is not verified here. Check `compose*.yml` labels during verify and report in `verify.md`. Do not change compose in this issue (non-goal).
- Single task is about 30 minutes of work. Splitting tests from implementation would leave a red commit.
