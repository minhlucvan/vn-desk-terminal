# Developing the VN Desk terminal

A keyboard-driven, terminal-style web app over the VN paper investment desk (repo `~/Documents/vn30f-desk`, CLI `invest`).
The design of record is `vn30f-desk/docs/product/DESIGN_DASHBOARD_UI.md` plus its canvas.

**PAPER ONLY and read-only.** There is no order path anywhere:
- The server runs only the `invest` commands declared in `server/sources/*.yml`. It refuses any entry whose words write, order, record or fetch.
- Each command's code path was checked by hand to read only; the checks are noted per source.
- The command line refuses trade verbs.
- The assistant has no tool that writes.

The server writes only one thing: the terminal's own saved reports in `server/data/reports/`.

## Run

```bash
cd server && uv sync && uv run uvicorn app.main:app --host 127.0.0.1 --port 8765 --reload --reload-dir app
```
```bash
cd web && npm install && npm run dev     # http://127.0.0.1:5181 (proxies /api to :8765)
```

- **Desk location:** set `DESK_ROOT` if the desk repo is not at `~/Documents/vn30f-desk`.
- **Ask** has two engines, switched on the page. **Claude Code** (default when `claude` is on the PATH) runs your local CLI headless (`claude -p`, stream-json) on its own sign-in: run `claude auth login` once in a terminal. **API** needs an Anthropic credential where the server runs (`ant auth login`, or `ANTHROPIC_API_KEY`). Without either, Ask says so and the rest works.
- **Tests:** `cd server && uv run pytest -q` (registry, read-only checks) and `cd web && npm test` (command parser).

## Layout

| Path | What |
|---|---|
| `server/app/registry.py` | Sources: name → `invest --json` args with typed, validated params; write words refused at load. |
| `server/app/runner.py` | Runs a source with a per-source cache: a stale result is served at once while it refreshes in the background. |
| `server/app/main.py` | `/api/src/{name}`, `/api/bars/{SYM}` (price cache), `/api/market-board` (last close and 1d/1w/1m change), `/api/vault/...` (knowledge notes), `/api/reports`, `/api/ask`. Binds to 127.0.0.1. |
| `server/app/ask.py` | The assistant on the API engine: a Messages API tool loop (Claude Opus 5.5, server-side refusal fallback on). Tools `get_source`, `read_vault`, `show_widget`, `render_ui`. |
| `server/app/ask_cc.py` | The assistant on the Claude Code engine: one resumable `claude -p` session per conversation, no user or project settings, built-in tools limited to Read/Grep/Glob (the desk repo) and WebSearch, `--permission-mode dontAsk`. |
| `server/app/mcp_desk.py` | The desk tools as a stdio MCP server for that CLI (MIT `mcp` SDK); each tool calls back this API, so they share its cache and checks. |
| `server/app/chats.py` | Saved ASK chats (`server/data/chats/`, not in git): recorded from the answer stream, listed and reopened in the chat sidebar (`/ASK/CHAT?c=ID`); a reopened Claude Code chat resumes its session. |
| `server/app/genui.py` | Generative UI: the block catalogue (stats, table, chart, note, widget, links, row). Every figure is a binding `{src, params, path}` to a desk source, checked and resolved here; the page renders it from the source (`web/src/features/genui.tsx`). Views can be saved to reports. |
| `server/sources/*.yml` | One file per area, with the read-only check noted. |
| `web/src/shell/` | Rail, command line, function bar, status line, alerts drawer (`A`), ⌘K palette. |
| `web/src/areas/<area>/` | Each area's widgets and screens (12 × 6 grids). |
| `web/src/features/` | Ask (chat with live widgets, "+ report") and Reports (saved widget lists, print to PDF). |
| `web/src/widgets/` | Frame (source + as-of on every widget), charts (lightweight-charts, ECharts), core widgets, registry. |
| `docs/BUILDING_AN_AREA.md` (this folder) | How to add a screen or a source. |

## Licences

- shadcn-admin components (MIT): see `web/NOTICE`.
- lightweight-charts (Apache-2.0; its attribution logo shows on price charts) and ECharts (Apache-2.0).
- react-markdown and remark-gfm (MIT).

## The public demo

`https://vn-desk-terminal.vercel.app` is a static build of the terminal over a recorded snapshot, with no server and
no desk. `web/src/demo/policy.json` says what it hides and which API calls are never recorded. Since 2026-12-22 it
has `open_book: true`: the paper book, deals, theses and research are shown, and the build's leak scan checks only for
local paths, emails and secrets. ASK replays the recorded chats in `server/data/chats/` (exported by `build.py`,
streamed by `web/src/demo/demo.ts`: the question is matched to the closest recorded one). README screenshots:
`node scripts/demo/shots.mjs` (English UI, 2000x1250, from the live app on 5181). To refresh it:

```bash
cd server && DEMO_RECORD_DIR=/tmp/demo-rec uv run uvicorn app.main:app --port 8766        # recording API
cd web && TERMINAL_PORT=5182 API_URL=http://127.0.0.1:8766 npx vite --bypass-lock         # a web app on it
python3 scripts/demo/urls.py > /tmp/urls.txt && scripts/demo/crawl.sh /tmp/urls.txt        # visit every demo screen
python3 scripts/demo/build.py /tmp/demo-rec    # ranges, build, sanitize, leak scan (exits 1 on any finding)
cd web/dist-demo && npx vercel deploy --prod
```

The snapshot is desk data and is never committed.
