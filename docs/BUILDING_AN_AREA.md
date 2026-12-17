# Building an area of the terminal

The terminal (`web/`) shows the VN paper investment desk (repo `~/Documents/vn30f-desk`, CLI `invest`).
The design of record is `~/Documents/vn30f-desk/docs/product/DESIGN_DASHBOARD_UI.md`:
- §4 lists every screen, its panes, and the `invest` command behind each;
- §5 covers widgets; §8 the theme tokens.

**PAPER ONLY and read-only.** There is no order path. Do not add any of these anywhere: an order, buy, sell or trade button, form, link or control.

## How data flows

1. `server/sources/<area>.yml` declares *sources*. A source is a read-only `invest --json …` command with typed params (see `server/sources/core.yml` and `server/app/registry.py`).
   - Name sources `<area>.<thing>`, e.g. `liq.map`.
   - The server re-reads the YAML on every call, so a new source works at once on the running server, http://127.0.0.1:8765. There is no restart.
2. The web asks for one source with `useSource<T>('liq.map', params)` (`web/src/data/api.ts`). It gets `{ data, meta }`.
3. Widgets show `data` as given. Formatting only: **never compute a price, EV, P&L or statistic in the web**. Rule 1 of the desk: libraries own numbers.

Test a source with:
```bash
curl -s '127.0.0.1:8765/api/src/liq.map' | python3 -m json.tool | head -80
```
Slow commands (more than 30 s) get a larger `timeout` and `ttl`.

## Checking that a command is read-only (required for every source you add)

Before declaring a command:
1. Read its code path in `~/Documents/vn30f-desk/desk/equity/cli.py` and the module it calls.
2. It must not write files, append to jsonl logs, place orders, record anything, or fetch the web.
   - Many commands have a read sub-command (`show`, `board`, `list`) and a write one (`record`, `build`, `study`, `scan`). Use only the read one.
   - `registry.FORBIDDEN_WORDS` refuses the obvious write words at load. The code check is still yours.
3. If the only way to get a number is a write or web command, don't add it. Show "not available yet: <why>" in that pane and list it in your report.

Never run a write command, not even "to see the shape". The desk's live loops depend on those files.

## Your files: own only these

- `web/src/areas/<area>/`: `index.tsx` exports `widgets: WidgetEntry[]` and `screens: Record<string, Screen>`. Add as many `.tsx` files as you like in this folder.
- `server/sources/<area>.yml`.

Do **not** edit these shared files. Other agents are working in parallel and need them stable:
- `web/src/widgets/frame.tsx`
- `web/src/widgets/charts.tsx`
- `web/src/data/api.ts`
- `web/src/screens/*`
- `web/src/shell/*`
- `web/src/nav/*`
- `web/src/areas/index.ts`
- `server/app/*`
- `server/sources/core.yml`

If you need a helper, put it in your own folder. If you truly need a shared change, describe it in your report.

## Building blocks (import, don't copy)

- **`@/widgets/frame`:**
  - `Frame`: the title, the source line (pass `meta` from `useSource` and `asOf`), and sizes S, M and L.
  - `Loading`, `Failed`, `Kv` (key–value row), and the table cell classes `th` and `td`.
- **`@/widgets/charts`:**
  - `EChart({option})`: any ECharts option, already themed dark.
  - `PriceChart({bars, levels, markers, line, compare})`: candles plus volume, horizontal levels and markers (lightweight-charts).
  - `axis.x()` and `axis.y()`, `ShareBar`, and the colour set `C`.
- **Price bars:** `useBars('FPT', 260)` (or `'VNINDEX'`, `'VN30'`) gives daily OHLCV from the desk's price cache via `/api/bars/SYM`, ready for `PriceChart`. Stock prices are in VND (47600), indices in points.
- **`@/lib/format`:** `pct`, `price`, `millions` and `signClass`.
- **The existing core widgets** in `@/widgets/widgets.tsx` (port.nav, port.book, eq.deal, res.ev, risk.gauge, cal.agenda) can be placed on your screens by id.
- **Vault notes:** `useVault('companies/FPT/FPT.md')` and `useVaultList('companies/FPT')` read `knowledge/…` as markdown. Render with `react-markdown` + `remark-gfm` inside a `className='md'` wrapper (styles in index.css).
- **Screen layout:**
  - A `Screen` is `{ src, cells(sym?) }`, with cells made by `L(widgetId, '1 / 7', '1 / 4', params)`.
  - The grid is 12 columns × 6 rows, so a cell's columns run 1–13 and its rows 1–7. Fill the whole grid.
  - Screens are keyed `'AREA FN'`, e.g. `'LIQ MAP'`; company screens are `'EQ FN'` and get `sym`.
- **Widget ids** are `<area>.<name>`. Each `WidgetEntry` needs `id`, `name`, `shows`, `params`, `fedBy`, `home` and `C`. `C` is the component, `(props: {size, params}) => JSX`. Support size L; support M where it makes sense as a card in chat.
- **Style:**
  - Use the Tailwind classes already used: `bg-desk-panel`, `border-desk-rule`, `text-ink`, `text-ink-2`, `text-ink-3`, `text-up`, `text-down`, `text-fn` (links and functions), `text-sym` (tickers), `bg-desk-chip`.
  - Text 11–12.5 px, tight rows, dense like a terminal, no hero sections.
  - Links between screens use `Link` from `@tanstack/react-router`: `to='/EQ/$fn/$sym'` or `to='/$area/$fn'`.

## Done means

- Every function of your area in `web/src/nav/catalog.ts` has a screen. A pane with no source shows a clear "not available yet" line.
- `cd web && npx tsc -b` is clean. Don't run `npm run build`: it writes `dist/` that others share, so use tsc only.
- Each source was curl-tested against the running server.
- Your report lists:
  - screens built;
  - sources added, with the read-only check you did for each;
  - panes not available, and why;
  - any shared change you need.
