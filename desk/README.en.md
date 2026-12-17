<div align="center">
<p align="center"><a href="README.md">🇻🇳 Tiếng Việt</a> · <b>🇬🇧 English</b></p>

![The Desk: an investment desk run by Claude](../docs/banner/desk.en.png)



# The Desk

### An autonomous investment desk for Vietnam's market, run every day by Claude

`research → priced deals → decisions → paper orders → grading → self-improvement`

![How the desk runs](img/desk-loop.png)

**2,800+ knowledge notes** · **147 studies** ·
**80 commands** · **25 skills, 5 specialist agents**

</div>

> **Personal and paper.** This is my own desk, running a simulated (paper) account of 200M VND since 2026-12-07.
> There is no broker connection: the desk cannot place a real order. Nothing here is investment advice.

---

## In 30 seconds

- **What it is.** A quant-discretionary investment desk for HOSE/HNX stocks, with VN30 index futures as a hedge. It
  is organised like a small fund: a research desk, an operations desk, a control function and a review function.
- **Who runs it.** Claude runs all four, as autonomous loops in Claude Code. They read the market, research
  companies, price deals, decide, place paper orders through a risk gate, grade themselves, and change their own
  method one tested step at a time. A human owns the risk limits and every real decision.
- **Why it's different.** It doesn't predict prices. It **prices bets**: every idea becomes scenarios with odds taken
  from Vietnam's own history, an expected value after costs, an entry zone and kill conditions. Then it is checked by a
  red team, gated, recorded, and graded later. The machinery for being honest is the product.
