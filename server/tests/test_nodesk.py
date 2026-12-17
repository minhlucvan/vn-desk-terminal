"""With no desk behind it, the API says so plainly (503 + desk status) instead of crashing."""
from pathlib import Path

from fastapi.testclient import TestClient

from app import main, runner


def test_no_desk_is_a_503_with_a_reason_and_health_says_which_path(monkeypatch, tmp_path):
    monkeypatch.setattr(runner, "DESK_ROOT", tmp_path / "none")
    monkeypatch.setattr(runner, "INVEST", tmp_path / "none" / "invest")
    monkeypatch.setattr(runner, "CACHE", tmp_path / "cache")
    c = TestClient(main.app)
    h = c.get("/api/health").json()
    assert h["ok"] is False and h["desk_found"] is False and h["invest_found"] is False
    r = c.get("/api/src/book")
    assert r.status_code == 503 and "no desk connected" in r.json()["detail"]
    assert not Path(tmp_path / "cache").exists() or not any(Path(tmp_path / "cache").iterdir())
