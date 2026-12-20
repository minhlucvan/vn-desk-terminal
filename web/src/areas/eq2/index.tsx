import { L, type Screen, type WidgetEntry } from '@/screens/types'
import { ChnCustomers, ChnDemand, ChnDrivers, ChnInputs, ChnSells, ChnSignals } from './chn'
import { BankCapital, BankChain, BankFunding, BankIncome, BankQuality, BankSpread, BankUpstream, BankValuation } from './bank'
import { ChnFrame, VinBridge, VinKpis, VinMap, VinProfit, VinSotp, VinWeight } from './addon'
import { ChnContext, ChnMargin, ChnPeers, ChnPosition, ChnPrices } from './chn2'
import { DealCatalysts, DealChart, DealDossier, DealFundamentals, DealLog, DealThesis } from './deal'
import { NoteList, NoteLog, NotePage, NoteYours } from './note'
import { OwnEtf, OwnHolders, OwnRoom, OwnStress } from './own'
import { RelCascade, RelLinks, RelMap, RelReading } from './rel'
import { HeatHistory, HeatToday } from './heat'
import { RiskDims, RiskFlags, RiskMeasures, RiskReading } from './risk'

// Company functions OWN REL CHN RISK DEAL NOTE (eq1 has DES GP FA VAL CN FIL). DESIGN_DASHBOARD_UI.md §4.1.
const w = (id: string, name: string, shows: string, fedBy: string, home: string, C: WidgetEntry['C']): WidgetEntry => ({
  id,
  name,
  shows,
  params: 'symbol',
  fedBy,
  home,
  C,
})

