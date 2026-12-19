<div align="center">
<p align="center"><a href="README.md">🇻🇳 Tiếng Việt</a> · <b>🇬🇧 English</b></p>

![The Desk: an investment desk run by Claude](../docs/banner/desk.en.png)



# The Desk

### An autonomous AI investment desk for Vietnam's stock market, run every day by Claude

**Where [TradingAgents](https://github.com/TauricResearch/TradingAgents) answers the research question you type and [ai-hedge-fund](https://github.com/virattt/ai-hedge-fund) runs paper funds from investor agents, this desk runs a whole firm on its own, every day: research, priced deals, a risk gate, paper orders, grading and self-improvement.**

<p align="center">
  <a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runs%20on-Claude%20Code-d97757?style=flat-square" alt="Runs on Claude Code" />
  <img src="https://img.shields.io/badge/market-Vietnam%20·%20HOSE%20·%20HNX-da251d?style=flat-square" alt="Vietnam market" />
  <img src="https://img.shields.io/badge/paper-no%20broker%20connection-2ea44f?style=flat-square" alt="Paper only" />
</p>

`research → priced deals → decisions → paper orders → grading → self-improvement`

![How the desk runs](img/desk-loop.png)

**2,800+ knowledge notes** · **147 studies** ·
**80 commands** · **25 skills, 5 specialist agents**

<p align="center">
  <a href="https://vn-desk-terminal.vercel.app">Live demo</a> · <a href="#in-30-seconds">In 30 seconds</a> · <a href="#where-it-sits-among-ai-trading-agents">Compared</a> · <a href="#ask-the-desk-nine-real-conversations">Ask the desk</a> · <a href="#showcase-six-real-answers">Showcase</a> · <a href="#how-it-runs-four-autonomous-loops">How it runs</a> · <a href="#research-an-honest-record-of-what-works-and-what-doesnt">Research record</a> · <a href="#get-a-desk-like-this">Get one</a>
</p>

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

## Where it sits among AI trading agents

| | [TradingAgents](https://github.com/TauricResearch/TradingAgents) | [ai-hedge-fund](https://github.com/virattt/ai-hedge-fund) | [OpenAlpha](https://github.com/alex2loop/openalpha) | **The Desk** |
|---|---|---|---|---|
| **Unit of work** | a research question you type | a paper fund with a mandate (strategies, capital, cadence, tickers) | a name you ask about | **the whole book, every day** |
| **How it runs** | an interactive terminal agent, on request | you run each session, with an approval step; backtests over history | on your machine, on request and on a schedule | **four autonomous loops in Claude Code, with no one pressing enter** |
| **The team** | a main agent with equity, macro, quant and risk agents, and skills (DCF, earnings reviews …) | investor agents | bull, bear, synthesizer, trader, risk, fact-checker | **research, operations, control and improvement loops, plus analyst, red-team and filings agents** |
| **What it hands you** | a cited research answer, a PDF report | paper trades on a hash-chained ledger, equity curves vs a benchmark | entry, stop, take-profit and size | **priced deals (scenarios, EV, entry zone, kill lines), recorded decisions, a graded record** |
| **Market** | what its data service covers | what Financial Datasets covers | VN and US stocks, crypto, gold | **Vietnam, from world macro to one company** |

What the desk adds:

- **Memory that compounds.** 2,800+ notes: a dossier per company, sector dossiers, facts with recheck dates, every
  study and decision, read again on the next tick.
- **Research with kill lines.** Each idea is a pre-registered hypothesis with a baseline and a kill line; 147 studies
  carry a verdict, most of them "not supported", and those are kept.
- **Playbooks promoted by evidence.** A deal type earns capital through a sequential test on forward results, and is
  demoted or retired the same way.
- **Every call graded.** Decisions are stored with EV and odds and scored later (calibration, Brier, regret), against
  an index fund and a 60/40 book.
- **It changes its own method**, one tested step at a time, with a pre-registered metric and a review date.

These projects have different goals and each is good at its own; the descriptions are taken from their READMEs in
December 2026.

**A bad fit if** you want a bot that trades for you or a signal to copy: the desk never places a real order, and its
most common answer is "not yet".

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

Or just ask, in English or Vietnamese, as in the nine conversations below.

## Ask the desk: nine real conversations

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
