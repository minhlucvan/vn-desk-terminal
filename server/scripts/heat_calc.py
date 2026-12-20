"""Heat x shock, for the terminal's MAP HEAT page. Run with the desk's Python, from the desk root:

    DESK_ROOT/.venv/bin/python heat_calc.py market        -> the market thermometer by month + shock episodes + stock split
    DESK_ROOT/.venv/bin/python heat_calc.py stock SYM     -> one stock's heat by month vs its own history + the shocks

Read-only over the desk's caches (macro matrix, broker margin by quarter, the long HOSE price panel, the price cache).
EXPLORATORY: the inbox idea Q-20261220-07 (operator 2026-12-20) is not pre-registered. The heat definitions and shock
lines below are this page's stated rules, chosen after the /ask split was seen; nothing here is a signal.
"""
from __future__ import annotations

import json
import math
import sys

import numpy as np
import pandas as pd

MIN_MONTHS = 24

# market thermometer: column in the macro matrix, sign (+1 = higher is hotter), label
MARKET_PARTS = [
    ("mom", "vni_12m", +1, "Price momentum", "VNINDEX 12-month return"),
    ("stretch", "trend", +1, "Stretch", "VNINDEX vs its 200-day average"),
    ("crowd", "turnover", +1, "Crowd", "traded value 3m / 12m"),
    ("breadth", "breadth", +1, "Breadth", "share of stocks above their trend"),
    ("value", "erp", -1, "Valuation", "equity risk premium (low = hot)"),
]
LEV_PARTS = [
    ("lev", "margin_to_cap", +1, "Leverage", "broker margin / market cap"),
    ("cash", "cash_to_margin", -1, "Customer cash", "customer cash / margin (low = hot)"),
]
HEAT3 = ("mom", "stretch", "crowd")  # the exploratory split's heat (the /ask run): momentum, stretch, turnover

SHOCKS = [
    ("dxy", "dxy_3m", ">=", 0.03, "DXY 3m >= +3%", "the dollar jumps"),
    ("eem", "eem_6m", "<=", -0.10, "EEM 6m <= -10%", "emerging markets sell off"),
    ("spx", "spx_6m", "<=", -0.05, "S&P 500 6m <= -5%", "US stocks fall"),
    ("chn", "cli_CHN_3m", "<=", -0.5, "China CLI 3m <= -0.5", "China's leading indicator drops"),
]
LAG = 3   # heat is read 3 months before the shock month
AFTER = 6


def _f(x, d=4):
    if x is None:
        return None
    try:
        x = float(x)
    except (TypeError, ValueError):
        return None
    return None if math.isnan(x) or math.isinf(x) else round(x, d)


def pit_pct(s: pd.Series, min_n: int = MIN_MONTHS) -> pd.Series:
    """Point-in-time percentile: each value's rank among the values up to that date (0..1)."""
    vals, out = [], []
    for v in s.values:
        if v is None or (isinstance(v, float) and math.isnan(v)):
            out.append(np.nan)
            continue
        vals.append(v)
        out.append(np.nan if len(vals) < min_n else (sum(1 for u in vals if u < v) + 0.5 * sum(1 for u in vals if u == v)) / len(vals))
    return pd.Series(out, index=s.index)


