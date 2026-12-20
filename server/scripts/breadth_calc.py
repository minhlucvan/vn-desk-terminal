"""MKT MAP history: market and sector breadth by week since 2012, and the heatmap as of any past date.

Run with the desk's Python from the desk root (the server does this):
  breadth_calc.py history            weekly breadth matrix (market + ICB sectors), today's percentiles, analogues
  breadth_calc.py at YYYY-MM-DD SPAN the treemap rows (sym, sector, traded value, return over SPAN) on that date

Data: the long HOSE panel (desk.equity.cycles._panel, 2012 on, HOSE names that still trade: survivors only),
extended to the latest session with the daily price cache (rescaled at the join for split adjustments).
A name counts on a date when its 20-session average traded value is >= 1bn VND (point in time).
Context only: breadth describes the market, it is not a signal here.
"""
from __future__ import annotations

import json
import math
import sys

import numpy as np
import pandas as pd

LIQ = 1e9
SPANS = {"1w": 5, "1m": 21, "3m": 63, "6m": 126, "1y": 250}
METRICS = [
    ("a50", "% above the 50-day average"),
    ("a200", "% above the 200-day average"),
    ("r4", "median 4-week return"),
    ("hl", "% at a 52-week high minus % at a low"),
]


def _f(x, nd=4):
    try:
        x = float(x)
    except (TypeError, ValueError):
        return None
    return None if math.isnan(x) or math.isinf(x) else round(x, nd)


def panel() -> tuple[pd.DataFrame, pd.DataFrame]:
    from desk.equity import data
    from desk.equity.cycles import _panel
    C, V = _panel()
    C.index, V.index = pd.to_datetime(C.index), pd.to_datetime(V.index)
    C, V = C[~C.index.duplicated()].sort_index(), V[~V.index.duplicated()].sort_index()
    end = C.index[-1]
    addC, addV = {}, {}
    for s in C.columns:
        p = data.cache("prices", f"{s}.parquet")
        if not p.exists():
            continue
        d = pd.read_parquet(p)
        d.index = pd.to_datetime(d.index)
        d = d[~d.index.duplicated()].sort_index()
        last = C[s].last_valid_index()
        if last is None or last not in d.index or not d.loc[last, "close"]:
            continue
        k = C.loc[last, s] / d.loc[last, "close"]
        tail = d[d.index > end]
        if len(tail):
            addC[s] = tail["close"] * k
            addV[s] = tail["close"] * tail["volume"]
    if addC:
        C = pd.concat([C, pd.DataFrame(addC).reindex(columns=C.columns)])
        V = pd.concat([V, pd.DataFrame(addV).reindex(columns=V.columns)])
    return C, V


def _parts(C: pd.DataFrame, V: pd.DataFrame) -> dict:
    adv = V.rolling(20, min_periods=15).mean()
    live = (adv >= LIQ) & C.notna()
    m50 = C.rolling(50, min_periods=40).mean()
    m200 = C.rolling(200, min_periods=160).mean()
    hi = C.rolling(250, min_periods=200).max()
    lo = C.rolling(250, min_periods=200).min()
    return {"live": live, "adv": adv,
            "a50": (C > m50).where(live & m50.notna()),
            "a200": (C > m200).where(live & m200.notna()),
            "r4": (C / C.shift(20) - 1).where(live),
            "hi": (C >= hi).where(live & hi.notna()),
            "lo": (C <= lo).where(live & lo.notna())}


def _agg(P: dict, cols, days) -> dict:
    """Per metric, the cross-section value of `cols` on each of `days`."""
    sub = {k: v.loc[days, cols] for k, v in P.items()}
    return {
        "a50": sub["a50"].astype(float).mean(axis=1) * 100,
        "a200": sub["a200"].astype(float).mean(axis=1) * 100,
        "r4": sub["r4"].median(axis=1),
        "hl": (sub["hi"].astype(float).mean(axis=1) - sub["lo"].astype(float).mean(axis=1)) * 100,
        "n": sub["live"].sum(axis=1),
    }


def _states(P: dict, cols, days) -> dict:
    """Market breadth as four stacked states (% of names with both averages): above both, above the 200-day only
    (a pullback in an uptrend), above the 50-day only (a bounce in a downtrend), below both; and % at highs / lows."""
    a50, a200 = P["a50"].loc[days, cols], P["a200"].loc[days, cols]
    ok = a50.notna() & a200.notna()
    b50, b200 = a50.fillna(False).astype(bool), a200.fillna(False).astype(bool)
    den = ok.sum(axis=1).replace(0, np.nan)
    share = lambda m: (m & ok).sum(axis=1) / den * 100  # noqa: E731
    return {"s_both": share(b50 & b200), "s_200": share(~b50 & b200), "s_50": share(b50 & ~b200), "s_none": share(~b50 & ~b200),
            "hi": P["hi"].loc[days, cols].astype(float).mean(axis=1) * 100,
            "lo": P["lo"].loc[days, cols].astype(float).mean(axis=1) * 100}


def vnindex() -> pd.Series:
    from desk.equity import data
    from desk.equity.cycles import long_daily
    v = long_daily("VNINDEX")["close"]
    v.index = pd.to_datetime(v.index)
    v = v[~v.index.duplicated()].sort_index()
    p = data.cache("prices", "VNINDEX.parquet")
    if p.exists():
        d = pd.read_parquet(p)["close"]
        d.index = pd.to_datetime(d.index)
        d = d[~d.index.duplicated()].sort_index()
        v = pd.concat([v, d[d.index > v.index[-1]]])
    return v


