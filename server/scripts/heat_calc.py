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
        "lev_as_of": lev_asof, "stocks": stocks_now(), "stock_split": stock_split(flag, idx), "stock_impact": stock_impact(),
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
# research/equity/heat/FRAMEWORK.md (draft, inbox Q-20261220-19): three axes, never blended into one score.
#   H heat: families A price extension, B money attention, C footprints; each measure a cross-section rank among liquid
#     names (20-day traded value >= 1bn VND), a family the mean of its ranks, H the equal-weight mean of the families
#     present (needs 2 of 3), re-ranked. Equal weights: no weights have been measured.
#   V price paid: PB and PE (earnings > 0) percentile in the stock's own last 5 years; banks PB only. Own PB did not
#     separate outcomes in the crowd study, so it is its own axis.
#   F fragility: foreign (incl. ETF) ownership share; the 2-year floor-lock count. Fund clusters, days to clear
#     disclosed funds and margin-list status are gaps here (margin list: unknown, not guessed).
# Context, not scored: news and filings counts (the feed starts 2026-12-11), foreign net flow (sign ambiguous).
FAMILIES = [
    ("price", "A Price extension", "12-1 month return, % above the 200-day average, close / 52-week high", "context (momentum reversed in the stockopp test)"),
    ("crowd", "B Money attention", "traded value 20 / 250 sessions (as crowd.py) and 5 / 20 sessions", "20/250 a measured lean (crowd study +4.5 pts 6m, t 1.8); 5/20 lore"),
    ("footprint", "C Footprints", "rumour-rule footprint days in 60 sessions (+4% on 3x the 60-day median value) and ceiling closes in 20", "footprints an operator-approved rule (pre-catalyst study); ceiling closes lore"),
]
CEIL = {"HSX": 0.07, "HOSE": 0.07, "HNX": 0.10, "UPCOM": 0.15}
NEWS_SOURCES = {"cafef-news", "news", "vietstock"}


def _board_lines(cols, off: float) -> pd.Series:
    from desk.equity import data
    lst = data.listing()
    return pd.Series({c: CEIL.get(str((lst.get(c) or {}).get("board") or "HSX").upper(), 0.07) - off for c in cols})


def _daily_parts(C: pd.DataFrame, V: pd.DataFrame) -> dict:
    from desk.equity import rumour
    r1 = C.pct_change(fill_method=None)
    med = V.rolling(60, min_periods=40).median().shift(1)
    fp = (r1 >= rumour.FP_RET) & (V >= rumour.FP_VOL_X * med) & (med >= rumour.FP_MIN_ADV)
    ceil = r1.ge(_board_lines(C.columns, 0.005), axis=1)
    return {
        "close": C,
        "mom": C.shift(21) / C.shift(250) - 1,
        "stretch": C / C.rolling(200, min_periods=180).mean() - 1,
        "high": C / C.rolling(252, min_periods=200).max() - 1,
        "crowd": V.rolling(20, min_periods=15).mean() / V.rolling(250, min_periods=200).mean(),
        "accel": V.rolling(5, min_periods=4).mean() / V.rolling(20, min_periods=15).mean(),
        "fp60": fp.astype(float).rolling(60, min_periods=20).sum(),
        "ceil20": ceil.astype(float).rolling(20, min_periods=10).sum(),
        "adv": V.rolling(20, min_periods=15).mean(),
    }


def _own_roll_pct(D: pd.DataFrame, win: int = 60, min_n: int = 24) -> pd.DataFrame:
    """Each value's percentile in the stock's own trailing window (point in time)."""
    A = D.to_numpy(dtype=float)
    out = np.full(A.shape, np.nan)
    for j in range(A.shape[1]):
        col = A[:, j]
        for i in range(A.shape[0]):
            v = col[i]
            if np.isnan(v):
                continue
            w = col[max(0, i - win + 1): i + 1]
            w = w[~np.isnan(w)]
            if len(w) < min_n:
                continue
            out[i, j] = ((w < v).sum() + 0.5 * ((w == v).sum() - 1)) / (len(w) - 1)
    return pd.DataFrame(out, index=D.index, columns=D.columns)


_VAL = None


