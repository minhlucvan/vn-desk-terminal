"""WL: every name the desk is tracking, on one screen. Read-only.

One row per symbol from the pipeline (deal, executed = bought, watching = held and managed), the active theses, the
ledger's open positions and the watchlist (journal/equity/watchlist.yml), with prices from the cache, the thesis
numbers (entry zone, review line, EV, p_up), the deal-watch status and flags, factor-screen fields and the next dated
event. Also the daily closes since each name's stage date, for the performance view.

PRIVATE: it reads the book (positions, weights, P&L) and the deals. The public demo never serves it.
Run with the desk's Python from the desk root:  wl_calc.py
"""
from __future__ import annotations

import json
import math
import sys
from datetime import date

import pandas as pd

ORDER = {"watching": 4, "executed": 3, "deal": 2, "thesis": 2, "held": 3, "research": 1, "watchlist": 0}
LABEL = {"watching": "watching", "executed": "bought", "deal": "deal", "thesis": "deal", "held": "bought", "research": "research", "watchlist": "watchlist"}
EARLY = {"event", "insight", "hypothesis", "analysis"}
WATCHLIST_SEEDED = "2026-12-07"


def _f(x, nd=4):
    try:
        x = float(x)
    except (TypeError, ValueError):
        return None
    return None if math.isnan(x) or math.isinf(x) else round(x, nd)


def _closes(sym: str) -> pd.Series | None:
    from desk.equity import data
    p = data.cache("prices", f"{sym}.parquet")
    if not p.exists():
        return None
    c = pd.read_parquet(p)["close"].astype(float)
    c.index = pd.to_datetime(c.index)
    return c[~c.index.duplicated()].sort_index().dropna()


def _ret(c: pd.Series | None, n: int):
    return _f(c.iloc[-1] / c.iloc[-1 - n] - 1) if c is not None and len(c) > n else None


def _since(c: pd.Series | None, d: str | None):
    if c is None or not d:
        return None, None
    i = int(c.index.searchsorted(pd.Timestamp(d)))
    if i >= len(c):
        return None, None
    return _f(c.iloc[i], 1), _f(c.iloc[-1] / c.iloc[i] - 1)


def _watchlist() -> dict[str, dict]:
    import yaml
    from desk.equity import journal_dir
    p = journal_dir() / "watchlist.yml"
    w = yaml.safe_load(p.read_text()) if p.exists() else {}
    return {str(x["symbol"]).upper(): x for x in (w or {}).get("names") or []}


