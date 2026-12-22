"""Build the public demo: fill chart ranges, build the web app in demo mode, add the snapshot, scan for leaks.

    python3 scripts/demo/build.py SNAPSHOT_DIR [--api http://127.0.0.1:8766]

SNAPSHOT_DIR is what scripts/demo/crawl.sh recorded through a server started with DEMO_RECORD_DIR. The output is
web/dist-demo/, a static site (vercel.json included). Nothing here is committed: the snapshot is desk data.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WEB = ROOT / "web"
OUT = WEB / "dist-demo"
DESK = ROOT.parent / "vn30f-desk"

ap = argparse.ArgumentParser()
ap.add_argument("snap")
ap.add_argument("--api", default="http://127.0.0.1:8766")
ap.add_argument("--skip-ranges", action="store_true")
a = ap.parse_args()
snap = Path(a.snap)

# 1. Chart ranges the crawler did not click (1Y / 3Y / 10Y): ask the recording server, which saves them.
if not a.skip_ranges:
    series = {m.group(1) for f in snap.glob("series_*.json") if (m := re.match(r"series_(.+)~days_\d+$", f.stem))}
    bars = {m.group(1) for f in snap.glob("bars_*.json") if (m := re.match(r"bars_(.+)~days_\d+$", f.stem))}
    calls = [f"/api/series/{s}?days={d}" for s in series for d in (365, 370, 1100, 3700)]
    calls += [f"/api/bars/{s}?days={d}" for s in bars for d in (250, 260, 520, 753, 2534)]
    for c in calls:
        try:
            urllib.request.urlopen(a.api + c, timeout=60).read()
        except Exception as e:  # noqa: BLE001 - a missing range just shows "not in the snapshot"
            print("  range skipped", c, e)
    print(f"ranges: {len(series)} series, {len(bars)} price histories")

# 2. Build.
date = dt.date.today().isoformat()
env = {**__import__("os").environ, "VITE_DEMO": "1", "VITE_DEMO_DATE": date}
keep = OUT / ".vercel"
saved = WEB / ".vercel-demo-link"
if keep.is_dir():
    shutil.rmtree(saved, ignore_errors=True)
    shutil.copytree(keep, saved)
subprocess.run(["npx", "vite", "build", "--outDir", str(OUT), "--emptyOutDir"], cwd=WEB, env=env, check=True)
if saved.is_dir():  # keep the Vercel project link across builds (deploy: cd web/dist-demo && npx vercel deploy --prod)
    shutil.copytree(saved, keep, dirs_exist_ok=True)

# 3. Assemble: drop local fixtures (they hold the book), add the snapshot and the static-site config.
for f in (OUT / "fixtures").glob("*"):
    if f.name != "tickers.json":
        f.unlink()
shutil.copytree(snap, OUT / "demo", dirs_exist_ok=True)
(OUT / "vercel.json").write_text(json.dumps({
    "cleanUrls": False,
    "rewrites": [{"source": "/((?!assets/|demo/|fixtures/|favicon).*)", "destination": "/index.html"}],
    "headers": [{"source": "/demo/(.*)", "headers": [{"key": "Cache-Control", "value": "public, max-age=3600"}]}],
}, indent=2))

# 3a. Chats for ASK: the recorded conversations, replayed by web/src/demo/demo.ts as a live stream. Errored ones and
# chats with no answer stay out. Files: chats.json (the list) and chats_ID.json, the demoKey() names of /api/chats[/ID].
CHATS = ROOT / "server" / "data" / "chats"
policy0 = json.loads((WEB / "src/demo/policy.json").read_text())
listing = []
for f in sorted(CHATS.glob("*.json")):
    c = json.loads(f.read_text())
    ans = [p for t in c.get("turns", []) if t.get("role") == "assistant" for p in t.get("parts", [])]
    if any(p.get("kind") == "error" for p in ans) or not any(p.get("kind") == "text" and p.get("text") for p in ans):
        continue
    c = {k: c.get(k) for k in ("id", "title", "engine", "created", "updated", "turns")}
    c["turns"] = [{**t, "parts": [p for p in t.get("parts", []) if p.get("kind") != "error"]} for t in c["turns"]]
    (OUT / "demo" / f"chats_{c['id']}.json").parent.mkdir(parents=True, exist_ok=True)
    txt = re.sub(r"(/Users|/home)/[^/\"]+/(?:[^/\"]+/)*?(vn30f-desk|vn-desk-terminal)/", "", json.dumps(c, ensure_ascii=False, separators=(",", ":")))
    (OUT / "demo" / f"chats_{c['id']}.json").write_text(txt)   # tool steps name repo files, not this machine's paths
    listing.append({"id": c["id"], "title": c["title"], "engine": c.get("engine"), "created": c.get("created"),
                    "updated": c.get("updated"), "questions": sum(1 for t in c["turns"] if t.get("role") == "user"),
                    "q": next((p.get("text") for t in c["turns"] if t.get("role") == "user" for p in t.get("parts", []) if p.get("text")), c["title"])})
(OUT / "demo" / "chats.json").write_text(json.dumps(sorted(listing, key=lambda r: r.get("updated") or "", reverse=True),
                                                   ensure_ascii=False, separators=(",", ":")))
print(f"chats: {len(listing)} exported for the ASK replay")

# 3b. Sanitize the snapshot: strip whatever marks the desk's own book or deals (held flags, deal roles, thesis ids,
# deal catalysts) and local file paths. Market data and study verdicts stay.
TID = re.compile(r"\bT-\d{8}-[A-Z0-9]+\b")
DROP_KEYS = {"thesis", "thesis_id", "deal", "deal_id", "doc_path", "local_path", "in_book", "is_held", "my_book"}


def _bad_item(x) -> bool:
    if isinstance(x, dict):
        if x.get("kind") in ("deal", "deal-catalyst", "hedge", "order") or str(x.get("source", "")).startswith("thesis"):
            return True
    return bool(TID.search(json.dumps(x, ensure_ascii=False))) and not isinstance(x, (dict, list)) or (
        isinstance(x, dict) and any(isinstance(v, str) and TID.search(v) for v in x.values()))


def clean(x):
    if isinstance(x, dict):
        out = {}
        for k, v in x.items():
            if k in DROP_KEYS or (k == "held" and isinstance(v, bool)) or (k == "role" and v in ("held", "deal")):
                continue
            if isinstance(v, str) and (v.startswith("/Users/") or v.startswith("/home/")):
                continue
            if isinstance(v, str) and TID.search(v):
                continue
            out[k] = clean(v)
        return out
    if isinstance(x, list):
        return [clean(v) for v in x if not _bad_item(v)]
    return x


OPEN = bool(policy0.get("open_book"))   # operator 2026-12-22: the paper book is shown; only paths, emails, secrets go


def clean_open(x):
    if isinstance(x, dict):
        return {k: clean_open(v) for k, v in x.items()
                if not (isinstance(v, str) and (v.startswith("/Users/") or v.startswith("/home/")))}
    if isinstance(x, list):
        return [clean_open(v) for v in x]
    return x


for f in (OUT / "demo").glob("*.json"):
    f.write_text(json.dumps((clean_open if OPEN else clean)(json.loads(f.read_text())), ensure_ascii=False, separators=(",", ":")))

# 4. Leak scan: policy-denied files, the book's words, held names next to holding words, local paths, emails.
policy = json.loads((WEB / "src/demo/policy.json").read_text())
held: set[str] = set()
ids: set[str] = set()
try:
    if OPEN:
        raise StopIteration
    inv = [str(DESK / ".venv/bin/invest"), "--json"]
    book = json.loads(subprocess.run(inv + ["book"], cwd=DESK, capture_output=True, text=True, check=True).stdout)
    held = {p.get("symbol") for p in (book.get("positions") or book.get("holdings") or []) if p.get("symbol")}
    th = json.loads(subprocess.run(inv + ["thesis", "list"], cwd=DESK, capture_output=True, text=True, check=True).stdout)
    rows = th if isinstance(th, list) else th.get("theses", [])
    ids = {r.get("id") for r in rows if r.get("id")}
except StopIteration:
    pass
except Exception as e:  # noqa: BLE001
    sys.exit(f"leak scan needs the desk's book and thesis list: {e}")
print(f"leak scan: {len(held)} held names, {len(ids)} thesis ids")

bad_words = re.compile(r'"(nav|nav_raw|free_cash|qty|avg_cost|cost_basis|unrealised|unrealized|positions|holdings|'
                       r'is_held|in_book|book_weight|my_book)"\s*:', re.I)
patterns = [(re.compile(r"/Users/|/home/|\\\\Users\\\\"), "local path"), (re.compile(r"[\w.+-]+@(gmail|yahoo|outlook)\.\w+"), "email"),
            (re.compile(r'"tier"\s*:\s*"held"'), "held tier"), (re.compile(r'"role"\s*:\s*"(held|deal)"'), "deal role"),
            (re.compile(r'"held"\s*:\s*(true|false)'), "held flag"), (re.compile(r'"status"\s*:\s*"(executed|watching)"'), "deal status")]
secrets = [(re.compile(r"sk-ant-[A-Za-z0-9_-]{10,}|ANTHROPIC_API_KEY\s*[=:]\s*\S+|\b(api[_-]?key|token|password)\"?\s*[:=]\s*\"[^\"]{8,}"), "secret"),
           (re.compile(r"luk\.mink|minhlucvan@"), "operator identity")]
if OPEN:
    patterns = patterns[:2] + secrets
    bad_words = re.compile(r"$^")
if ids and not OPEN:
    patterns.append((re.compile("|".join(re.escape(i) for i in sorted(ids))), "thesis id"))
if not OPEN:
    patterns.append((re.compile(r"\bT-\d{8}-[A-Z0-9]+\b"), "thesis-like id"))
hits = []
for f in sorted(OUT.rglob("*")):
    if not f.is_file() or f.suffix not in (".json", ".js", ".html", ".txt"):
        continue
    s = f.read_text(errors="ignore")
    rel = f.relative_to(OUT)
    if f.parent.name == "demo":
        name = f.stem.split("~")[0]
        if name.startswith("src_"):
            src = name[4:]
            if src in policy["deny_sources"] or any(src.startswith(p) for p in policy["deny_source_prefixes"]):
                hits.append((rel, "denied source"))
    if f.suffix == ".json":
        for m in bad_words.finditer(s):
            hits.append((rel, f"book field {m.group(1)}"))
    for rx, why in patterns:
        for m in rx.finditer(s):
            hits.append((rel, f"{why}: {s[max(0, m.start()-60):m.end()+40]!r}"))
seen = set()
for h in hits:
    if h not in seen:
        seen.add(h)
        print("  LEAK?", *h)
size = sum(f.stat().st_size for f in OUT.rglob("*") if f.is_file()) / 1e6
print(f"{OUT}: {sum(1 for _ in (OUT / 'demo').glob('*.json'))} snapshot files, {size:.1f} MB; {len(seen)} findings")
sys.exit(1 if seen else 0)