def market() -> dict:
    from desk.equity import macro_matrix as mm  # noqa: F401  (MATRIX path)
    from desk.equity import data

    M = pd.read_parquet(data.cache("research", "macro_matrix.parquet"))
    M.index = pd.to_datetime(M.index).to_period("M")
    P = pd.DataFrame(index=M.index)
    raw = pd.DataFrame(index=M.index)
    for k, col, sign, _, _ in MARKET_PARTS:
        raw[k] = M[col]
        P[k] = pit_pct(sign * M[col].astype(float))
    lev_asof = None
    try:
        from research.equity import house_legs
        Q = house_legs.margin_quarterly()
        Q.index = pd.PeriodIndex(Q.index, freq="Q")
        lev_asof = str(Q.index[-1])
        for k, col, sign, _, _ in LEV_PARTS:
            q = Q[col].astype(float).dropna()
            pq = pit_pct(sign * q, min_n=8)
            # a quarter's figure is known after the quarter: carry it into the 3 months after the quarter end
            m_raw, m_p = {}, {}
            for per, v in q.items():
                for j in range(1, 4):
                    m = (per.asfreq("M", "end") + j)
                    m_raw[m], m_p[m] = v, pq.get(per)
            raw[k] = pd.Series(m_raw).reindex(M.index)
            P[k] = pd.Series(m_p).reindex(M.index)
            last = M.index[-1]
            if pd.isna(raw.at[last, k]):          # the newest quarter is carried to today
                raw[k], P[k] = raw[k].ffill(limit=6), P[k].ffill(limit=6)
    except Exception as e:                         # noqa: BLE001
        lev_asof = f"unavailable: {type(e).__name__}"
    parts = [p[0] for p in MARKET_PARTS] + [p[0] for p in LEV_PARTS]
    heat3 = P[list(HEAT3)].mean(axis=1, skipna=False)
    heat = P[parts].mean(axis=1, skipna=True).where(P[parts].notna().sum(axis=1) >= 3)
    vni = M["vni"].astype(float)

    # shocks
    flag = pd.DataFrame(index=M.index)
    for k, col, op, line, _, _ in SHOCKS:
        x = M[col].astype(float)
        flag[k] = (x >= line) if op == ">=" else (x <= line)
        flag[k] = flag[k] & x.notna()
    idx = list(M.index)
    pos = {p: i for i, p in enumerate(idx)}

    def ret(i0, i1):
        if i0 < 0 or i1 >= len(idx):
            return None
        a, b = vni.iloc[i0], vni.iloc[i1]
        return None if pd.isna(a) or pd.isna(b) else b / a - 1

    episodes = []
    for k, col, op, line, _, _ in SHOCKS:
        f = flag[k]
        for i, p in enumerate(idx):
            if not f.iloc[i] or (i > 0 and f.iloc[i - 1]):
                continue
            h = heat3.iloc[i - LAG] if i >= LAG else np.nan
            path = []
            for j in range(-LAG, AFTER + 1):
                r = ret(i - LAG, i + j)
                path.append(_f(r))
            episodes.append({"shock": k, "m": str(p), "value": _f(M[col].iloc[i]), "heat_before": _f(h, 3),
                             "heat_full_before": _f(heat.iloc[i - LAG], 3) if i >= LAG else None,
                             "state": None if pd.isna(h) else ("hot" if h >= 0.5 else "cold"),
                             "during": _f(ret(i - LAG, i)), "after": _f(ret(i, i + AFTER)), "path": path})

    def summ(eps):
        a = [e["after"] for e in eps if e["after"] is not None]
        d = [e["during"] for e in eps if e["during"] is not None]
        paths = [e["path"] for e in eps if all(v is not None for v in e["path"])]
        med_path = [_f(float(np.median([p[j] for p in paths]))) for j in range(LAG + AFTER + 1)] if paths else []
        return {"n": len(eps), "n_after": len(a), "during": _f(np.median(d)) if d else None,
                "after": _f(np.median(a)) if a else None,
                "fell10": _f(sum(1 for x in a if x < -0.10) / len(a), 3) if a else None, "path": med_path}

    split = {}
    for k, *_ in SHOCKS:
        eps = [e for e in episodes if e["shock"] == k]
        split[k] = {s: summ([e for e in eps if e["state"] == s]) for s in ("hot", "cold")}
    split["all"] = {s: summ([e for e in episodes if e["state"] == s]) for s in ("hot", "cold")}
    calm = [i for i in range(len(idx)) if not flag.iloc[i].any()]
    base_after = [ret(i, i + AFTER) for i in calm]
    base_after = [x for x in base_after if x is not None]
    base_path = []
    for j in range(-LAG, AFTER + 1):
        v = [ret(i - LAG, i + j) for i in calm if i >= LAG]
        v = [x for x in v if x is not None]
        base_path.append(_f(float(np.median(v))) if v else None)
    baseline = {"months": len(calm), "after": _f(np.median(base_after)), "path": base_path,
                "fell10": _f(sum(1 for x in base_after if x < -0.10) / len(base_after), 3) if base_after else None}

    months = []
    for i, p in enumerate(idx):
        r = {"m": str(p), "vni": _f(vni.iloc[i], 2), "heat": _f(heat.iloc[i], 3), "heat3": _f(heat3.iloc[i], 3),
             "pct": {k: _f(P[k].iloc[i], 3) for k in parts}, "raw": {k: _f(raw[k].iloc[i], 4) for k in parts},
             "shocks": [k for k, *_ in SHOCKS if bool(flag[k].iloc[i])]}
        months.append(r)
    return {
        "months": months,
        "parts": [{"key": k, "col": c, "sign": s, "name": n, "what": w, "in_heat3": k in HEAT3}
                  for k, c, s, n, w in MARKET_PARTS + LEV_PARTS],
        "shocks": [{"key": k, "col": c, "op": o, "line": l, "name": n, "what": w} for k, c, o, l, n, w in SHOCKS],
        "episodes": episodes, "split": split, "baseline": baseline, "lag": LAG, "after": AFTER,
        "lev_as_of": lev_asof, "stocks": stocks_now(), "stock_split": stock_split(flag, idx),
        "rules": {
            "percentile": f"point in time: each month ranked among the months up to it (needs {MIN_MONTHS}; leverage quarterly, needs 8)",
            "heat3": "mean percentile of momentum, stretch and crowd (the exploratory split's heat)",
            "heat": "mean percentile of every component available that month (needs 3)",
            "state": f"hot = heat3 >= 0.5 measured {LAG} months before the shock month, else cold",
            "episode": "the first month a shock line is crossed (the month before was not)",
            "baseline": "every month with no shock line crossed",
        },
    }


