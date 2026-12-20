// Market area (MKT): OVR, MAP, MOV, SEC, BRD, FUT, SCR (DESIGN_DASHBOARD_UI.md §4.3). Sources: server/sources/mkt.yml.
import { L, type Screen, type WidgetEntry } from '@/screens/types'
import {
  MktActive,
  MktBreadth,
  MktChart,
  MktDist,
  MktFlow,
  MktFutRules,
  MktHeatmap,
  MktMovers,
  MktNA,
  MktPutThrough,
  MktScreen,
  MktSecBoard,
  MktStrip,
  MktTails,
  MktTilts,
  MktUpDown,
  MktWatchlist,
} from './widgets'
import { RecapGroups, RecapNames, RecapSignals, RecapTop, RecapWindowView } from './recap'
import { HeatShock } from '@/areas/map/heat'

const W = (id: string, name: string, shows: string, params: string, fedBy: string, home: string, C: WidgetEntry['C']): WidgetEntry => ({ id, name, shows, params, fedBy, home, C })

export const widgets: WidgetEntry[] = [
  W('mkt.strip', 'Indices', 'VNINDEX changes and drawdown, world tape', '–', 'invest market', 'MKT OVR', MktStrip),
  W('mkt.chart', 'Index chart', 'daily candles from the price cache', 'symbol (VNINDEX|VN30), days', 'price cache', 'MKT OVR', MktChart),
  W('mkt.breadth', 'Breadth', 'share above MA50/MA200, highs/lows, turnover, regime score, base rate', '–', 'invest market', 'MKT BRD', MktBreadth),
  W('mkt.flow', 'Foreign net flow', 'foreign net by session, 5d/20d, top buys and sells', 'days', 'invest data flows', 'MKT MOV', MktFlow),
  W('mkt.putthrough', 'Put-through', 'put-through value by session, largest names', '–', 'invest data flows', 'MKT MOV', MktPutThrough),
  W('mkt.heatmap', 'Heatmap', 'sectors and stocks, sized by traded value, coloured by the 1d / 1w / 1m / 3m change', 'span (1d|1w|1m|3m)', 'invest screen --top 400 + market board', 'MKT MAP', MktHeatmap),
  W('mkt.updown', 'Up / down', 'best and worst names today or this week (screen universe)', 'span (1d|1w), n', 'market board + invest screen', 'MKT MOV', MktUpDown),
  W('mkt.movers', 'Movers, 3 months', 'best and worst 3-month returns in the universe', 'n', 'invest screen --top 400', 'MKT MOV', MktMovers),
  W('mkt.active', 'Most traded', 'largest 20-day average traded value', 'n', 'invest screen --top 400', 'MKT MOV', MktActive),
  W('mkt.watchlist', 'Watchlist', 'the research watchlist: price, 3m, PE, factor score', '–', 'invest screen --watchlist', 'MKT OVR', MktWatchlist),
  W('mkt.tilts', 'Desk sector view', 'house-view group stances, ICB tilts, posture and bias', '–', 'invest monthly show', 'MKT SEC', MktTilts),
  W('mkt.secboard', 'Sector dossiers', 'stance, research basis and last review per group', '–', 'invest sector board', 'MKT SEC', MktSecBoard),
  W('mkt.tails', 'What followed each mode', 'VNINDEX 20/60-session tails by risk mode since 2007', '–', 'invest risk gauge', 'MKT BRD', MktTails),
  W('mkt.dist', '3-month returns', 'every stock\'s 3-month return, best to worst', '–', 'invest screen --top 400', 'MKT BRD', MktDist),
  W('mkt.futrules', 'Futures rules', 'each VN30F1M playbook rule as text', '–', 'invest playbook list', 'MKT FUT', MktFutRules),
  W('mkt.heat', 'Heat × shock', 'the market thermometer by month since 2007 and the outside shocks on it; how VNINDEX did after a shock that came hot vs cold; stock heat today and one stock’s record (same view as MAP HEAT)', '–', 'macro_matrix, broker margin, long HOSE panel, price cache (scripts/heat_calc.py; exploratory)', 'MKT HEAT', () => <HeatShock title='Heat × shock' />),
  W('mkt.screen', 'Screener', 'factor screen by sector, subsector, liquidity', 'sector, subsector, min_adv, top', 'invest screen', 'MKT SCR', MktScreen),
  W('mkt.recap.top', 'Recap: what mattered', 'a session ranked by surprise x relevance, with tape and breadth', 'date', 'invest recap day', 'MKT RCP', RecapTop),
  W('mkt.recap.groups', 'Recap: groups', 'groups by move and share of traded value vs 60 sessions', 'date', 'invest recap day', 'MKT RCP', RecapGroups),
  W('mkt.recap.names', 'Recap: unusual names', 'names beyond their own sigmas, with volume and flags', 'date', 'invest recap day', 'MKT RCP', RecapNames),
  W('mkt.recap.window', 'Recap: week or month', 'the window day by day and its best items', 'zoom (week|month), week, month', 'invest recap week|month', 'MKT RCP', RecapWindowView),
  W('mkt.recap.signals', 'Recap: signals', 'the flag scoreboard, forward then replay', '–', 'invest recap signals', 'MKT RCP', RecapSignals),
  W('mkt.na', 'Not available', 'a pane that has no read-only source yet', 'pane', '—', 'MKT SEC', MktNA),
]

