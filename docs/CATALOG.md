<p align="right"><a href="vi/CATALOG.md">🇻🇳 Tiếng Việt</a> · <b>🇬🇧 English</b></p>

# The desk's full catalogue

Everything the desk uses every day: 80 `invest` commands, 25 Claude Code skills and 5 agents. The overview is in
[desk/README.en.md](../desk/README.en.md).

One rule covers all three: **libraries own numbers, Claude owns judgement.** Every figure (price, EV, size,
statistic) comes from a tested `invest` command, and every paper order goes through the gate.

## 1. `invest` commands

The "subcommands" column lists each command's actions. Output is English; add `--json` for raw data.

### Market and macro

| Command | What it does | Subcommands |
|---|---|---|
| `market` | The market at a glance: indices, breadth, regime, leading groups | |
| `regimes` | VN and US rate regimes, the VNINDEX trend, FX; which sectors led or lagged in each | `now` `study` |
| `house` | The house view: six legs, three horizons, scenarios with odds and actions | `show` `study` |
| `monthly` | The monthly plan: a 24-factor matrix since 2007, stock weight, sector tilts, analogue months | `build` `show` `grade` `study` `headlines` `topdown` |
| `world` | The world-trade board: China's supply side, US demand, the trade clock | `board` `study` |
| `policy` | The SBV game board (its next move from its published targets) and the policy register | `board` `register` `list` `show` `add` `stage` `next` `verdict` `grade` `note` `shift` `dates` `vault` `study` |
| `sbv` | The SBV conditions index across its channels | `show` `study` `record` |
| `cycles` | Long cycles: the VN market and the 5-year plan | |
| `views` | Tests of the operator's own viewpoints (champions, crowd, commodities, liquidity, policy) | `champions` `crowd` `commodity` `liquidity` `policy` |
| `oil` | The oil chain: oil → margins → CPI → SBV, Fed → VNINDEX, measured | `board` `study` `record` `grade` |
| `commodity` | 15 commodities → CPI, rates, FX, VNINDEX, sectors | `board` `study` `show` `record` |
| `enso` | ENSO and power stocks (thermal minus hydro), a pre-registered study | `show` `study` `fetch` |
| `transition` | 20-year structural transitions (AI first): milestones, signposts, scenarios, value chain | `board` `mark` `add` `record` `fetch` |
| `credit` | The credit gap: credit growth minus nominal GDP growth | `show` `study` `record` `grade` |
| `creditmix` | Which industries the banks lend to, read from the statement notes (with OCR); good and bad corporate debt | `show` `build` `bank` `corp` |

### Money flow and liquidity

| Command | What it does | Subcommands |
|---|---|---|
| `liquidity` | A five-layer money map from the world to VN stocks; foreign flow; system liquidity | `map` `show` `foreign` `system` |
| `channels` | Savers' channels (deposits, gold, USD, bonds, stocks): where the money is going | `board` `where` `history` `study` `record` `grade` `add` `list` |
| `crowd` | Whether the crowd is in or out of a stock, and what that has meant | `study` `show` `market` |
| `flowstory` | Money-flow stories: which story the market believes, and which stocks it would pick | `market` `check` `stage` `show` `tell` `status` `cycles` `study` `list` |
| `layers` | Sector picking vs stock picking: the return split into weight, sector and stock | `attrib` `study` `record` `grade` `list` |

### Companies

| Command | What it does | Subcommands |
|---|---|---|
| `stock` | One stock top down: plan, sector, story, opportunity, risk, holders, deal, a checklist of what is missing | |
| `company` | Statements, ratios, valuation against its own 5 years | |
| `compare` | Several names side by side | |
| `screen` | Factor screens, by sector or subsector | |
| `history` | Base rates: how often this happened and what the price did after | |
| `implied` | The profit growth the price implies | |
| `cashflow` | A 12-month cash projection | |
| `spread` | Margin = output price − inputs; a nowcast of the quarter before the report | `board` `show` `study` `record` `grade` `clock` |
| `chain` | Per-company supply-chain cards; which signals just fired | `watch` `done` |
| `links` | The relationship map (ownership, groups, shared people and holders) and measured cascades | `build` `show` `graph` `study` `scan` `vault` `cascade` |
| `holders` | Who holds a stock (funds, ETFs, prop desks), each fund's book, cash-out stress | `build` `who` `fund` `funds` `etf` `stress` `book` `study` `vault` |
| `disclosures` | The filings watch: poll, rank, download and OCR, the cooked-numbers forensic pack | `poll` `list` `rank` `show` `digest` `deep` `done` `registry` |
| `news` | News by symbol or market-wide | |
| `sector` | Sector dossiers: stance, context, valuation, supply chain, risks, catalysts | `board` `show` `build` `tasks` |
| `coverage` | How many liquid names have a verdict; the first-pass queues | |
| `scout` | The weekly scout in two lanes (liquid names, and quality names nobody watches) | `show` `record` `grade` |
| `corp` | Book cash and stock dividends | `cash` `stock` |

