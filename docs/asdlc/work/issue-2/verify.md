# Verify: issue 2 (GET /health)

Run with Python 3.14.10 (repo `.venv`), Postgres from run env, `alembic upgrade head` applied.
No `.asdlc/repo.yaml` exists; commands come from `backend/scripts`.

| Check | Command | Result |
|---|---|---|
| Lint (mypy, ty, ruff check, ruff format --check) | `bash scripts/lint.sh` | exit 0, all passed |
| Full tests | `bash scripts/test.sh` | exit 0; 65 passed, 92% coverage |
| Health tests | `pytest tests/api/routes/test_health.py` | 7 passed |

## Requirements
- GET /health -> 200 `{status:"ok", version}`: covered by tests.
- Not in OpenAPI, so the generated client is unchanged: covered by tests.
- POST -> 405, `/api/v1/health` not the health payload, missing package -> "unknown": covered by tests.
- Routing: `compose.deploy.yml` backend router rule is `Host(DOMAIN)` with no path prefix, so `/health` reaches the backend (checked by reading config; not run end to end, no docker here).

## Notes
- Tests need a gitignored stub `backend/app/frontend/index.html` because the frontend mount requires the dir to exist.
- qa.md has an uncommitted READY-line deletion; left untouched.
