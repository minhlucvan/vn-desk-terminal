// COM: commodities. BRD is the landscape; then one tab per commodity, each laid out for what matters about it:
// gold reads as money (SJC premium, real rates, the dollar, central banks), oil as the chain to VN inflation and the
// SBV, steel against iron ore and the steelmakers' margins, farm goods against the food basket, freight against the
// commodity cycle. Sources: server/sources/com.yml (`invest commodity board`, `oil board`, `gold board`,
// `spread board`), GET /api/commodity-study (the frozen study), the macro cache (yahoo_*.parquet), liq.channels.
import { L, type Cell, type Screen, type WidgetEntry } from '@/screens/types'
import { COMMODITY_TABS } from '@/nav/catalog'
import * as W from './widgets'

const BOARD = 'invest commodity board'
const STUDY = 'research/equity/commodity results.json'
const w = (id: string, name: string, shows: string, fedBy: string, home: string, C: WidgetEntry['C'], params = '–'): WidgetEntry => ({ id, name, shows, params, fedBy, home, C })

export const widgets: WidgetEntry[] = [
  w('com.board', 'Commodity landscape', 'every tracked commodity by group: last, 1/3/6m, 6m percentile, shock state, measured links', BOARD, 'COM BRD', W.ComBoard),
  w('com.movers', 'Who is moving', '1/3/6-month change, sorted', BOARD, 'COM BRD', W.ComMovers),
  w('com.findings', 'What the desk measured', 'the commodity → VN study: links that held, exploratory finds', STUDY, 'COM BRD', W.ComFindings),
  w('com.gold', 'Gold', 'world gold, SJC gold and its premium, what was measured', `${BOARD}, invest channels board`, 'COM BRD', W.ComGold),
  w('com.chart', 'Commodity price', 'one commodity: price history, changes, shock state', `macro cache, ${BOARD}`, 'COM OIL', W.ComChart, 'c'),
  w('com.links', 'From this price to Vietnam', 'the measured links to CPI, SBV, US 3m, VNINDEX, USD/VND, VN 10y', STUDY, 'COM OIL', W.ComLinks, 'c'),
  w('com.vn', 'Who in Vietnam is exposed', 'producer and user baskets, sectors, margins, as tested', STUDY, 'COM OIL', W.ComVn, 'c'),
  w('com.compare', 'Side by side', 'several cached prices rebased to 100', 'macro cache', 'COM STL', W.ComCompare, 'ids, labels, title'),
  w('com.spread', 'Margins on this price', 'spread cards: margin = output − inputs, nowcast', 'invest spread board', 'COM STL', W.ComSpread, 'syms'),
  w('com.oil', 'The oil chain', 'oil → CPI → SBV → stocks, link by link', 'invest oil board', 'COM OIL', W.ComOil),
  w('com.goldvn', 'Gold in Vietnam', 'SJC price, world gold in VND, the premium and its range', 'invest gold board', 'COM GOLD', W.GoldVn),
  w('com.goldsig', 'Gold signals', 'drawdown, stretch, the S1–S8 signals', 'invest gold board', 'COM GOLD', W.GoldSignals),
  w('com.golddrv', 'What moves gold', 'real rates, dollar, inflation, positioning, central banks', 'invest gold board', 'COM GOLD', W.GoldDrivers),
  w('com.golddates', 'Gold dates ahead', 'central-bank data, CPI, FOMC', 'invest gold board', 'COM GOLD', W.GoldDates),
]

const S = (id: string) => `yahoo_${id}`
const cmp = (title: string, pairs: [string, string][], note = '') => ({ title, ids: pairs.map((p) => S(p[0])).join(','), labels: pairs.map((p) => p[1]).join(','), note })
const FOOD = cmp('The food basket', [['ZR_F', 'Rough rice'], ['ZC_F', 'Corn'], ['ZS_F', 'Soybeans'], ['ZW_F', 'Wheat'], ['SB_F', 'Sugar #11']], 'Soy, corn and sugar lead VN CPI (measured); rice moves VN food prices directly.')
const METALS = cmp('The metals cycle', [['HG_F', 'Copper'], ['HRC_F', 'US hot-rolled coil'], ['TIO_F', 'Iron ore 62%'], ['DBC', 'Broad commodity ETF']])
const STEEL = cmp('Steel vs its input', [['HRC_F', 'US hot-rolled coil'], ['TIO_F', 'Iron ore 62%']], 'The gap is the steelmakers’ margin.')
const OIL = cmp('Crude and the basket', [['CL_F', 'WTI crude'], ['BZ_F', 'Brent'], ['NG_F', 'US natural gas'], ['DBC', 'Broad commodity ETF']])
const GOLD = cmp('Gold vs the dollar and rates', [['GC_F', 'Gold'], ['DX-Y_NYB', 'Dollar index'], ['TNX', 'US 10y yield']], 'Gold moves against real rates and the dollar (measured, same month).')
const FREIGHT = cmp('Freight and the cycle', [['BDRY', 'Dry-bulk freight ETF'], ['DBC', 'Broad commodity ETF'], ['HG_F', 'Copper']])
const CYCLE = cmp('One commodity cycle', [['DBC', 'Broad commodity ETF'], ['CL_F', 'WTI crude'], ['HG_F', 'Copper'], ['ZC_F', 'Corn']])