### Deals

| Command | What it does | Subcommands |
|---|---|---|
| `thesis` | Investment theses: add, re-price, the blue-team / red-team deal case, close and grade | `add` `list` `show` `amend` `eval` `case` `review-case` `close` |
| `ev` | Expected value after costs from a scenario set | |
| `deals` | Deal watch: flags, cards, drivers, milestones, an HTML page | `watch` `card` `driver` `page` `milestone` `mark` `milestones` |
| `pipeline` | The pipeline from event to deal, and a review of the pipeline itself | `add` `advance` `board` `review` |
| `idea` | The idea log | `add` `update` `list` |
| `rank` | Deals and holdings ranked by EV | |
| `playbook` | The deal types the desk hunts: status, scan, scoreboard, caps | `list` `show` `scan` `board` `exposure` `notes` |
| `dealhist` | Historical VN deals and repeat games (dividend run-ups, index reviews, bonus shares) | `deals` `games` `corporate` `calendar` `watch` |
| `entry` | The entry lab: buy now or in tranches, bid lower or wait for a turn | `show` `study` |
| `event` | The event and black-swan protocol: detect, facts, prices, stress, decide | `scan` `open` `update` `assess` `plan` `list` `close` `drill` `hedge` |
| `calendar` | Catalysts ahead: reports, index reviews, FOMC, expiries, holidays | |
| `methods` | Stock-picking methods compared on history | |

### Decisions and orders

| Command | What it does | Subcommands |
|---|---|---|
| `choice` | Every decision as a priced choice set (cash, buy, wait, trim, switch); the best alternative across stress worlds | `build` `record` `review` `show` |
| `decide` | Record a decision with EV and odds | |
| `gate` | Ask the gate whether an order would pass, without placing it | `buy` `sell` `cancel` |
| `order` | Place a paper order through the gate | `buy` `sell` `cancel` |
| `fut` | VN30 index futures as an instrument: the playbook plan, its own gate, orders | `buy` `sell` |
| `alloc` | Cash, stocks, margin and hedge targets; rebalancing | `plan` `rebalance` `margin` `study` `show` `crash` |
| `treasury` | Idle cash and the deposit ladder | `plan` `request` `place` `redeem` `list` `study` `record` `grade` |
| `fund` | The fund layer: units, deposits and withdrawals (operator only) | `status` `deposit` `withdraw` `release` `payout` `plan` |
| `style` | Investment style: drawdown tolerance, a position's round trip | `all` `roundtrip` `tolerance` |
| `model` | The rule-based model book to compare against | |

### Risk

| Command | What it does | Subcommands |
|---|---|---|
| `risk` | The register, risk budget, VaR, factors, the emergency gauge, risk chains, the radar, structural risks, stock risk cards, priced risk, the opportunity board | `board` `price` `review` `budget` `var` `backtest` `attrib` `factors` `record` `opportunity` `gauge` `chains` `radar` `structural` `stocks` `priced` |
| `tails` | The tail-risk lab: every 10%+ fall since 2000 in 11 markets, and today's phase | `board` `study` `episodes` |
| `health` | The book's health check: alerts that need a written answer | |

### Learning, control and the human

