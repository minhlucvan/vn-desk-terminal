"""Deals: one page per deal (thesis ID), and a list to scan them. Read-only.

  deal_calc.py list         every deal (latest version of each thesis), active first, with its health lights
  deal_calc.py deal ID      one deal in full: thesis, EV now vs at open, versions, fills, milestones, pillars, drivers,
                            deal watch, case, pipeline items, price series, health lights

Health lights are fixed rules over the desk's own numbers (dealwatch.check, thesis.evaluate, milestones), not new
judgement: red = act or re-price, amber = look, green = fine, grey = not applicable yet. The worst light is the deal's
health. PRIVATE: reads the book and the deals; the public demo never serves it.
"""
from __future__ import annotations

import json
import math
import sys
from datetime import date

import pandas as pd

AGE_AMBER, AGE_RED = 21, 31          # days since the last re-price (deal watch: re-price older than 31 days)
NEAR_REVIEW = 0.05                    # within 5% above the review line
MS_SOON = 14                          # a milestone due within 14 days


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


def _light(k: str, name: str, state: str, text: str) -> dict:
    return {"k": k, "name": name, "state": state, "text": text}


WORST = {"red": 3, "amber": 2, "green": 1, "grey": 0}


def _pace(t: dict, price: float | None, ev_now: dict) -> dict | None:
    """milestones.pace needs scenarios[].price; EPS x PE scenarios carry it only in the EV rows, so pass the base target."""
    from desk.equity import milestones
    if not price:
        return None
    tgt = {r["name"]: r.get("target") for r in ev_now.get("rows") or []}
    sc = [{**x, "price": x.get("price") or tgt.get(x.get("name"))} for x in t.get("scenarios") or []]
    return milestones.pace({**t, "scenarios": sc}, price)