def _val_own() -> dict:
    """V by month: PB and PE (earnings > 0) percentile in each stock's own last 60 months; banks PB only."""
    global _VAL
    if _VAL is None:
        from desk.equity import data, macro_matrix as mm
        Cap, E, B, _ = mm.valuation_panel()
        idx = pd.to_datetime(Cap.index).to_period("M")
        pb = (Cap / B).where(B > 0)
        pe = (Cap / E).where(E > 0)
        pb.index = pe.index = idx
        pbp, pep = _own_roll_pct(pb), _own_roll_pct(pe)
        banks = [c for c in pep.columns if data.sector_of(c) == "Banks"]
        pep[banks] = np.nan
        v = pd.concat([pbp.stack(future_stack=True).rename("pb"), pep.stack(future_stack=True).rename("pe")], axis=1).mean(axis=1).unstack()
        _VAL = {"pb": pbp, "pe": pep, "v": v.reindex(columns=pbp.columns)}
    return _VAL


def _heat(P: dict, live: pd.DataFrame) -> dict:
    """H: cross-section ranks of A, B, C among the live names, the mean of the families present (>= 2), re-ranked."""
    rk = lambda D: D.where(live).rank(axis=1, pct=True)  # noqa: E731
    fam = {
        "price": (rk(P["mom"]) + rk(P["stretch"]) + rk(P["high"])) / 3,
        "crowd": (rk(P["crowd"]) + rk(P["accel"])) / 2,
        "footprint": rk(P["fp60"] + P["ceil20"]),
    }
    stack = np.stack([f.to_numpy(dtype=float) for f in fam.values()])
    n = (~np.isnan(stack)).sum(axis=0)
    with np.errstate(all="ignore"):
        tot = np.nansum(stack, axis=0)
    mean = np.where(n >= 2, tot / np.maximum(n, 1), np.nan)
    return {"families": fam, "combined": pd.DataFrame(mean, index=live.index, columns=live.columns).rank(axis=1, pct=True)}


_FR = None


def _stock_frames():
    """Monthly frames from the long HOSE panel (2012 on; survivors only), with A/B/C and H."""
    global _FR
    if _FR is not None:
        return _FR
    from desk.equity.cycles import _panel
    C, V = _panel()
    C.index, V.index = pd.to_datetime(C.index), pd.to_datetime(V.index)
    C, V = C[~C.index.duplicated()], V[~V.index.duplicated()]
    D = _daily_parts(C, V)
    me = C.resample("ME").last().index
    me = me[me <= C.index[-1] + pd.offsets.MonthEnd(0)]
    pick = lambda X: X.reindex(X.index.union(me)).ffill().reindex(me)  # noqa: E731
    F = {k: pick(v) for k, v in D.items()}
    for k in F:
        F[k].index = F[k].index.to_period("M")
    hm = _heat(F, F["adv"] >= 1e9)
    F["fam"], F["combined"] = hm["families"], hm["combined"]
    _FR = F
    return F


def _xs_heat(F) -> pd.DataFrame:
    return F["combined"]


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



def _feed_counts(days: int = 14) -> tuple[dict, dict, str | None]:
    from desk.equity import journal_dir
    p = journal_dir() / "disclosures.jsonl"
    news, fil, first = {}, {}, None
    if not p.exists():
        return news, fil, None
    cut = (pd.Timestamp.today().normalize() - pd.Timedelta(days=days)).strftime("%Y-%m-%d")
    for line in p.open():
        try:
            x = json.loads(line)
        except json.JSONDecodeError:
            continue
        seen = str(x.get("seen") or "")[:10]
        if seen and (first is None or seen < first):
            first = seen
        d = str(x.get("date") or "")[:10]
        if d < cut or not x.get("symbol"):
            continue
        srcs = {x.get("source")} | set(x.get("sources") or [])
        tgt = news if srcs & NEWS_SOURCES else fil
        tgt[x["symbol"]] = tgt.get(x["symbol"], 0) + 1
    return news, fil, first


def _foreign(sym: str) -> pd.DataFrame | None:
    from desk.equity import data
    p = data.cache("foreign", f"{sym}.parquet")
    if not p.exists():
        return None
    f = pd.read_parquet(p)
    f.index = pd.to_datetime(f.index)
    return f[~f.index.duplicated()]


def _locks_2y(df: pd.DataFrame, sym: str) -> int | None:
    from desk.equity import exitliq
    try:
        return int(exitliq.locked_days(df, exitliq._band(sym)).tail(504).sum())
    except Exception:                              # noqa: BLE001
        return None