export const widgets: WidgetEntry[] = [
  w('eq.own.holders', 'Largest holders', 'disclosed holders by kind and manager', 'vault SYM Holders (invest holders who)', 'EQ OWN', OwnHolders),
  w('eq.own.room', 'Foreign room', 'foreign ownership, room used, foreign flow, free float', 'invest risk stocks --sym, vault SYM Holders', 'EQ OWN', OwnRoom),
  w('eq.own.etf', 'ETFs holding it', 'estimated ETF positions', 'vault SYM Holders (invest holders who)', 'EQ OWN', OwnEtf),
  w('eq.own.stress', 'If holders sell', 'cash-out stress (not available yet)', 'invest holders stress', 'EQ OWN', OwnStress),
  w('eq.rel.map', 'Relationship map', 'graph: 1 hop, cascade, whole graph', 'invest links show|cascade|graph', 'EQ REL', RelMap),
  w('eq.rel.links', 'Links', 'typed, dated links', 'invest links show', 'EQ REL', RelLinks),
  w('eq.rel.cascade', 'When it takes news', 'linked names’ event betas and drift', 'invest links cascade', 'EQ REL', RelCascade),
  w('eq.rel.reading', 'Links reading', 'hand notes on the links page', 'vault SYM Links', 'EQ REL', RelReading),
  w('eq.chn.inputs', 'Inputs', 'costs and inputs', 'vault SYM Supply chain', 'EQ CHN', ChnInputs),
  w('eq.chn.sells', 'What it sells', 'position in the chain', 'vault SYM Supply chain | SYM Business', 'EQ CHN', ChnSells),
  w('eq.chn.customers', 'Where the customers are', 'demand side: markets and buyers', 'vault SYM Supply chain | SYM Business', 'EQ CHN', ChnCustomers),
  w('eq.chn.demand', 'What moves demand', 'the scored chain tree', 'invest chain watch --no-news', 'EQ CHN', ChnDemand),
  w('eq.chn.drivers', 'Drivers', 'thesis drivers, ranges and last readings', 'invest thesis show, invest deals card', 'EQ CHN', ChnDrivers),
  w('eq.chn.signals', 'Chain signals', 'signal card: values, z, fired', 'invest chain watch --no-news', 'EQ CHN', ChnSignals),
  w('eq.chn.bank.chain', 'Bank: the money chain', 'funding in and uses out, latest quarter vs a year before', 'fundamentals cache (Vietcap IQ)', 'EQ CHN', BankChain),
  w('eq.chn.bank.spread', 'Bank: the spread', 'asset yield, cost of funds and NIM since 2018', 'fundamentals cache (Vietcap IQ)', 'EQ CHN', BankSpread),
  w('eq.chn.bank.upstream', 'Bank: upstream', 'SBV regime, credit target, system funding cost vs the bank, foreign room', 'invest policy board, invest company', 'EQ CHN', BankUpstream),
  w('eq.chn.bank.funding', 'Bank: funding and capacity', 'CASA, loans/deposits, loan and deposit growth', 'fundamentals cache (Vietcap IQ)', 'EQ CHN', BankFunding),
  w('eq.chn.bank.quality', 'Bank: asset quality', 'NPL, reserves, loan-loss cover', 'fundamentals cache (Vietcap IQ)', 'EQ CHN', BankQuality),
  w('eq.chn.bank.capital', 'Bank: capital and returns', 'ROE, cost/income, equity/assets, CAR', 'fundamentals cache (Vietcap IQ)', 'EQ CHN', BankCapital),
  w('eq.chn.bank.valuation', 'Bank: valuation history', 'PB and PE since 2018', 'fundamentals cache (Vietcap IQ)', 'EQ CHN', BankValuation),
  w('eq.chn.bank.income', 'Bank: from interest to profit', 'income lines, last 6 quarters', 'fundamentals cache (Vietcap IQ)', 'EQ CHN', BankIncome),
  w('eq.chn.position', 'Position in the chain', 'the chain note and the business note: what it makes, from what, for whom', 'vault chains/<chain>, SYM Business', 'EQ CHN', ChnPosition),
  w('eq.chn.prices', 'Prices along the chain', "the chain's world prices with the stock's price", 'macro cache (HRC, iron ore, urea, rice …), price cache', 'EQ CHN', ChnPrices),
  w('eq.chn.margin', 'Margin history', 'gross, EBIT and net margin by quarter; revenue and gross profit', 'vault SYM Financials', 'EQ CHN', ChnMargin),
  w('eq.chn.peers', 'Peers on the chain', 'the other chain cards with their tree scores and fired signals', 'invest chain watch --no-news', 'EQ CHN', ChnPeers),
  w('eq.chn.context', 'Imbalances, policies and cases', "the chain's imbalances and lessons, policies touching the name, linked cases", 'vault chain note, invest policy register, vault cases', 'EQ CHN', ChnContext),
  w('eq.chn.frame', 'Supply chain + add-ons', 'the CHN layout for the symbol, with the add-on frameworks that apply (strip; a panel where one is built)', 'addons.for_symbol over knowledge/frameworks/*.md', 'EQ CHN', ChnFrame),
  w('eq.addon.vin.map', 'Add-on Vingroup: group map', 'members, who owns what share and when; measured ownership links', 'vault frameworks/Vingroup.md, invest links show VIC', 'EQ CHN', VinMap),
  w('eq.addon.vin.bridge', 'Add-on Vingroup: cash bridge', 'VHM presale cash in, VinFast burn out, net new loans as the plug; quarters and years', 'invest cashflow VHM|VIC, vault frameworks/Vingroup.md', 'EQ CHN', VinBridge),
  w('eq.addon.vin.profit', 'Add-on Vingroup: profit quality', 'VIC gross profit vs financial and other income', 'fundamentals cache VIC (Vietcap IQ)', 'EQ CHN', VinProfit),
  w('eq.addon.vin.sotp', 'Add-on Vingroup: sum of the parts', 'low / mid / high vs the market cap and the inputs that move it', 'vault VIC Valuation.md, frameworks/Vingroup.md', 'EQ CHN', VinSotp),
  w('eq.addon.vin.kpis', 'Add-on Vingroup: kill KPIs', 'kill KPIs and signposts, the VIC-GROUP chain stage, the playbook line', 'vault frameworks/Vingroup.md, invest risk chains, playbooks.yml', 'EQ CHN', VinKpis),
  w('eq.addon.vin.weight', 'Add-on Vingroup: index weight', 'VIC and the family in HOSE and VN30', 'vault VIC Risks.md', 'EQ CHN', VinWeight),
  w('eq.risk.dims', 'Risk by dimension', '13 dimensions, worst-side percentile', 'invest risk stocks --sym', 'EQ RISK', RiskDims),
  w('eq.risk.measures', 'Risk measures', 'each metric vs peers and own history', 'invest risk stocks --sym', 'EQ RISK', RiskMeasures),
  w('eq.risk.flags', 'Risk flags', 'RED, AMBER, moving, radar', 'invest risk stocks --sym', 'EQ RISK', RiskFlags),
  w('eq.risk.reading', 'Risk reading', 'the dossier Risks page', 'vault SYM Risks', 'EQ RISK', RiskReading),
  w('eq.heat.history', 'Heat history and shocks', 'the stock’s heat vs the market and vs itself by month, price with the market’s outside shocks, its record around each (exploratory)', 'scripts/heat_calc.py stock SYM (long HOSE panel, macro_matrix)', 'EQ HEAT', HeatHistory),
  w('eq.heat.today', 'Heat today', 'momentum, stretch and crowd vs all liquid stocks, rank in its sector, the market’s heat', 'scripts/heat_calc.py market (price cache)', 'EQ HEAT', HeatToday),
  w('eq.deal2.chart', 'Deal chart', 'price with zone, targets, review line, fills', 'daily bars, invest thesis show, invest deals card', 'EQ DEAL', DealChart),
  w('eq.deal2.thesis', 'Thesis', 'EV, scenarios, pillars, kill, plans', 'invest thesis show', 'EQ DEAL', DealThesis),
  w('eq.deal2.catalysts', 'Catalysts', 'catalyst map or list', 'invest thesis show', 'EQ DEAL', DealCatalysts),
  w('eq.deal2.card', 'Deal card', 'versions, fills, drivers', 'invest deals card', 'EQ DEAL', DealDossier),
  w('eq.deal2.log', 'Notes and log', 'the dossier log, newest first', 'vault SYM Log', 'EQ DEAL', DealLog),
  w('eq.deal2.fund', 'Fundamentals', 'what the price implies; reading the accounts', 'invest thesis show, vault SYM Financials', 'EQ DEAL', DealFundamentals),
  w('eq.note.list', 'Dossier', 'the dossier’s pages', 'vault knowledge/companies/SYM/', 'EQ NOTE', NoteList),
  w('eq.note.page', 'Page', 'one dossier page', 'vault knowledge/companies/SYM/', 'EQ NOTE', NotePage),
  w('eq.note.yours', 'Your note', 'read-only (writes go through the desk)', '–', 'EQ NOTE', NoteYours),
  w('eq.note.log', 'Latest on the log', 'last log lines', 'vault SYM Log', 'EQ NOTE', NoteLog),
]