| Command | What it does | Subcommands |
|---|---|---|
| `grade` | The desk graded against B1, B2 and the model book | |
| `learn` | The adaptive learning engine: each playbook's estimated edge, sequential tests, decay alarms | `board` `show` `report` `grade` `veto` `cred` |
| `improve` | The self-improvement loop: findings, pre-registered experiments, grades | `card` `findings` `audit` `propose` `start` `grade` `close` `list` |
| `control` | Control above the two loops: weekly objectives, loop health | `review` `plan` `close` `list` |
| `kb` | The knowledge base: facts, events, insights, hypotheses, studies, lessons | `add` `update` `list` `index` |
| `vault` | Refresh the numbers in the vault (only between `auto` markers) | `build` |
| `human` | The human channel: field requests to the operator, their notes, human vs machine grading | `list` `add` `respond` `grade` `score` `ask` `triggers` |
| `outbox` | Requests waiting for the operator's decision | `add` `list` `show` `approve` `deny` `answer` `done` `withdraw` `page` |
| `inbox` | Questions and ideas captured by `/ask`, which become research tasks | `add` `list` `done` `drop` |
| `brief` | The operator's brief (read-only) | |

### Daily operations

| Command | What it does | Subcommands |
|---|---|---|
| `data` | Sync data, rebuild the universe, foreign flow | `sync` `status` `broad` `flows` |
| `tick` | The end-of-day close: marks, margin interest, VaR, futures | |
| `agenda` | Each loop's task list, by priority | |
| `status` · `book` · `report` | Status, the book, reports | |
| `loop` · `research` · `watch` | The loop log, research status, the watchlist | |

## 2. Skills

Each skill packages the method for one job; call it in Claude Code with `/skill-name`.

### The loops

| Skill | What it does |
|---|---|
| `/equity-research` | One research tick: read the market, research companies into priced deals, find edges, keep the vault. Never orders. |
| `/equity-ops` | One operations tick: data, NAV health, news and events, decisions, paper orders through the gate, reconciliation, grading. |
| `/equity-control` | The control layer: weekly objectives, a daily grade of both loops, steering. |
| `/equity-improve` | The self-improvement cycle: grade six layers, fix errors with a test, one method experiment at a time. |
| `/equity-loop` · `/equity-desk` | One combined cycle, and the loop reference. |

### Analysis

| Skill | What it does |
|---|---|
| `/stock-research` | One company into a priced deal: business, the crowd's story, statements, cash flow, scenarios, EV, entry zone, kill conditions, red team. |
| `/sector` | One industry in ten steps, hunting the sub-segment where the opportunity sits. |
| `/macro` | The money chain from the world to stocks: where the money stops and what would unblock it. |
| `/filings` | The filings watch: rank, read the report, decide whether it forces a re-price. |
| `/holders` | Funds, ETFs, prop desks: who holds what, cash-out stress, whether the book is one bet. |
| `/tail-risk` | Tail risk: classify falls, measure their anatomy, apply them to today's book. |
| `/transition` | 5–20 year structural transitions (AI first). |
| `/monthly-plan` | The month-end allocation meeting: the true view of the market, next month's plan top down. |
| `/portfolio-review` | The weekly decision: weight, EV ranking, buy, hold, trim, switch. |

### Assistant and content

| Skill | What it does |
|---|---|
| `/ask` | The operator's analyst: answers on the book, deals, companies, macro and news, with sources. Read-only. |
| `/story` | Education video scripts from sourced numbers. No buy or sell calls. |

### Community skills

Eight skills come from tradermonty's open-source skill set (licence kept in `UPSTREAM_LICENSE_tradermonty.txt`):
`backtest-expert`, `data-quality-checker`, `edge-strategy-reviewer`, `market-news-analyst`, `position-sizer`,
`scenario-analyzer`, `strategy-pivot-designer`, `trade-hypothesis-ideator`.

## 3. Agents

Agents are independent colleagues, for a view that is not anchored on the main loop's reasoning.

| Agent | Role |
|---|---|
| **red-team** | Argues against every new deal like an investment committee's devil's advocate: a "variant" that is really consensus, pillars without evidence, a bear case set too shallow, crowd risk. Returns ranked objections and one verdict: survives, amend or kill. |
| **filings-analyst** | Digs one company from the forensic pack, the latest report and the dossier: earnings quality, cooked-number tells, expectations vs reality; a bank module for banks. |
| **analyst** | The analyst behind `/ask`: digs a company, deal or theme, keeping facts, the desk's view and its own read apart. |
| **storyteller** | Writes `/story` scripts, using only numbers in the fact pack. |
| **quant** | Validation and backtests (from the retired intraday futures desk). |

All five are read-only: no agent orders or writes a thesis itself.
