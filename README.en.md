<h1 align="center">VN Desk terminal</h1>

<p align="center">
  <strong>A Bloomberg-style research terminal for Vietnam's stock market, with an AI investment desk behind it that Claude runs every day: research, priced deals and paper decisions, every call graded.</strong><br/>
  Macro, the SBV and the dong, liquidity and money flow, sectors, company dossiers, commodities and gold, and an AI analyst that cites every number. VNINDEX · HOSE · HNX · VN30 futures.
</p>

<p align="center"><strong>🇬🇧 English</strong> &bull; <strong><a href="README.md">🇻🇳 Tiếng Việt</a></strong></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="MIT license" /></a>
  <img src="https://img.shields.io/github/last-commit/minhlucvan/vn-desk-terminal?style=flat-square" alt="Last commit" />
  <img src="https://img.shields.io/badge/market-Vietnam%20·%20HOSE%20·%20HNX-da251d?style=flat-square" alt="Vietnam market" />
  <img src="https://img.shields.io/badge/AI-Claude%20·%20MCP-d97757?style=flat-square" alt="Claude and MCP" />
  <img src="https://img.shields.io/badge/read--only-paper%20trading-2ea44f?style=flat-square" alt="Read-only, paper trading" />
</p>

<p align="center"><img src="docs/banner/terminal.en.png" alt="VN Desk terminal: an AI research terminal for Vietnam's stock market (VNINDEX, HOSE, HNX), with macro, liquidity, sectors, companies and an AI analyst" width="100%" /></p>

You ask about Vietnam's market (*where is the money stopping? read MWG's Q3 statements. what if the Fed hikes?*) and
get an answer drawn from 80+ data sources, next to screens that show the same data, every number with its source and
date. It is for investors, analysts and portfolio managers who want the reasoning behind a view, not a ticker tip.

- **Built for Vietnam.** SBV policy and the dong, bank funding and credit, margin, foreign flow and ownership room,
  company filings in Vietnamese read and OCR'd, the policy calendar; in Vietnamese and English.
- **Receipts on every number.** Each widget names its source and as-of date; numbers come from tested libraries, and
  each reading is set against its own history since 2007.
- **An AI desk that grades itself.** Claude researches, prices deals by expected value, decides on paper, records each
  call with its odds and grades it later. The method is public: [the desk](desk/README.en.md).
- **Read-only, on your machine.** No buy or sell button, endpoint or AI tool exists. It is a research aid, not
  investment advice.

<p align="center">
  <a href="https://vn-desk-terminal.vercel.app"><img src="https://img.shields.io/badge/Try%20the%20live%20demo-no%20install-2ea44f?style=for-the-badge" alt="Try the live demo, no install" /></a><br/>
  <sub>A static snapshot of the terminal: market, macro, liquidity, commodities, sectors and companies, plus the desk's paper book and deals as they stood. ASK replays recorded real conversations.</sub>
</p>

<p align="center">
  <a href="https://vn-desk-terminal.vercel.app">Live demo</a> · <a href="#see-it-in-action">See it in action</a> · <a href="#who-its-for">Who it's for</a> · <a href="#-run-by-claude">The desk</a> · <a href="#a-tour-in-eight-screens">Tour</a> · <a href="#ask-the-desk-nine-real-conversations">Ask the desk</a> · <a href="#run-it">Run it</a> · <a href="#faq">FAQ</a> · <a href="docs/CATALOG.md">Catalog</a>
</p>

## See it in action

<p align="center"><img src="docs/banner/tour.en.gif" alt="A tour of VN Desk terminal: market overview, liquidity map, house view, a company's financials, relationship map, asset channels and the AI analyst" width="100%" /></p>

### A real run