def _pct_now(s: pd.Series) -> float | None:
    s = s.dropna()
    if len(s) < 50:
        return None
    return _f((s.iloc[:-1] < s.iloc[-1]).mean(), 3)


def history() -> dict:
    from desk.equity import data
    C, V = panel()
    P = _parts(C, V)
    days = C.index.to_series().groupby(C.index.to_period("W-FRI")).max()
    days = pd.DatetimeIndex(days.values)
    days = days[days >= pd.Timestamp("2013-01-01")]
    sec = {c: data.sector_of(c) or "Other" for c in C.columns}
    rows = []
    mk = _agg(P, list(C.columns), days)
    st = _states(P, list(C.columns), days)
    vni = vnindex()
    vw = vni.reindex(vni.index.union(days)).ffill().reindex(days)
    rows.append({"name": "Market", "market": True, **{k: [_f(x, 1 if k != "r4" else 4) for x in mk[k]] for k in mk},
                 "pct": {k: _pct_now(mk[k]) for k, _ in METRICS}})
    groups = pd.Series(sec).groupby(pd.Series(sec)).groups
    for name, cols in sorted(groups.items(), key=lambda kv: -len(kv[1])):
        if len(cols) < 4:
            continue
        a = _agg(P, list(cols), days)
        if a["n"].iloc[-1] < 3:
            continue
        rows.append({"name": name, **{k: [_f(x, 1 if k != "r4" else 4) for x in a[k]] for k in a},
                     "pct": {k: _pct_now(a[k]) for k, _ in METRICS}})
    # analogues: past weeks whose sector breadth profile (% above 50d by sector) is closest to this week's
    X = pd.DataFrame({r["name"]: r["a50"] for r in rows[1:]}, index=days).astype(float)
    now = X.iloc[-1]
    ok = X.notna().sum(axis=1) >= 0.8 * X.shape[1]
    dist = ((X.sub(now, axis=1)) ** 2).mean(axis=1, skipna=True) ** 0.5
    dist = dist[ok & (X.index <= days[-1] - pd.Timedelta(weeks=26))]
    picks = []
    for d, v in dist.sort_values().items():
        if any(abs((d - p).days) < 120 for p, _ in picks):
            continue
        picks.append((d, v))
        if len(picks) == 5:
            break

    def fwd(d, n):
        i = vni.index.searchsorted(d)
        return _f(vni.iloc[i + n] / vni.iloc[i] - 1) if i + n < len(vni) else None

    analogues = [{"date": str(d)[:10], "dist": _f(v, 1), "a50_mkt": _f(mk["a50"].loc[d], 1),
                  "vni_1m": fwd(d, 21), "vni_3m": fwd(d, 63), "vni_6m": fwd(d, 126)} for d, v in picks]
    return {"weeks": [str(d)[:10] for d in days], "rows": rows,
            "vni": [_f(x, 1) for x in vw], "states": {k: [_f(x, 1) for x in v] for k, v in st.items()},
            "metrics": [{"key": k, "name": n} for k, n in METRICS],
            "as_of": str(C.index[-1])[:10], "panel_from": str(C.index[0])[:10], "liq_bn": LIQ / 1e9,
            "analogues": analogues,
            "rule": "weekly (last session of each week) since 2013; a name counts when its 20-session traded value "
                    ">= 1bn VND; sectors by ICB; long HOSE panel extended with the price cache: HOSE names that still "
                    "trade (survivors only). pct = this week's value vs every earlier week of the same row. Analogues: "
                    "the past weeks (26+ weeks ago, 4 months apart) whose % above the 50-day average by sector was "
                    "closest to this week's, with what VNINDEX did after. Context, not a signal."}


def at(date: str, span: str) -> dict:
    from desk.equity import data
    n = SPANS.get(span, 21)
    C, V = panel()
    i = int(C.index.searchsorted(pd.Timestamp(date), side="right")) - 1
    i = max(i, n)
    d = C.index[i]
    adv = V.iloc[max(0, i - 19): i + 1].mean()
    ret = C.iloc[i] / C.iloc[i - n] - 1
    P = _parts(C.iloc[max(0, i - 260): i + 1], V.iloc[max(0, i - 260): i + 1])
    mk = _agg(P, list(C.columns), [d])
    rows = []
    for s in C.columns:
        a, r = adv.get(s), ret.get(s)
        if pd.isna(a) or a < LIQ or pd.isna(C.iloc[i][s]):
            continue
        rows.append({"sym": s, "sector": data.sector_of(s) or "Other", "adv": _f(a / 1e9, 2), "ret": _f(r)})
    return {"date": str(d)[:10], "span": span, "rows": rows,
            "market": {k: _f(v.iloc[0], 3 if k == "r4" else 1) for k, v in mk.items()},
            "rule": "liquid HOSE names that still trade (survivors only) on that date; size = 20-session traded value; "
                    "colour = return over the span to that date"}


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "history"
    out = history() if cmd == "history" else at(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else "1m")
    json.dump(out, sys.stdout, allow_nan=False)