def build() -> dict:
    from desk.equity import catalysts, data, dealwatch, factors, ledger, pipeline, thesis

    names: dict[str, dict] = {}

    def put(sym, stage, since, **kw):
        r = names.setdefault(sym, {"sym": sym, "stage": "watchlist", "since": None, "tags": [], "pipe": []})
        if ORDER.get(stage, -1) > ORDER.get(r["stage"], -1) or (stage == r["stage"] and since and (r["since"] is None or since < r["since"])):
            r["stage"], r["since"] = stage, since
        r.update({k: v for k, v in kw.items() if v is not None})

    wl = _watchlist()
    for s, x in wl.items():
        put(s, "watchlist", x.get("added") or WATCHLIST_SEEDED, why=x.get("why"))
        names[s]["tags"].append("watchlist")
    board = pipeline.board()
    for st, items in board.items():
        if st in ("closed",):
            continue
        for it in items:
            for s in it.get("symbols") or []:
                hist = [h for h in it.get("history") or [] if h[1] == st]
                d = hist[-1][0] if hist else it.get("opened")
                put(s, "research" if st in EARLY else st, d)
                if (it.get("refs") or {}).get("deal"):
                    names[s].setdefault("deal_ref", it["refs"]["deal"])
                names[s]["pipe"].append({"id": it["id"], "stage": st, "title": it.get("title"), "since": d})
    for t in thesis.active():
        put(t["symbol"], "thesis", str(t.get("opened") or "")[:10] or None)
    con = ledger.db()
    m = ledger.mark(con)
    pos = m["positions"]
    for s, p in pos.items():
        put(s, "held", p.get("since"))
    try:
        dw = {r["symbol"]: r for r in dealwatch.watch(con)["rows"]}
    except Exception:                                  # noqa: BLE001
        dw = {}
    theses = {t["symbol"]: t for t in thesis.active()}

    syms = sorted(names)
    try:
        tb = factors.score(factors.table(syms))
    except Exception:                                  # noqa: BLE001
        tb = pd.DataFrame()
    try:
        ev = [e for e in catalysts.build(days=90)["rows"] if e.get("sym") and not e.get("undated")]
    except Exception:                                  # noqa: BLE001
        ev = []
    nxt: dict[str, dict] = {}
    for e in sorted(ev, key=lambda e: e["date"]):
        nxt.setdefault(e["sym"], {"date": e["date"], "event": e["event"][:120], "kind": e.get("kind")})

    vni = _closes("VNINDEX")
    rows, series = [], {}
    first = min([r["since"] for r in names.values() if r["since"]] or [WATCHLIST_SEEDED])
    for s in syms:
        r = names[s]
        c = _closes(s)
        px0, since_ret = _since(c, r["since"])
        _, vni_since = _since(vni, r["since"])
        t = theses.get(s)
        if t is None and r.get("deal_ref"):
            try:
                t = thesis.get(r["deal_ref"])
            except Exception:                          # noqa: BLE001
                t = None
        th = None
        if t is not None:
            price = float(c.iloc[-1]) if c is not None and len(c) else None
            try:
                e = thesis.evaluate(t, price, with_history=False)
                evd = e.get("ev") or {}
                zone = (t.get("entry") or {}).get("zone") or [None, None]
                lo, hi = zone[0], zone[1] if len(zone) > 1 else None
                dist = None
                if price and lo and hi:
                    dist = 0.0 if lo <= price <= hi else (price / hi - 1 if price > hi else price / lo - 1)
                th = {"id": t["id"], "playbook": t.get("playbook"), "tier": t.get("tier"), "zone": [lo, hi], "dist": _f(dist),
                      "review_line": t.get("review_line"), "review_by": t.get("review_by"),
                      "fair": (t.get("exit") or {}).get("fair_value"), "trim": (t.get("exit") or {}).get("trim_at"),
                      "ev": _f(evd.get("ev_return")), "ev_annual": _f(evd.get("ev_annual")), "excess": _f(evd.get("excess_vs_cash")),
                      "p_loss": _f(evd.get("p_loss"), 3), "verdict": str(evd.get("verdict") or "").split(":")[0] or None,
                      "status": t.get("status"), "p_up": _f(thesis.p_up(t, price) if price else None, 3)}
            except Exception:                          # noqa: BLE001
                th = {"id": t["id"]}
        f = tb.loc[s] if s in getattr(tb, "index", []) else None
        g = (lambda k: _f(f.get(k)) if f is not None else None)  # noqa: E731
        w = dw.get(s)
        p = pos.get(s)
        rows.append({
            "sym": s, "stage": LABEL[r["stage"]], "since": r["since"], "why": r.get("why"), "pipe": r["pipe"],
            "on_watchlist": s in wl, "sector": data.sector_of(s),
            "close": _f(c.iloc[-1], 1) if c is not None and len(c) else None,
            "r1d": _ret(c, 1), "r1w": _ret(c, 5), "r1m": _ret(c, 21), "r3m": _ret(c, 63), "r1y": _ret(c, 250),
            "vni3m": _ret(vni, 63), "px_since": px0, "since_ret": since_ret, "vni_since": vni_since,
            "rel_since": _f((1 + since_ret) / (1 + vni_since) - 1) if since_ret is not None and vni_since is not None else None,
            "thesis": th,
            "watch": {"status": w["status"], "review": w.get("review") or [], "watch": w.get("watch") or []} if w else None,
            "held": {"qty": p["qty"], "avg": _f(p["avg"], 1), "ret": _f(p["ret"]), "weight": _f(p["weight"])} if p else None,
            "screen": {"pe": g("pe"), "pe_pct5y": g("pe_pctile_5y"), "roe": g("roe"), "np_growth": g("np_growth_ttm"),
                       "adv_bn": _f(f.get("adv20_value") / 1e9, 1) if f is not None and f.get("adv20_value") else None, "score": g("score")},
            "next": nxt.get(s),
        })
        if c is not None:
            cs = c[c.index >= pd.Timestamp(first) - pd.Timedelta(days=45)]
            series[s] = [[str(d)[:10], _f(v, 1)] for d, v in c.tail(260).items()]
    if vni is not None:
        vs = vni.tail(260)
        series["VNINDEX"] = [[str(d)[:10], _f(v, 2)] for d, v in vs.items()]
    return {"as_of": str(vni.index[-1])[:10] if vni is not None else date.today().isoformat(), "rows": rows, "series": series,
            "nav": _f(m.get("nav"), 0), "counts": {k: sum(1 for r in rows if r["stage"] == k) for k in ("watching", "bought", "deal", "research", "watchlist")},
            "rule": "stage = the most advanced of: watching (held, managed) > bought (executed or an open position) > deal "
                    "(pipeline deal or an active thesis) > research (an open pipeline item before deal) > watchlist; since = the date the name entered that stage "
                    "(watchlist: its added date, else the 2026-12-07 seed). Returns from the price cache; vs VNINDEX over the same days."}


if __name__ == "__main__":
    json.dump(build(), sys.stdout, allow_nan=False, default=str)