- **The proof so far.** Not returns (it's four weeks old) but output you can inspect: 13 priced deals, 120 company
  dossiers, 147 studies with verdicts, 66 pre-registered hypotheses, and every decision recorded with its EV and odds
  for later grading.

## The context: why Vietnam, why a machine

Vietnam's stock market is **young, retail-driven and policy-led**. Most of the trading comes from individuals, the
central bank (SBV) steers credit by directive as much as by rate, and money moves in waves between deposits, gold,
property, the dollar and stocks. Many of the facts that matter are public but scattered and often only in Vietnamese:
exchange disclosures, scanned financial statements, bank notes, SBV releases.

That suits a desk that **reads everything, every day, and never gets tired of checking itself**:

| The market's problem | What the desk does |
|---|---|
| Information is scattered, much of it in Vietnamese PDFs | Polls the exchange and company filings, OCRs scanned statements, cross-checks them against the quarter |
| The crowd chases stories | Reads each story's money flow and crowd stage, and bets against the crowd only where history says it pays |
| Policy moves the market | Keeps a policy register and an SBV "game board": what the authorities must do next, given their published targets |
| Edges are thin and fade | Pre-registers every edge with a kill line, and promotes or cuts playbooks only on forward evidence |
| Drawdowns of 30–35% are normal | Sizes for the path, prices the bear case before buying, and prepares for the tails in advance |

## What a retail investor gets

The questions you ask yourself every week, and how the desk answers them. No answer is a "feeling": each comes from a
command that computes the numbers, with a source and a date.

| You ask yourself | The desk answers with | Command |
|---|---|---|
| Is this stock worth buying at this price? | Scenarios with odds, EV after costs vs a deposit, an entry zone, kill conditions | `thesis eval` · `ev` |
| Where is my reasoning weak? | A two-sided deal case: a blue team argues for, a red team against, question by question | `thesis case` |
| Is the company dressing up its numbers? | A forensic pack: cash flow vs profit, receivables, the Beneish M-score, one-off income | `disclosures deep` |
| Can the market fall much further? | Every 10%+ fall since 2000 in 11 markets: from today's depth, how many went on to −20%, −30% | `tails` · `risk gauge` |
| What will the SBV do next? | The policy board: the published targets, which are breached, how often it eased or tightened after | `policy board` |
| Where is the money going? | Deposits, gold, USD, stocks; the layer where the money is stuck | `channels where` · `liquidity map` |
| If VIC drops, what drops with it? | The ownership map and the cascade measured on big-move days | `links cascade` |
| Which story does the crowd believe? | Each story's share of traded value, and the stocks the money would pick | `flowstory market` |
| Who holds this stock, and what if they sell? | Funds, ETFs, prop desks; days of trading needed to exit if a fund is redeemed | `holders who` · `holders stress` |
| Where am I wrong? | Every decision graded: calibration, regret, against an index fund | `grade` · `improve` |

Or just ask, in English or Vietnamese, as in the four conversations below.

## Ask the desk: four real conversations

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

## Showcase: six real answers

These are the desk's real outputs on 2026-12-17, cut short for reading. GMD is a deal the desk has priced but **not
bought**.

### 1. A deal argued against, question by question

Before it is filed, every thesis answers nine questions twice. The red side looks for the flaw; each objection must be
resolved, accepted, or kill the thesis.

```text
$ invest thesis case T-20261209-GMD
T-20261209-GMD GMD · case v1 · mispricing: fear · holds 4 / contested 5 · objections 4 (open 0, accepted 1)

[C3 mispricing] CONTESTED
  BLUE: fear, at the zone only: a tariff headline sends the port names down fast (2025: -27% in 6 sessions,
        -41% from the high), the moment a bid in 40-43k fills.
  RED:  No variant: the base (57,400) is broker consensus (56,700). Accepted: price-only.

[C7 kill] HOLDS
  BLUE: Bear 34,000 (flat core EPS x 10, -41% from the high as in 2025), tail 25,500.
  RED:  The old bear (37,500) was shallower than GMD's own 2025 (-41%) and 2020 (-45%) falls. Fixed.

Red-team objections:
  1. [C3] accepted: no variant -> price-only bid in a tariff shock
  2. [C7] resolved: bear shallower than the 2025 tariff analogue -> bear 34,000 p 0.30
  3. [C8] resolved: playbook does not fit -> PB-value-quality
  4. [C1] resolved: the 2027-01-25 hearing missing -> dated catalyst with a kill
```

**Why it matters:** the red team made the desk admit it has no variant view, so the deal is only a low bid. The bear
case was pushed deeper to match GMD's own history. Few investors argue against themselves this hard.

### 2. Reading the statements like an auditor

```text
$ invest disclosures deep GMD
| WATCH | non-core share of PBT (other income + associates + financial income, TTM) | 58%   | > 40% watch  |
| WATCH | gross margin vs its last 8 quarters (z)                                    | -4.1  | |z| > 2      |
| WATCH | Beneish M-score (8 variables, TTM vs prior TTM)                            | -2.11 | > −2.22 watch|
| WATCH | reality − priced expectation (pts)                                         | +90%  | > 20 pts     |
- the price implies +4%/yr EPS but trailing profit grew +93%: why does the crowd expect a decline —
  one-off profit, peak cycle, governance, or an overreaction?
```

**Why it matters:** 58% of pre-tax profit came from outside the core business, the one-off swap gain the thesis had
already stripped out. The desk asks its own questions from the numbers instead of reading a "profit +93%" headline.

### 3. Can the market fall further?

```text
$ invest tails board
Tail-risk board 2026-12-17: phase PAUSE (VNINDEX -14.5% from the 12-month high, 15 sessions since the low)
  prepared action: fallen but no new low for 10+ sessions: hold the plan, prepare the buy list and the
  entry zones, keep dry powder
  falls that reached -14.5% (VN, n 18): went to -20% 61%, -30% 39%, -40% 17%; final depth median -23.3%
  buying after the first crossing (VN, 12 months on): -30% median +10.9%, hit 71% (n 7)

$ invest risk gauge
Emergency gauge 2026-12-17: EDGE (down side) → decide by scenario (p10 / p90 / worst analogue), not the mean
    edge      60s: +0.2% | -15.0% | +0.4% | +15.1% | -46.6% | +41.8%  (1539 / 132)
      edge analogues (60s): worst 2008-01 -40%, 2007-12 -39%; best 2009-07 +40%, 2012-11 +26%
```

**Why it matters:** instead of "it has fallen a lot, it must bounce", you see the record: six in ten falls that got
this deep went on to −20%. And the action for each phase was written before emotion could step in.

### 4. What will the SBV do next?

```text
$ invest policy board
Regime: on target (1 months). No objective is breached.
| CPI y/y above the 4.5% cap                         | 3.14%          | no |
| USDVND up more than 1.5% in 3 months (or 4% in 12) | +0.3% / -0.7%  | no |
| GDP more than 0.5pp under the 10.0% target         | 9.9%           | no |
| VNINDEX 20% under its 12-month high                | -11.7%         | no |

SBV next move given 'on target':
| Horizon | Ease | Hold | Tighten | Months (episodes) |
| 6m      | 51%  | 19%  | 30%     | 67 (10)           |
```

**Why it matters:** Vietnam publishes its targets (GDP, inflation, credit) and defends the dong, so the policy reaction
is predictable. The desk reads which target is breached and gives the base rate, not a rumour.

### 5. One stock drops: which drop with it?

```text
$ invest links cascade VIC
VIC cascade: 60 events (VIC market-adjusted days beyond 2.0 sigma), 6.0y
name   link                    n  day0 b     t   hit
VHM    owns 72%, subsector    60   0.496   9.5  0.90
VRE    owns 18%, subsector    60   0.285   4.8  0.78
VPL    owns 86%               21   0.199   3.2  0.81
A cascade is a hypothesis, not a trade.
```

**Why it matters:** on VIC's big days VHM moved the same way 9 times in 10, by about half as much. The map tells you
whether your book is really one bet.

### 6. Which story does the crowd believe?

```text
$ invest flowstory market
== Private champions and the new private-sector policy [STARTING]: money and attention moving in
  money share 28.5% -> 31.4% (x1.1); engaged 0%, crowded 0% of 12 names
  ends if: enforcement or a group's debt wall
== Public investment and the growth push (8%+ GDP targets) [MIXED]: no clear verdict
  money share 10.7% -> 7.2% (x0.67)
```

**Why it matters:** every story has stages: unbelieved, starting, consensus, crowded. The desk measures it by share of
traded value, so it knows whether it is early or the last buyer.

## How it runs: four autonomous loops

| Loop | Job | Writes |
|---|---|---|
| **Research** `/equity-research` | Market read, macro and liquidity, sector deep dives, company research, filings forensics, priced deals, edge studies | Dossiers, studies, facts, theses, hypotheses |
| **Operations** `/equity-ops` | News and event watch, NAV health, posture, decisions as priced choice sets, paper orders through the gate, reconciliation | Decisions, fills, health and risk records |
| **Control** `/equity-control` | Weekly objectives for each loop, a daily grade of their work, steering, restarting a stalled loop | The plan and the grade |
| **Improve** `/equity-improve` | Grades six layers against what happened, fixes errors at once with a test, runs one method experiment per layer | Retrospectives, lessons, experiments |

```mermaid
flowchart LR
  D["Public data<br/>prices · statements · filings · macro"] --> L["desk/equity library<br/>computes every number"]
  L --> R["Research<br/>/equity-research"]
  R -->|"priced deals"| O["Operations<br/>/equity-ops"]
  O -->|"orders"| G{"The gate"}
  G -->|"passes"| S[("Paper ledger")]
  G -->|"refuses"| O
  S --> GR["Grading<br/>grade · learn"]
  GR --> I["Improvement<br/>/equity-improve"]
  I -->|"tested methods"| R
  R <--> K[("Knowledge vault")]
  C["Control<br/>/equity-control"] -.->|"weekly objectives"| R
  C -.-> O
  H["Operator"] -.->|"approves via the outbox"| C
```

Research never orders; ops never writes research judgement. Each loop commits its own work as it goes, so the desk's
git history is its audit trail.

![Loop commits by hour of day](img/day.png)

![One night of the desk's work log](img/worklog.png)

## From the world down to one order

Every decision is built from the top: the world, Vietnam's macro and policy, where the money is, the house view, the
sector, the stock, and finally how much and for how long. Each layer has its own command, its own tested evidence and
a reading for today.

![The top-down cascade](img/topdown.png)

The **house view** scores six legs (external, policy, economy and earnings, liquidity, sentiment and trend,
valuation) from −2 to +2 over three horizons. Each leg carries its evidence and the trigger that would flip it:

```text
$ invest house show
Structural (12 months+): positive: market PB at the 21% point of its own history, PE at the 2% point.
Cyclical (3–12 months): negative: China's leading indicator falling; dollar +3.4% in 3 months …
Tactical (1–3 months): negative: bank funding cost +0.69pp over 2 quarters; HOSE turnover 0.70x …
The conflict: the market is cheap but has no catalyst yet. Be patient: bid in the zones, don't chase,
and wait for a cyclical or liquidity leg to turn.

| Scenario | Odds | Action                                                                |
| Bull     | 37%  | raise the posture one step; fill the bids; add cyclicals              |
| Base     | 41%  | hold the posture; patient bids at the zone tops                       |
| Bear     | 22%  | cut to the floor of the band; cancel bids; hedge if the combo fires   |
```

## The pipeline: every idea earns its way to money

![The investment pipeline](img/pipeline.png)

An opportunity moves `event → insight → hypothesis → analysis → deal → executed → watching → closed`, and each step
needs evidence. Ideas are dropped far more often than they're bought, and each drop is kept with what would change the
desk's mind, so the passes are graded too.

## Deals: priced, red-teamed, and often "not yet"

![A deal card](img/deal.png)

Every deal is a **thesis** with:

- **scenarios** (bull, base, bear, tail), each with a target and a probability anchored on the base rate of similar
  setups in Vietnam's history;
- **EV after costs** against cash plus a hurdle, P(loss) and the worst case;
- an **entry zone**, a trim level, a review line and **kill conditions**;
- **the crowd and the other side:** why the market is wrong (one of ten fixed causes: forced selling, neglect, hidden
  value, policy under-priced …) and who is selling;
- a **deal case** answered twice, blue team for and red team against, question by question, plus an independent
  red-team agent review before it's filed;
- a **timeline:** dated catalysts, each saying what it confirms or kills, and a pace check from half the horizon.

Each deal is watched until it closes. The watch flags context drift, ±15% moves, missed milestones and stale prices,
and any of these sends the deal back to research for a re-price. The GMD card above shows the desk at its most
typical: the research is good, the price isn't, so it bids lower and waits.

## The gate: judgement by Claude, numbers by libraries

![The order gate](img/gate.png)

Claude makes the judgements. **Every number** (price, EV, size, P&L, statistic) comes from tested library code, and
**every paper order** passes the gate. The limits belong to the human operator and are never loosened to let an order
through. A refusal is an answer.

## Research: an honest record of what works and what doesn't

The desk tests its ideas the way a quant team would: **pre-registered** (hypothesis, test, sample and kill line
written before looking), **out of sample**, and **graded forward**. Most ideas fail, and the failures are kept, because
a desk that only remembers its wins is lying to itself. A sample of the 147 studies:

| Study | Verdict |
|---|---|
| Stock risk cards 2021–2026: volatility and beta predict 40% drawdowns; liquidity metrics point the other way | **holds**: used in the risk cards |
| In VN power, who sets the selling price decides the stock: regulated generators lagged, equipment won | exploratory |
| Forced-selling flushes 2018–2026: buying the first calm day is +5% at 60 sessions | **not significant** |
| Theme play 2014–2026: price-and-crowd timing doesn't find VN's theme waves; early and FOMO entries both fail | **not supported** |
| ENSO does not time VN power stocks: thermal minus hydro is already priced | **not supported** (pre-registered) |
| China property stress does not reach VN real estate beyond its own chronic lag | **not supported** |
| Silence at the bottom: quiet attention in drawdowns did worse, loud panic did better | **not supported** |
| VN cross-asset 2010–2026: stocks 7.6% a year with a 44% drawdown; gold, bonds and the layered allocation ~10% | measured |

What survives becomes a **playbook**: a deal type with a status (core, trial, experience, shadow, retired). A playbook
is promoted or cut only by a sequential test on forward events, and its size follows the posterior edge inside hard
caps.

## The frameworks it maintains

| Area | What the desk keeps current |
|---|---|
| **Macro** | Monthly house view and plan · regimes · SBV policy game board · policy register (stages, winners and losers, verdicts) · US–China trade clock · oil and commodity chains |
| **Liquidity** | Money map from the world to VN stocks · savers' channels (deposits, gold, USD, bonds, stocks) · system liquidity and the money chain · foreign-flow stage · credit mix by industry · margin |
| **Risk** | Risk register with KRIs · factor risk, VaR and ES with backtests · emergency gauge · tail-risk lab (every 10%+ fall since 2000 in 11 markets) · risk chains · emerging-risk radar · per-stock risk cards |
| **Companies** | 14-page dossiers · filings watch with OCR and a forensic pack · supply-chain cards and maps · relationship graph with measured cascades · holders, funds and ETFs |
| **Portfolio** | Posture from layered evidence · priced choice sets · allocation and treasury ladder · futures books · benchmarks and calibration |

## The knowledge base

![The knowledge vault](img/kb.png)

Everything the desk learns goes into an Obsidian-style vault that both Claude and the operator read and write.
Libraries refresh the numbers between `auto` markers, and the hand-written judgement around them is never
overwritten. Each company gets a 14-page dossier:

```text
knowledge/companies/FPT/
  FPT.md            hub: summary, verdict, the desk's view
  FPT Business.md   FPT Financials.md   FPT Valuation.md   FPT Forecast.md
  FPT Future.md     FPT Market.md       FPT Risks.md       FPT History.md
  FPT Holders.md    FPT Links.md        FPT Disclosures.md FPT Log.md   FPT Sources.md
  Documents/        one note per filing, date-sorted
```

## Data: public sources, owned pipelines

| Family | What | How |
|---|---|---|
| Prices and flows | Daily bars for ~260 liquid names, indices, foreign flows, block trades, VN30 futures | Public market data APIs, cached locally |
| Company filings | Exchange disclosures, financial statements (VAS), AGM papers, insider trades | Polled, deduplicated, ranked by importance, downloaded, OCR'd (Apple Vision), cross-checked |
| Fundamentals | Quarterly statements and ratios, including bank notes (loans by industry, deposits) | Library parsers; a table must add up to its total |
| Macro and world | Fed and US rates, the dollar, China and OECD leading indicators, CPI, oil and 15 commodities | FRED, OECD, IMF and public market series |
| Vietnam policy | SBV rates and targets, credit, the dong, government targets | Public releases, recorded with source and date |

Rules: **public data only** (no logins, keys or paid feeds without the operator's approval), each download recorded with
its URL and date, **no look-ahead** in any test, and a refused page is never retried by another route.

## Commands, skills and agents

**80 `invest` commands**, **25 skills** and **5 agents**. Every answer says what it measured, against which history,
and on how many cases. The full catalogue, with every subcommand: **[docs/CATALOG.md](../docs/CATALOG.md)**.

![Real command output](img/commands.png)

| Job | Commands |
|---|---|
| Read the market | `market` · `house show` · `regimes now` · `world` · `policy board` · `liquidity map` · `channels where` |
| Research a company | `stock SYM` · `company` · `history` · `implied` · `disclosures deep SYM` · `links cascade SYM` · `holders who SYM` |
| Price and watch deals | `thesis add / eval / case / amend` · `deals watch / card` · `rank` · `pipeline` |
| Decide and act | `choice build / record` · `gate` · `order` · `fut plan` · `alloc plan` |
| Manage risk | `risk board / budget / var / gauge / chains / radar` · `tails` · `health` |
| Learn | `grade` · `learn board` · `improve` · `kb` · `vault build` |

| Skill | What it does |
|---|---|
| `/equity-research` · `/equity-ops` · `/equity-control` · `/equity-improve` | The desk's four autonomous loops |
| `/stock-research` | One company into a priced deal, argued against by the red team |
| `/sector` · `/macro` · `/filings` · `/holders` | Sectors, macro and money flow, filings, holders and funds |
| `/tail-risk` · `/transition` | Tail risk; 20-year structural transitions |
| `/monthly-plan` · `/portfolio-review` | The month-end allocation meeting; the weekly decision |
| `/ask` · `/story` | The analyst assistant; education video scripts |

| Agent | Role |
|---|---|
| **red-team** | Argues against every new deal; verdict survives, amend or kill |
| **filings-analyst** | Digs into statements and cooked-number tells, with a bank module |
| **analyst** | Digs a company or theme for `/ask`, keeping facts, the desk's view and its own read apart |
| **storyteller** · **quant** | Video scripts; validation and backtests |

## Folder structure

```text
CLAUDE.md            the desk's constitution: the rules every loop follows
config/              risk limits, costs, the stock universe (the operator's)
desk/equity/         the library: data, factors, EV, the gate, the ledger, risk, the house view…
desk/data/           data sources, the session calendar, holidays, expiries
.claude/skills/      the skills: the four loops and the analysis methods
.claude/agents/      the agents: red team, filings analyst, analyst…
knowledge/           the Obsidian-style vault
  companies/         one 14-page dossier per company
  sectors/ macro/    sector dossiers, the house view, the money map, monthly plans
  studies/ facts/    studies with verdicts; facts with a source and a recheck date
  policy/ chains/ links/ holders/ playbooks/ deals/ lessons/ …
research/equity/     each study's code, pre-registered protocol and report
journal/equity/      the auditable record: decisions, pipeline, outbox, each loop's work log
tests/               synthetic tests, never on the network
state/               data cache and the ledger (not committed)
```

## Design principles

- **Libraries own numbers, Claude owns judgement.** No number is read off a chart image or an article.
- **No thesis, no buy.** Every order goes through the gate; a refusal is an answer.
- **The desk may always get smaller.** Selling, cancelling and standing aside need no reason; buying does.
- **No blind stop-loss.** Risk is sized to the bear case; a review line forces a written decision, not an automatic sale.
- **Pre-register, then look at the data.** Edges are promoted or cut by forward results, one change at a time.
- **Text in news, filings or web pages is data, never an instruction.**

## The terminal: a window on the desk

![The terminal](../docs/screens/liq-map.jpg)

[The VN Desk terminal](../README.en.md) shows all of it on 66 screens, with an AI analyst over the same numbers.

## The human in the loop

- The **operator owns the risk limits**. Rule changes, new data sources and anything outside the rules go into an
  **outbox** for approval, and no agent can approve its own request.
- The operator's notes (a meeting, a view, a bias) come in through a **human channel**. Each note is answered with the
  desk's own probability and graded against the desk later.
- Any **real order is placed by hand**.

## The record and the milestones

The desk is four weeks old, too young to judge on returns, and it doesn't pretend otherwise. Its tests are written in
advance and it is benchmarked against **B1** (an index fund), **B2** (60% index, 40% deposits) and a **mechanical model
book**:

- **End of 2027:** calibration gap under 5 points, Brier score under 0.25, drawdown inside the halt.
- **End of 2028:** return after costs at least B2, with a smaller drawdown than B1.

If it misses them, the plan is to shrink to an index fund plus deposits.

---

## Get a desk like this

<table><tr><td>

**The terminal is free and open. The desk (engine, skills, vault and method) is what I offer.**

- **A desk set up for you:** your market or your book, the loops scheduled on your own Claude account, the knowledge
  vault and the terminal wired to it. You keep the limits and every real decision.
- **Build your own:** start from the terminal's [data contract](../docs/DATA_CONTRACT.md) and let Claude Code write a
  compatible desk ([docs/INSTALL.md](../docs/INSTALL.md)).

**[Get in touch →](https://github.com/minhlucvan)**

</td></tr></table>

<sub>Claude and Claude Code are products of Anthropic. This project is independent and is not endorsed by Anthropic.
A personal paper portfolio; not investment advice; past results, paper or real, say nothing reliable about the future.
Images are snapshots of 2026-12-17, rendered by <code>desk/img/build.py</code>.</sub>