def stocks_now() -> dict:
    """Today's H (A/B/C), V and F across the liquid universe, with context lines (fresh price cache)."""
    from desk.equity import data
    try:
        syms = data.universe()
    except Exception:                              # noqa: BLE001
        return {"rows": []}
    C, V, bars = {}, {}, {}
    for s in syms:
        p = data.cache("prices", f"{s}.parquet")
        if not p.exists():
            continue
        df = pd.read_parquet(p)
        if len(df) < 260:
            continue
        df = df[~df.index.duplicated()]
        bars[s] = df
        C[s], V[s] = df["close"].astype(float), (df["close"] * df["volume"]).astype(float)
    if not C:
        return {"rows": []}
    C, V = pd.DataFrame(C).sort_index().tail(400), pd.DataFrame(V).sort_index().tail(400)
    P = _daily_parts(C, V)
    last = {k: v.iloc[[-1]] for k, v in P.items()}
    live = last["adv"] >= 1e9
    hm = _heat(last, live)
    H, fam = hm["combined"].iloc[0], {k: v.iloc[0] for k, v in hm["families"].items()}
    try:
        val = _val_own()
        vrow = {k: val[k].iloc[-1] for k in ("pb", "pe", "v")}
    except Exception:                              # noqa: BLE001
        vrow = None
    news, fil, feed_from = _feed_counts()
    names = list(live.columns[live.iloc[0].to_numpy()])
    fr = {}
    for s in names:
        f = _foreign(s)
        lim = f["f_limit"].iloc[-1] if f is not None and len(f) else None
        f60 = f.tail(60) if f is not None else None
        fr[s] = {"share": _f(f["f_own"].iloc[-1]) if f is not None and len(f) else None,
                 "room_used": _f(f["f_own"].iloc[-1] / lim) if lim else None,
                 "f20": _f(f60["f_net_matched"].tail(20).sum() / f60["value"].tail(20).sum()) if f60 is not None and f60["value"].tail(20).sum() else None,
                 "f60": _f(f60["f_net_matched"].sum() / f60["value"].sum()) if f60 is not None and f60["value"].sum() else None,
                 "locks2y": _locks_2y(bars[s], s)}
    share = pd.Series({s: fr[s]["share"] for s in names}, dtype=float).rank(pct=True)
    locks = pd.Series({s: fr[s]["locks2y"] for s in names}, dtype=float).rank(pct=True)
    Fx = pd.concat([share, locks], axis=1).mean(axis=1)
    rows = []
    for s in names:
        if pd.isna(H.get(s)):
            continue
        g = lambda k: last[k].iloc[0].get(s)  # noqa: E731
        c = C[s].dropna()
        pb = _f(vrow["pb"].get(s), 3) if vrow else None
        pe = _f(vrow["pe"].get(s), 3) if vrow else None
        rows.append({
            "sym": s, "sector": data.sector_of(s), "heat": _f(H[s], 3),
            "fam": {k: _f(v.get(s), 3) for k, v in fam.items()},
            "mom": _f(g("mom")), "stretch": _f(g("stretch")), "dd": _f(g("high")), "crowd": _f(g("crowd"), 3),
            "accel": _f(g("accel"), 3), "fp60": int(g("fp60") or 0), "ceil20": int(g("ceil20") or 0),
            "V": {"v": _f(vrow["v"].get(s), 3) if vrow else None, "pb_own": pb, "pe_own": pe, "bank": data.sector_of(s) == "Banks"},
            "F": {"f": _f(Fx.get(s), 3), "foreign_share": fr[s]["share"], "room_used": fr[s]["room_used"], "locks2y": fr[s]["locks2y"],
                  "margin_list": "unknown"},
            "ctx": {"news14": news.get(s, 0), "filings14": fil.get(s, 0), "f20": fr[s]["f20"], "f60": fr[s]["f60"]},
            "adv_bn": _f(g("adv") / 1e9, 1), "d20": _f(c.iloc[-1] / c.iloc[-21] - 1) if len(c) > 21 else None,
            "p": {"mom": _f(fam["price"].get(s), 3), "stretch": _f(fam["price"].get(s), 3), "crowd": _f(fam["crowd"].get(s), 3)},
        })
    return {"rows": rows, "as_of": str(C.index[-1])[:10], "feed_from": feed_from,
            "families": [{"key": k, "name": n, "what": w, "evidence": e} for k, n, w, e in FAMILIES],
            "framework": "research/equity/heat/FRAMEWORK.md (draft, Q-20261220-19)",
            "rule": "H = equal-weight mean of A/B/C cross-section ranks (needs 2), re-ranked; V and F are separate axes; "
                    "news, filings and foreign flow are context, not scored"}


