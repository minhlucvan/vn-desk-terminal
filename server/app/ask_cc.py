"""ASK on Claude Code: the chat runs the operator's own `claude` CLI headless (`claude -p`, stream-json),
one resumable Claude Code session per conversation, with the desk's tools from mcp_desk.py.

Locked down for a read-only terminal:
- no user, project or local settings (`--setting-sources ""`): the desk's own allow-list, hooks and skills
  stay out, so nothing here can run `invest` writes or Bash;
- built-in tools limited to Read, Grep, Glob (the desk repo, its cwd) and WebSearch; MCP only from our config;
- `--permission-mode dontAsk`: anything not pre-allowed is denied, never prompted.
The SSE events are the same as ask.py's, so the page does not care which engine answered.
"""
from __future__ import annotations

import asyncio
import json
import os
import shutil
import sys
import time
import uuid
from collections.abc import AsyncIterator
from pathlib import Path

from . import genui, registry, runner
from .ask import SYSTEM, _sse, desk_skill

SERVER_DIR = Path(__file__).resolve().parent.parent
BUILTIN = ["Read", "Grep", "Glob", "WebSearch"]
MODEL = os.environ.get("TERMINAL_ASK_CC_MODEL", "")  # empty: the CLI's own default
TIMEOUT_S = 600

CC_EXTRA = """
You run inside Claude Code with the desk repo as your working directory, read-only. Besides the desk tools \
(mcp__desk__*), you may Read / Grep / Glob the repo (CLAUDE.md is the constitution; docs/, research/, \
journal/ hold the method and the records) and WebSearch for news. You cannot run commands or edit files.
Answer in markdown prose (see above). Generative UI only on request: call mcp__desk__render_ui or \
mcp__desk__show_widget only when the operator asks for a chart, view, screen or widget; otherwise write the \
answer, with a small markdown table at most.
"""

_sessions: dict[str, str] = {}  # conversation id -> Claude Code session id


def _clean_env() -> dict[str, str]:
    """The CLI as the operator would run it in a terminal, on its own sign-in: drop an API key and anything
    inherited from a Claude Code / desktop session that started this server (proxies, session ids)."""
    drop = ("CLAUDE_CODE_", "CLAUDE_AGENT_SDK_", "ANTHROPIC_")
    return {k: v for k, v in os.environ.items() if k == "CLAUDE_CODE_OAUTH_TOKEN" or not k.startswith(drop) and k not in ("CLAUDECODE", "CLAUDE_PID", "CLAUDE_EFFORT")}


LOGIN_HINT = ("Claude Code is not signed in on this machine. In a terminal run `claude auth login` (or `claude setup-token` "
              "and set CLAUDE_CODE_OAUTH_TOKEN where the server runs), then ask again. Or switch the engine to API.")


def available() -> bool:
    return shutil.which("claude") is not None


_auth: tuple[float, bool | None] = (0.0, None)


async def signed_in() -> bool | None:
    """`claude auth status` with the same clean environment the chat uses (cached a minute). None if unknown."""
    global _auth
    if time.time() - _auth[0] < (60 if _auth[1] else 10):
        return _auth[1]
    exe = shutil.which("claude")
    if not exe:
        return None
    try:
        p = await asyncio.create_subprocess_exec(exe, "auth", "status", env=_clean_env(), stdout=asyncio.subprocess.PIPE,
                                                 stderr=asyncio.subprocess.DEVNULL, stdin=asyncio.subprocess.DEVNULL)
        out, _ = await asyncio.wait_for(p.communicate(), 15)
        ok: bool | None = bool(json.loads(out).get("loggedIn"))
    except (OSError, ValueError, TimeoutError):
        ok = None
    _auth = (time.time(), ok)
    return ok


def _label(name: str, inp: dict) -> str:
    short = name.removeprefix("mcp__desk__")
    if short == "get_source":
        return f"invest · {inp.get('name')} {inp.get('params') or ''}".rstrip()
    if short == "read_vault":
        return f"vault · {inp.get('path')}"
    if short == "show_widget":
        return f"widget · {inp.get('widget')}"
    if short == "render_ui":
        n = len(inp.get("blocks") or [])
        return f"ui · {inp.get('title') or f'{n} blocks'}"
    if name in ("Read", "Grep", "Glob"):
        return f"repo · {name} {inp.get('file_path') or inp.get('pattern') or ''}".rstrip()
    if name == "WebSearch":
        return f"web · {inp.get('query')}"
    return f"{short}"


