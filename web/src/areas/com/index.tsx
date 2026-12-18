// COM: commodities. The landscape (energy, metals incl. gold, agriculture, freight, the broad basket) and one commodity
// at a time: price, the measured links to VN macro and markets, and who in VN is exposed.
// Sources: server/sources/com.yml (`invest commodity board`), GET /api/commodity-study (the frozen study), liq.channels.
import { L, type Screen, type WidgetEntry } from '@/screens/types'
import * as W from './widgets'

const BOARD = 'invest commodity board'
const STUDY = 'research/equity/commodity results.json'
const w = (id: string, name: string, shows: string, fedBy: string, home: string, C: WidgetEntry['C'], params = '–'): WidgetEntry => ({ id, name, shows, params, fedBy, home, C })

export const widgets: WidgetEntry[] = [
  w('com.board', 'Commodity landscape', 'every tracked commodity by group: last, 1/3/6m, 6m percentile, shock state, measured links', BOARD, 'COM BRD', W.ComBoard),
  w('com.movers', 'Who is moving', '1/3/6-month change, sorted', BOARD, 'COM BRD', W.ComMovers),
  w('com.findings', 'What the desk measured', 'the commodity → VN study: links that held, exploratory finds', STUDY, 'COM BRD', W.ComFindings),
  w('com.gold', 'Gold', 'world gold, SJC gold and its premium, what was measured', `${BOARD}, invest channels board`, 'COM BRD', W.ComGold),
  w('com.chart', 'Commodity price', 'one commodity: price history, changes, shock state', `macro cache, ${BOARD}`, 'COM DES', W.ComChart, 'commodity'),
  w('com.links', 'From this price to Vietnam', 'the measured links to CPI, SBV, US 3m, VNINDEX, USD/VND, VN 10y', STUDY, 'COM DES', W.ComLinks, 'commodity'),
  w('com.vn', 'Who in Vietnam is exposed', 'producer and user baskets, sectors, margins, as tested', STUDY, 'COM DES', W.ComVn, 'commodity'),
]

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
  'COM DES': {
    src: `macro cache · ${BOARD} · ${STUDY}`,
    cells: () => [
      L('com.chart', '1 / 8', '1 / 4'),
      L('com.links', '8 / 13', '1 / 4'),
      L('com.vn', '1 / 13', '4 / 7'),
    ],
  },
}
