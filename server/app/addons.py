"""Add-on frameworks for special names (EQ CHN): which add-ons apply to a symbol, and the Vingroup panel.

The desk keeps one vault note per add-on in `knowledge/frameworks/*.md`; its frontmatter says where it applies
(`applies_to.symbols|sectors`) and `desk/equity/addons.py` `for_symbol()` resolves a symbol (by symbol first, then by
its ICB level-2 sector). Operator 2026-12-20: "đặc thù chỉ là addon trên nền framework có sẵn (không để chi tiết mất
tổng quan)": the terminal shows an add-on beside the common company page, never instead of it.

Read-only. `for_symbol` runs in the desk's own Python (it reads the notes and the listing cache, nothing else). The
Vingroup panel reads:
- note excerpts (tables, bullets, paragraphs) from `knowledge/frameworks/Vingroup.md`, `VIC Valuation.md` and
  `VIC Risks.md`, each with the note's date: hand-written numbers, labelled as such, never recomputed here;
- `invest cashflow VHM|VIC` through the source registry (`eq.fa.cashflow`, shared cache);
- the VIC income lines from the fundamentals cache (`state/equity/cache/fundamentals/VIC.json`), unit-converted;
- the playbook row from `desk/equity/playbooks.yml` and the forward-log hypothesis frontmatter.
Two figures are formed here and labelled so: VIC's net new loans = loans drawn + loans repaid (two cache lines), and
the "VHM CFO negative two quarters" kill KPI (a sign check on the last two cached quarters).
"""
from __future__ import annotations

import asyncio
import json
import re
import time
from pathlib import Path

import yaml
from fastapi import APIRouter, HTTPException

from . import registry, runner

router = APIRouter()

_SYM = re.compile(r"^[A-Z0-9]{2,6}$")
_DATE = re.compile(r"\d{4}-\d{2}-\d{2}")
_TTL = 600
_mem: dict[str, tuple[float, dict]] = {}

# Add-ons the terminal draws as a full panel (the others get a link to their note).
PANELS = {"vingroup"}


def _fw_dir() -> Path:
    return runner.DESK_ROOT / "knowledge" / "frameworks"


def _meta(source: str, cmd: str, stamp: float, ttl: int = _TTL) -> dict:
    return {"source": source, "cmd": cmd, "computed_at": stamp, "age_s": round(time.time() - stamp), "ttl": ttl,
            "stale": False, "refreshing": False}


# ---- markdown helpers (server side, so the page gets rows, not markdown to parse)
def _front(text: str) -> dict:
    if not text.startswith("---"):
        return {}
    try:
        return yaml.safe_load(text.split("---", 2)[1]) or {}
    except (yaml.YAMLError, IndexError):
        return {}


def _section(md: str, prefix: str) -> tuple[str, str] | None:
    """(heading, body) of the first heading (any level) starting with `prefix`; the body runs to the next heading of
    the same or a higher level."""
    lines = md.split("\n")
    for i, line in enumerate(lines):
        m = re.match(r"^(#{1,6})\s+(.*)$", line)
        if m and m.group(2).strip().lower().startswith(prefix.lower()):
            level, body = len(m.group(1)), []
            for nxt in lines[i + 1:]:
                n = re.match(r"^(#{1,6})\s", nxt)
                if (n and len(n.group(1)) <= level) or nxt.strip() == "<!-- auto:start -->":
                    break
                body.append(nxt)
            return m.group(2).strip(), "\n".join(body).strip()
    return None


def _cells(line: str) -> list[str]:
    return [c.strip() for c in line.strip().strip("|").split("|")]


def _table(body: str) -> dict | None:
    rows = [ln for ln in body.split("\n") if ln.strip().startswith("|")]
    if len(rows) < 2:
        return None
    head = _cells(rows[0])
    data = [_cells(r) for r in rows[1:] if not re.match(r"^\|?\s*:?-{2,}", r.strip())]
    return {"header": head, "rows": data}


