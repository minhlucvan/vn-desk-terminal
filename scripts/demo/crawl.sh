#!/usr/bin/env bash
# Visit every demo screen in headless Chrome against a recording API server, so each allowed answer is written to
# DEMO_RECORD_DIR (server/app/demo_record.py). Usage: crawl.sh URLS_FILE [BASE] [PARALLEL]
set -uo pipefail
URLS=$1; BASE=${2:-http://127.0.0.1:5182}; PAR=${3:-4}
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
visit() {
  local d; d=$(mktemp -d)
  perl -e 'alarm shift; exec @ARGV' ${TMO:-150} "$CHROME" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --window-size=1600,950 --virtual-time-budget=${VTB:-30000} \
    --user-data-dir="$d" --dump-dom "$2$1" > /dev/null 2>&1
  echo "  $1 ($?)"; rm -rf "$d"
}
export -f visit; export CHROME VTB TMO
xargs -P "$PAR" -I{} bash -c 'visit "$@"' _ {} "$BASE" < "$URLS"