def stock(sym: str) -> dict:
    """One stock's H by month (vs the market and vs itself), A/B/C, V, foreign share, and its record around shocks."""
    from desk.equity import data
    F = _stock_frames()
    if sym not in F["close"].columns:
        return {"sym": sym, "error": "not in the long HOSE price panel (2012 on, HOSE names)"}
    H = F["combined"][sym]
    own_parts = {k: pit_pct(F[k][sym].astype(float)) for k in ("mom", "stretch", "crowd")}
    own_parts["footprint"] = pit_pct((F["fp60"][sym] + F["ceil20"][sym]).astype(float))
    OP = pd.concat(own_parts.values(), axis=1)
    own_heat = OP.mean(axis=1, skipna=True).where(OP.notna().sum(axis=1) >= 3)
    c = F["close"][sym]
    try:
        val = _val_own()
        vser = {k: val[k][sym] if sym in val[k].columns else None for k in ("pb", "pe", "v")}
    except Exception:                              # noqa: BLE001
        vser = {"pb": None, "pe": None, "v": None}
    fx, fs = {}, {}
    f = _foreign(sym)
    if f is not None:
        r = (f["f_net_matched"].rolling(20, min_periods=10).sum() / f["value"].rolling(20, min_periods=10).sum()).resample("ME").last()
        fx = {str(k.to_period("M")): _f(v) for k, v in r.items()}
        fs = {str(k.to_period("M")): _f(v) for k, v in f["f_own"].resample("ME").last().items()}
    gv = lambda k, p: (None if vser[k] is None else _f(vser[k].get(p), 3))  # noqa: E731
    months = []
    for i, p in enumerate(c.index):
        months.append({
            "m": str(p), "close": _f(c.iloc[i], 1), "xs": _f(H.iloc[i], 3), "own": _f(own_heat.iloc[i], 3),
            "fam": {k: _f(v[sym].iloc[i], 3) for k, v in F["fam"].items()},
            "V": gv("v", p), "pct": {k: _f(v.iloc[i], 3) for k, v in own_parts.items()},
            "raw": {"mom": _f(F["mom"][sym].iloc[i]), "stretch": _f(F["stretch"][sym].iloc[i]), "crowd": _f(F["crowd"][sym].iloc[i], 3),
                    "fp60": _f(F["fp60"][sym].iloc[i], 0), "ceil20": _f(F["ceil20"][sym].iloc[i], 0),
                    "pb_own": gv("pb", p), "pe_own": gv("pe", p), "foreign_share": fs.get(str(p)), "f20": fx.get(str(p))},
        })
    M = pd.read_parquet(data.cache("research", "macro_matrix.parquet"))
    M.index = pd.to_datetime(M.index).to_period("M")
    pos = {p: i for i, p in enumerate(c.index)}
    eps = []
    for k, col, op, line, name, _ in SHOCKS:
        x = M[col].astype(float)
        fl = ((x >= line) if op == ">=" else (x <= line)) & x.notna()
        for i, p in enumerate(M.index):
            if not fl.iloc[i] or (i > 0 and fl.iloc[i - 1]) or p not in pos:
                continue
            j = pos[p]
            if j < LAG:
                continue
            a = c.iloc[j + AFTER] / c.iloc[j] - 1 if j + AFTER < len(c) else np.nan
            eps.append({"shock": k, "m": str(p), "xs_before": _f(H.iloc[j - LAG], 3), "own_before": _f(own_heat.iloc[j - LAG], 3),
                        "during": _f(c.iloc[j] / c.iloc[j - LAG] - 1), "after": _f(a)})
    return {"sym": sym, "sector": data.sector_of(sym), "months": months, "episodes": eps, "impact": stock_impact_record(sym),
            "families": [{"key": k, "name": n, "what": w, "evidence": e} for k, n, w, e in FAMILIES],
            "rule": "survivors only, exploratory: the long HOSE panel has no delisted names, so this history is not a test. "
                    "xs = H ranked among liquid HOSE names that month (A/B/C); own = mean of the stock's own percentiles "
                    "of the same measures; V and foreign share shown apart"}