async def ask(body: dict) -> AsyncIterator[str]:
    question = str(body.get("question", "")).strip()
    genui.set_catalogue(body.get("widgets") or [])
    cid = body.get("conversation") or uuid.uuid4().hex[:12]
    yield _sse("conversation", {"id": cid})
    if not question:
        yield _sse("error", {"message": "empty question"})
        return
    exe = shutil.which("claude")
    if not exe:
        yield _sse("error", {"message": "No `claude` CLI on this machine's PATH. Install Claude Code and sign in, or switch the engine to API."})
        return

    srcs = registry.load()
    system = SYSTEM.format(
        today=time.strftime("%Y-%m-%d"),
        sources="\n".join(f"- {s.name}: invest {' '.join(s.args)}" + (f" params {s.params}" if s.params else "") for s in srcs.values()),
        widgets="\n".join(f"- {w['id']} ({w.get('params', '–')}): {w.get('shows', '')}" for w in genui.CATALOGUE.values()),
    ).replace("call get_source", "call mcp__desk__get_source").replace("call show_widget", "call mcp__desk__show_widget") + CC_EXTRA + desk_skill(can_read=True).replace(
        "call get_source", "call mcp__desk__get_source")
    mcp_cfg = {"mcpServers": {"desk": {
        "command": sys.executable, "args": ["-m", "app.mcp_desk"], "cwd": str(SERVER_DIR),
        "env": {"TERMINAL_API": os.environ.get("TERMINAL_API", "http://127.0.0.1:8765"), "PYTHONPATH": str(SERVER_DIR)},
    }}}
    args = [exe, "-p", question, "--output-format", "stream-json", "--verbose", "--include-partial-messages",
            "--mcp-config", json.dumps(mcp_cfg), "--strict-mcp-config",
            "--tools", ",".join(BUILTIN), "--allowedTools", ",".join([*BUILTIN, "mcp__desk"]),
            "--permission-mode", "dontAsk", "--setting-sources", "", "--system-prompt", system]
    if MODEL:
        args += ["--model", MODEL]
    if cid in _sessions:
        args += ["--resume", _sessions[cid]]

    env = _clean_env()
    proc = await asyncio.create_subprocess_exec(*args, cwd=str(runner.DESK_ROOT), env=env, stdin=asyncio.subprocess.DEVNULL,
                                                stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE, limit=1 << 24)
    uses: dict[str, tuple[str, dict]] = {}
    texted = False
    ended = False
    try:
        async with asyncio.timeout(TIMEOUT_S):
            assert proc.stdout
            async for raw in proc.stdout:
                try:
                    m = json.loads(raw)
                except ValueError:
                    continue
                t = m.get("type")
                if t == "system" and m.get("subtype") == "init" and m.get("session_id"):
                    _sessions[cid] = m["session_id"]
                elif t == "stream_event":
                    ev = m.get("event") or {}
                    if m.get("parent_tool_use_id"):
                        continue
                    if ev.get("type") == "content_block_delta" and (ev.get("delta") or {}).get("type") == "text_delta":
                        texted = True
                        yield _sse("text", {"t": ev["delta"]["text"]})
                    elif ev.get("type") == "message_start" and texted:
                        yield _sse("text", {"t": "\n\n"})
                elif t == "assistant" and not m.get("parent_tool_use_id"):
                    for b in (m.get("message") or {}).get("content") or []:
                        if b.get("type") == "tool_use":
                            uses[b["id"]] = (b["name"], b.get("input") or {})
                            yield _sse("tool", {"label": _label(b["name"], b.get("input") or {})})
                elif t == "user":
                    for b in (m.get("message") or {}).get("content") or []:
                        if not isinstance(b, dict) or b.get("type") != "tool_result" or b.get("is_error"):
                            continue
                        name, inp = uses.get(b.get("tool_use_id"), ("", {}))
                        if name == "mcp__desk__show_widget":
                            yield _sse("widget", {"widget": inp.get("widget"), "params": {k: str(v) for k, v in (inp.get("params") or {}).items()},
                                                  "size": inp.get("size") or "M"})
                        elif name == "mcp__desk__render_ui":
                            yield _sse("ui", {"title": inp.get("title"), "blocks": inp.get("blocks")})
                elif t == "result":
                    ended = True
                    if m.get("session_id"):
                        _sessions[cid] = m["session_id"]
                    if m.get("is_error"):
                        why = str(m.get("result") or m.get("subtype"))
                        auth = any(w in why.lower() for w in ("authenticate", "login", "log in", "sign in"))
                        yield _sse("error", {"message": LOGIN_HINT if auth else f"Claude Code: {why[:400]}"})
                    else:
                        yield _sse("done", {"cost_usd": m.get("total_cost_usd"), "turns": m.get("num_turns")})
        await proc.wait()
        if not ended:
            err = (await proc.stderr.read()).decode()[-600:] if proc.stderr else ""
            yield _sse("error", {"message": f"Claude Code exited ({proc.returncode}). {err}".strip()})
    except TimeoutError:
        yield _sse("error", {"message": f"Stopped after {TIMEOUT_S}s."})
    finally:
        if proc.returncode is None:
            proc.kill()
            await proc.wait()


def reset(cid: str) -> None:
    _sessions.pop(cid, None)