# --------------------------------------------------------------------------- stock level
def _stock_frames():
    from desk.equity.cycles import _panel
    C, V = _panel()
    C.index = pd.to_datetime(C.index)
    V.index = pd.to_datetime(V.index)
    C, V = C[~C.index.duplicated()], V[~V.index.duplicated()]
    me = C.resample("ME").last().index
    me = me[me <= C.index[-1] + pd.offsets.MonthEnd(0)]
    pick = lambda D: D.reindex(D.index.union(me)).ffill().reindex(me)  # noqa: E731
    v20, v250 = V.rolling(20, min_periods=15).mean(), V.rolling(250, min_periods=200).mean()
    F = {
        "close": pick(C),
        "mom": pick(C / C.shift(250) - 1),
        "stretch": pick(C / C.rolling(200, min_periods=180).mean() - 1),
        "crowd": pick(v20 / v250),
        "adv": pick(v20),
    }
    for k in F:
        F[k].index = F[k].index.to_period("M")
    return F


def _xs_heat(F) -> pd.DataFrame:
    """Each month, each stock's cross-section percentile of momentum, stretch and crowd, averaged, re-ranked."""
    live = F["adv"] >= 1e9
    parts = [F[k].where(live).rank(axis=1, pct=True) for k in ("mom", "stretch", "crowd")]
    m = (parts[0] + parts[1] + parts[2]) / 3
    return m.rank(axis=1, pct=True)