# --------------------------------------------------------------------------- impact (FRAMEWORK §0, §5 step 4a)
# Heat is the bubble, a shock the needle (operator 2026-12-20). A good heat signal predicts how hard a needle hits a
# name: per shock event, the rank correlation across liquid names between pre-shock H and the impact (max drawdown
# in 60 sessions and the first-20-session move, both excess to VNINDEX; recovery = back at the pre-shock level vs
# VNINDEX after 120 sessions), averaged over events with t across events. Market shocks only here: sector and
# company needles are gaps. Survivors only (long HOSE panel), exploratory.
IMPACT_EXTRA = [("vni", "VNINDEX -7% in 10 sessions", "the market's own fast fall (first day over the line, 60-session gap)"),
                ("fwave", "Foreign selling wave", "120-session foreign net at or below its expanding 20th percentile (invest liquidity foreign), wave start, 120-session gap")]


def _vni_daily() -> pd.Series:
    from desk.equity.cycles import long_daily
    v = long_daily("VNINDEX")["close"]
    v.index = pd.to_datetime(v.index)
    return v[~v.index.duplicated()].sort_index()


def _gap_starts(trig: pd.Series, gap: int) -> list:
    out, last = [], None
    for i, (d, x) in enumerate(trig.items()):
        if x and (last is None or i - last >= gap):
            out.append(d)
            last = i
    return out


def impact_events(index: pd.DatetimeIndex) -> list[tuple[str, pd.Timestamp]]:
    """Shock events as (type, day 0). Monthly shocks: day 0 = the last session before the onset month."""
    from desk.equity import data
    ev = []
    M = pd.read_parquet(data.cache("research", "macro_matrix.parquet"))
    M.index = pd.to_datetime(M.index).to_period("M")
    per = index.to_period("M")
    for k, col, op, line, _, _ in SHOCKS:
        x = M[col].astype(float)
        f = ((x >= line) if op == ">=" else (x <= line)) & x.notna()
        for i, p in enumerate(M.index):
            if f.iloc[i] and not (i > 0 and f.iloc[i - 1]):
                prev = index[per == p - 1]
                if len(prev):
                    ev.append((k, prev[-1]))
    v = _vni_daily().reindex(index).ffill()
    for d in _gap_starts((v / v.shift(10) - 1) <= -0.07, 60):
        ev.append(("vni", d))
    try:
        fm = pd.read_parquet(data.cache("foreign_market.parquet"))
        fm.index = pd.to_datetime(fm.index)
        s120 = (fm["f_net_matched"] / 1e9).rolling(120).sum()
        q20 = s120.expanding(250).quantile(0.2).shift(1)
        wave = (s120 <= q20) & q20.notna()
        start = wave & ~wave.shift(1, fill_value=False)
        for d in _gap_starts(start, 120):
            pos = index.searchsorted(d)
            if pos < len(index):
                ev.append(("fwave", index[pos]))
    except Exception:                              # noqa: BLE001
        pass
    return sorted(ev, key=lambda e: e[1])


def _h_before(F, day0: pd.Timestamp, index: pd.DatetimeIndex) -> pd.Series | None:
    """H at the last month end at or before day 0."""
    per = day0.to_period("M")
    same = index[index.to_period("M") == per]
    p = per if len(same) and day0 == same[-1] else per - 1
    return F["combined"].loc[p] if p in F["combined"].index else None


def _impact_paths(C: pd.DataFrame, v: pd.Series, i0: int) -> dict:
    n = len(C)
    if i0 + 60 >= n:
        return {}
    end = min(n, i0 + 121)
    R = (C.iloc[i0:end] / C.iloc[i0]).div(v.iloc[i0:end] / v.iloc[i0], axis=0)
    out = {"dd60": R.iloc[:61].min() - 1, "d20": R.iloc[20] - 1}
    if i0 + 120 < n:
        out["rec"] = (R.iloc[120] >= 1).astype(float).where(R.iloc[120].notna())
    return out


_IMP = None


