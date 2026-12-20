"""The terminal's API: GET-only over the desk, plus the terminal's own reports and one inbox write.

Run: uv run uvicorn app.main:app --host 127.0.0.1 --port 8765   (from server/)
Binds to 127.0.0.1 only. PAPER ONLY: there is no order route.
"""
from __future__ import annotations

import json
import re
import time
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import PlainTextResponse, StreamingResponse

from . import addons, ask as ask_mod, ask_cc, chats, demo_record, genui, registry, runner

app = FastAPI(title="VN Desk terminal API", docs_url="/api/docs", openapi_url="/api/openapi.json")
demo_record.install(app)  # no-op unless DEMO_RECORD_DIR is set
app.include_router(addons.router)  # EQ CHN add-on frameworks (Vingroup panel; others link to their note)

DATA = Path(__file__).resolve().parent.parent / "data"
REPORTS = DATA / "reports"


def _sources() -> dict[str, registry.Source]:
    # Re-read on every call: the registry is a few small YAML files, and new sources appear without a restart.
    return registry.load()


@app.get("/api/health")
def health() -> dict:
    return {
        "ok": runner.INVEST.exists(),
        **runner.desk_status(),
        "sources": len(_sources()),
        "paper_only": True,
    }


@app.get("/api/sources")
def sources() -> list[dict]:
    return [
        {"name": s.name, "area": s.area, "cmd": "invest " + " ".join(s.args), "params": s.params, "ttl": s.ttl, "note": s.note}
        for s in _sources().values()
    ]


@app.get("/api/src/{name}")
async def source(name: str, request: Request) -> dict:
    src = _sources().get(name)
    if not src:
        raise HTTPException(404, f"unknown source {name}")
    params = {k: v for k, v in request.query_params.items() if k != "force"}
    try:
        return await runner.get(src, params, force=request.query_params.get("force") == "1")
    except registry.RegistryError as e:
        raise HTTPException(400, str(e)) from e
    except runner.NoDesk as e:
        raise HTTPException(503, str(e)) from e
    except runner.RunError as e:
        raise HTTPException(502, str(e)) from e


# ---- the vault, read-only (knowledge/*.md)
@app.get("/api/vault/{path:path}", response_class=PlainTextResponse)
def vault(path: str) -> str:
    root = (runner.DESK_ROOT / "knowledge").resolve()
    f = (root / path).resolve()
    if root not in f.parents or f.suffix != ".md" or not f.is_file():
        raise HTTPException(404, "not a vault note")
    return f.read_text()


@app.get("/api/vault-list/{path:path}")
def vault_list(path: str) -> list[str]:
    root = (runner.DESK_ROOT / "knowledge").resolve()
    d = (root / path).resolve()
    if d != root and root not in d.parents or not d.is_dir():
        raise HTTPException(404, "not a vault folder")
    return sorted(p.name for p in d.iterdir() if p.suffix == ".md" or p.is_dir())


# ---- reports: the terminal's own saved widget lists (not desk data)
_RID = re.compile(r"^[a-z0-9][a-z0-9-]{0,60}$")


@app.get("/api/reports")
def reports() -> list[dict]:
    REPORTS.mkdir(parents=True, exist_ok=True)
    out = []
    for f in sorted(REPORTS.glob("*.json")):
        r = json.loads(f.read_text())
        out.append({"id": f.stem, "title": r.get("title", f.stem), "updated": r.get("updated"), "frozen": r.get("frozen", False)})
    return out


@app.get("/api/reports/{rid}")
def report(rid: str) -> dict:
    f = REPORTS / f"{rid}.json"
    if not _RID.match(rid) or not f.exists():
        raise HTTPException(404, "no such report")
    return json.loads(f.read_text())


@app.put("/api/reports/{rid}")
async def save_report(rid: str, request: Request) -> dict:
    if not _RID.match(rid):
        raise HTTPException(400, "report id: lowercase letters, digits and dashes")
    body = await request.json()
    items = body.get("items", [])
    if not isinstance(items, list) or len(items) > 200:
        raise HTTPException(400, "items must be a list of at most 200 entries")
    for it in items:
        if it.get("type") not in ("widget", "text", "ui"):
            raise HTTPException(400, "each item is a widget call, a text block or a composed view")
        if it["type"] == "ui" and not isinstance(it.get("blocks"), list):
            raise HTTPException(400, "a composed view needs its blocks (bindings, never values)")
    body["updated"] = time.strftime("%Y-%m-%d %H:%M")
    REPORTS.mkdir(parents=True, exist_ok=True)
    (REPORTS / f"{rid}.json").write_text(json.dumps(body, ensure_ascii=False, indent=1))
    return {"ok": True, "id": rid, "updated": body["updated"]}