export const screens: Record<string, Screen> = {
  'MKT OVR': {
    src: 'invest market, screen, data flows; market board, price cache',
    cells: () => [
      L('mkt.strip', '1 / 13', '1 / 2'),
      L('mkt.chart', '1 / 6', '2 / 5', { symbol: 'VNINDEX' }),
      L('mkt.heatmap', '6 / 10', '2 / 5'),
      L('mkt.watchlist', '10 / 13', '2 / 7'),
      L('mkt.breadth', '1 / 4', '5 / 7'),
      L('mkt.flow', '4 / 7', '5 / 7', { tops: 'no' }),
      L('mkt.updown', '7 / 10', '5 / 7', { span: '1d', n: '6' }),
    ],
  },
  'MKT MAP': {
    src: 'invest screen --top 400, market board',
    cells: () => [L('mkt.heatmap', '1 / 13', '1 / 7')],
  },
  'MKT HEAT': {
    src: 'macro_matrix · broker margin · HOSE panel · price cache (exploratory)',
    cells: () => [L('mkt.heat', '1 / 13', '1 / 7')],
  },
  'MKT MOV': {
    src: 'market board, invest screen --top 400, data flows',
    cells: () => [
      L('mkt.updown', '1 / 5', '1 / 4', { span: '1d', n: '8' }),
      L('mkt.updown', '1 / 5', '4 / 7', { span: '1w', n: '8' }),
      L('mkt.active', '5 / 9', '1 / 7'),
      L('mkt.flow', '9 / 13', '1 / 4'),
      L('mkt.putthrough', '9 / 13', '4 / 7'),
    ],
  },
  'MKT SEC': {
    src: 'invest screen --top 400, monthly show, sector board',
    cells: () => [
      L('mkt.na', '1 / 8', '1 / 2', { pane: 'secperf' }),
      L('mkt.heatmap', '1 / 8', '2 / 7'),
      L('mkt.tilts', '8 / 13', '1 / 3'),
      L('mkt.secboard', '8 / 13', '3 / 7'),
    ],
  },
  'MKT BRD': {
    src: 'invest market, risk gauge, screen --top 400',
    cells: () => [
      L('mkt.breadth', '1 / 5', '1 / 4'),
      L('risk.gauge', '5 / 9', '1 / 4'),
      L('mkt.tails', '9 / 13', '1 / 4'),
      L('mkt.dist', '1 / 9', '4 / 7'),
      L('mkt.na', '9 / 13', '4 / 7', { pane: 'bysector' }),
    ],
  },
  'MKT FUT': {
    src: 'price cache VN30, invest playbook list',
    cells: () => [
      L('mkt.chart', '1 / 9', '1 / 5', { symbol: 'VN30' }),
      L('mkt.na', '9 / 13', '1 / 3', { pane: 'f1m' }),
      L('mkt.na', '9 / 13', '3 / 5', { pane: 'basis' }),
      L('mkt.futrules', '1 / 13', '5 / 7'),
    ],
  },
  'MKT RCP': {
    src: 'invest recap day, week, signals',
    cells: () => [
      L('mkt.recap.top', '1 / 6', '1 / 5'),
      L('mkt.recap.groups', '6 / 10', '1 / 4'),
      L('mkt.recap.window', '10 / 13', '1 / 7', { zoom: 'week' }),
      L('mkt.recap.names', '6 / 10', '4 / 7'),
      L('mkt.recap.signals', '1 / 6', '5 / 7'),
    ],
  },
  'MKT SCR': {
    src: 'invest screen',
    cells: () => [L('mkt.screen', '1 / 13', '1 / 7')],
  },
}