const c = (key: string) => ({ c: key })
const chart = (key: string, col: string, row = '1 / 4') => L('com.chart', col, row, c(key))
const links = (key: string, col: string, row = '1 / 4') => L('com.links', col, row, c(key))
const vn = (key: string, col: string, row = '4 / 7') => L('com.vn', col, row, c(key))
const spread = (syms: string, col: string, row = '4 / 7') => L('com.spread', col, row, { syms })
const compare = (p: Record<string, string>, col: string, row = '4 / 7') => L('com.compare', col, row, p)

// Farm goods share one layout: price and links, the food basket, the VN side (with spread cards where they exist).
const farm = (key: string, syms = ''): Cell[] => [
  chart(key, '1 / 7'), links(key, '7 / 13'),
  ...(syms ? [compare(FOOD, '1 / 5'), spread(syms, '5 / 9'), vn(key, '9 / 13')] : [compare(FOOD, '1 / 6'), vn(key, '6 / 13')]),
]

const LAYOUT: Record<string, Cell[]> = {
  oil: [chart('oil', '1 / 6'), L('com.oil', '6 / 9', '1 / 4'), links('oil', '9 / 13'), compare(OIL, '1 / 5'), spread('BSR,PLX,GAS,VJC,HVN', '5 / 9'), vn('oil', '9 / 13')],
  natgas: [chart('natgas', '1 / 8'), links('natgas', '8 / 13'), spread('GAS,DPM,DCM', '1 / 6'), vn('natgas', '6 / 13')],
  gold: [
    chart('gold', '1 / 6'), L('com.goldvn', '6 / 9', '1 / 4'), L('com.goldsig', '9 / 13', '1 / 4'),
    L('com.golddrv', '1 / 6', '4 / 7'), compare(GOLD, '6 / 10'), L('com.golddates', '10 / 13', '4 / 7'),
  ],
  copper: [chart('copper', '1 / 8'), links('copper', '8 / 13'), compare(METALS, '1 / 7'), vn('copper', '7 / 13')],
  steel: [chart('steel', '1 / 7'), compare(STEEL, '7 / 13', '1 / 4'), spread('HPG,HSG,NKG', '1 / 6'), links('steel', '6 / 10', '4 / 7'), vn('steel', '10 / 13')],
  ironore: [chart('ironore', '1 / 7'), compare(STEEL, '7 / 13', '1 / 4'), spread('HPG,HSG,NKG', '1 / 6'), links('ironore', '6 / 10', '4 / 7'), vn('ironore', '10 / 13')],
  rice: farm('rice'),
  sugar: farm('sugar', 'SBT'),
  cotton: farm('cotton', 'TCM'),
  corn: farm('corn', 'ANV,VHC,DBC'),
  soy: farm('soy', 'ANV,VHC,DBC'),
  wheat: farm('wheat'),
  coffee: farm('coffee'),
  freight: [chart('freight', '1 / 7'), links('freight', '7 / 13'), compare(FREIGHT, '1 / 6'), vn('freight', '6 / 13')],
  broad: [chart('broad', '1 / 7'), links('broad', '7 / 13'), compare(CYCLE, '1 / 7'), L('com.findings', '7 / 13', '4 / 7')],
}

export const screens: Record<string, Screen> = {
  'COM BRD': {
    src: `${BOARD} · ${STUDY} · invest channels board`,
    cells: () => [
      L('com.board', '1 / 8', '1 / 7'),
      L('com.movers', '8 / 13', '1 / 4'),
      L('com.gold', '8 / 11', '4 / 7'),
      L('com.findings', '11 / 13', '4 / 7'),
    ],
  },
  ...Object.fromEntries(
    COMMODITY_TABS.map((x) => [
      `COM ${x.code}`,
      { src: `macro cache · ${BOARD} · ${STUDY}${x.key === 'gold' ? ' · invest gold board' : x.key === 'oil' ? ' · invest oil board' : ''}`, cells: () => LAYOUT[x.key] },
    ])
  ),
}
