# VN Desk terminal: feature tour

A screen-by-screen tour of the terminal. Each screen is a fixed grid of widgets, and every widget shows its source
command and its as-of date in the title bar. You reach a screen by typing its code into the command line, e.g.
`LIQ MAP`, `EQ FPT DES` or `PORT DEC`.

**Contents:** [Liquidity](#liquidity-liq) · [Market](#market-mkt) · [Company](#company-eq) · [Macro](#macro-mac) ·
[Sectors](#sectors-sec) · [Portfolio](#portfolio-port) · [Research](#research-res) · [News](#news-news) ·
[Calendar](#calendar-cal) · [Ask](#ask-the-ai-analyst) · [Reports](#reports-rpt) · [Shell](#the-shell)

---

## Liquidity (`LIQ`)

Vietnam's market runs on money flow. This area follows the money from the world down to VN stocks and names the
point where it stops.

### LIQ MAP: Money map
![LIQ MAP](screens/liq-map.jpg)

- **Money stack:** five layers (World, SBV & FX, Banks, Brokers & margin, VN stocks). Each reading shows its 1-month
  change and its percentile in its own history. Each layer has an arrow (in / out / mixed), and the layer where money
  is **stuck** is outlined, with a one-line reading on top.
- **Channel map:** stocks against the safe channels (the earnings yield minus the deposit rate and the 10-year bond
  yield), plus deposits, bonds, SJC gold, world gold and the dollar, each over 3 and 6 months.

### LIQ CHAN: Asset channels
![LIQ CHAN](screens/liq-chan.jpg)

- **Where the money is going now:** deposits, gold, USD, bonds and stocks, ranked by money flow against each
  channel's own history. Each row shows the flow now, 3 months ago, the direction, the raw reading and how it is
  measured, under one answer line, e.g. *"Money is going to Deposit 12m, SJC gold, USD; leaving Stocks."*
- **Where the money was paid best:** a 10-year heatmap of each channel's 6-month return, on a colour scale per row.
- Plus stocks against deposits over time, gold and the dollar, and the savings-flow (A5) trigger.

### LIQ FLOW: Foreign flow
![LIQ FLOW](screens/liq-flow.jpg)

- Foreign net flow per day with its stage (outflow accelerating / slowing / turning), its intensity, and the price
  impact per 1tn sold.
- The most bought and sold names, the largest block trades, and money-supply rows (reserves, BOP, M2) for context.

### LIQ BANK: Banks and credit
![LIQ BANK](screens/liq-bank.jpg)

- Bank measures: deposits, loans, funding cost and the credit gap.
- **Where the loans go:** loans by industry, read from each listed bank's quarterly notes.
- Real-estate lending by bank, and the debt quality of listed borrowers (good / watch / bad debt by interest cover and
  cash flow).

Also in this area: `LIQ WORLD`, `LIQ SBV` (system liquidity and the SBV conditions index), `LIQ MRGN` (margin) and
`LIQ FUND` (funds, ETFs and the cash-out stress).

---

## Market (`MKT`)

### MKT OVR: Overview
![MKT OVR](screens/mkt-ovr.jpg)

Indices with 1d/1w/1m changes, the VNINDEX daily chart, breadth, foreign net flow, a heatmap, up/down counts and a
watchlist ranked by the desk's factor score.

### MKT MAP: Heatmap
![MKT MAP](screens/mkt-map.jpg)

The whole liquid universe, grouped by sector and sized by traded value, over 1 day, 1 week or 1 month.

### MKT BRD: Breadth and risk mode
![MKT BRD](screens/mkt-brd.jpg)

- Breadth: share of stocks above their MA50 and MA200, new highs and lows.
- **Risk mode** (normal / edge / emergency) from volatility, drawdown, speed and stretch, with VNINDEX's 20- and
  60-session tails in each mode since 2007.
- 3-month returns across the universe.

### MKT SEC: Sectors
![MKT SEC](screens/mkt-sec.jpg)

Sector performance and a sector heatmap, the desk's sector view (overweight / neutral / underweight), and every
sector dossier with its stance, basis and members.

Also in this area: `MKT MOV` (movers), `MKT FUT` (VN30 futures) and `MKT SCR` (factor screener).

---

## Company (`EQ`)

Type a ticker: `EQ FPT DES`, `HPG FA`, `MBB CHN`. There are 12 functions per company.

### DES: Overview
![EQ DES](screens/eq-des.jpg)

Profile, 1-year price with volume, key figures against the company's own 5-year history, flags (balance sheet,
opportunity card, setup), peers, who owns it, and the desk's view with its EV and catalysts.

### FA: Financials
![EQ FA](screens/eq-fa.jpg)

Financial summary, revenue and profit by quarter, the analyst's reading note, a 12-month cash-flow projection, the
balance sheet, and what the price implies against what the company has delivered.

### VAL: Valuation
![EQ VAL](screens/eq-val.jpg)

PE and PB bands against the company's own history, what the price assumes (implied growth), the thesis scenarios
(bull / base / bear / tail, with targets and odds) and peers.

### DEAL: Thesis and deal card
![EQ DEAL](screens/eq-deal.jpg)

The deal chart with entry zone, targets and review lines; the thesis with scenarios, EV and p(loss); catalysts with
dates and what each confirms or kills; the deal card and its re-price history; notes and log.

### CHN: Supply chain (bank module shown)
![EQ CHN](screens/eq-chn.jpg)

For industrial companies: inputs, what it sells, customers, demand drivers, prices along the chain, margin history
and peers. For banks there is a dedicated module: the money chain, the spread, funding and capacity, asset quality,
capital and returns, from interest to profit, and valuation history.

### REL: Relationships
![EQ REL](screens/eq-rel.jpg)

A graph of ownership, group, shared-holder and supply-chain links, and **when it takes news**: each linked name's
event beta, hit rate and drift 1–20 sessions after this company's big days.

### RISK and OWN
![EQ RISK](screens/eq-risk.jpg)
![EQ OWN](screens/eq-own.jpg)

- **RISK:** 13 risk dimensions, each scored against peers and against the company's own history, with flags and a
  reading.
- **OWN:** the largest holders by type (state, fund, ETF, corporate), foreign room, ETFs holding it, and how many
  days of trading it would take if they sold.

Also: `GP` (chart), `CN` (news), `FIL` (filings), `NOTE` (the company dossier, with your own note).

---

## Macro (`MAC`)

### MAC OVR: Overview
![MAC OVR](screens/mac-ovr.jpg)

The daily market read, news themes, house-view legs, the calendar, the world summary, policy and liquidity on one
screen.

### MAC HOUSE: House view
![MAC HOUSE](screens/mac-house.jpg)

Six legs scored −2…+2, each with its evidence and the trigger that would flip it, over tactical, cyclical and
structural horizons. Also bull / base / bear scenarios with odds, triggers and actions, a sector map, and the target
weight in stocks.

### MAC POL: Policy
![MAC POL](screens/mac-pol.jpg)

World policy makers (the Fed, the PBOC), the SBV against its published targets, base-rate odds of its next move, the
growth-push chain, and the **policy register**: every policy that matters, its stage, winners and losers, and where
it lands by sector.

### MAC TRADE: China and the US
![MAC TRADE](screens/mac-trade.jpg)

The trade clock (China up/down × US up/down), supply and demand indicators, VN stock baskets by quadrant, and a China
watch.

Also in this area: `MAC REG` (regime), `MAC SBV`, `MAC FX` (the dong and the FX-defence line) and `MAC WORLD`.

---

## Sectors (`SEC`)

### SEC BRD: Sector board
![SEC BRD](screens/sec-brd.jpg)

Each sector group with its stance and how much evidence backs it, sectors by trade quadrant, where the group stands
on value and returns, and its members. A sector can be opened as a dossier: `SEC BANK DES`, `CTX`, `CYC`, `RISK`,
`LOG`.

---

## Portfolio (`PORT`)

### PORT BOOK: The book
NAV, return against VNINDEX, exposure and cash; positions with cost, P&L, weight and review lines; target mix; deals
ranked by value; the decision journal; the idea pipeline funnel; risk budget checks; playbook exposure.

### PORT RISK: Risk
Risk register, risk budget (net beta against the posture band, VaR and ES), risk mode, the advice for the current
phase, how the book fares in each crash family, and health checks.

### PORT DEC: Decisions
Each decision is a priced choice set. Every alternative is simulated on the whole book, with robust, base and stress
scores. The record shows what was chosen against the model's best, overrides and their cost, regret, and lessons.

### PORT SCORE: Scorecard
The desk against its benchmarks (a passive index fund, 60/40 index and deposits, and the mechanical model book),
milestones for 2027 and 2028, calibration (Brier score, hit rate) and every call being graded.

Also: `PORT DEALS`, `PORT PB` (playbooks), `PORT TSY` (treasury) and `PORT FUT` (futures books).

---

## Research (`RES`)

### RES PIPE: Pipeline
![RES PIPE](screens/res-pipe.jpg)

A board from event → insight → hypothesis → analysis → deal → bought → watching, with conversion rates per stage
and by source. Click a card to open it with its evidence trail.

### RES THS: Theses
Every thesis ranked by EV, its excess over cash, p(loss), entry zone and review date, with what a thesis must contain.

Also: `RES STUDY`, `RES HYP`, `RES FACT`, `RES CASE` (blue/red deal cases), `RES PB` and `RES INBOX`.

---

## News (`NEWS`)

### NEWS TOP: Feed
![NEWS TOP](screens/news-top.jpg)

One deduplicated feed of filings and headlines (HOSE disclosures, company filings, the press), with filters by type,
tier and source, and headline themes.

### NEWS FIL: Filings by importance
![NEWS FIL](screens/news-fil.jpg)

Filings ranked by what they mean for the book: tier (held, thesis, watchlist, universe), type severity (audit opinion,
dilution, insider selling …), freshness, and whether the desk was waiting for it. The scoring rule is shown on the
screen.

Also: `NEWS MY` (my names and alerts), `NEWS CO`, `NEWS MACRO`, `NEWS THEME`.

---

## Calendar (`CAL`)

### CAL WEEK and CAL POL
![CAL WEEK](screens/cal-week.jpg)
![CAL POL](screens/cal-pol.jpg)

- **CAL WEEK:** what's coming up, a month grid, and the policy tracker.
- **CAL POL:** the policy register with stages and the direction of policy by domain (turning supportive or
  restrictive).

Also: `CAL EARN` (results season and legal deadlines), `CAL IDX` (index reviews and ETF money), `CAL EXP` (expiries
and maturities).

---

## Ask: the AI analyst

![ASK builds a money-flow view](screens/ask-flow.jpg)
![ASK compares MBB and CTG](screens/ask-banks.jpg)
![ASK explains the GMD deal](screens/ask-deal.jpg)

- Ask about the book, a deal, a company, the house view, macro or the news, in **English or Vietnamese**.
- Answers use the terminal's own read-only sources and show **live widgets** in the reply.
- Each answer is split into facts, the desk's view and the assistant's own read, followed by what still needs
  checking.
- Chats are saved and listed in the sidebar; a reopened chat continues where it stopped.
- Two engines: the local **Claude Code** CLI on your own sign-in, or the **Anthropic API**. The same tools are
  available as an **MCP server**.

## Reports (`RPT`)

![RPT WDG](screens/rpt-wdg.jpg)

- **RPT BOOK:** any set of widgets and notes saved as a report. It re-reads the desk when opened and prints to PDF.
- **RPT WDG:** the widget catalogue: every widget, what it shows, its parameters, the command behind it and its home
  screen.

## The shell

- **Command line:** `area · ticker or group · function`, then Enter, e.g. `EQ FPT DES`, `SEC BANK DES`, `HPG FA`.
- **Shortcuts:** `⌘K` opens all functions (with recent screens), `[` / `]` step through functions, `Alt+1…8` jump
  between areas, `A` opens alerts, `/` focuses the command line.
- **Status line:** shows the commands behind the current screen and the live alert count.
- **Freshness:** a cached result shows at once while a fresh one loads in the background.
- **Safety:** read-only, local-only (`127.0.0.1`), no order path anywhere.

- **No desk:** with nothing behind it, the terminal opens on a setup screen (connect a desk, build one with Claude Code, or have one run for you) instead of 66 empty screens. See [INSTALL.md](INSTALL.md).
