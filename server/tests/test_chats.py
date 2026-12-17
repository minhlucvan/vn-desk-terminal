"""Saved chats: recording the SSE stream, reopening, the API history rebuild (synthetic, tmp dir)."""
import asyncio
import json

from app import ask, chats


def _sse(kind, data):
    return f"event: {kind}\ndata: {json.dumps(data)}\n\n"


async def _gen():
    yield _sse("conversation", {"id": "abc123def456"})
    yield _sse("tool", {"label": "invest · book"})
    yield _sse("text", {"t": "NAV is "})
    yield _sse("text", {"t": "shown."})
    yield _sse("ui", {"title": "Book", "blocks": [{"type": "note", "tone": "fact", "md": "x"}]})
    yield _sse("done", {"turns": 3})


def _drain(agen):
    async def run():
        return [c async for c in agen]
    return asyncio.run(run())


def test_record_and_reopen(tmp_path, monkeypatch):
    monkeypatch.setattr(chats, "DIR", tmp_path)
    out = _drain(chats.record({"question": "What is the NAV?"}, "claude", _gen(), {"abc123def456": "sess-1"}.get))
    assert len(out) == 6  # the stream passes through unchanged
    c = chats.load("abc123def456")
    assert c["title"] == "What is the NAV?" and c["session"] == "sess-1" and c["engine"] == "claude"
    parts = c["turns"][1]["parts"]
    assert [p["kind"] for p in parts] == ["tool", "text", "ui", "done"] and parts[1]["text"] == "NAV is shown."
    assert chats.listing()[0]["questions"] == 1
    assert chats.rename("abc123def456", "Renamed") and chats.load("abc123def456")["title"] == "Renamed"
    hist = ask.history_from(c)
    assert hist == [{"role": "user", "content": "What is the NAV?"}, {"role": "assistant", "content": "NAV is shown."}]
    assert chats.delete("abc123def456") and chats.load("abc123def456") is None


def test_bad_ids_are_refused(tmp_path, monkeypatch):
    monkeypatch.setattr(chats, "DIR", tmp_path)
    assert chats.load("../../etc/passwd") is None and not chats.delete("../x")
