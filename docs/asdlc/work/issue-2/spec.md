# Spec: Health endpoint (issue #2)

## Goal
Add an unauthenticated liveness endpoint `GET /health` at the backend app root. It returns the service status and the backend package version, so probes and monitors can check the service without touching the versioned API or the database.

## Scope
- New `GET /health` route in `backend/app/main.py`, or a small router included from there.
- Version read from the installed `app` package metadata (`importlib.metadata.version("app")`), which comes from `backend/pyproject.toml` (currently `0.1.0`).
- Backend tests for the route.

## Non-goals
- No DB, Redis or other dependency checks (this is liveness, not readiness).
- No env var or git SHA override for the version.
- No change to the OpenAPI schema or the generated frontend client.
- No auth, rate limiting, or frontend UI.
- No change to Docker or compose healthchecks (could follow later).

## Acceptance criteria
1. Given the app is running, when a client sends `GET /health` with no credentials, then the response is HTTP 200 with `Content-Type: application/json`.
2. Given the app is running, when `GET /health` is called, then the body is exactly `{"status": "ok", "version": "<v>"}` and has no other keys.
3. Given the installed package metadata for `app`, when `GET /health` is called, then `version` equals `importlib.metadata.version("app")`, which matches `version` in `backend/pyproject.toml`.
4. Given the database is unreachable, when `GET /health` is called, then it still returns 200 (no DB dependency). Test: the route's handler does not use the `get_db`/`SessionDep` dependency, checked via `app.dependency_overrides` raising on the DB dependency.
5. Given the generated OpenAPI document at `/api/v1/openapi.json`, when it is fetched, then it contains no `/health` path (`include_in_schema=False`).
6. Given `GET /api/v1/health`, when called, then the response is not the health payload (no duplicate under the API prefix). Note: the frontend catch-all may answer this path, so the test asserts on the body not being the health JSON rather than on a 404.
7. Given the frontend is mounted at `/`, when `GET /health` is called, then the health route answers it and the frontend mount does not shadow it.
8. Given a non-GET method, when `POST /health` is called, then the response is 405, or whatever the frontend mount returns if it intercepts it; the test documents the actual behaviour.

## UX notes
No UI. Responses are always JSON with no error or loading states. The only failure mode is the process being down.

## Data and API changes
- Endpoint: `GET /health` → `200 {"status": "ok", "version": "0.1.0"}`.
- Handler is a plain sync or async function with no dependencies and no response-model changes to other routes.
- Registered with `include_in_schema=False`, so `frontend/openapi.json` and the generated client are unchanged.
- No models, no migrations.
- Registration order: `app.frontend("/", ...)` is a root mount. Register `/health` before it, or confirm Starlette route matching reaches it first. Criterion 7 guards this.
- If `importlib.metadata.version("app")` raises `PackageNotFoundError` (package not installed, for example a bare checkout), fall back to `"unknown"` so the probe never 500s. The test should cover this fallback by patching the lookup.

## Security and privacy impact
- Public and unauthenticated by design.
- It exposes only a static status and the app version. The version is low-sensitivity, but it is a mild fingerprinting aid. Accepted per Q1.2/Q1.3.
- No user data, secrets or environment values are returned.
- CORS middleware is unchanged and applies as usual.

## Risks and open assumptions
- The distribution name `app` is generic. If the project is renamed, the metadata lookup must change. The test in criterion 3 would catch this.
- The root frontend mount might shadow or interfere with `/health`. Mitigated by criterion 7.
- Assumes `pyproject.toml` stays the single version source (Q1.2).
- Assumes the deployment proxy (Traefik) routes `/health` to the backend. Compose or proxy routing is not verified here. If the proxy only forwards `/api`, the endpoint is reachable only inside the container network. Flag this at the plan phase.

## Repos touched and order of work
Only `Instantiate-Sandbox/full-stack-fastapi-template`.
1. Write failing tests in `backend/tests/api/routes/test_health.py` (criteria 1–8).
2. Implement the route in `backend/app/main.py`.
3. Run backend tests and lint (`verify` commands from `.asdlc/repo.yaml`).