def lights(t: dict, price: float | None, ev_now: dict, check: dict | None, held: bool, versions: list[dict]) -> list[dict]:
    from desk.equity import dealcase, milestones
    today = date.today()
    out = []
    zone = (t.get("entry") or {}).get("zone") or [None, None]
    lo, hi = (zone + [None, None])[:2]
    rl = t.get("review_line")
    trim = (t.get("exit") or {}).get("trim_at")
    if price is None:
        out.append(_light("price", "Price vs plan", "grey", "no price"))
    elif rl and price < rl:
        out.append(_light("price", "Price vs plan", "red", f"below the review line {rl:,.0f} ({price / rl - 1:+.1%}): written decision due"))
    elif trim and price >= trim:
        out.append(_light("price", "Price vs plan", "amber", f"at or above trim {trim:,.0f}: the exit plan applies"))
    elif rl and price < rl * (1 + NEAR_REVIEW):
        out.append(_light("price", "Price vs plan", "amber", f"within {NEAR_REVIEW:.0%} of the review line {rl:,.0f}"))
    elif lo and hi and lo <= price <= hi:
        out.append(_light("price", "Price vs plan", "green", f"in the entry zone {lo:,.0f}-{hi:,.0f}"))
    elif hi and price > hi:
        out.append(_light("price", "Price vs plan", "green" if held else "amber",
                          f"{price / hi - 1:+.1%} above the zone" + ("" if held else ": wait, do not chase")))
    else:
        out.append(_light("price", "Price vs plan", "green", f"{price / lo - 1:+.1%} vs the zone low" if lo else "no zone"))

    ex, hurdle = ev_now.get("excess_vs_cash"), float(t.get("hurdle") or 0.03)
    if ex is None:
        out.append(_light("ev", "EV now", "grey", "not priced"))
    else:
        st = "green" if ex >= hurdle else "amber" if ex >= 0 or not held else "red"   # not bought: below cash = wait, not act
        out.append(_light("ev", "EV now", st, f"{ev_now.get('ev_return', 0):+.1%} expected, {ex:+.1%} over cash (hurdle {hurdle:.0%}); "
                                               f"{str(ev_now.get('verdict') or '').split(':')[0]}"))

    pil = t.get("pillars") or []
    if not pil:
        out.append(_light("pillars", "Pillars", "grey", "none written (forward-view back-fill)"))
    else:
        b = [p["name"] for p in pil if p.get("status") == "broken"]
        a = [p["name"] for p in pil if p.get("status") == "at_risk"]
        st = "red" if b else "amber" if a else "green"
        out.append(_light("pillars", "Pillars", st, f"{len(pil) - len(a) - len(b)} intact" + (f", at risk: {', '.join(a)}" if a else "")
                          + (f", broken: {', '.join(b)}" if b else "")))

    ms = milestones.of(t["id"])
    if not ms:
        out.append(_light("milestones", "Milestones", "grey", "no dated milestones"))
    else:
        late = [m for m in ms if m.get("status") == "pending" and str(m["date"]) < today.isoformat()]
        missed = [m for m in ms if m.get("status") == "missed"]
        soon = [m for m in ms if m.get("status") == "pending" and 0 <= (date.fromisoformat(str(m["date"])[:10]) - today).days <= MS_SOON]
        nxt = min((m for m in ms if m.get("status") == "pending"), key=lambda m: m["date"], default=None)
        if late or missed:
            out.append(_light("milestones", "Milestones", "red", f"{len(late)} due unmarked, {len(missed)} missed: re-price now"))
        elif soon:
            out.append(_light("milestones", "Milestones", "amber", f"due {soon[0]['date']}: {soon[0]['event']}"))
        else:
            out.append(_light("milestones", "Milestones", "green", f"next {nxt['date']}: {nxt['event']}" if nxt else "all marked"))

    p = _pace(t, price, ev_now) if held else None
    if not p:
        out.append(_light("pace", "Pace", "grey", "held deals only" if not held else "needs a start, a price and a base target"))
    elif p["used"] >= 1:
        out.append(_light("pace", "Pace", "red", f"horizon ended {p['end']}: close or re-write"))
    elif p["used"] >= milestones.HALF and p["progress"] < milestones.PACE_SHORTFALL * p["planned_to_date"]:
        out.append(_light("pace", "Pace", "red", f"{p['used']:.0%} of the horizon used, progress {p['progress']:+.0%} vs {p['planned_to_date']:+.0%} planned"))
    elif p["used"] < milestones.HALF:
        out.append(_light("pace", "Pace", "green", f"{p['used']:.0%} of the horizon used (checked from half); progress {p['progress']:+.0%}"))
    else:
        out.append(_light("pace", "Pace", "green" if p["progress"] >= p["planned_to_date"] else "amber",
                          f"{p['used']:.0%} of the horizon used, progress {p['progress']:+.0%} vs {p['planned_to_date']:+.0%} planned"))

    last = max([v["written_at"] for v in versions if v.get("written_at")] or [str(t.get("opened") or "")])[:10]
    try:
        age = (today - date.fromisoformat(last)).days
    except ValueError:
        age = None
    rb = str(t.get("review_by") or "")[:10]
    if rb and rb < today.isoformat():
        out.append(_light("age", "Re-price", "red", f"review_by {rb} has passed"))
    elif age is None:
        out.append(_light("age", "Re-price", "grey", "no date"))
    else:
        st = "red" if age > AGE_RED else "amber" if age > AGE_AMBER else "green"
        out.append(_light("age", "Re-price", st, f"last re-priced {last} ({age}d ago); review by {rb or '—'}"))

    if check is None:
        out.append(_light("watch", "Deal watch", "grey", "not active"))
    else:
        st = {"REVIEW": "red", "WATCH": "amber", "OK": "green"}[check["status"]]
        n = len(check.get("review") or []) + len(check.get("watch") or [])
        out.append(_light("watch", "Deal watch", st, f"{check['status']}: {n} flag{'s' if n != 1 else ''}"))

    cs = dealcase.summary(t.get("case")) if t.get("case") else None
    if not cs:
        out.append(_light("case", "Deal case", "grey", "no case written"))
    else:
        st = "red" if cs.get("fails") else "amber" if cs.get("open") or cs.get("contested", 0) > cs.get("holds", 0) else "green"
        out.append(_light("case", "Deal case", st, f"{cs.get('holds', 0)} hold, {cs.get('contested', 0)} contested, {cs.get('fails', 0)} fail; "
                                                    f"{cs.get('open', 0)} objection{'s' if cs.get('open') != 1 else ''} open"))
    return out