@app.delete("/api/reports/{rid}")
def delete_report(rid: str) -> dict:
    f = REPORTS / f"{rid}.json"
    if not _RID.match(rid) or not f.exists():
        raise HTTPException(404, "no such report")
    f.unlink()
    return {"ok": True}


# ---- daily price bars from the desk's price cache (state/equity/cache/prices/SYM.parquet), read-only
_SYM = re.compile(r"^[A-Z0-9]{2,10}$")


@app.get("/api/bars/{sym}")
def bars(sym: str, days: int = 260) -> dict:
    import pyarrow.parquet as pq

    sym = sym.upper()
    f = runner.DESK_ROOT / "state" / "equity" / "cache" / "prices" / f"{sym}.parquet"
    if not _SYM.match(sym) or not f.exists():
        raise HTTPException(404, f"no price cache for {sym}")
    t = pq.read_table(f)
    cols = {n: t.column(n).to_pylist() for n in t.column_names}
    dates = cols.get("date") or cols.get("__index_level_0__") or []
    n = len(dates)
    lo = max(0, n - max(1, min(days, 6000)))
    out = [
        {"time": str(dates[i])[:10], "open": cols["open"][i], "high": cols["high"][i], "low": cols["low"][i], "close": cols["close"][i], "volume": cols.get("volume", [None] * n)[i]}
        for i in range(lo, n)
    ]
    return {"data": out, "meta": {"source": "bars", "cmd": f"price cache {sym}.parquet", "computed_at": f.stat().st_mtime, "age_s": round(time.time() - f.stat().st_mtime), "ttl": 3600, "stale": False, "refreshing": False}}


# ---- ASK: the assistant (read-only tools; streams server-sent events)
@app.get("/api/ask/engines")
async def ask_engines() -> dict:
    """Which engines can answer here: Claude Code (the local `claude` CLI, headless; signed in or not) and the API."""
    return {"claude": ask_cc.available(), "claude_signed_in": await ask_cc.signed_in(), "api": True,
            "default": "claude" if ask_cc.available() else "api"}


