"""The desk's read-only tools as a stdio MCP server, for the ASK page's Claude Code engine.

`claude -p` (the operator's own Claude Code) is started by ask_cc.py with this server in --mcp-config.
Each tool calls back the terminal API (TERMINAL_API, default http://127.0.0.1:8765) so it shares the
API's source cache and its checks. PAPER ONLY: nothing here writes, orders or records anything.

Run by hand to inspect: `uv run python -m app.mcp_desk`.
"""
from __future__ import annotations

import json
import os
import urllib.error
import urllib.parse
import urllib.request

from mcp.server.mcpserver import MCPServer
from mcp.server.mcpserver.exceptions import ToolError

from . import genui

API = os.environ.get("TERMINAL_API", "http://127.0.0.1:8765")
MAX_CHARS = 60_000

mcp = MCPServer("desk")


def _call(method: str, path: str, body: dict | None = None) -> tuple[int, str]:
    req = urllib.request.Request(API + path, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"content-type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            return r.status, r.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()


def _detail(text: str) -> str:
    try:
        return str(json.loads(text).get("detail", text))
    except (ValueError, AttributeError):
        return text


def _cut(t: str) -> str:
    return t if len(t) <= MAX_CHARS else t[:MAX_CHARS] + f"\n… cut at {MAX_CHARS} characters of {len(t)}; ask a narrower source."


@mcp.tool()
def list_sources() -> str:
    """List the desk's read-only sources (name, the invest command it runs, its params). Call get_source with one."""
    code, text = _call("GET", "/api/sources")
    if code != 200:
        raise ToolError(_detail(text))
    return "\n".join(f"- {s['name']}: {s['cmd']}" + (f" params {s['params']}" if s.get("params") else "") for s in json.loads(text))


@mcp.tool()
def get_source(name: str, params: dict[str, str] | None = None) -> str:
    """Run one read-only desk source (an `invest --json` command) and return its JSON with the command and age."""
    q = urllib.parse.urlencode({k: str(v) for k, v in (params or {}).items()})
    code, text = _call("GET", f"/api/src/{urllib.parse.quote(name)}" + (f"?{q}" if q else ""))
    if code != 200:
        raise ToolError(_detail(text))
    env = json.loads(text)
    return _cut(json.dumps({"cmd": env["meta"]["cmd"], "fetched_age_s": env["meta"]["age_s"], "data": env["data"]}, ensure_ascii=False))


@mcp.tool()
def read_vault(path: str) -> str:
    """Read a note from the desk's knowledge vault (markdown under knowledge/), e.g. 'companies/FPT/FPT.md',
    or list a folder by passing a path ending in '/'."""
    p = path.strip("/")
    if path.endswith("/") or not p.endswith(".md"):
        code, text = _call("GET", f"/api/vault-list/{urllib.parse.quote(p)}")
        if code != 200:
            raise ToolError(_detail(text))
        return "\n".join(json.loads(text))
    code, text = _call("GET", f"/api/vault/{urllib.parse.quote(p)}")
    if code != 200:
        raise ToolError(f"no note {p}")
    return _cut(text)


@mcp.tool()
def show_widget(widget: str, size: str = "M", params: dict[str, str] | None = None) -> str:
    """Show one live widget from the terminal's catalogue in the answer (size S inline, M card). Only when the operator
    asks for a chart or widget; otherwise answer in prose. Returns 'shown'.
    The catalogue is in the system prompt."""
    code, text = _call("POST", "/api/genui/widget", {"widget": widget, "params": params or {}, "size": size})
    if code != 200:
        raise ToolError(_detail(text))
    return "shown"


@mcp.tool(description=genui.DESCRIPTION)
def render_ui(blocks: list[dict], title: str | None = None) -> str:
    code, text = _call("POST", "/api/genui/check", {"title": title, "blocks": blocks})
    if code != 200:
        raise ToolError(_detail(text))
    return json.loads(text)["preview"]


if __name__ == "__main__":
    mcp.run()
