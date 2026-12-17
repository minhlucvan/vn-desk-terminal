"""Run a source and cache its JSON. Stale results are served at once while a refresh runs behind.

Commands are slow (house view 6 s, health 9 s, stock 360 40 s+), so the terminal reads snapshots:
fresh within the source's ttl, else the last result marked stale plus a background refresh.
"""
from __future__ import annotations

import asyncio
import hashlib
import json
import os
import time
from pathlib import Path

from .registry import Source

DESK_ROOT = Path(os.environ.get("DESK_ROOT", Path.home() / "Documents" / "vn30f-desk")).expanduser()
INVEST = Path(os.environ.get("INVEST_BIN", DESK_ROOT / ".venv" / "bin" / "invest"))
CACHE = Path(os.environ.get("TERMINAL_CACHE", Path(__file__).resolve().parent.parent / "cache"))
MAX_PARALLEL = int(os.environ.get("TERMINAL_MAX_PARALLEL", "4"))

_locks: dict[str, asyncio.Lock] = {}
_sem: asyncio.Semaphore | None = None
_refreshing: set[str] = set()


class RunError(RuntimeError):
    pass


class NoDesk(RunError):
    """No desk to read: the `invest` command is not where DESK_ROOT / INVEST_BIN point."""


def desk_status() -> dict:
    return {"desk_found": DESK_ROOT.is_dir(), "invest_found": INVEST.exists(),
            "desk_root": str(DESK_ROOT), "invest": str(INVEST)}


def _key(name: str, cmd: list[str]) -> str:
    return name + "-" + hashlib.sha1(" ".join(cmd).encode()).hexdigest()[:10]


def _read(key: str) -> dict | None:
    f = CACHE / f"{key}.json"
    if not f.exists():
        return None
    try:
        return json.loads(f.read_text())
    except json.JSONDecodeError:
        return None


async def _run(src: Source, cmd: list[str], key: str) -> dict:
    global _sem
    _sem = _sem or asyncio.Semaphore(MAX_PARALLEL)
    async with _sem:
        if not INVEST.exists():
            raise NoDesk(f"no desk connected: invest not found at {INVEST} (set DESK_ROOT or INVEST_BIN)")
        t0 = time.time()
        proc = await asyncio.create_subprocess_exec(
            str(INVEST), "--json", *cmd,
            cwd=str(DESK_ROOT), stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE,
        )
        try:
            out, err = await asyncio.wait_for(proc.communicate(), timeout=src.timeout)
        except asyncio.TimeoutError:
            proc.kill()
            raise RunError(f"invest {' '.join(cmd)}: timed out after {src.timeout}s")
        if proc.returncode != 0:
            raise RunError(f"invest {' '.join(cmd)}: exit {proc.returncode}: {err.decode()[-400:]}")
        text = out.decode().strip()
        try:
            data = json.loads(text)
        except json.JSONDecodeError:
            # some commands print a text line before the JSON: take the first JSON value
            start = min([i for i in (text.find("{"), text.find("[")) if i >= 0], default=-1)
            if start < 0:
                raise RunError(f"invest {' '.join(cmd)}: no JSON in the output")
            data = json.loads(text[start:])
        rec = {"data": data, "cmd": "invest " + " ".join(cmd), "computed_at": time.time(), "seconds": round(time.time() - t0, 1)}
        CACHE.mkdir(parents=True, exist_ok=True)
        tmp = CACHE / f"{key}.json.tmp"
        tmp.write_text(json.dumps(rec, ensure_ascii=False))
        tmp.replace(CACHE / f"{key}.json")
        return rec


async def _refresh(src: Source, cmd: list[str], key: str) -> dict:
    lock = _locks.setdefault(key, asyncio.Lock())
    async with lock:
        hit = _read(key)
        if hit and time.time() - hit["computed_at"] < src.ttl:
            return hit
        return await _run(src, cmd, key)


async def get(src: Source, params: dict[str, str], force: bool = False) -> dict:
    cmd = src.command(params)
    key = _key(src.name, cmd)
    hit = _read(key)
    now = time.time()
    if hit and not force:
        age = now - hit["computed_at"]
        stale = age >= src.ttl
        if stale and key not in _refreshing:
            _refreshing.add(key)

            async def bg() -> None:
                try:
                    await _refresh(src, cmd, key)
                except Exception:  # noqa: BLE001 - the stale copy stays; the next call retries
                    pass
                finally:
                    _refreshing.discard(key)

            asyncio.create_task(bg())
        return _envelope(src, hit, stale=stale, refreshing=key in _refreshing)
    rec = await _refresh(src, cmd, key) if not force else await _run(src, cmd, key)
    return _envelope(src, rec, stale=False, refreshing=False)


def _envelope(src: Source, rec: dict, stale: bool, refreshing: bool) -> dict:
    return {
        "data": rec["data"],
        "meta": {
            "source": src.name,
            "cmd": rec["cmd"],
            "computed_at": rec["computed_at"],
            "age_s": round(time.time() - rec["computed_at"]),
            "seconds": rec.get("seconds"),
            "ttl": src.ttl,
            "stale": stale,
            "refreshing": refreshing,
        },
    }
