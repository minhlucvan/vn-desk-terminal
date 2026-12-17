<div align="center">
<p align="center"><a href="README.md">🇻🇳 Tiếng Việt</a> · <b>🇬🇧 English</b></p>

![VN Desk terminal: the research terminal for Vietnam's market](docs/banner/terminal.en.png)

# VND · VN Desk terminal

</div>

---

## 🤖 Run by Claude

This terminal is the window on a **personal investment desk that Claude runs day to day**: the data pipeline, the
research, the daily operations and the review of its own work, with a human holding the risk limits and the
approvals.

[![An investment desk run by Claude](desk/img/desk-loop.png)](desk/README.en.md)

**[Meet the desk → desk/README.en.md](desk/README.en.md)** · **[Commands, skills, agents → docs/CATALOG.md](docs/CATALOG.md)**

---

## Why it exists

Vietnam's market is driven by money flow, policy and a retail crowd, and the facts that matter are spread across
SBV releases, bank reports, filings in Vietnamese, foreign-flow tapes and world macro. The VN Desk terminal puts
them in one place and in order: **world → SBV and the dong → banks → brokers and margin → the market → sectors → the
company → your book**. It reads like an analyst who shows their work:

- **Every widget names its source and its as-of date** in the title bar, so you always know what you're looking at
  and how fresh it is.
- **Numbers are computed by tested libraries, never by the screen.** The screen only displays them, so a chart and
  the table beside it can't disagree.
- **Each reading is set against its own history** (percentile since 2007 or 2018). "High" means high for Vietnam,
  not high by a rule of thumb.
- **Measured and opinion are kept apart.** Studies say whether a link held ("holds", "not supported",
  "exploratory"), and the desk's view is labelled as a view.

## A tour in eight screens

| | |
|---|---|
| ![Market overview](docs/screens/mkt-ovr.jpg) **MKT OVR: the market at a glance.** Indices, VNINDEX daily chart, a heatmap of the universe, breadth, foreign flow, up/down and a factor-ranked watchlist. | ![Company overview](docs/screens/eq-des.jpg) **EQ FPT DES: a company in one screen.** Profile, 1-year price, key figures against their own 5-year history, flags, peers, who owns it and the desk's view, with its EV. |
| ![Asset channels](docs/screens/liq-chan.jpg) **LIQ CHAN: where the money is going.** Deposits, gold, the dollar, bonds and stocks, each ranked by money flow against its own history, with a one-line answer and a 10-year heatmap. | ![House view](docs/screens/mac-house.jpg) **MAC HOUSE: the house view.** Six legs scored −2…+2 (external, policy, economy, liquidity, sentiment, valuation) over three horizons, scenarios with odds and triggers, a sector map and the target in stocks. |
| ![Bank supply chain](docs/screens/eq-chn.jpg) **EQ MBB CHN: a bank's money chain.** Funding, spread, asset quality, capital, the path from interest to profit, and valuation history, in a module built for banks. | ![Relationship map](docs/screens/eq-rel.jpg) **EQ MBB REL: who moves with whom.** Ownership, group, shared-holder and supply-chain links as a graph, with a measured "when it takes news" cascade for each linked name. |
| **PORT DEC: decisions as priced choice sets.** Every alternative (cash, buy, wait, trim, switch) with EV, a stress case and fill odds, then the record: chosen vs the model's best, regret and calibration. | **ASK: an analyst that shows its work** ([four real conversations](#ask-the-desk-four-real-conversations)). Ask in English or Vietnamese. Answers come from the same sources as the screens, with live widgets in the reply, and facts, the desk's view and its own read kept apart. |

**[See every area, with screenshots → docs/FEATURES.md](docs/FEATURES.md)**

## Gallery

Every other screen, at a glance. Click an image for full size; details in [docs/FEATURES.md](docs/FEATURES.md).

<table>
<tr>
<td width="33%" valign="top"><a href="docs/screens/liq-flow.jpg"><img src="docs/screens/liq-flow.jpg" alt="LIQ FLOW · Foreign flow"></a><br><sub><b>LIQ FLOW · Foreign flow</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/liq-bank.jpg"><img src="docs/screens/liq-bank.jpg" alt="LIQ BANK · Banks and credit"></a><br><sub><b>LIQ BANK · Banks and credit</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/mkt-map.jpg"><img src="docs/screens/mkt-map.jpg" alt="MKT MAP · Heatmap"></a><br><sub><b>MKT MAP · Heatmap</b></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="docs/screens/mkt-brd.jpg"><img src="docs/screens/mkt-brd.jpg" alt="MKT BRD · Breadth and risk mode"></a><br><sub><b>MKT BRD · Breadth and risk mode</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/mkt-sec.jpg"><img src="docs/screens/mkt-sec.jpg" alt="MKT SEC · Sectors"></a><br><sub><b>MKT SEC · Sectors</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/eq-fa.jpg"><img src="docs/screens/eq-fa.jpg" alt="EQ FA · Financials"></a><br><sub><b>EQ FA · Financials</b></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="docs/screens/eq-val.jpg"><img src="docs/screens/eq-val.jpg" alt="EQ VAL · Valuation"></a><br><sub><b>EQ VAL · Valuation</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/eq-deal.jpg"><img src="docs/screens/eq-deal.jpg" alt="EQ DEAL · Thesis and deal card"></a><br><sub><b>EQ DEAL · Thesis and deal card</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/eq-risk.jpg"><img src="docs/screens/eq-risk.jpg" alt="EQ RISK · Risk by dimension"></a><br><sub><b>EQ RISK · Risk by dimension</b></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="docs/screens/eq-own.jpg"><img src="docs/screens/eq-own.jpg" alt="EQ OWN · Holders and foreign room"></a><br><sub><b>EQ OWN · Holders and foreign room</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/mac-ovr.jpg"><img src="docs/screens/mac-ovr.jpg" alt="MAC OVR · Macro overview"></a><br><sub><b>MAC OVR · Macro overview</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/mac-pol.jpg"><img src="docs/screens/mac-pol.jpg" alt="MAC POL · Policy"></a><br><sub><b>MAC POL · Policy</b></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="docs/screens/mac-trade.jpg"><img src="docs/screens/mac-trade.jpg" alt="MAC TRADE · China and the US"></a><br><sub><b>MAC TRADE · China and the US</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/sec-brd.jpg"><img src="docs/screens/sec-brd.jpg" alt="SEC BRD · Sector board"></a><br><sub><b>SEC BRD · Sector board</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/res-pipe.jpg"><img src="docs/screens/res-pipe.jpg" alt="RES PIPE · Research pipeline"></a><br><sub><b>RES PIPE · Research pipeline</b></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="docs/screens/news-top.jpg"><img src="docs/screens/news-top.jpg" alt="NEWS TOP · Feed"></a><br><sub><b>NEWS TOP · Feed</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/news-fil.jpg"><img src="docs/screens/news-fil.jpg" alt="NEWS FIL · Filings by importance"></a><br><sub><b>NEWS FIL · Filings by importance</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/cal-week.jpg"><img src="docs/screens/cal-week.jpg" alt="CAL WEEK · Coming up"></a><br><sub><b>CAL WEEK · Coming up</b></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="docs/screens/cal-pol.jpg"><img src="docs/screens/cal-pol.jpg" alt="CAL POL · Policy calendar"></a><br><sub><b>CAL POL · Policy calendar</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/rpt-wdg.jpg"><img src="docs/screens/rpt-wdg.jpg" alt="RPT WDG · Widget catalogue"></a><br><sub><b>RPT WDG · Widget catalogue</b></sub></td>
</tr>
</table>

## What's inside

| Area | Key | What it answers |
|---|---|---|
| **News** | `NEWS` | What happened, ranked by what it means for *your* book: filings, headlines, themes, the awaited list. |
| **Calendar** | `CAL` | What's coming: results season, policy milestones, index reviews, expiries, thesis reviews due. |
| **Company** | `EQ` | Everything on one name: overview, chart, financials, valuation, filings, holders, relationships, supply chain, risk, deal, dossier. |
| **Market** | `MKT` | Today's tape: overview, heatmap, movers, sectors, breadth, VN30 futures, a factor screener. |
| **Sectors** | `SEC` | Each sector's stance and why, its cycle, members against their own history, risks and the coming calendar. |
| **Macro** | `MAC` | House view, regime, SBV and the Fed, the dong, world prices, the US–China trade clock, the policy register. |
| **Liquidity** | `LIQ` | Where money sits and where it stops: money map, asset channels, SBV, banks and credit, margin, foreign flow, funds and ETFs. |
| **Portfolio** | `PORT` | The book, risk budget and VaR, decisions, playbooks, treasury, futures, scorecard against the benchmarks. |
| **Research** | `RES` | The pipeline from event to closed deal, theses ranked by EV, studies, hypotheses, facts, deal cases, inbox. |
| **Reports** | `RPT` | Save any set of widgets as a report that re-reads the data when opened; print to PDF. |

## Built for speed

- **Command line on top.** Type `EQ FPT DES`, `HPG FA`, `SEC BANK DES` or `CAL POL` and press Enter.
- **Keyboard first.** `⌘K` opens every function, `[` / `]` step through an area's functions, `Alt+1…8` jump
  between areas, and `A` opens the alerts drawer.
- **Fixed 12 × 6 grids.** Each screen is laid out like a trading-floor monitor: dense, with no scrolling hunt.
- **Fast on stale data.** A cached result shows at once while a fresh one loads in the background.
- **Dark, calm theme.** Amber for the command and source, green/red only for direction, and percentile bars on every
  gauge.

## An AI analyst wired to the data

**ASK** runs Claude, either on your local Claude Code sign-in or on the Anthropic API. It has the same read-only
sources as the screens, and it can:

- answer with **live widgets** in the reply (a deal card, a book table, a heatmap), not pasted numbers;
- build a **generated view**, where every figure is bound to a source and checked before it is shown;
- read the **knowledge vault**: company dossiers, sector dossiers, studies and facts;
- search the web for news, kept apart from the desk's own numbers;
- save a conversation and turn its widgets into a **report**.

### Ask the desk: four real conversations

Excerpts (shortened, translated from Vietnamese) from a real session with the `/ask` assistant on 2026-12-17. Every
answer has the same shape: **the bottom line first**, numbers with their source command and date, **the desk's view**
kept apart from **the assistant's read**, then **what would change it** and **who acts**. The assistant is read-only:
it never orders and never edits research.

<details open>
<summary><b>💬 "Analyse the garment sector"</b></summary>

> **Bottom line:** the sector is cheap but has no stock worth buying. The whole group trades at the bottom of its
> 5-year valuation and TNG and VGT still grew profit 34–59%, but none passes the desk's screens. The deciding question
> is the US tariff: 20% or 35%, with the hearing on 2027-01-25.
>
> | Ticker | P/E (5y median) | Profit 12m | Net debt/equity | Desk verdict |
> |---|---|---|---|---|
> | TNG | 4.5 (7.4) | +34% | 1.74 | **PASS**: high debt, cash flow/profit only ~14% |
> | MSH | 5.2 (8.4) | +6% | net cash | **WATCH**: waiting for cash flow and the tariff |
> | VGT | 4.6 (13.1) | +59% | 0.08 | **WATCH**: 58% of pre-tax profit from associates and finance |
> | TCM | 7.9 (17.5) | −28% | net cash | **PASS**: profit falling |
>
> **The desk's view:** 65% odds the final tariff is ≤20%; then the group is expected to beat VNINDEX by ≥3% from 25 Jan
> to 31 Mar, and to lag by ≥8% at 35%. About half the 35% risk is already priced. This is an estimate, graded on
> 2027-03-31. The 2025 lesson: the group fell 16–20% in 20 sessions on the tariff news, then re-rated on the reports,
> not on the news.
>
> **My read** (not the desk's view): the sector lacks a clean stock, not cheapness. TNG has growth but lives on debt;
> MSH is clean but flat and the most US-dependent, so at 20% it is the purest de-risking play; VGT is cheap but its
> profit is not from garments. The opportunity is a dated event, not a position to hold.
</details>

<details>
<summary><b>💬 "Does real estate have a future?"</b></summary>

> The desk is **underweight** property with no stock eligible to buy. The long-term positives are real (the 2024 laws,
> credit still flowing in), but none of the three conditions to change the view has happened: mortgage rates falling,
> approved projects lifting sales, and China's cycle turning up.
>
> | Measure | Value |
> |---|---|
> | Sector basket vs VNINDEX | 12m −15.6% |
> | Profit growth 12m (median) | +121%, mostly one-off bulk project sales |
> | Listed developers' debt | 654tn VND, 33.5% of non-financial debt; +23.1%/yr vs +16.8% in manufacturing |
>
> - **Profit is at a peak that won't repeat.** VHM earned 98.9tn on bulk sales; its 2020–25 average was about 34tn.
> - **The 2027 bond maturity wall** (NVL, NLG, PDR): punished, now still, not spreading.
>
> **My read:** VN property stocks rally when money gets cheaper, not on record profits, and money is getting dearer.
> The big opportunity may come at the tail: if the bond wall forces selling, that is where to look.
>
> **What would change it:** the SBV's 2027 credit guidance (late January), Q4 reports (retail sales and operating cash
> flow), mortgage rates turning down.
</details>

<details>
<summary><b>💬 "Compare TCB and MBB"</b></summary>

> The desk leans **MBB over TCB** but owns neither: MBB has an open thesis with an entry zone of 14,500–16,500 (price
> 18,050); TCB is only on WATCH with a review line at 18,500 (price 20,400).
>
> | | TCB | MBB |
> |---|---|---|
> | P/E (5y median) | 7.6 (8.3)\* | 5.7 (6.1) |
> | ROE | 15.2% | 21.2% |
> | EPS growth the price implies | +10.4%/yr | +11.4%/yr |
> | Beta / 1y volatility | 1.02 / 30% | 0.75 / 24% |
>
> \*The TCB hub notes that `company` used the share count before a 50% bonus issue; the true P/E is about 7.8.
>
> **MBB:** the cheapest funding of the large private banks (NIM 3.9%, CASA 34%), but loan-loss coverage is only 85%,
> down 9 points this year, and debt papers grew 29.5% in the quarter while deposits grew 3.1%. Kill line: coverage
> < 80%, NIM < 3.5%. **TCB:** the thickest capital (equity/assets 15%), but growth tied to the property ecosystem.
>
> **My read:** the two differ in the kind of risk, not the amount. MBB earns more on cheaper money but is thinly
> provisioned; TCB has a thick buffer but rides the property cycle the desk is underweight.
>
> **A data fix:** the MBB hub still shows the verdict of 7 Dec, though the deal has been re-priced 8 times.
> *Shall I log the fix for research?* → "Yes" → logged, with a proposal to check every hub against its thesis automatically.
</details>

<details>
<summary><b>💬 "Analyse FRT"</b></summary>

> **WATCH, no thesis.** At 152,500 the price already reflects most of the value.
>
> - FRT is really a holding company owning ~76% of Long Chau, which earns 90–97% of the profit; FPT Shop is near break-even.
> - Long Chau's edge: 2,741 pharmacies, ~16% share, and sales per store still rising while the chain grows ~20% a
>   year, the opposite of MWG/BHX, where sales per store fall as it opens fast.
> - Risk: part of the 2026 margin came from forward buying, funded by 14.2tn of short-term debt.
> - Sum of the parts 153,000–189,000 (after a 20% holding discount). One-year EV only +0.7%, under the 8% needed
>   (5% deposit + 3% hurdle). 40% odds of a loss, worst case −53%.
>
> **What would change it:** ≤135,000 in a market-wide fall; a Q4 report with Long Chau's EBITDA margin ≥6.5% and
> inventory under 100 days; a Long Chau IPO filing. The red team asked for changes (AMEND) but kept the no-buy verdict.
</details>

### Works with Claude Code, Codex or DeepSeek

The desk's read-only tools are a standard **MCP server** (`server/app/mcp_desk.py`), so they are not tied to one AI
vendor. The same tools, with the same read-only rules, work from:

| Harness | How to connect |
|---|---|
| **Claude Code** | Built in: the ASK page starts this server for Claude Code. Or `claude mcp add desk -- uv run --directory <repo>/server python -m app.mcp_desk` |
| **Codex** | `codex mcp add desk -- uv run --directory <repo>/server python -m app.mcp_desk` |
| **DeepSeek** | Run a DeepSeek model in any MCP-capable harness and register the same command |

The server calls back the terminal API (`TERMINAL_API`, default `http://127.0.0.1:8765`), so the terminal must be
running. The ASK page in the UI itself runs on Claude Code or the Anthropic API.

## Read-only by design

The terminal has **no order path**: no buy or sell button, form, endpoint or AI tool. The server runs only the
commands declared in `server/sources/*.yml`, each checked by hand as read-only, and it refuses at load any command
whose words write, order, record or fetch. It binds to `127.0.0.1`. That makes it safe to hand to an analyst, a client
or an AI agent: it informs decisions and cannot place one.

## Run it

```bash
cd server && uv sync && uv run uvicorn app.main:app --host 127.0.0.1 --port 8765
```
```bash
cd web && npm install && npm run dev
```

Then open http://127.0.0.1:5181. **No desk yet?** The terminal opens on a setup screen with three ways forward:
connect yours, **have Claude Code build one** from the published [data contract](docs/DATA_CONTRACT.md) and
[per-source JSON schemas](docs/schema), or have one run for you. Step by step: [docs/INSTALL.md](docs/INSTALL.md).
Code layout: [docs/DEVELOPING.md](docs/DEVELOPING.md).

## Want a desk run by Claude?

<table><tr><td>

**This terminal is free. The desk behind it is the product.**

A desk like the one in these screenshots does the data work, the research, paper decisions, grading and its own
improvement every day on Claude, while you keep the risk limits and every real decision. If you'd like one set up
for your market, your book or your team, **[get in touch →](https://github.com/minhlucvan)**

<sub>How it runs: [desk/README.md](desk/README.en.md)</sub>

</td></tr></table>

---

<sub>The screenshots show a paper (simulated) portfolio. Nothing here is investment advice. "VN Desk" is an independent
product, not affiliated with any terminal vendor. Third-party licences: [web/NOTICE](web/NOTICE).</sub>
