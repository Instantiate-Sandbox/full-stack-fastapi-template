## Round 1 · 2026-12-11
Q1.1 [blocking] Path: should the endpoint be `GET /health` at the app root, or under the API prefix (`/api/v1/health`)?
  Proposed default: root `/health`, since probes/monitors usually hit it outside versioned API routes.
Q1.2 [blocking] Version source: pyproject.toml version, env var, or git SHA?
  Proposed default: read the backend package version from pyproject.toml via importlib.metadata (single source of truth); no env override.
Q1.3 [nice-to-know] Extra fields beyond `version`?
  Proposed default: `{"status": "ok", "version": "<x>"}`, with no DB check (keeps it a pure liveness probe).
Q1.4 [nice-to-know] Should it appear in the OpenAPI docs?
  Proposed default: no (`include_in_schema=False`) to avoid changing the generated frontend client.

## Answers
Q1.1: root `/health`, since probes/monitors usually hit it outside versioned API routes. (proposed default accepted)
Q1.2: read the backend package version from pyproject.toml via importlib.metadata (single source of truth); no env override. (proposed default accepted)
Q1.3: `{"status": "ok", "version": "<x>"}`, with no DB check (keeps it a pure liveness probe). (proposed default accepted)
Q1.4: no (`include_in_schema=False`) to avoid changing the generated frontend client. (proposed default accepted)

READY