def health(ls: list[dict]) -> str:
    w = max((WORST[x["state"]] for x in ls), default=0)
    return {3: "red", 2: "amber", 1: "green", 0: "grey"}[w]


def _versions(tid: str) -> list[dict]:
    from desk.equity import thesis
    out = []
    for v in thesis._all():
        if v["id"] != tid:
            continue
        at = v.get("at_amend") or v.get("at_open") or {}
        ev = at.get("ev") or {}
        out.append({"version": v.get("version"), "written_at": str(v.get("written_at") or v.get("opened") or "")[:10],
                    "price": _f(at.get("price"), 1), "ev": _f(ev.get("ev_return")), "excess": _f(ev.get("excess_vs_cash")),
                    "p_loss": _f(ev.get("p_loss"), 3), "status": v.get("status"), "reason": v.get("amend_reason") or ("opened" if v.get("version") in (1, None) else ""),
                    "zone": (v.get("entry") or {}).get("zone"), "review_line": v.get("review_line")})
    return out


def _context():
    from desk.equity import dealwatch, ledger, pipeline, thesis
    con = ledger.db()
    m = ledger.mark(con)
    pos = m["positions"]
    try:
        checks = {r["thesis"]: r for r in dealwatch.watch(con)["rows"]}
    except Exception:                                  # noqa: BLE001
        checks = {}
    board = pipeline.board()
    pipe: dict[str, list] = {}
    for st, items in board.items():
        for it in items:
            ref = (it.get("refs") or {}).get("deal")
            if ref:
                pipe.setdefault(ref, []).append({"id": it["id"], "stage": st, "title": it.get("title"), "opened": it.get("opened"),
                                                  "history": it.get("history") or []})
    return con, m, pos, checks, pipe, thesis


def _row(t: dict, ctx) -> dict:
    con, m, pos, checks, pipe, thesis = ctx
    s = t["symbol"]
    c = _closes(s)
    price = float(c.iloc[-1]) if c is not None and len(c) else None
    try:
        ev = thesis.evaluate(t, price, with_history=False).get("ev") or {}
    except Exception:                                  # noqa: BLE001
        ev = {}
    p = pos.get(s) if (pos.get(s) or {}).get("thesis") in (t["id"], None) else None
    held = bool(p) and t.get("status") == "active"
    vers = _versions(t["id"])
    chk = checks.get(t["id"])
    ls = lights(t, price, ev, chk, held, vers) if t.get("status") == "active" else []
    zone = ((t.get("entry") or {}).get("zone") or [None, None]) + [None, None]
    p_open = (t.get("at_open") or {}).get("price")
    pi = pipe.get(t["id"]) or []
    stage = max((x["stage"] for x in pi), key=lambda s: ["event", "insight", "hypothesis", "analysis", "deal", "executed", "watching", "closed"].index(s)
                if s in ["event", "insight", "hypothesis", "analysis", "deal", "executed", "watching", "closed"] else -1, default=None)
    return {
        "id": t["id"], "sym": s, "status": t.get("status"), "playbook": t.get("playbook"), "tier": t.get("tier"),
        "opened": str(t.get("opened") or "")[:10], "version": t.get("version"), "versions": len(vers), "stage": stage,
        "price": _f(price, 1), "p_open": _f(p_open, 1), "since_open": _f(price / p_open - 1) if price and p_open else None,
        "zone": zone[:2], "review_line": t.get("review_line"), "trim": (t.get("exit") or {}).get("trim_at"),
        "fair": (t.get("exit") or {}).get("fair_value"), "review_by": t.get("review_by"),
        "ev": _f(ev.get("ev_return")), "excess": _f(ev.get("excess_vs_cash")), "p_loss": _f(ev.get("p_loss"), 3),
        "verdict": str(ev.get("verdict") or "").split(":")[0] or None,
        "p_up": _f(thesis.p_up(t, price), 3) if price else None,
        "held": {"qty": p["qty"], "avg": _f(p["avg"], 1), "ret": _f(p["ret"]), "weight": _f(p["weight"]), "value": _f(p["value"], 0)} if held else None,
        "watch": {"status": chk["status"], "n": len(chk.get("review") or []) + len(chk.get("watch") or [])} if chk else None,
        "lights": ls, "health": health(ls) if ls else "grey",
        "outcome": t.get("outcome"), "closed": t.get("closed"),
    }