def stock_impact() -> dict:
    global _IMP
    if _IMP is not None:
        return _IMP
    from desk.equity.cycles import _panel
    F = _stock_frames()
    Cd, Vd = _panel()
    Cd.index, Vd.index = pd.to_datetime(Cd.index), pd.to_datetime(Vd.index)
    Cd, Vd = Cd[~Cd.index.duplicated()], Vd[~Vd.index.duplicated()]
    adv = Vd.rolling(20, min_periods=15).mean()
    v = _vni_daily().reindex(Cd.index).ffill()
    names = {k: n for k, _, _, _, n, _ in SHOCKS} | {k: n for k, n, _ in IMPACT_EXTRA}
    per_type: dict[str, list] = {k: [] for k in names}
    for k, d0 in impact_events(Cd.index):
        i0 = Cd.index.get_loc(d0)
        h = _h_before(F, d0, Cd.index)
        paths = _impact_paths(Cd, v, i0)
        if h is None or not paths:
            continue
        live = (adv.iloc[i0] >= 1e9) & h.reindex(Cd.columns).notna() & Cd.iloc[i0].notna()
        hh = h.reindex(Cd.columns)[live]
        if len(hh) < 30:
            continue
        rk = hh.rank(pct=True)
        row = {"d0": str(d0)[:10], "n": int(len(hh))}
        for m, s in paths.items():
            s = s[live]
            ok = s.notna()
            if ok.sum() < 30:
                continue
            row[f"ic_{m}"] = _f(hh[ok].rank().corr(s[ok].rank()), 3)
            for tn, sel in (("hot", rk >= 2 / 3), ("cold", rk <= 1 / 3), ("mid", (rk > 1 / 3) & (rk < 2 / 3))):
                row[f"{tn}_{m}"] = _f(s[ok & sel].mean() if m == "rec" else s[ok & sel].median())
        per_type[k].append(row)

    def summ(rows):
        out = {"n": len(rows), "events": rows}
        for m in ("dd60", "d20", "rec"):
            ics = [r[f"ic_{m}"] for r in rows if r.get(f"ic_{m}") is not None]
            if len(ics) >= 2:
                a = np.array(ics)
                out[f"ic_{m}"] = _f(a.mean(), 3)
                out[f"t_{m}"] = _f(a.mean() / (a.std(ddof=1) / math.sqrt(len(a))), 2) if a.std(ddof=1) > 0 else None
                h1 = [r[f"ic_{m}"] for r in rows if r.get(f"ic_{m}") is not None and r["d0"] < "2020-01-01"]
                h2 = [r[f"ic_{m}"] for r in rows if r.get(f"ic_{m}") is not None and r["d0"] >= "2020-01-01"]
                out[f"halves_{m}"] = [_f(np.mean(h1), 3) if h1 else None, _f(np.mean(h2), 3) if h2 else None]
            for tn in ("hot", "mid", "cold"):
                xs = [r[f"{tn}_{m}"] for r in rows if r.get(f"{tn}_{m}") is not None]
                out[f"{tn}_{m}"] = _f(np.median(xs)) if xs else None
        return out

    out = {k: summ(rows) | {"name": names[k]} for k, rows in per_type.items()}
    out["all"] = summ([r for rows in per_type.values() for r in rows]) | {"name": "All market needles"}
    _IMP = {"types": out, "order": list(names) + ["all"],
            "rule": "per event: rank corr across liquid HOSE names between H at the month end before the shock and the impact "
                    "(max excess drawdown vs VNINDEX in 60 sessions; first 20 sessions; recovered vs VNINDEX by session 120); "
                    "mean over events, t across events; terciles by H. A good signal: IC < 0 on drawdown (hotter = deeper), "
                    "t <= -2, same sign both halves, >= 8 events. Market needles only; sector and company needles are gaps. "
                    "Survivors only, exploratory.",
            "gaps": ["sector / chain needles", "company needles", "delisted names (survivors only)"]}
    return _IMP


def stock_impact_record(sym: str) -> list[dict]:
    """This stock's own impact at each market needle: its H before and its excess drawdown, 20-session move, recovery."""
    from desk.equity.cycles import _panel
    F = _stock_frames()
    Cd, _ = _panel()
    Cd.index = pd.to_datetime(Cd.index)
    Cd = Cd[~Cd.index.duplicated()]
    if sym not in Cd.columns:
        return []
    v = _vni_daily().reindex(Cd.index).ffill()
    out = []
    for k, d0 in impact_events(Cd.index):
        i0 = Cd.index.get_loc(d0)
        h = _h_before(F, d0, Cd.index)
        p = _impact_paths(Cd[[sym]], v, i0)
        if not p or pd.isna(Cd[sym].iloc[i0]):
            continue
        hv = None if h is None else h.get(sym)
        out.append({"shock": k, "d0": str(d0)[:10], "h": _f(hv, 3), "dd60": _f(p["dd60"].iloc[0]), "d20": _f(p["d20"].iloc[0]),
                    "rec": None if "rec" not in p or pd.isna(p["rec"].iloc[0]) else bool(p["rec"].iloc[0])})
    return out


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
