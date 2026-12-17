// LIQ: liquidity (DESIGN_DASHBOARD_UI.md §4.4). Sources: server/sources/liq.yml. Read-only, no order control.
import { L, type Screen, type WidgetEntry } from '@/screens/types'
import * as W from './widgets'
import * as S from './stack'

const MAP = 'invest liquidity map'
const w = (id: string, name: string, shows: string, fedBy: string, home: string, C: WidgetEntry['C'], params = '–'): WidgetEntry => ({
  id, name, shows, params, fedBy, home, C,
})

export const widgets: WidgetEntry[] = [
  w('liq.stack', 'Money stack', 'world → SBV → banks → brokers → VN stocks, top down; tiles coloured by their history; the choke point', MAP, 'LIQ MAP', S.LiqStack),
  w('liq.channels', 'Channel map', "savers' channels: what each pays, stocks vs the safe ones, the 6-month race, pressure and flags", 'invest channels board', 'LIQ MAP', S.LiqChannels),
  w('liq.chancol', 'Channels column', 'channel map with its history below, one scrolling column', 'invest channels board, invest channels history', 'LIQ MAP', S.LiqChannelColumn, 'years'),
  w('liq.chanleft', 'Channel charts', 'race heatmap, savings flow, yields, stocks vs deposits, gold and the dollar, one scrolling column', 'invest channels history, invest channels board', 'LIQ CHAN', S.LiqChannelCharts),
  w('liq.moved', 'Did money move?', 'traded value y/y against the 12-month deposit rate', 'invest channels history', 'LIQ CHAN', S.LiqMoneyMoved, 'years'),
  w('liq.flowheat', 'Where the money is flowing', "each channel's flow vs its own history, and its lead or lag vs stock turnover", 'invest channels history, invest channels board', 'LIQ CHAN', S.LiqFlowHeat, 'years'),
  w('liq.where', 'Where the money is going now', 'each channel ranked by its money flow vs its own history, with the 3-month direction', 'invest channels where', 'LIQ CHAN', S.LiqWhere),
  w('liq.race', 'Where the money was paid best', "each channel's 6-month pay by month, the leader, over traded value y/y and the deposit rate", 'invest channels history', 'LIQ CHAN', S.LiqChannelRace, 'years'),
  w('liq.a5', 'Savings flow (A5)', 'deposit rate off its peak (trigger) + traded value y/y (confirmation) → state', 'invest channels board', 'LIQ CHAN', S.LiqSavingsFlow, 'history'),
  w('liq.chanspread', 'Stocks vs deposits over time', 'earnings yield − deposit spread against VNINDEX', 'invest channels history', 'LIQ CHAN', S.LiqChannelSpread, 'years'),
  w('liq.gold', 'Gold and the dollar', 'SJC premium over world gold and USD/VND', 'invest channels history', 'LIQ CHAN', S.LiqGoldFx, 'years'),
  w('liq.chanhist', 'Channels over time', 'earnings yield, deposit, VN 10y and the pressure composite', 'invest channels history', 'LIQ MAP', S.LiqChannelHistory, 'years'),
  w('liq.map', 'Money map', 'five layers, arrows, the choke point', MAP, 'LIQ MAP', W.LiqMapW, 'layer'),
  w('liq.chain', 'Liquidity', 'layer arrows and the choke point, compact', MAP, 'MAC OVR', W.LiqChain),
  w('liq.measures', 'Layer measures', "one layer's measures with changes and percentiles", MAP, 'LIQ WORLD', W.LiqMeasures, 'layer'),
  w('liq.reading', 'Liquidity reading', 'choke reading, WATCH flags, layer notes', MAP, 'LIQ MAP', W.LiqReading, 'layer'),
  w('liq.howto', 'How to read the map', 'vault guide to the map', 'vault macro/Liquidity map.md', 'LIQ MAP', W.LiqHowToRead),
  w('liq.gaps', 'Not measured', 'data the desk does not have, by layer', `${MAP}, invest risk structural`, 'LIQ WORLD', W.LiqGaps, 'layer'),
  w('liq.gauges', 'Structural gauges', 'gauges of a group with percentile and verdict', 'invest risk structural', 'LIQ MRGN', W.LiqGauges, 'group'),
  w('liq.loans', 'Where the loans go', 'pooled bank credit by industry', 'invest creditmix show', 'LIQ BANK', W.LiqLoans),
  w('liq.rebank', 'Real-estate lending by bank', "each bank's real-estate share and growth", 'invest creditmix show', 'LIQ BANK', W.LiqReBank),
  w('liq.debtq', 'Borrowers: debt quality', 'listed debt by ability to pay, credit gap', 'invest creditmix corp, invest credit show', 'LIQ BANK', W.LiqDebtQuality),
  w('liq.system', 'System liquidity', 'the giant balance sheet: BOP (external door), bank credit (domestic door), the SBV sheet and M2 = NFA + credit, the tide state', 'invest liquidity system', 'LIQ SBV', W.LiqSystem),
  w('liq.fxstage', 'Foreign flow stage', 'foreign outflow pace, stage (accelerating / steady / slowing / turning), depth, wave, price impact and absorption, money rows', 'invest liquidity foreign', 'LIQ FLOW', W.LiqForeignStage),
  w('liq.flowchart', 'Foreign net flow', 'daily foreign net and put-through net', 'invest data flows', 'LIQ FLOW', W.LiqFlowChart),
  w('liq.flowdays', 'Flow by day', 'foreign net, put-through, traded value per day', 'invest data flows', 'LIQ FLOW', W.LiqFlowDays),
  w('liq.topflow', 'Most bought / sold', "last session's foreign buys and sells", 'invest data flows', 'LIQ FLOW', W.LiqTopFlow),
  w('liq.blocks', 'Largest block trades', "last session's put-through by name", 'invest data flows', 'LIQ FLOW', W.LiqBlocks),
  w('liq.meant', 'What it has meant', 'foreign selling waves study', 'vault holders/_Holders.md', 'LIQ FLOW', W.LiqMeant),
  w('liq.funds', 'Largest holders', 'disclosed holders grouped by manager', 'invest holders funds', 'LIQ FUND', W.LiqFunds),
  w('liq.etfs', 'ETFs', 'estimated ETF baskets', 'vault holders/_Holders.md', 'LIQ FUND', W.LiqEtfs),
  w('liq.stress', 'ETF and fund cash-out', 'forced selling in days of traded value, market-wide', 'vault holders/_Holders.md', 'LIQ FUND', W.LiqStress),
]