def _bullets(body: str) -> list[str]:
    out: list[str] = []
    for ln in body.split("\n"):
        if re.match(r"^(-|\d+\.)\s", ln):
            out.append(re.sub(r"^(-|\d+\.)\s+", "", ln).strip())
        elif out and ln.startswith("  ") and ln.strip():
            out[-1] += " " + ln.strip()
    return out


def _paras(body: str) -> list[str]:
    """Plain paragraphs (no tables, bullets or quotes), joined lines."""
    out, cur = [], []
    for ln in body.split("\n") + [""]:
        s = ln.strip()
        if not s or s.startswith(("|", "- ", ">", "#")) or re.match(r"^\d+\.\s", s):
            if cur:
                out.append(" ".join(cur))
                cur = []
            continue
        cur.append(s)
    return out


def _date_in(s: str, default: str = "") -> str:
    m = _DATE.search(s or "")
    return m.group(0) if m else default


def _read(rel: str) -> tuple[str, float]:
    p = runner.DESK_ROOT / rel
    if not p.is_file():
        raise HTTPException(404, f"{rel}: not found")
    return p.read_text(), p.stat().st_mtime


# ---- which add-ons apply
async def _for_symbol(sym: str) -> dict:
    py = runner.DESK_ROOT / ".venv" / "bin" / "python"
    if not py.exists():
        raise HTTPException(503, f"no desk Python at {py}")
    code = ("import json,sys\nfrom desk.equity import addons, data\ns=sys.argv[1]\n"
            "sec=data.sector_of(s)\nprint(json.dumps({'sector': sec, 'addons': addons.for_symbol(s, sec)}))")
    p = await asyncio.create_subprocess_exec(str(py), "-c", code, sym, cwd=str(runner.DESK_ROOT),
                                             stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE)
    out, err = await asyncio.wait_for(p.communicate(), timeout=60)
    if p.returncode != 0:
        raise HTTPException(502, f"addons.for_symbol failed: {err.decode()[-300:]}")
    return json.loads(out)


@router.get("/api/addons/{sym}")
async def addons_for(sym: str) -> dict:
    sym = sym.upper()
    if not _SYM.match(sym):
        raise HTTPException(400, "bad symbol")
    hit = _mem.get("for:" + sym)
    if hit and time.time() - hit[0] < _TTL:
        stamp, data = hit
    else:
        data, stamp = await _for_symbol(sym), time.time()
        for a in data["addons"]:
            a["panel"] = a["id"] in PANELS
        data["symbol"] = sym
        _mem["for:" + sym] = (stamp, data)
    return {"data": data, "meta": _meta("addons", f"addons.for_symbol({sym}) over knowledge/frameworks/*.md", stamp)}


# ---- the Vingroup panel
def _q(r: dict) -> str:
    return f"{r.get('yearReport')}Q{r.get('lengthReport')}"


def _profit() -> dict:
    f = runner.DESK_ROOT / "state" / "equity" / "cache" / "fundamentals" / "VIC.json"
    mf = f.with_name("VIC_metrics.json")
    if not f.exists():
        return {"error": "no fundamentals cache for VIC"}
    d = json.loads(f.read_text())
    lab = (json.loads(mf.read_text()) if mf.exists() else {}).get("income_statement", {})
    codes = ["isa3", "isa5", "isa6", "isa7", "isa14", "isa11", "isa20"]
    inc = d.get("income_statement") or {}
    qs = (inc.get("quarters") or [])[-8:]
    ys = (inc.get("years") or [])[-3:]
    cols = [str(r.get("yearReport")) for r in ys] + [_q(r) for r in qs]

    def v(r: dict, c: str):
        x = r.get(c)
        return None if x is None else round(x / 1e12, 1)

    rows = [{"code": c, "label": lab.get(c, c), "values": [v(r, c) for r in ys + qs]} for c in codes]
    return {"unit": "VND tn", "columns": cols, "n_years": len(ys), "rows": rows, "as_of": d.get("as_of"),
            "source": d.get("source"), "cmd": "fundamentals cache VIC.json (Vietcap IQ)"}


