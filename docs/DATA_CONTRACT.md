# The data contract

The terminal displays a **desk**; it computes nothing itself. This page lists what a desk has to provide.
Build one that meets it (by hand, or by asking Claude Code: see [INSTALL.md](INSTALL.md)) and every screen fills in.

## 1. One command, many sources

A desk is a folder with one executable, `invest`. The server finds it like this:

| Setting | Default | Meaning |
|---|---|---|
| `DESK_ROOT` | `~/Documents/vn30f-desk` | The desk's folder; commands run with it as the working directory. |
| `INVEST_BIN` | `$DESK_ROOT/.venv/bin/invest` | The executable. Any language works if it behaves as below. |

Each **source** is one `invest` call that prints JSON:

```bash
invest --json book                  # → the portfolio
invest --json company --sym FPT     # → one company's profile and figures
invest --json channels where        # → where the money is going now
```

Rules:
- **Print one JSON value to stdout** and exit 0. A text line before the JSON is tolerated; the first `{` or `[` is
  taken as the start.
- **Exit non-zero on failure**, with the reason on stderr. The widget shows the reason.
- **Read only.** A source must never write, order, record or fetch over the web while serving the terminal. The server
  refuses any declared command containing a write word at load, and each source's YAML notes how it was checked.
- **Slow is fine.** Results are cached per source (`ttl`), and a stale result is served at once while a fresh one
  runs. The longest timeout is 300 s.

## 2. The sources

Every source is declared in [`server/sources/*.yml`](../server/sources), one file per area:

```yaml
area: liq
sources:
  liq.where: {args: channels where, ttl: 1800, timeout: 180}
  eq.fa.cashflow: {args: cashflow --sym {symbol}, params: {symbol: symbol}}
```

Parameters are typed (`symbol`, `int`, `id`, or a list of choices) and validated before anything runs.

**[docs/schema/_index.json](schema/_index.json)** lists all 81 sources: name, area, the exact command, parameters, and
its schema file. **`docs/schema/<source>.json`** is the JSON Schema of each source's output: field names and types
only. They were inferred from real output, and every object keyed by data (tickers, dates, quarters, IDs) is
collapsed to `additionalProperties`, so no value is in them. Regenerate with `cd server && uv run python scripts/schema.py`.

| Area | Sources | Examples |
|---|---|---|
| core | 7 | `book`, `rank`, `deals`, `gauge` (risk mode), `calendar`, `health`, `agenda` |
| port | 14 | risk budget, VaR, decisions, playbooks, treasury, futures, scorecard |
| liq | 12 | money map, channels, system liquidity, foreign flow, credit mix, holders |
| eq1 / eq2 | 16 | company, financials, cash flow, valuation, filings, holders, links, chain, risk card |
| mkt | 8 | market overview, screen, sectors, breadth, futures |
| res | 8 | pipeline, theses, studies, hypotheses, facts, deal cases, inbox |
| mac | 6 | house view, regime, policy board, world trade, monthly plan |
| cal | 5 | events, policy register, treasury dates |
| news | 4 | disclosures list, rank, registry, item |
| sec | 1 | sector board |

**Start small.** Each widget is independent: a desk that serves only `book`, `rank`, `deals`, `gauge` and `calendar`
already fills the portfolio screens, and the other widgets say "no data yet".

## 3. Files the server reads directly

A few features read the desk's folder instead of running a command:

| Feature | Path under `DESK_ROOT` | Format |
|---|---|---|
| Price charts and the market board | `state/equity/cache/prices/<SYM>.parquet` | Daily bars: `date`, `open`, `high`, `low`, `close`, `volume` |
| World and macro series on some charts | `state/equity/cache/macro/<NAME>.parquet` | A date index and a `close` or `value` column |
| Notes, dossiers, the vault | `knowledge/**/*.md` | Markdown (Obsidian-style; `[[links]]` are followed) |
| Ticker list for the command line | `web/public/fixtures/tickers.json` (in this repo) | `[{"s": "FPT", "b": "HSX", "n": "name"}]` |

## 4. What the terminal never does

- It never places an order: there is no order route, button or AI tool.
- It never computes a number a widget shows: sorting and formatting only.
- It never sends desk data off the machine, except to the AI engine you choose for Ask.