def stock_split(flag: pd.DataFrame, idx) -> dict:
    """Same shock, hot vs cold STOCKS: at each shock onset, stocks ranked by their heat 3 months before (terciles),
    then their median return during (t-3 -> t) and after (t -> t+6). Liquid HOSE names (>= 1bn VND/day)."""
    try:
        F = _stock_frames()
    except Exception as e:                         # noqa: BLE001
        return {"error": f"{type(e).__name__}: {e}"}
    H = _xs_heat(F)
    C = F["close"]
    pos = {p: i for i, p in enumerate(C.index)}
    out, pooled = {}, {"hot": [], "cold": [], "hot_d": [], "cold_d": []}
    for k, *_ in SHOCKS:
        rows = []
        f = flag[k]
        for i, p in enumerate(idx):
            if not f.iloc[i] or (i > 0 and f.iloc[i - 1]) or p not in pos:
                continue
            j = pos[p]
            if j < LAG or j + AFTER >= len(C.index):
                continue
            h = H.iloc[j - LAG]
            after = C.iloc[j + AFTER] / C.iloc[j] - 1
            during = C.iloc[j] / C.iloc[j - LAG] - 1
            ok = h.notna() & after.notna() & during.notna()
            if ok.sum() < 30:
                continue
            hot, cold = ok & (h >= 2 / 3), ok & (h <= 1 / 3)
            r = {"m": str(p), "n_stocks": int(ok.sum()),
                 "hot_during": _f(during[hot].median()), "cold_during": _f(during[cold].median()),
                 "hot_after": _f(after[hot].median()), "cold_after": _f(after[cold].median()),
                 "hot_fell20": _f((after[hot] < -0.20).mean(), 3), "cold_fell20": _f((after[cold] < -0.20).mean(), 3)}
            rows.append(r)
            pooled["hot"].append(r["hot_after"]); pooled["cold"].append(r["cold_after"])
            pooled["hot_d"].append(r["hot_during"]); pooled["cold_d"].append(r["cold_during"])
        med = lambda xs: _f(np.median([x for x in xs if x is not None])) if any(x is not None for x in xs) else None  # noqa: E731
        out[k] = {"episodes": rows, "hot_after": med([r["hot_after"] for r in rows]), "cold_after": med([r["cold_after"] for r in rows]),
                  "hot_during": med([r["hot_during"] for r in rows]), "cold_during": med([r["cold_during"] for r in rows])}
    # baseline: every month, hot minus cold tercile, 6m after
    spreads = []
    for j in range(len(C.index) - AFTER):
        h = H.iloc[j]
        a = C.iloc[j + AFTER] / C.iloc[j] - 1
        ok = h.notna() & a.notna()
        if ok.sum() < 30:
            continue
        spreads.append(a[ok & (h >= 2 / 3)].median() - a[ok & (h <= 1 / 3)].median())
    out["baseline_spread"] = _f(np.median(spreads)) if spreads else None
    out["from"] = str(C.index[0])
    out["to"] = str(C.index[-1])
    out["rule"] = ("liquid HOSE names (>= 1bn VND/day), heat = cross-section rank of momentum 12m, stretch vs 200d and "
                   "crowd 20/250 traded value, terciles 3 months before each shock onset; median return of each tercile")
    return out