async def _cashflow(sym: str) -> dict:
    src = registry.load().get("eq.fa.cashflow")
    if not src:
        raise HTTPException(500, "source eq.fa.cashflow missing")
    env = await runner.get(src, {"symbol": sym})
    return {"structure": env["data"].get("structure") or {}, "meta": env["meta"]}


def _bridge_q(vhm: dict, vic: dict) -> dict:
    hq, iq = vhm["structure"].get("quarters") or {}, vic["structure"].get("quarters") or {}
    qs = sorted(set((hq.get("CFO") or {}).keys()) | set((iq.get("CFO") or {}).keys()))

    def line(src: dict, key: str) -> list:
        s = src.get(key) or {}
        return [None if s.get(q) is None else round(s[q] / 1000, 1) for q in qs]

    drawn, repaid = line(iq, "loans drawn"), line(iq, "loans repaid")
    net = [None if a is None or b is None else round(a + b, 1) for a, b in zip(drawn, repaid)]
    rows = [
        {"label": "VHM CFO (presale cash in)", "values": line(hq, "CFO"), "kind": "cache"},
        {"label": "VIC consolidated CFO", "values": line(iq, "CFO"), "kind": "cache"},
        {"label": "VIC capex", "values": line(iq, "capex"), "kind": "cache"},
        {"label": "VIC loans drawn", "values": drawn, "kind": "cache"},
        {"label": "VIC loans repaid", "values": repaid, "kind": "cache"},
        {"label": "VIC net new loans (the plug)", "values": net, "kind": "sum",
         "note": "loans drawn + loans repaid, summed by the terminal"},
        {"label": "VHM dividends paid", "values": line(hq, "dividends paid"), "kind": "cache"},
        {"label": "VHM CFI (cash deployed)", "values": line(hq, "CFI"), "kind": "cache"},
    ]
    return {"unit": "VND tn", "quarters": qs, "rows": rows,
            "cmd": f"{vhm['meta']['cmd']} · {vic['meta']['cmd']}", "computed_at": min(vhm["meta"]["computed_at"],
                                                                                    vic["meta"]["computed_at"])}


def _kpis(bullets: list[str], bq: dict) -> list[dict]:
    """Each kill KPI from the note; the VHM CFO one is also checked on the cache (sign of the last two quarters)."""
    out = []
    cfo = next((r["values"] for r in bq["rows"] if r["label"].startswith("VHM CFO")), [])
    last2 = [(q, v) for q, v in zip(bq["quarters"], cfo) if v is not None][-2:]
    for b in bullets:
        k = {"text": b, "status": "note", "check": None}
        if "VHM CFO" in b and len(last2) == 2:
            lit = all(v < 0 for _, v in last2)
            k["status"] = "lit" if lit else "clear"
            k["check"] = "; ".join(f"{q} {v:+,.1f}tn" for q, v in last2) + " (invest cashflow VHM)"
        out.append(k)
    return out


def _playbook(pid: str) -> dict:
    try:
        doc = yaml.safe_load((runner.DESK_ROOT / "desk" / "equity" / "playbooks.yml").read_text()) or {}
    except (OSError, yaml.YAMLError):
        return {"id": pid, "error": "playbooks.yml not readable"}
    pb = (doc.get("playbooks") or doc).get(pid) or {}
    return {"id": pid, "name": pb.get("name"), "status": pb.get("status"), "horizon": pb.get("horizon"),
            "instrument": pb.get("instrument"), "contracts": pb.get("contracts")}


def _hypothesis(prefix: str) -> dict | None:
    d = runner.DESK_ROOT / "knowledge" / "hypotheses"
    hits = sorted(d.glob(prefix + "*.md")) if d.is_dir() else []
    if not hits:
        return None
    t = hits[0].read_text()
    f = _front(t)
    title = next((ln[2:].strip() for ln in t.split("\n") if ln.startswith("# ")), hits[0].stem)
    return {"id": f.get("id") or hits[0].stem, "status": f.get("status"), "date": str(f.get("date") or ""),
            "title": title, "path": f"hypotheses/{hits[0].name}"}


