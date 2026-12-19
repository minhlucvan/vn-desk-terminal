"""The screens the demo crawler visits (the demo catalogue: web/src/demo/policy.json hides the rest)."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
POLICY = json.loads((ROOT / "web/src/demo/policy.json").read_text())
CAT = (ROOT / "web/src/nav/catalog.ts").read_text()
TICKERS = ["FPT", "MBB", "VCB", "TCB", "HPG", "MWG", "VNM", "GAS", "SSI", "VIC", "PNJ", "REE"]
COM = ["BRD"] + re.findall(r"code: '([A-Z]+)', name:", CAT.split("COMMODITY_TABS")[1].split("]")[0])

urls = []
for code, fns in re.findall(r"\{ code: '([A-Z]+)', name: '[^']+', group: '\w+', fns: f\('([^']+)'\) \}", CAT):
    if code in POLICY["hide_areas"] or code == "ASK":
        continue
    for fn in [p.split(":")[0] for p in fns.split(";")]:
        if f"{code} {fn}" not in POLICY["hide_fns"]:
            urls.append(f"/{code}/{fn}")
eq = re.search(r"code: 'EQ',.*?fns: f\('([^']+)'\)", CAT, re.S).group(1)
for sym in TICKERS:
    for fn in [p.split(":")[0] for p in eq.split(";")]:
        if f"EQ {fn}" not in POLICY["hide_fns"]:
            urls.append(f"/EQ/{fn}/{sym}")
urls += [f"/COM/{c}" for c in COM]
print("\n".join(urls))
