"""Saved ASK conversations (server/data/chats/<id>.json): the turns as the page showed them, the engine, and
for Claude Code the session id, so an old chat can be reopened and continued (`claude -p --resume`).
Written by recording the SSE stream the engines produce; a chat holds the answer text and the widget/view
calls (bindings, never values), so a reopened chat re-reads its figures from the sources.
"""
from __future__ import annotations

import json
import re
import time
from collections.abc import AsyncIterator
from pathlib import Path

DIR = Path(__file__).resolve().parent.parent / "data" / "chats"
_ID = re.compile(r"^[a-z0-9]{6,32}$")


def _path(cid: str) -> Path | None:
    return DIR / f"{cid}.json" if _ID.match(cid or "") else None


def load(cid: str) -> dict | None:
    p = _path(cid)
    if not p or not p.exists():
        return None
    try:
        return json.loads(p.read_text())
    except ValueError:
        return None


def save(chat: dict) -> None:
    p = _path(chat["id"])
    if not p:
        return
    DIR.mkdir(parents=True, exist_ok=True)
    tmp = p.with_suffix(".tmp")
    tmp.write_text(json.dumps(chat, ensure_ascii=False))
    tmp.replace(p)


def listing() -> list[dict]:
    out = []
    for f in DIR.glob("*.json") if DIR.exists() else []:
        try:
            c = json.loads(f.read_text())
        except ValueError:
            continue
        asks = [t for t in c.get("turns", []) if t.get("role") == "user"]
        out.append({"id": c["id"], "title": c.get("title") or "Untitled", "engine": c.get("engine"), "updated": c.get("updated"),
                    "created": c.get("created"), "questions": len(asks)})
    return sorted(out, key=lambda c: c.get("updated") or "", reverse=True)


def delete(cid: str) -> bool:
    p = _path(cid)
    if not p or not p.exists():
        return False
    p.unlink()
    return True


def rename(cid: str, title: str) -> bool:
    c = load(cid)
    if not c:
        return False
    c["title"] = title.strip()[:120] or c.get("title")
    save(c)
    return True


def _title(q: str) -> str:
    q = " ".join(q.split())
    return q if len(q) <= 80 else q[:77].rstrip() + "…"


def _parse(chunk: str) -> tuple[str, dict]:
    ev = data = None
    for line in chunk.splitlines():
        if line.startswith("event: "):
            ev = line[7:]
        elif line.startswith("data: "):
            data = line[6:]
    try:
        return ev or "", json.loads(data or "{}")
    except ValueError:
        return ev or "", {}


async def record(body: dict, engine: str, gen: AsyncIterator[str], session_of=None) -> AsyncIterator[str]:
    """Pass the stream through and save the conversation as it goes (after each event that changes it)."""
    now = time.strftime("%Y-%m-%dT%H:%M:%S")
    q = str(body.get("question", "")).strip()
    chat: dict | None = None
    parts: list[dict] = []
    try:
        async for chunk in gen:
            yield chunk
            ev, d = _parse(chunk)
            if ev == "conversation":
                chat = load(d["id"]) or {"id": d["id"], "title": _title(q), "engine": engine, "created": now, "turns": []}
                chat["engine"] = engine
                chat["turns"].append({"role": "user", "parts": [{"kind": "text", "text": q}], "at": now})
                chat["turns"].append({"role": "assistant", "parts": parts, "at": now})
            elif chat is None:
                continue
            elif ev == "text":
                if parts and parts[-1]["kind"] == "text":
                    parts[-1]["text"] += d.get("t", "")
                else:
                    parts.append({"kind": "text", "text": d.get("t", "")})
                continue  # saved at the next structural event, not per token
            elif ev == "tool":
                parts.append({"kind": "tool", "label": d.get("label", "")})
            elif ev == "widget":
                parts.append({"kind": "widget", "call": {"widget": d.get("widget"), "params": d.get("params") or {}, "size": d.get("size", "M")}})
            elif ev == "ui":
                parts.append({"kind": "ui", "spec": {"title": d.get("title"), "blocks": d.get("blocks") or []}})
            elif ev == "error":
                parts.append({"kind": "error", "text": d.get("message", "")})
            elif ev == "done":
                parts.append({"kind": "done", "text": " · ".join(x for x in [
                    "Claude Code" if engine == "claude" else "API", f"{d['turns']} turns" if d.get("turns") else ""] if x)})
            if session_of and chat:
                sid = session_of(chat["id"])
                if sid:
                    chat["session"] = sid
            chat["updated"] = time.strftime("%Y-%m-%dT%H:%M:%S")
            save(chat)
    finally:
        if chat is not None:
            if session_of and session_of(chat["id"]):
                chat["session"] = session_of(chat["id"])
            chat["turns"][-1]["done"] = True
            chat["updated"] = time.strftime("%Y-%m-%dT%H:%M:%S")
            save(chat)