// WORLD / SBV / MRGN share one layout: measures · index or gauges · reading · not measured.
const layer = (l: string, right: ReturnType<typeof L>) => () => [
  L('liq.measures', '1 / 8', '1 / 5', { layer: l }),
  right,
  L('liq.reading', '1 / 8', '5 / 7', { layer: l }),
  L('liq.gaps', '8 / 13', '5 / 7', { layer: l }),
]

export const screens: Record<string, Screen> = {
  'LIQ MAP': {
    src: `${MAP} · invest channels board · invest channels history`,
    cells: () => [
      L('liq.stack', '1 / 8', '1 / 7'),
      L('liq.chancol', '8 / 13', '1 / 7'),
    ],
  },
  'LIQ CHAN': {
    src: 'invest channels history · invest channels board',
    cells: () => [
      L('liq.chanleft', '1 / 9', '1 / 7'),
      L('liq.channels', '9 / 13', '1 / 7'),
    ],
  },
  'LIQ WORLD': { src: `invest liquidity show World · invest risk structural`, cells: layer('World', L('liq.gauges', '8 / 13', '1 / 5', { group: 'external,valuation' })) },
  'LIQ SBV': {
    src: `invest liquidity system · invest liquidity show SBV · invest sbv show`,
    cells: () => [
      L('liq.system', '1 / 9', '1 / 7'),
      L('liq.measures', '9 / 13', '1 / 4', { layer: 'VN: SBV & FX' }),
      L('mac.sbvidx', '9 / 13', '4 / 6'),
      L('liq.gaps', '9 / 13', '6 / 7', { layer: 'VN: SBV & FX' }),
    ],
  },
  'LIQ MRGN': { src: `invest liquidity show Brokers · invest risk structural`, cells: layer('Brokers & margin', L('liq.gauges', '8 / 13', '1 / 5', { group: 'leverage,liquidity' })) },
  'LIQ BANK': {
    src: `invest liquidity show Banks · invest channels board · invest creditmix show · invest creditmix corp · invest credit show`,
    cells: () => [
      L('liq.measures', '1 / 7', '1 / 4', { layer: 'Banks' }),
      L('liq.a5', '7 / 13', '1 / 3'),
      L('liq.loans', '7 / 13', '3 / 5'),
      L('liq.rebank', '1 / 7', '4 / 7'),
      L('liq.debtq', '7 / 13', '5 / 7'),
    ],
  },
  'LIQ FLOW': {
    src: 'invest data flows --days 60 · invest liquidity foreign · vault holders/_Holders.md',
    cells: () => [
      L('liq.flowchart', '1 / 7', '1 / 4'),
      L('liq.fxstage', '7 / 10', '1 / 7'),
      L('liq.topflow', '10 / 13', '1 / 4'),
      L('liq.flowdays', '1 / 5', '4 / 7'),
      L('liq.blocks', '5 / 7', '4 / 7'),
      L('liq.meant', '10 / 13', '4 / 7'),
    ],
  },
  'LIQ FUND': {
    src: 'invest holders funds · vault holders/_Holders.md',
    cells: () => [
      L('liq.funds', '1 / 7', '1 / 7'),
      L('liq.etfs', '7 / 13', '1 / 4'),
      L('liq.stress', '7 / 13', '4 / 6'),
      L('liq.meant', '7 / 13', '6 / 7'),
    ],
  },
}
