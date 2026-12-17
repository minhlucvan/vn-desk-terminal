#!/usr/bin/env bash
# Refresh the fixture JSON the terminal reads until the desk API (desk/api/http.py) exists.
# Read-only invest commands only: each file is the command's own --json output, unchanged.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=public/fixtures
ROOT="$(cd ../.. && pwd)"
INV="$ROOT/.venv/bin/invest"
mkdir -p "$OUT"
snap() { # name, then the invest arguments
  local name=$1; shift
  (cd "$ROOT" && "$INV" --json "$@") > "$OUT/$name.json.tmp" && mv "$OUT/$name.json.tmp" "$OUT/$name.json"
  echo "  $name  <- invest $*"
}
snap book book
snap rank rank
snap deals deals watch
snap gauge risk gauge
snap calendar calendar --days 30
snap agenda agenda --loop ops
snap health health
# Tickers for the command line (listed stocks only).
"$ROOT/.venv/bin/python" - "$ROOT/state/equity/cache/listing.json" "$OUT/tickers.json" <<'PY'
import json, sys
rows = json.load(open(sys.argv[1]))
out = [{"s": r["symbol"], "b": r.get("board"), "n": r.get("name")} for r in rows if r.get("type") == "STOCK"]
json.dump(out, open(sys.argv[2], "w"), ensure_ascii=False)
print(f"  tickers  <- listing cache ({len(out)} stocks)")
PY
date -u +"%Y-%m-%dT%H:%M:%SZ" > "$OUT/_snapshot_at.txt"