def deals() -> dict:
    ctx = _context()
    thesis = ctx[5]
    rows = [_row(t, ctx) for t in thesis.latest().values()]
    order = {"active": 0}
    rows.sort(key=lambda r: (order.get(r["status"], 1), -WORST[r["health"]], 0 if r["held"] else 1, r["sym"]))
    return {"as_of": date.today().isoformat(), "rows": rows,
            "rule": "one row per deal (thesis ID, latest version). Health = the worst light: price vs plan, EV now, pillars, "
                    "milestones, pace, re-price age, deal watch, deal case (rules in server/scripts/deal_calc.py)."}


def deal(tid: str) -> dict:
    from desk.equity import dealcase, dealwatch, milestones
    ctx = _context()
    con, m, pos, checks, pipe, thesis = ctx
    try:
        t = thesis.get(tid)
    except Exception as e:                             # noqa: BLE001
        return {"id": tid, "error": f"no such deal: {e}"}
    base = _row(t, ctx)
    s = t["symbol"]
    price = base["price"]
    try:
        e = thesis.evaluate(t, price, with_history=False)
    except Exception:                                  # noqa: BLE001
        e = {}
    chk = checks.get(tid)
    fills = [dict(r) for r in con.execute("select day, side, qty, price, cost, thesis from fills where symbol=? order by day", (s,))]
    fills = [f for f in fills if f.get("thesis") in (tid, None)]
    c = _closes(s)
    v = _closes("VNINDEX")
    start = pd.Timestamp(str(t.get("opened") or date.today())[:10]) - pd.Timedelta(days=180)
    series = [[str(d)[:10], _f(x, 1)] for d, x in c[c.index >= start].items()] if c is not None else []
    vser = [[str(d)[:10], _f(x, 2)] for d, x in v[v.index >= start].items()] if v is not None else []
    reads = dealwatch.readings(tid)
    drivers = [{**d, "reading": reads.get(d["name"])} for d in t.get("drivers") or []]
    for d in drivers:
        r = d["reading"]
        d["in_range"] = None if not r or r.get("value") is None else (d.get("low") is None or r["value"] >= d["low"]) and (d.get("high") is None or r["value"] <= d["high"])
    others = [{"id": x["id"], "status": x.get("status"), "opened": str(x.get("opened") or "")[:10]} for x in thesis.latest().values()
              if x["symbol"] == s and x["id"] != tid]
    return {
        **base, "as_of": str(c.index[-1])[:10] if c is not None else None,
        "ev_now": e.get("ev"), "ev_open": (t.get("at_open") or {}).get("ev"), "market_implied": e.get("market_implied"),
        "return_split": e.get("return_split"),
        "thesis": {k: t.get(k) for k in ("narrative", "variant", "crowd", "odds_basis", "entry", "exit", "kill", "catalysts", "catalyst_map",
                                         "pillars", "long_view", "red_team", "context", "horizon_years", "hurdle", "visibility_months", "scenarios")},
        "case": {"summary": dealcase.summary(t.get("case")) if t.get("case") else None,
                 "objections": (t.get("case") or {}).get("objections") or [], "mispricing": (t.get("case") or {}).get("mispricing")},
        "versions": _versions(tid), "fills": fills, "milestones": milestones.of(tid),
        "pace": _pace(t, price, e.get("ev") or {}) if base["held"] else None,
        "drivers": drivers, "check": chk, "pipeline": pipe.get(tid) or [], "other_deals": others,
        "series": series, "vni": vser,
    }


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "list"
    out = deals() if cmd == "list" else deal(sys.argv[2])
    json.dump(out, sys.stdout, allow_nan=False, default=str)