def stocks_now() -> dict:
    """Today's stock heat across the universe, from the fresh price cache (cross-section percentiles)."""
    from desk.equity import data
    try:
        syms = data.universe()
    except Exception:                              # noqa: BLE001
        return {"rows": []}
    rows, asof = [], None
    for s in syms:
        p = data.cache("prices", f"{s}.parquet")
        if not p.exists():
            continue
        df = pd.read_parquet(p)
        if len(df) < 260:
            continue
        c, v = df["close"].astype(float), (df["close"] * df["volume"]).astype(float)
        adv = v.tail(20).mean()
        if not adv or adv < 1e9:
            continue
        ma = c.tail(200).mean()
        v250 = v.tail(250).mean()
        asof = max(asof or "", str(df.index[-1])[:10])
        rows.append({"sym": s, "sector": data.sector_of(s), "mom": c.iloc[-1] / c.iloc[-251] - 1, "stretch": c.iloc[-1] / ma - 1,
                     "crowd": adv / v250 if v250 else None, "dd": c.iloc[-1] / c.tail(252).max() - 1, "adv": adv, "d20": c.iloc[-1] / c.iloc[-21] - 1})
    if not rows:
        return {"rows": []}
    D = pd.DataFrame(rows).set_index("sym")
    for k in ("mom", "stretch", "crowd"):
        D[f"p_{k}"] = D[k].rank(pct=True)
    D["heat"] = D[["p_mom", "p_stretch", "p_crowd"]].mean(axis=1).rank(pct=True)
    out = [{"sym": s, "sector": r["sector"], "heat": _f(r["heat"], 3), "mom": _f(r["mom"]), "stretch": _f(r["stretch"]),
            "crowd": _f(r["crowd"], 3), "dd": _f(r["dd"]), "adv_bn": _f(r["adv"] / 1e9, 1), "d20": _f(r["d20"]),
            "p": {k: _f(r[f"p_{k}"], 3) for k in ("mom", "stretch", "crowd")}} for s, r in D.iterrows()]
    return {"rows": out, "as_of": asof, "rule": "liquid universe (>= 1bn VND/day): heat = cross-section rank of the mean "
            "percentile of momentum 12m, stretch vs 200d, crowd 20/250 traded value"}


def stock(sym: str) -> dict:
    """One stock's heat by month vs its own history, and how it did around each market shock."""
    F = _stock_frames()
    if sym not in F["close"].columns:
        return {"sym": sym, "error": "not in the long HOSE price panel"}
    H = _xs_heat(F)[sym]
    own = {k: pit_pct(F[k][sym].astype(float)) for k in ("mom", "stretch", "crowd")}
    own_heat = (own["mom"] + own["stretch"] + own["crowd"]) / 3
    c = F["close"][sym]
    months = [{"m": str(p), "close": _f(c.iloc[i], 1), "xs": _f(H.iloc[i], 3), "own": _f(own_heat.iloc[i], 3),
               "pct": {k: _f(own[k].iloc[i], 3) for k in own}, "raw": {k: _f(F[k][sym].iloc[i]) for k in ("mom", "stretch", "crowd")}}
              for i, p in enumerate(c.index)]
    from desk.equity import data
    M = pd.read_parquet(data.cache("research", "macro_matrix.parquet"))
    M.index = pd.to_datetime(M.index).to_period("M")
    pos = {p: i for i, p in enumerate(c.index)}
    eps = []
    for k, col, op, line, name, _ in SHOCKS:
        x = M[col].astype(float)
        f = ((x >= line) if op == ">=" else (x <= line)) & x.notna()
        for i, p in enumerate(M.index):
            if not f.iloc[i] or (i > 0 and f.iloc[i - 1]) or p not in pos:
                continue
            j = pos[p]
            if j < LAG:
                continue
            a = c.iloc[j + AFTER] / c.iloc[j] - 1 if j + AFTER < len(c) else np.nan
            eps.append({"shock": k, "m": str(p), "xs_before": _f(H.iloc[j - LAG], 3), "own_before": _f(own_heat.iloc[j - LAG], 3),
                        "during": _f(c.iloc[j] / c.iloc[j - LAG] - 1), "after": _f(a)})
    from desk.equity import data as d2
    return {"sym": sym, "sector": d2.sector_of(sym), "months": months, "episodes": eps,
            "rule": "xs = rank among liquid HOSE names that month; own = mean point-in-time percentile of the stock's own momentum, stretch, crowd"}


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "market"
    if mode == "stock":
        sym = (sys.argv[2] if len(sys.argv) > 2 else "").upper()
        if not (sym.isalnum() and 3 <= len(sym) <= 4):
            print(json.dumps({"error": "bad symbol"}))
            sys.exit(2)
        print(json.dumps(stock(sym)))
    else:
        print(json.dumps(market()))
