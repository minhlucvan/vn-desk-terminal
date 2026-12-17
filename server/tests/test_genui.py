"""Generative UI spec checks and the Claude Code engine's lock-down (synthetic: no desk, no network)."""
import asyncio

import pytest

from app import ask_cc, genui, runner

BOOK = {"nav": 100, "positions": [{"symbol": "FPT", "weight": 0.1}, {"symbol": "HPG", "weight": 0.2}], "by": {"a": {"v": 1}}}


@pytest.fixture(autouse=True)
def fake_runner(monkeypatch):
    async def get(src, params, force=False):
        return {"data": BOOK, "meta": {}}
    monkeypatch.setattr(runner, "get", get)


def run(spec, widgets=frozenset({"port.nav"})):
    return asyncio.run(genui.check(spec, set(widgets)))


def test_walk():
    assert genui.walk(BOOK, "positions.1.symbol") == "HPG"
    assert genui.walk(BOOK, "positions.-1.weight") == 0.2
    with pytest.raises(genui.SpecError, match="available"):
        genui.walk(BOOK, "navv")


def test_resolves_bindings_and_previews_values():
    spec, prev = run({"title": "t", "blocks": [
        {"type": "stats", "items": [{"label": "NAV", "bind": {"src": "book", "path": "nav"}, "fmt": "vnd"}]},
        {"type": "row", "blocks": [
            {"type": "table", "bind": {"src": "book", "path": "positions"}, "columns": [{"key": "symbol"}, {"key": "weight", "fmt": "pct"}]},
            {"type": "chart", "bind": {"src": "book", "path": "by"}, "x": "key", "y": ["v"]}]},
        {"type": "note", "tone": "read", "md": "x"}, {"type": "widget", "widget": "port.nav"},
        {"type": "links", "items": [{"label": "b", "go": "PORT BOOK"}]}]})
    assert spec["title"] == "t"
    assert prev[0]["value"] == 100 and prev[1]["shown"][1] == {"symbol": "HPG", "weight": 0.2}


@pytest.mark.parametrize("block,msg", [
    ({"type": "stats", "items": [{"label": "x", "bind": {"src": "book", "path": "positions"}}]}, "not a value"),
    ({"type": "stats", "items": [{"label": "x", "bind": {"src": "nope", "path": "nav"}}]}, "unknown source"),
    ({"type": "table", "bind": {"src": "book", "path": "positions"}, "columns": [{"key": "ev"}]}, "no row has"),
    ({"type": "stats", "items": [{"label": "x", "bind": {"src": "book", "path": "nav"}, "fmt": "usd"}]}, "fmt"),
    ({"type": "widget", "widget": "order.ticket"}, "no widget"),
    ({"type": "row", "blocks": [{"type": "row", "blocks": []}]}, "unknown block"),
    ({"type": "html", "html": "<b>"}, "unknown block"),
])
def test_refusals(block, msg):
    with pytest.raises(genui.SpecError, match=msg):
        run({"blocks": [block]})


def test_cli_env_is_the_operators_own(monkeypatch):
    for k in ("ANTHROPIC_API_KEY", "ANTHROPIC_BASE_URL", "CLAUDECODE", "CLAUDE_CODE_SESSION_ID"):
        monkeypatch.setenv(k, "x")
    monkeypatch.setenv("CLAUDE_CODE_OAUTH_TOKEN", "t")
    env = ask_cc._clean_env()
    assert not {"ANTHROPIC_API_KEY", "ANTHROPIC_BASE_URL", "CLAUDECODE", "CLAUDE_CODE_SESSION_ID"} & set(env)
    assert env["CLAUDE_CODE_OAUTH_TOKEN"] == "t"


def test_builtin_tools_are_read_only():
    assert set(ask_cc.BUILTIN) <= {"Read", "Grep", "Glob", "WebSearch"}
