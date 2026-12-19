"""Record API answers for the public demo (web/src/demo/). Off unless DEMO_RECORD_DIR is set.

Each successful GET /api/... JSON answer is written to DEMO_RECORD_DIR/<key>.json, where <key> follows the same rule
as demoKey() in web/src/demo/demo.ts. Paths the demo policy denies (the book, deals, theses, the research workflow,
chats, vault) are never written.
"""
from __future__ import annotations

import json
import os
import re
from pathlib import Path
from urllib.parse import unquote

POLICY = json.loads((Path(__file__).resolve().parents[2] / "web" / "src" / "demo" / "policy.json").read_text())
OUT = os.environ.get("DEMO_RECORD_DIR")


def _clean(s: str) -> str:
    return re.sub(r"[^A-Za-z0-9._-]", "_", unquote(s))


def key(path: str, query: str) -> str:
    p = _clean(re.sub(r"^/api/", "", path))
    return f"{p}~{_clean(query)}" if query else p


def denied(path: str) -> bool:
    if any(path == d or path.startswith(d + "/") for d in POLICY["deny_paths"]):
        return True
    m = re.match(r"^/api/src/([^/]+)", path)
    if m:
        name = unquote(m.group(1))
        return name in POLICY["deny_sources"] or any(name.startswith(x) for x in POLICY["deny_source_prefixes"])
    return False


def install(app) -> None:
    if not OUT:
        return
    out = Path(OUT)
    out.mkdir(parents=True, exist_ok=True)

    @app.middleware("http")
    async def record(request, call_next):
        resp = await call_next(request)
        path = request.url.path
        if (request.method != "GET" or not path.startswith("/api/") or denied(path) or resp.status_code != 200
                or "json" not in resp.headers.get("content-type", "")):
            return resp
        body = b"".join([c async for c in resp.body_iterator])
        (out / f"{key(path, request.url.query)}.json").write_bytes(body)
        from starlette.responses import Response
        return Response(content=body, status_code=resp.status_code, headers=dict(resp.headers), media_type=resp.media_type)