Ask a question in plain language. Here is one, trimmed (the full answer is [below](#ask-the-desk-nine-real-conversations)):

```
You:  Read MWG's Q3 2026 financial statements like a seasoned equity analyst: earnings quality,
      window-dressing flags, balance sheet, what the price implies, three questions for management.

Bottom line: Q3 profit is real but not yet cash. Operating cash flow −531bn vs 3,521bn net profit.
  CFO / net profit, 12m     0.22    flag: under 70%
  Inventory days            75.5    up from 73.0; receivables not swelling
  Beneish M-score          −1.20    RED, a flag to check, not proof
  P/E vs P/CF (5y pct)     0th / 89th

What the price implies:  EPS +4.1%/yr at an exit P/E of 12 → the 2026 margin is treated as durable.
What changed:            WATCH on 8 Dec → deal closed before buying after a red-team review on 15 Dec.
Ask management:          Why was CFO negative in a record-profit quarter? Which chain holds the stock?
I'd change my mind if:   Q4 CFO / net profit > 0.6 and net margin > 5% after 10% VAT.

Sources: invest cashflow · invest company · invest risk stocks · MWG Q3 BCTC (OCR) · CafeF
```

## Who it's for

| 🇻🇳 Vietnamese investors | 🌏 Investing in Vietnam from abroad | 🤖 Learning AI agents and Claude |
|---|---|---|
| See what moves VNINDEX, in one place: SBV policy, liquidity and margin, foreign flow, sector stories, company filings, in Vietnamese or English. | Vietnam's market explained in English: the policy game, the dong, who holds what, foreign ownership room, and every number with its source and date. | A working AI trading agent you can read end to end: Claude runs research, paper decisions, grading and self-improvement through skills, subagents and MCP tools. |
| **📊 Portfolio managers** | **🏦 Fund managers** | **🔎 Equity analysts** |
| Exposure that follows the evidence: posture by layer, one risk budget with VaR and factor risk, every decision a priced choice set (cash, buy, wait, trim, switch) graded later against the model and the benchmarks. | A desk run like an open-ended fund: unit NAV, deposits and withdrawals that never count as performance, a treasury ladder for idle cash, the monthly house view and allocation, playbooks with caps, a scorecard against an index fund and 60/40. | A dossier per company that accumulates for years: financials against its own history, a forensic filings pack, valuation and what the price implies, supply chain, holders, links, and a blue-team / red-team deal case before any thesis. |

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

**A bad fit if** you want buy and sell signals, price targets or a bot that trades for you: none of that exists here,
by design. It also needs a desk's data behind it; Claude Code can build one from the [data contract](docs/DATA_CONTRACT.md).

## A tour in eight screens

| | |
|---|---|
| ![Market overview](docs/screens/mkt-ovr.jpg) **MKT OVR: the market at a glance.** Indices, VNINDEX daily chart, a heatmap of the universe, breadth, foreign flow, up/down and a factor-ranked watchlist. | ![Company overview](docs/screens/eq-des.jpg) **EQ FPT DES: a company in one screen.** Profile, 1-year price, key figures against their own 5-year history, flags, peers, who owns it and the desk's view, with its EV. |
| ![Asset channels](docs/screens/liq-chan.jpg) **LIQ CHAN: where the money is going.** Deposits, gold, the dollar, bonds and stocks, each ranked by money flow against its own history, with a one-line answer and a 10-year heatmap. | ![House view](docs/screens/mac-house.jpg) **MAC HOUSE: the house view.** Six legs scored −2…+2 (external, policy, economy, liquidity, sentiment, valuation) over three horizons, scenarios with odds and triggers, a sector map and the target in stocks. |
| ![Bank supply chain](docs/screens/eq-chn.jpg) **EQ MBB CHN: a bank's money chain.** Funding, spread, asset quality, capital, the path from interest to profit, and valuation history, in a module built for banks. | ![Relationship map](docs/screens/eq-rel.jpg) **EQ MBB REL: who moves with whom.** Ownership, group, shared-holder and supply-chain links as a graph, with a measured "when it takes news" cascade for each linked name. |
| **PORT DEC: decisions as priced choice sets.** Every alternative (cash, buy, wait, trim, switch) with EV, a stress case and fill odds, then the record: chosen vs the model's best, regret and calibration. | **ASK: an analyst that shows its work** ([nine real conversations](#ask-the-desk-nine-real-conversations)). Ask in English or Vietnamese. Answers come from the same sources as the screens, with live widgets in the reply, and facts, the desk's view and its own read kept apart. |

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
<tr>
<td width="33%" valign="top"><a href="docs/screens/map-ovr.jpg"><img src="docs/screens/map-ovr.jpg" alt="MAP OVR · Where the money is going"></a><br><sub><b>MAP OVR · Where the money is going</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/map-river.jpg"><img src="docs/screens/map-river.jpg" alt="MAP RIVER · Money river"></a><br><sub><b>MAP RIVER · Money river</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/map-globe.jpg"><img src="docs/screens/map-globe.jpg" alt="MAP GLOBE · Trade map"></a><br><sub><b>MAP GLOBE · Trade map</b></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="docs/screens/map-city.jpg"><img src="docs/screens/map-city.jpg" alt="MAP CITY · Market city (3D)"></a><br><sub><b>MAP CITY · Market city (3D)</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/map-clock.jpg"><img src="docs/screens/map-clock.jpg" alt="MAP CLOCK · Cycle clock"></a><br><sub><b>MAP CLOCK · Cycle clock</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/mkt-heat.jpg"><img src="docs/screens/mkt-heat.jpg" alt="MKT HEAT · Heat × shock"></a><br><sub><b>MKT HEAT · Heat × shock</b></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="docs/screens/port-book.jpg"><img src="docs/screens/port-book.jpg" alt="PORT BOOK · The paper book"></a><br><sub><b>PORT BOOK · The paper book</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/wl-deals.jpg"><img src="docs/screens/wl-deals.jpg" alt="WL DEALS · Every deal by health"></a><br><sub><b>WL DEALS · Every deal by health</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/deal-page.jpg"><img src="docs/screens/deal-page.jpg" alt="WL DEALS · One deal’s own page"></a><br><sub><b>WL DEALS · One deal’s own page</b></sub></td>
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
| **Commodities** | `COM` | The commodity landscape (oil, gas, gold, metals, farm goods, freight) and one commodity at a time: price, the measured links to VN inflation, rates and stocks, and who in VN is exposed. One tab per commodity, each laid out for what matters about it (gold: SJC premium, real rates, central banks; oil: the chain to VN CPI and the SBV; steel: iron ore and the steelmakers' margins). Type `COM GOLD` or just `GOLD`. |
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

### Ask the desk: nine real conversations

Excerpts (shortened, translated from Vietnamese) of real `/ask` answers on 2026-12-17, one per kind of question:
manifesto, risk, financial statements, macro, what-if, history, cause and effect, sector, company. Every answer has the same shape: **the bottom line
first**, numbers with their source command and date, **the base rate before the story**, **the desk's view** kept
apart from **the assistant's read**, then **what would change it**. The assistant is read-only, and it points out
where the desk's own numbers disagree.

<details open>
<summary><b>🧭 Manifesto · "What is the desk's investing method, and how is it different from a retail investor?"</b></summary>

> **In short:** the desk is a quality-minded value investor that mixes quant with judgement, and **trades against the
> crowd, not against the market**. It buys only when EV after costs beats cash plus a hurdle, and it survives cycles by
> adjusting its stock weight, not by stop-losses. Every belief is a hypothesis until the desk's own record proves it.
> And today the desk **has no live evidence of an edge yet**.
>
> **Four beliefs** (from `docs/METHODOLOGY.md`, `docs/FIRM_PHILOSOPHY.md`, `docs/INVESTMENT_STYLE.md`):
> 1. **Trade against the crowd.** Vietnamese stocks are a retail market: herding, FOMO then panic, margin calls, policy
>    shocks under-priced for weeks, deals leaking before they are announced.
> 2. **Price before story.** The story only explains *why the price is wrong*; it is never the reason to buy.
> 3. **Priorities in order:** understand the market → don't lose money for good → beat the market → learn and improve.
>    "If we don't understand the deal, we don't do the deal."
> 4. **The philosophy is not given; the record picks it.** After 1–2 cycles (about 8 years), the playbooks that survive
>    become the philosophy. Until then every opinion, the operator's and Claude's, is a hypothesis.
>
> | Belief | Status the desk records |
> |---|---|
> | Quality at a fair price beats cheap alone | measured (cheap alone loses) |
> | Good news is priced before it is announced | measured |
> | Domestic policy shocks are under-priced for weeks | measured |
> | The trend layer is what protects the book in a crash | measured |
> | Holding a few leaders for years beats most trading | **not yet tested in VN** |
>
> **Where the edge comes from:** weight discipline instead of stops. Over 9,375 HOSE holdings in 2013–2024, 86% fell
> 20% from a peak within 12 months; a −15% trailing stop cut the average return from +10.2% to +6.9%. Holding 100%
> stocks above the 200-day average and 33% below gave a median drawdown of −47%, against −67% always fully invested. No
> crowd chasing: a third of stocks on limit-up streaks later fell more than 30%, and new listings had a median −13%
> after 60 days.
>
> | Typical retail investor | The desk |
> |---|---|
> | Buys on a story or a running price | Buys on a priced EV |
> | Cuts losses on emotion or a fixed % | Exits when EV is spent, the thesis breaks, or half the gain is given back |
> | Always fully invested | "Cash is a position", stock weight 20–95% by the evidence |
> | Pain arrives as a surprise | Writes a pre-mortem at entry: "this can fall 20–35%; I hold if…, sell if…" |
> | Never grades itself | Every decision carries EV and p_up, a Brier score, and a comparison with an index fund and 60/40 |
>
> **The evidence today:** 35 decisions recorded, **0** matured. Average p_up 0.59 against a 0.36 hit rate (marked to
> market): the desk is over-confident. Three crowd-style playbooks are already retired: limit-up chasing, mid-cap
> "lottery" surges, and bottom-fishing distressed names.
>
> **My read:** the **defensive** half of the manifesto is the strongest, because it rests on large-sample historical
> studies. The **offensive** half, picking stocks with real EV, has no evidence yet. The checkpoints are written down:
> by end-2027 a calibration gap under 5 points and Brier under 0.25; by end-2028 a return after costs ≥ 60/40 with a
> smaller drawdown than the index fund. Miss them, and the desk shrinks to an index fund plus deposits.
</details>

<details>
<summary><b>⚠️ Risk · "What are the biggest risks to Vietnamese stocks over 6 months? Odds of another 10% fall?"</b></summary>

> **Bottom line:** the biggest risk is a **domestic liquidity squeeze**: bank funding cost still rising while margin is
> already high, and it is still moving. Second is **a strong dollar and global risk-off**, but the dong has not moved,
> so that shock has not come inside yet. Foreign selling, valuation and the age of the rally are mostly priced.
>
> | # | Risk | State | Main evidence |
> |---|---|---|---|
> | 1 | Liquidity, credit and margin squeeze | **moving** | Bank funding cost 5.21% (4.09% a year ago), highest since 2019; client cash / margin at p3 |
> | 2 | Strong dollar, global risk-off | **moving outside**, not yet inside | DXY +6.3% in 3m, EEM −16.5%; but USDVND only +0.3%, far from the +1.5% line |
> | 3 | Weak trend and breadth | moving | 16.5% of stocks above trend; VNINDEX 6.9% under its 200-day |
> | 4 | Vingroup concentration | building | its own radar card |
> | 5 | US tariffs up to 35% | **dated**: 2027-01-25 | the desk gives 65% to ≤ 20%; hits garments, seafood, industrial parks more than the index |
> | 6 | Oil, inflation, El Niño | building, far | CPI 3.14% vs the 4.5% cap; rice +55% in 6m |
>
> **Priced** (history after such months was good, a "washout" in the desk's word): 3-month foreign net selling at p97,
> P/E 10.4, near the cheapest since 2018. Yet each 1tn of foreign selling still moves the index ~1% (p87): mostly
> priced, not fully.
>
> **Odds of another 10% fall:** the desk has no direct number, so the assistant combines base-rate tables. Falls as
> deep as today's went on to −20% from the peak 61% of the time and to −30% 39% (n 18). Another 10% sits between, so
> **touching** it is about 39–61%; **ending** 6 months there only about 10–15%. Thin samples: base rates, not forecasts.
>
> **My read:** this is a market **short of buyers, not in panic**. The real bad case needs the top two risks to link:
> the dollar pushes USDVND over the line → the SBV defends the dong → funding cost rises further → margin calls.
>
> **Signals that the risk is turning real:** USDVND +1.5% in 3 months (already +1.39% in the last month alone); Q4 bank
> funding cost still rising; VNINDEX into 1,330–1,410 (the margin-call zone, an estimate); a break of −20% from the peak
> (it cuts both ways: support came all 5 times before, +10.6% six months later); the risk gauge going to emergency.
> **Easing** when foreigners buy net 5 sessions running and 20/120-session liquidity goes above 1.
</details>

<details>
<summary><b>📑 Financial statements · "Read MWG's Q3 2026 statements like a seasoned equity analyst"</b></summary>

**The prompt** (copy it and swap the ticker):

```text
Read MWG's Q3 2026 financial statements like a seasoned equity analyst:
(1) earnings quality: operating cash flow vs profit, working capital, receivables, inventory, capitalised costs;
(2) signs of window dressing (Beneish, accruals, related-party deals, one-off income);
(3) the balance sheet and debt service; (4) expectations vs reality, and what the price implies;
(5) what changed vs the desk's earlier view; (6) three questions I should ask management. Source every number.
```

The assistant read 17 sources: `invest` numbers, MWG's dossier in the vault, the OCR'd digest of the filing, the
forensic risk card, and the press.

> **Bottom line:** Q3 profit is **real but not yet cash**. Operating cash flow (CFO) was −531bn in the quarter against
> 3,521bn of net profit, and Beneish is RED. Profit to the parent grew only +75% against +97% consolidated, because
> after the Dien May Xanh IPO part of the profit belongs to minority holders.
>
> | Earnings quality | Value |
> |---|---|
> | Q3 CFO | **−531bn** (a year earlier +2,776bn) |
> | CFO / net profit, 12 months | **0.22** (flag: "under 70%") |
> | Inventory growing faster than sales | +17pts; inventory days 75.5 (Q2: 73.0) |
> | Receivables | not swelling: cash is tied up in inventory, not in credit |
> | P/E vs P/CF | P/E at the 0th percentile of 5 years, P/CF at the 89th |
>
> **Flags to open up:**
> - Beneish −1.20, above 95% of peers. The assistant's read: sales +28% and a rising gross margin push two of its
>   components up mechanically, so it is a flag to check, not proof of manipulation.
> - Some "soft" profit sits inside operating profit: 1,162bn of financial income (mostly deposit interest) and gains
>   from cheaply bought inventory.
> - The DMX IPO went straight to equity, not through the P&L: equity +65%, so ROE and D/E after Q3 don't compare with
>   earlier quarters.
> - Financial-support commitments and loan guarantees for Bach Hoa Xanh (October, November). With 14% minorities in
>   DMX, transfer prices between subsidiaries now move MWG shareholders' profit directly.
> - A **restatement notice of 29 Oct** the desk has not read yet: the assistant raises it as a check.
>
> **The balance sheet is not the weak spot:** 32tn net cash, current ratio 1.83, interest cover 9.3×. The risk is
> deposit income falling as rates fall.
>
> **What the price implies:** at an exit P/E of 12 it needs EPS growth of 4.1% a year, so the market treats **the 2026
> margin as durable**. The desk thinks the margin is at a cyclical peak: normalised to 4.5%, value is only ~52–62k.
>
> **What changed:** on 8 Dec the desk had MWG on WATCH (EV +25% over 2 years). After a red-team review on 15 Dec it
> **closed the deal before buying**: the margin holds cheap-inventory gains, DMX minorities take ~1.7tn a year, and VAT
> returns to 10% in 2027. The statements didn't change; the reading did, from "cheap P/E" to "peak margin, with profit
> shared with minorities".
>
> **Three questions for management:**
> 1. Of the 21.4% gross margin, how many points come from cheaply bought stock and how many are structural? Does 10%
>    VAT from 2027 go into prices or into the margin?
> 2. Why was CFO negative in a record-profit quarter? Which chain holds the inventory, what is the year-end target, and
>    what did the 29 Oct restatement correct?
> 3. What are the transfer-pricing and cost-allocation rules between DMX, BHX and the parent? How large is the support
>    for BHX? Is Q3's lower admin cost (992bn) a provision release?
>
> **What would change the view:** Q4 statements (~12 Feb 2027) with CFO/net profit above 0.6 and a net margin held
> above 5% after 10% VAT would upgrade it; falling electronics sales with rising inventory would rule it out.
</details>

<details>
<summary><b>🌊 Macro · "Where is the money stuck in the system?"</b></summary>

> **Bottom line:** there is money in the system, but it is not flowing into stocks. Foreign currency still comes in
> net, the SBV is easing, deposits are growing. The block is the door from savings into stocks: HOSE 60-session traded
> value is 45.3% below a year ago. There is also an outside squeeze: a strong dollar pulls foreign money out of
> emerging markets.
>
> | # | Link | Numbers | State |
> |---|---|---|---|
> | 1 | World | DXY +6.3% in 3m; US 10y 4.90% (p95); EEM −16.5% | **leaving** |
> | 2 | External door | Reserves +3.1bn USD over 4 quarters; net FDI +22.4bn; portfolio −6.2bn | flowing, thinly |
> | 3 | SBV and FX | Conditions index +0.28 (p84); net OMO injection 101.2tn in November | **flowing** (easing) |
> | 4 | Banks | Loans +17.0%; **funding cost 5.21% (p100, +1.12pts in 4 quarters)** | **leaking** |
> | 5 | Savers | Money into 12-month deposits, SJC gold, USD; stocks "cheap but still losing" | **not moving** |
> | 6 | Brokers and margin | Margin 260.9tn (p97); client cash / margin 0.191, under the 0.20 fragile line | levered, little cash |
> | 7 | Market | Foreign net selling −13.7tn over 20 sessions; breadth p4; VNINDEX 6.7% under its 200-day | **stuck** |
>
> **My read:** the desk's two tools put the choke point in two places ("the world" and "the door into stocks"), but
> they measure two layers, so they don't conflict. The link to watch is **bank funding cost at p100**, because it ties
> the layers together: dear money makes deposits attractive enough to keep savings in the bank, and makes margin dear
> when investors' cash is already thin. In a shock, deleveraging is likelier than domestic money coming back.
>
> **What would unblock it:** bank funding cost turning down (history: VNINDEX +11.8% over 6 months vs +3.0%); the
> 12-month deposit rate down more than 25bp in 6 months; DXY −3% and foreign flow turning; dated milestones: the 2027
> credit target (15 Jan), the US tariff hearing (25 Jan), the FTSE upgrade (20 Mar).
>
> **To check:** CPI differs between the desk's sources (4.4% vs 5.1%); it offers to log a check for research.
</details>

<details>
<summary><b>🏦 What-if · "If the Fed cuts 50bp in January, how do Vietnamese stocks react?"</b></summary>

> **Bottom line:** in the desk's history, Fed cutting cycles were bad for VNINDEX, because the Fed cuts hard in a
> crisis. A 50bp cut right after the 25bp **hike** on 9 December would almost only happen if the Fed saw a shock.
> Which sectors gain depends on whether the SBV eases too, not on the Fed itself.
>
> | US rate regime | Months | VNINDEX/yr | t |
> |---|---|---|---|
> | US cutting | 38 | −16.7% | −0.8 |
> | US hiking | 27 | −15.0% | −1.2 |
> | US holding high (now) | 49 | +16.7% | 1.7 |
> | VN easing, US holding | 63 | +25.6% | |
>
> The study's finding: VN does badly while the Fed is **moving**, in either direction. When both VN and the US ease,
> steel leads by +3.0%/month (t 4.2) and construction by +1.9%/month, but that cell has only 12 months. Brokers are
> "beta, not alpha": they amplify the market both ways.
>
> **Mechanism:** Fed cuts → weaker USD → less FX pressure → room for the SBV → lower bank funding cost → stocks.
> Evidence: after funding cost fell two quarters running, VNINDEX gained +10.2% over 6 months (n 13) vs +3.75%.
>
> **My read:** split the two cases. A cut because of a shock (like 2008 or March 2020) likely sends VN down first, with
> brokers and construction hit hardest. An "insurance" cut without a US crisis lets the FX → SBV → funding-cost channel
> win. The desk has no measured odds for the two, so I give none.
>
> **The gap:** the desk has no table of VNINDEX after each 50bp Fed cut (2001, 2007, 2008, 2020, 2024); it offers to log
> it as a new study.
</details>

<details>
<summary><b>📉 History · "VNINDEX is 15% off its high. What happened before, and which episode is this like?"</b></summary>

> **Bottom line:** this fall touched −15.5% on 26 November. Of 18 times VN reached −15%, **61% went on to −20%**, with a
> median final depth of −23.3%. Yet the 6-month return after first reaching −15% has a median of **+8.5%**. This one
> looks more like a mix of **2018 and 2015–16** (an external, global risk-off shock) than 2022.
>
> | After first reaching −15% | Median | Up share | p10 | p90 |
> |---|---|---|---|---|
> | 3 months | +1.2% | 56% | −10.1% | +17.6% |
> | 6 months | +8.5% | 61% | −13.8% | +16.2% |
> | 12 months | +5.8% | 59% | −47.3% | +51.1% |
>
> | Factor | Now | Like |
> |---|---|---|
> | Global | SPX −8% in 1m, VIX 24, DXY +5.8% | 2018 |
> | Commodities, China | Oil −24.9%, copper −19.2%, HSI −11% | 2015–16 |
> | Bank funding | Funding cost 5.21%, the highest in the sample | partly 2022 |
> | FX, inflation | USDVND +0.3%, CPI 3.14% under the cap | **unlike** 2008, 2011, 2022 |
> | Valuation | P/E 10.4 | **unlike** the 2018 peak |
>
> **My read:** the falls that ended at −30% to −40% (2008, 2011, 2022) all needed a domestic trigger: the SBV
> tightening to fight inflation or defend the dong, or an enforcement wave. None is here yet. The worrying likeness to
> 2022 is rising funding cost and high margin to market cap (p91). Buying the exact bottom always gained over 3 months
> (24 of 24), but the bottom is only known afterwards; only the "first reached" rows are buyable.
>
> **What would change the read:** USDVND up more than 1.5% in 3 months (a 2022-type fall); reaching −20% (after 5 such
> episodes VNINDEX was up 12 months later in 91% of months, as support measures follow while CPI is under the cap); a
> new low below 26 November.
</details>

<details>
<summary><b>🛢️ Cause and effect · "Which links take an oil spike to Vietnamese stocks? Which are real?"</b></summary>

> **In short:** the desk measured oil → CPI → SBV → VNINDEX on 2007–2026 data. The two macro links are real. The link
> to stocks is only a slow, broad drag, strong in 2007–16 and much weaker since 2017. Company margins and sector bets
> after a shock have **no** evidence.
>
> | Link | Result | Verdict |
> |---|---|---|
> | Oil → CPI | +0.34, t 2.9; both halves positive | **real** |
> | Oil → SBV rate | +0.32, t 2.9 | **real**, except 2026 |
> | Oil → VNINDEX 6m | −0.35, t −3.0; but only −0.18 since 2017 | passes, **fading** |
> | Oil → listed gross margins | t 0.6 | **no**: users lose, producers gain, they offset |
> | Sectors after a shock | oil and gas −4.3pts (t −1.1), the rest ≈ 0 | **no**: by the time the shock shows, it is priced |
>
> **2026 was the real test:** WTI went from 62 to 101 in March and CPI reached 5.6% in June, but the SBV **held at
> 4.5%**, against the second link, because the government put the 10% GDP target first.
>
> **My read:** in Vietnam, oil reaches stocks mainly through the policy reaction. What to watch is whether CPI breaks
> the 4.5% cap, more than the oil price itself. CPI over the cap while the dong is under pressure is the real bad case.
> The desk has no $130 oil or stagflation stress scenario yet; that is already in the research queue.
</details>

<details>
<summary><b>🧵 Sector and policy · "Analyse the garment sector"</b></summary>

> **Bottom line:** the sector is cheap but has no stock worth buying. The whole group trades at the bottom of its
> 5-year valuation and TNG and VGT still grew profit 34–59%, but none passes the desk's screens. The deciding question
> is the US tariff: 20% or 35%, with the hearing on 2027-01-25.
>
> | Ticker | P/E (5y median) | Profit 12m | Net debt/equity | Desk verdict |
> |---|---|---|---|---|
> | TNG | 4.5 (7.4) | +34% | 1.74 | **PASS**: high debt, cash flow/profit only ~14% |
> | MSH | 5.2 (8.4) | +6% | net cash | **WATCH**: waiting for cash flow and the tariff |
> | VGT | 4.6 (13.1) | +59% | 0.08 | **WATCH**: 58% of pre-tax profit from associates and finance |
>
> **The desk's view:** 65% odds the final tariff is ≤ 20%; then the group is expected to beat VNINDEX by ≥ 3% from
> 25 Jan to 31 Mar, and to lag by ≥ 8% at 35%. About half the 35% risk is priced; graded on 2027-03-31.
>
> **My read:** the sector lacks a clean stock, not cheapness. The opportunity is a dated event, not a position to hold.
> The 2025 lesson: the group fell 16–20% on the tariff news, then re-rated on the reports, not on the news.
</details>

<details>
<summary><b>🏛️ Company · "Compare TCB and MBB"</b></summary>

> The desk leans **MBB over TCB** but owns neither: MBB has an open thesis with an entry zone of 14,500–16,500 (price
> 18,050); TCB is only on WATCH with a review line at 18,500 (price 20,400).
>
> | | TCB | MBB |
> |---|---|---|
> | P/E (5y median) | 7.6 (8.3)\* | 5.7 (6.1) |
> | ROE | 15.2% | 21.2% |
> | Beta / 1y volatility | 1.02 / 30% | 0.75 / 24% |
>
> \*The TCB hub notes that `company` used the share count before a 50% bonus issue; the true P/E is about 7.8.
>
> **My read:** the two differ in the *kind* of risk, not the amount. MBB earns more on cheaper money (NIM 3.9%, CASA
> 34%) but is thinly provisioned: loan-loss coverage 85% and falling. TCB has the thickest capital but rides the
> property cycle the desk is underweight.
>
> **A data fix:** the MBB hub still shows the verdict of 7 Dec, though the deal has been re-priced 8 times.
> *Shall I log the fix for research?* → "Yes" → logged, with a proposal to check every hub against its thesis automatically.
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

## FAQ

**What is VN Desk terminal?**
An open-source, read-only web terminal for researching Vietnam's stock market (VNINDEX, HOSE, HNX, UPCoM and VN30
index futures). It shows macro, State Bank of Vietnam (SBV) policy and the dong, liquidity and foreign money flow,
sectors, company financials and filings, commodities and gold, and a paper portfolio, every number with its source and
date.

**Who runs the desk behind it?**
An AI investment desk that Claude (Anthropic) runs every day: data, research, paper decisions, grading and its own
improvement, with a human holding the risk limits and approvals. See [desk/README.en.md](desk/README.en.md).

**Does it trade real money?**
No. The desk trades on paper only and the terminal has no order path at all: no buy or sell button, endpoint or AI
tool.

**Can I ask it questions in plain language?**
Yes. ASK is an AI analyst on Claude that answers in English or Vietnamese from the same read-only sources as the
screens, keeps facts, the desk's view and its own read apart, and says what would change its mind. See the
[real conversations](#ask-the-desk-nine-real-conversations).

**Which AI tools can use its data?**
Its tools are a standard MCP server, so Claude Code, Codex, or a DeepSeek model in any MCP-capable harness can use
them, with the same read-only rules.

**I live outside Vietnam. Can this help me understand the market?**
Yes. The whole terminal and its docs are in English as well as Vietnamese, and it covers what foreign investors ask
about: SBV policy and the dong, foreign flow and ownership room, funds and ETFs, and how policy shocks are priced. It is
a research tool, not a broker.

**I'm a portfolio manager, fund manager or equity analyst. What would I use?**
PMs: the PORT screens (book, risk budget and VaR, decisions as priced choice sets, playbooks, scorecard) and MAC HOUSE
for the house view and target exposure. Fund managers: the same plus the treasury ladder, the monthly allocation and
the benchmark scorecard; the desk itself runs a fund layer with unit NAV. Analysts: EQ (overview, financials,
valuation, filings, holders, relations, supply chain, risk, thesis, dossier), SEC for sector dossiers, and ASK for a
sourced first pass on any name. It informs decisions and never places one.

**I want to learn how AI agents trade. Where do I start?**
Read [the desk](desk/README.en.md): how Claude runs two loops (research and operations), prices every deal by expected
value, records each decision with odds and grades itself, and what its skills, subagents and MCP tools do
([catalog](docs/CATALOG.md)). Then run the terminal and ask the AI analyst questions.

**What does it need to run?**
Python 3 with `uv` for the FastAPI server and Node.js for the React web app; see [Run it](#run-it). It reads a desk's
data through a published [data contract](docs/DATA_CONTRACT.md), and Claude Code can build a desk from it.

**How is it different from TradingAgents, ai-hedge-fund or OpenAlpha?**
[TradingAgents](https://github.com/TauricResearch/TradingAgents) is a terminal research agent that answers finance questions
with cited sources; [ai-hedge-fund](https://github.com/virattt/ai-hedge-fund) runs paper funds from investor agents; [OpenAlpha](https://github.com/alex2loop/openalpha) is an assistant you install that hands you entry, stop and
size. VN Desk terminal is a read-only research terminal over a desk that runs continuously on Vietnam's market: it shows
the picture from macro to company with sources, plus the desk's graded record, and gives no trade plan. A full comparison
is in [the desk's README](desk/README.en.md#where-it-sits-among-ai-trading-agents).

**Is it free? What is the licence?**
Yes. The code is open source under the [MIT licence](LICENSE): use, change and share it freely. Market data comes from
its own public sources, under their terms.

**Is this investment advice?**
No. It is a research tool showing a simulated portfolio.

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