@router.get("/api/addons/panel/vingroup")
async def vingroup_panel() -> dict:
    hit = _mem.get("panel:vingroup")
    if hit and time.time() - hit[0] < _TTL:
        stamp, data = hit
        return {"data": data, "meta": _meta("addons-vingroup", data["cmd"], stamp)}

    fw, _ = _read("knowledge/frameworks/Vingroup.md")
    val, _ = _read("knowledge/companies/VIC/VIC Valuation.md")
    risks, _ = _read("knowledge/companies/VIC/VIC Risks.md")
    front = _front(fw)
    updated = str(front.get("updated") or "")
    note = {"path": "frameworks/Vingroup.md", "version": str(front.get("version") or "?"), "updated": updated}

    gm = _section(fw, "The group map")
    yb = _section(fw, "The yearly intra-group cash bridge")
    nd = _section(fw, "The SOTP inputs")
    kk = _section(fw, "Kill KPIs")
    ctx = _section(fw, "The desk's context")
    sotp = _section(val, "Add-on: Vingroup — sum of the parts")
    wt = _section(risks, "Add-on: Vingroup — too big to fail")

    vhm, vic = await asyncio.gather(_cashflow("VHM"), _cashflow("VIC"))
    bq = _bridge_q(vhm, vic)

    weight = next((p for p in _paras(wt[1]) if p.startswith("**Weight.**")), None) if wt else None
    chain_para = next((p for p in _paras(wt[1]) if p.startswith("**The desk's risk chain.**")), None) if wt else None
    playbook_para = next((b for b in _bullets(ctx[1]) if "playbook answer" in b.lower()), None) if ctx else None
    sotp_paras = _paras(sotp[1]) if sotp else []

    data = {
        "note": note,
        "group_map": {"heading": gm[0] if gm else None, "table": _table(gm[1]) if gm else None,
                      "date": updated, "from": "knowledge/frameworks/Vingroup.md"},
        "bridge_years": {"heading": yb[0] if yb else None, "table": _table(yb[1]) if yb else None,
                         "notes": _paras(yb[1]) if yb else [], "date": updated,
                         "from": "knowledge/frameworks/Vingroup.md"},
        "bridge_quarters": bq,
        "profit": _profit(),
        "sotp": {"heading": sotp[0] if sotp else None, "date": _date_in(sotp[0] if sotp else "", updated),
                 "table": _table(sotp[1]) if sotp else None,
                 "basis": next((p for p in sotp_paras if p.startswith("_")), None),
                 "implies": next((p for p in sotp_paras if p.startswith("**What the price implies")), None),
                 "inputs_heading": nd[0] if nd else None,
                 "inputs": _bullets(nd[1]) if nd else [], "inputs_text": _paras(nd[1]) if nd else [],
                 "from": "knowledge/companies/VIC/VIC Valuation.md · knowledge/frameworks/Vingroup.md"},
        "kpis": {"items": _kpis(_bullets(kk[1]) if kk else [], bq), "date": updated,
                 "from": "knowledge/frameworks/Vingroup.md"},
        "playbook": {**_playbook("PB-fut-group-shock"), "answer": playbook_para, "date": updated,
                     "hypothesis": _hypothesis("H-20261220-vingroup")},
        "weight": {"text": weight, "chain_text": chain_para, "date": _date_in(wt[0] if wt else "", updated),
                   "from": "knowledge/companies/VIC/VIC Risks.md"},
        "cmd": "vault frameworks/Vingroup.md + VIC Valuation|Risks, invest cashflow VHM|VIC, fundamentals cache VIC",
    }
    stamp = time.time()
    _mem["panel:vingroup"] = (stamp, data)
    return {"data": data, "meta": _meta("addons-vingroup", data["cmd"], stamp)}
