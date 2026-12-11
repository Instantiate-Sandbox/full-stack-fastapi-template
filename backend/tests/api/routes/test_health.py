import importlib.metadata
import tomllib
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.api.deps import get_db
from app.main import app


def test_health_ok(client: TestClient) -> None:
    r = client.get("/health")
    assert r.status_code == 200
    assert r.headers["content-type"].startswith("application/json")
    assert r.json() == {"status": "ok", "version": importlib.metadata.version("app")}


def test_health_version_matches_pyproject(client: TestClient) -> None:
    pyproject = tomllib.loads(
        (Path(__file__).parents[3] / "pyproject.toml").read_text()
    )
    r = client.get("/health")
    assert r.json()["version"] == pyproject["project"]["version"]


def test_health_unknown_version_fallback(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    def raise_pnf(name: str) -> str:
        raise importlib.metadata.PackageNotFoundError(name)

    monkeypatch.setattr("app.main.version", raise_pnf)
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["version"] == "unknown"


def test_health_no_db_dependency(client: TestClient) -> None:
    def broken_db() -> None:
        raise RuntimeError("db down")

    app.dependency_overrides[get_db] = broken_db
    try:
        r = client.get("/health")
    finally:
        app.dependency_overrides.pop(get_db, None)
    assert r.status_code == 200


def test_health_not_in_openapi(client: TestClient) -> None:
    r = client.get("/api/v1/openapi.json")
    assert r.status_code == 200
    assert "/health" not in r.json()["paths"]


def test_health_not_under_api_prefix(client: TestClient) -> None:
    r = client.get("/api/v1/health")
    try:
        body = r.json()
    except ValueError:
        return
    assert body != {"status": "ok", "version": importlib.metadata.version("app")}


def test_health_post_method(client: TestClient) -> None:
    r = client.post("/health")
    assert r.status_code == 405