@app.post("/api/ask")
async def ask(request: Request) -> StreamingResponse:
    body = await request.json()
    cid = body.get("conversation")
    saved = chats.load(cid) if cid else None
    engine = body.get("engine") or (saved or {}).get("engine") or ("claude" if ask_cc.available() else "api")
    if saved and engine == "claude" and saved.get("session") and cid not in ask_cc._sessions:
        ask_cc._sessions[cid] = saved["session"]  # reopened chat: continue its Claude Code session
    if saved and engine == "api" and cid not in ask_mod._conversations:
        ask_mod._conversations[cid] = ask_mod.history_from(saved)
    gen = ask_cc.ask(body) if engine == "claude" else ask_mod.ask(body)
    return StreamingResponse(chats.record(body, engine, gen, ask_cc._sessions.get), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache"})


@app.delete("/api/ask/{cid}")
def ask_reset(cid: str) -> dict:
    """Forget the live session in memory; the saved chat stays (delete it with DELETE /api/chats/{id})."""
    ask_mod.reset(cid)
    ask_cc.reset(cid)
    return {"ok": True}


# ---- saved chats (server/data/chats): list, open, rename, delete
@app.get("/api/chats")
def chat_list(q: str = "") -> list[dict]:
    rows = chats.listing()
    if q:
        ql = q.lower()
        rows = [r for r in rows if ql in r["title"].lower()]
    return rows


@app.get("/api/chats/{cid}")
def chat_get(cid: str) -> dict:
    c = chats.load(cid)
    if not c:
        raise HTTPException(404, "no such chat")
    return c


@app.patch("/api/chats/{cid}")
async def chat_rename(cid: str, request: Request) -> dict:
    title = str((await request.json()).get("title", ""))
    if not title.strip() or not chats.rename(cid, title):
        raise HTTPException(404 if title.strip() else 400, "no such chat" if title.strip() else "empty title")
    return {"ok": True}


@app.delete("/api/chats/{cid}")
def chat_delete(cid: str) -> dict:
    ask_mod.reset(cid)
    ask_cc.reset(cid)
    if not chats.delete(cid):
        raise HTTPException(404, "no such chat")
    return {"ok": True}


# ---- generative UI checks, called by the ASK tools (mcp_desk.py): read-only, they resolve bindings only
@app.post("/api/genui/check")
async def genui_check(request: Request) -> dict:
    body = await request.json()
    try:
        spec, preview = await genui.check(body, set(genui.CATALOGUE))
    except genui.SpecError as e:
        raise HTTPException(400, str(e)) from e
    return {"spec": spec, "preview": genui.preview_text(preview)}


@app.post("/api/genui/widget")
async def genui_widget(request: Request) -> dict:
    body = await request.json()
    if body.get("widget") not in genui.CATALOGUE:
        raise HTTPException(400, f"no widget {body.get('widget')}; ids: {sorted(genui.CATALOGUE)}")
    if body.get("size", "M") not in ("S", "M"):
        raise HTTPException(400, "size is S or M")
    return {"ok": True}


# ---- last close and 1-day / 1-week / 1-month change for every stock in the price cache (read-only).
# Changes are close-to-close from the cache, as cached; nothing is adjusted or modelled here.
_board_cache: dict = {}


@app.get("/api/market-board")
def market_board() -> dict:
    import pyarrow.parquet as pq

    d = runner.DESK_ROOT / "state" / "equity" / "cache" / "prices"
    files = sorted(d.glob("*.parquet"))
    stamp = max((f.stat().st_mtime for f in files), default=0)
    if _board_cache.get("stamp") == stamp:
        return _board_cache["out"]
    rows = []
    for f in files:
        try:
            t = pq.read_table(f, columns=None)
            n = t.num_rows
            if n < 2:
                continue
            tail = t.slice(max(0, n - 23), min(n, 23))
            c = tail.column("close").to_pylist()
            v = tail.column("volume").to_pylist() if "volume" in tail.column_names else [None] * len(c)
            dates = (tail.column("date") if "date" in tail.column_names else tail.column(tail.column_names[-1])).to_pylist()
            last = c[-1]

            def chg(k: int) -> float | None:
                return round(last / c[-1 - k] - 1, 5) if len(c) > k and c[-1 - k] else None

            rows.append({
                "symbol": f.stem, "date": str(dates[-1])[:10], "close": last,
                "chg_1d": chg(1), "chg_1w": chg(5), "chg_1m": chg(21),
                "value_1d": (last * v[-1]) if v[-1] is not None else None,
            })
        except Exception:  # noqa: BLE001 - a broken cache file is skipped, not guessed
            continue
    out = {"data": rows, "meta": {"source": "market-board", "cmd": "price cache, last close and changes", "computed_at": stamp,
                                  "age_s": round(time.time() - stamp), "ttl": 3600, "stale": False, "refreshing": False}}
    _board_cache.update(stamp=stamp, out=out)
    return out


# ---- a world or macro series from the desk's macro cache (state/equity/cache/macro/NAME.parquet), read-only.
# e.g. yahoo_HRC_F (HRC futures), yahoo_TIO_F (iron ore), DEXCHUS (USD/CNY). Values as cached ("close" or "value").
_SERIES = re.compile(r"^[A-Za-z0-9_\-]{2,40}$")


@app.get("/api/series/{name}")
def series(name: str, days: int = 1100) -> dict:
    import pyarrow.parquet as pq

    f = runner.DESK_ROOT / "state" / "equity" / "cache" / "macro" / f"{name}.parquet"
    if not _SERIES.match(name) or not f.exists():
        raise HTTPException(404, f"no cached series {name}")
    t = pq.read_table(f)
    cols = t.column_names
    col = "close" if "close" in cols else "value" if "value" in cols else None
    idx = next((c for c in cols if c in ("date", "__index_level_0__", "index")), None) or next((c for c in cols if c not in ("close", "value", "open", "high", "low", "volume")), None)
    if col is None or idx is None:
        raise HTTPException(422, f"{name}: no close/value column")
    dates, vals = t.column(idx).to_pylist(), t.column(col).to_pylist()
    pts = [{"time": str(d)[:10], "value": v} for d, v in zip(dates, vals) if v is not None]
    if days:
        cutoff = time.strftime("%Y-%m-%d", time.localtime(time.time() - days * 86400))
        pts = [p for p in pts if p["time"] >= cutoff]
    return {"data": pts, "meta": {"source": "series", "cmd": f"macro cache {name}.parquet", "computed_at": f.stat().st_mtime,
                                  "age_s": round(time.time() - f.stat().st_mtime), "ttl": 3600, "stale": False, "refreshing": False}}


# ---- the commodity study (research/equity/commodity/results.json) joined with its registry (registry.yml): per
# commodity the pre-registered signs, the VN producers / users / sectors, and every measured link as the study wrote it.
# Read-only file reads; the study itself is run by the desk (`invest commodity study`), never from here.
@app.get("/api/commodity-study")
def commodity_study() -> dict:
    import yaml

    d = runner.DESK_ROOT / "research" / "equity" / "commodity"
    res, reg = d / "results.json", d / "registry.yml"
    if not res.exists() or not reg.exists():
        raise HTTPException(404, "the desk has no commodity study (invest commodity study)")
    r = json.loads(res.read_text())
    rg = yaml.safe_load(reg.read_text()) or {}
    out = {}
    for k, c in rg.items():
        v = (r.get("commodities") or {}).get(k) or {}
        out[k] = {
            "key": k, "name": c.get("name"), "ticker": c.get("ticker"), "group": c.get("group"),
            "predicted": {m: c.get(m, 0) for m in ("cpi", "sbv", "us3m", "vni", "fx", "vn10y")},
            "producers": c.get("producers") or [], "users": c.get("users") or [], "sectors": c.get("sectors") or {},
            "from": v.get("from"), "thr": v.get("thr"), "macro": v.get("macro") or {}, "stocks": v.get("stocks") or {},
            "sector_tests": v.get("sectors") or {}, "margins": v.get("margins") or {},
        }
    stamp = max(res.stat().st_mtime, reg.stat().st_mtime)
    data = {"as_of": r.get("as_of"), "bar_t": r.get("bar_t"), "summary": r.get("summary") or {}, "actions": r.get("actions") or [],
            "commodities": out}
    return {"data": data, "meta": {"source": "commodity-study", "cmd": "research/equity/commodity results.json + registry.yml",
                                   "computed_at": stamp, "age_s": round(time.time() - stamp), "ttl": 3600, "stale": False,
                                   "refreshing": False}}


# ---- a bank's quarterly book from the desk's fundamentals cache (state/equity/cache/fundamentals/SYM.json, Vietcap IQ),
# read-only. Ratios are the vendor's TTM ratios as given, except that costs the vendor stores as negatives (cost of
# funding, cost/income, loan-loss cover, provisions/loans) are shown positive and a CAR of 0 (not reported) as null.
# Balance-sheet and income lines are the vendor's quarterly figures in VND bn with the vendor's English labels.
_BANK_RATIOS = ["netInterestMargin", "averageYieldOnEarningAssets", "averageCostOfFinancing", "casaRatio",
                "ldrLoanDepositRatio", "loansGrowth", "depositGrowth", "npl", "loansLossReservesToNPLs",
                "provisionToOutstandingLoans", "car", "cir", "roe", "roa", "totalEquityTotalAsset", "pb", "pe"]
_NEG = {"averageCostOfFinancing", "cir", "loansLossReservesToNPLs", "provisionToOutstandingLoans"}
_BANK_BS = ["bsb113", "bsb111", "bsb112", "bsb116", "bsa78", "bsb104", "bsb105", "bsb98", "bsb106", "bsb99", "bsb97",
            "bsa2", "bsa53"]
_BANK_IS = ["isb25", "isb26", "isb27", "isb30", "isb31", "isb36", "isb38", "isb39", "isb40", "isb41", "isa16", "isa22"]


@app.get("/api/bankbook/{sym}")
def bankbook(sym: str) -> dict:
    import json as _json

    sym = sym.upper()
    root = runner.DESK_ROOT / "state" / "equity" / "cache" / "fundamentals"
    f, mf = root / f"{sym}.json", root / f"{sym}_metrics.json"
    if not re.match(r"^[A-Z0-9]{3}$", sym) or not f.exists():
        raise HTTPException(404, f"no fundamentals cache for {sym}")
    d = _json.loads(f.read_text())
    lab = _json.loads(mf.read_text()) if mf.exists() else {}
    ratios = []
    for r in d.get("ratios") or []:
        if str(r.get("quarter")) not in ("1", "2", "3", "4"):  # the vendor's annual rows (quarter 5)
            continue
        row = {"q": f"{r.get('year')}Q{r.get('quarter')}"}
        for k in _BANK_RATIOS:
            v = r.get(k)
            if v is not None and k in _NEG:
                v = abs(v)
            if k == "car" and not v:
                v = None
            row[k] = v
        ratios.append(row)

    def lines(sec: str, codes: list[str], labels: dict) -> dict:
        qs = (d.get(sec) or {}).get("quarters") or []
        return {"quarters": [f"{q.get('yearReport')}Q{q.get('lengthReport')}" for q in qs],
                "rows": [{"code": c, "label": labels.get(c, c),
                          "values": [None if q.get(c) is None else round(q[c] / 1e9) for q in qs]} for c in codes]}

    is_bank = bool(d.get("ratios")) and any(r.get("netInterestMargin") for r in d["ratios"])
    return {"data": {"symbol": sym, "as_of": d.get("as_of"), "source": d.get("source"), "is_bank": is_bank, "ratios": ratios,
                     "balance": lines("balance_sheet", _BANK_BS, lab.get("balance_sheet", {})),
                     "income": lines("income_statement", _BANK_IS, lab.get("income_statement", {}))},
            "meta": {"source": "bankbook", "cmd": f"fundamentals cache {sym}.json (Vietcap IQ)", "computed_at": f.stat().st_mtime,
                     "age_s": round(time.time() - f.stat().st_mtime), "ttl": 3600, "stale": False, "refreshing": False}}


# ---- history behind the money-flow map (MAP area): the desk's monthly macro matrix since 2007
# (state/equity/cache/research/macro_matrix.parquet: Merrill Lynch clock phase, OECD CLIs, refi, turnover, FX, world
# risk), the US OECD CLI cache, and the world-trade study's quadrant record (research/equity/world_trade_results.json).
# Read-only file reads; nothing is computed here but the US CLI 3-month change, which the matrix lacks.
_MATRIX_COLS = ("clock", "cli_CHN_3m", "cli_G20_3m", "refi", "turnover", "usdvnd_6m", "dxy_3m", "eem_6m", "us_3m", "trend",
                "score", "vni", "drawdown", "breadth", "vn_policy", "oil_6m", "copper_6m")


@app.get("/api/flowmap-history")
def flowmap_history() -> dict:
    import pyarrow.parquet as pq

    mx = runner.DESK_ROOT / "state" / "equity" / "cache" / "research" / "macro_matrix.parquet"
    us = runner.DESK_ROOT / "state" / "equity" / "cache" / "macro" / "CLI_USA.parquet"
    wt = runner.DESK_ROOT / "research" / "equity" / "world_trade_results.json"
    if not mx.exists():
        raise HTTPException(404, "the desk has no macro matrix (invest monthly build)")
    t = pq.read_table(mx)
    cols = t.column_names
    idx = "date" if "date" in cols else "__index_level_0__"
    dates = [str(d)[:7] for d in t.column(idx).to_pylist()]
    data = {c: t.column(c).to_pylist() for c in _MATRIX_COLS if c in cols}
    us_cli: dict[str, float] = {}
    if us.exists():
        u = pq.read_table(us)
        ui = "date" if "date" in u.column_names else "__index_level_0__"
        ud, uv = [str(d)[:7] for d in u.column(ui).to_pylist()], u.column("value").to_pylist()
        for i in range(3, len(uv)):
            if uv[i] is not None and uv[i - 3] is not None:
                us_cli[ud[i]] = round(uv[i] - uv[i - 3], 4)
    rows = []
    for i, m in enumerate(dates):
        r = {"m": m, "cli_USA_3m": us_cli.get(m)}
        for c, v in data.items():
            r[c] = None if (isinstance(v[i], float) and v[i] != v[i]) else v[i]
        rows.append(r)
    w = json.loads(wt.read_text()) if wt.exists() else {}
    stamp = max(f.stat().st_mtime for f in (mx, us, wt) if f.exists())
    out = {"months": rows, "clock_stats": w.get("clock") or {}, "baskets": (w.get("baskets") or {}).get("quadrant_excess") or {},
           "basket_members": (w.get("baskets") or {}).get("members") or {}, "world_as_of": (w.get("board") or {}).get("quadrant")}
    return {"data": out, "meta": {"source": "flowmap-history", "cmd": "macro_matrix.parquet + CLI_USA + world_trade_results.json",
                                  "computed_at": stamp, "age_s": round(time.time() - stamp), "ttl": 3600, "stale": False,
                                  "refreshing": False}}


# MAP HEAT: heat x shock (inbox idea Q-20261220-07, exploratory). scripts/heat_calc.py runs with the desk's Python
# over its caches; results are cached here for an hour. Read-only.
_HEAT_TTL = 3600
_HEAT_SCRIPT = Path(__file__).resolve().parent.parent / "scripts" / "heat_calc.py"


async def _heat(args: list[str], key: str, script: Path = _HEAT_SCRIPT, prefix: str = "heat", ttl: int = _HEAT_TTL) -> dict:
    import asyncio

    f = runner.CACHE / f"{prefix}-{key}.json"
    if f.exists() and time.time() - f.stat().st_mtime < ttl:
        data, stamp = json.loads(f.read_text()), f.stat().st_mtime
    else:
        py = runner.DESK_ROOT / ".venv" / "bin" / "python"
        if not py.exists():
            raise HTTPException(503, f"no desk Python at {py}")
        p = await asyncio.create_subprocess_exec(str(py), str(script), *args, cwd=str(runner.DESK_ROOT),
                                                 stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE)
        out, err = await asyncio.wait_for(p.communicate(), timeout=180)
        if p.returncode != 0:
            raise HTTPException(500, f"{script.name} failed: {err.decode()[-400:]}")
        data, stamp = json.loads(out), time.time()
        runner.CACHE.mkdir(parents=True, exist_ok=True)
        f.write_text(json.dumps(data))
    return {"data": data, "meta": {"source": f"{prefix}-{key}", "cmd": f"scripts/{script.name} " + " ".join(args),
                                   "computed_at": stamp, "age_s": round(time.time() - stamp), "ttl": ttl,
                                   "stale": False, "refreshing": False}}


@app.get("/api/heat")
async def heat_market() -> dict:
    return await _heat(["market"], "market")


# MKT MAP history: weekly market and sector breadth since 2013, and the heatmap as of a past date
# (scripts/breadth_calc.py, long HOSE panel + price cache, survivors only). Read-only, cached an hour.
_BREADTH_SCRIPT = Path(__file__).resolve().parent.parent / "scripts" / "breadth_calc.py"


@app.get("/api/breadth/history")
async def breadth_history() -> dict:
    return await _heat(["history"], "history", _BREADTH_SCRIPT, "breadth")


@app.get("/api/breadth/at")
async def breadth_at(date: str, span: str = "1m") -> dict:
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", date) or span not in ("1w", "1m", "3m", "6m", "1y"):
        raise HTTPException(400, "date YYYY-MM-DD, span 1w|1m|3m|6m|1y")
    return await _heat(["at", date, span], f"at-{date}-{span}", _BREADTH_SCRIPT, "breadth")


# WL: every name the desk tracks (pipeline deal / bought / watching, theses, positions, watchlist) on one screen
# (scripts/wl_calc.py). PRIVATE: reads the book and the deals; demo/policy.json denies /api/wl. Cached 5 minutes.
_WL_SCRIPT = Path(__file__).resolve().parent.parent / "scripts" / "wl_calc.py"


@app.get("/api/wl")
async def wl_board() -> dict:
    return await _heat([], "board", _WL_SCRIPT, "wl", ttl=300)


# Deals: a list to scan and one page per deal (thesis ID) with health lights (scripts/deal_calc.py).
# PRIVATE: reads the book and the deals; demo/policy.json denies /api/deals. Cached 5 minutes.
_DEAL_SCRIPT = Path(__file__).resolve().parent.parent / "scripts" / "deal_calc.py"


@app.get("/api/deals")
async def deals_list() -> dict:
    return await _heat(["list"], "list", _DEAL_SCRIPT, "dealpage", ttl=300)


@app.get("/api/deals/{tid}")
async def deal_one(tid: str) -> dict:
    if not re.fullmatch(r"T-\d{8}-[A-Z0-9]{2,5}(-[A-Z0-9]+)?", tid):
        raise HTTPException(400, "bad deal id")
    return await _heat(["deal", tid], f"deal-{tid}", _DEAL_SCRIPT, "dealpage", ttl=300)


@app.get("/api/heat/stock/{sym}")
async def heat_stock(sym: str) -> dict:
    sym = sym.upper()
    if not re.fullmatch(r"[A-Z0-9]{3,4}", sym):
        raise HTTPException(400, "bad symbol")
    return await _heat(["stock", sym], f"stock-{sym}")