const p = (sym?: string) => ({ symbol: sym ?? 'FPT' })

export const screens: Record<string, Screen> = {
  'EQ OWN': {
    src: 'vault SYM Holders (invest holders who), invest risk stocks --sym',
    cells: (s) => [
      L('eq.own.holders', '1 / 8', '1 / 7', p(s)),
      L('eq.own.room', '8 / 13', '1 / 4', p(s)),
      L('eq.own.etf', '8 / 13', '4 / 6', p(s)),
      L('eq.own.stress', '8 / 13', '6 / 7', p(s)),
    ],
  },
  'EQ REL': {
    src: 'invest links show|cascade|graph, vault SYM Links',
    cells: (s) => [
      L('eq.rel.map', '1 / 8', '1 / 5', p(s)),
      L('eq.rel.reading', '1 / 8', '5 / 7', p(s)),
      L('eq.rel.links', '8 / 13', '1 / 3', p(s)),
      L('eq.rel.cascade', '8 / 13', '3 / 7', p(s)),
    ],
  },
  'EQ CHN': {
    src: 'vault chain + SYM notes, invest chain watch --no-news, macro and price cache, invest thesis show, invest policy register; banks: fundamentals cache, invest policy board; add-ons: knowledge/frameworks (addons.for_symbol), Vingroup: vault notes, invest cashflow, invest risk chains',
    // One frame widget lays out the common CHN panes (bank or chain layout) and, when an add-on applies, its strip and
    // panel (addon.tsx). The common layout itself lives in addon.tsx `commonChn`.
    cells: (s) => [L('eq.chn.frame', '1 / 13', '1 / 7', p(s))],
  },
  'EQ RISK': {
    src: 'invest risk stocks --sym, vault SYM Risks',
    cells: (s) => [
      L('eq.risk.dims', '1 / 5', '1 / 4', p(s)),
      L('eq.risk.flags', '1 / 5', '4 / 7', p(s)),
      L('eq.risk.measures', '5 / 13', '1 / 4', p(s)),
      L('eq.risk.reading', '5 / 13', '4 / 7', p(s)),
    ],
  },
  'EQ HEAT': {
    src: 'scripts/heat_calc.py: price cache, long HOSE panel, macro_matrix (exploratory, inbox Q-20261220-07)',
    cells: (s) => [
      L('eq.heat.history', '1 / 9', '1 / 7', p(s)),
      L('eq.heat.today', '9 / 13', '1 / 7', p(s)),
    ],
  },
  'EQ DEAL': {
    src: 'invest deals watch, invest thesis show, invest deals card, vault',
    cells: (s) => [
      L('eq.deal2.chart', '1 / 5', '1 / 4', p(s)),
      L('eq.deal2.fund', '1 / 5', '4 / 7', p(s)),
      L('eq.deal2.thesis', '5 / 9', '1 / 7', p(s)),
      L('eq.deal2.card', '9 / 13', '1 / 3', p(s)),
      L('eq.deal2.catalysts', '9 / 13', '3 / 5', p(s)),
      L('eq.deal2.log', '9 / 13', '5 / 7', p(s)),
    ],
  },
  'EQ NOTE': {
    src: 'vault knowledge/companies/SYM/',
    cells: (s) => [
      L('eq.note.list', '1 / 3', '1 / 7', p(s)),
      L('eq.note.page', '3 / 10', '1 / 7', p(s)),
      L('eq.note.yours', '10 / 13', '1 / 3', p(s)),
      L('eq.note.log', '10 / 13', '3 / 7', p(s)),
    ],
  },
}
