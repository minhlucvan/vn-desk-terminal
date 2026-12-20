// WL: the watchlist area. Every name the desk tracks (pipeline watching, bought, deal, research; the watchlist file)
// as a screener (LIST), performance since each name's stage date (PERF) and tiles (TILES). Server: /api/wl
// (scripts/wl_calc.py). PRIVATE: hidden in the public demo (demo/policy.json).
import { L, type Screen, type WidgetEntry } from '@/screens/types'
import { WlList, WlPerf, WlSummary, WlTiles } from './widgets'
import { WlDeals } from './deal'

const e = (id: string, name: string, shows: string, home: string, C: WidgetEntry['C']): WidgetEntry => ({
  id, name, shows, params: '–', fedBy: 'scripts/wl_calc.py (pipeline, thesis, ledger, deals watch, screen, catalysts, price cache)', home, C,
})

export const widgets: WidgetEntry[] = [
  e('wl.summary', 'By stage', 'per stage: names, median move since the stage date and vs VNINDEX, flagged, in zone', 'WL LIST', WlSummary),
  e('wl.list', 'Watchlist', 'every tracked name: stage, returns, since stage vs VNINDEX, entry zone, EV, book, deal watch, heat, PE, next event', 'WL LIST', WlList),
  e('wl.perf', 'Since we started watching', 'each name rebased to 100 on its stage date (or a look-back), VNINDEX dashed, ranked', 'WL PERF', WlPerf),
  e('wl.deals', 'Deals', 'every deal (thesis ID) with its health lights, worst first; click a row for the deal’s own page', 'WL DEALS', WlDeals),
  e('wl.tiles', 'Tiles', 'one tile per name by stage, coloured by 1d / 1w / 1m / 3m / since stage', 'WL TILES', WlTiles),
]

export const screens: Record<string, Screen> = {
  'WL LIST': { src: 'scripts/wl_calc.py', cells: () => [L('wl.summary', '1 / 13', '1 / 2'), L('wl.list', '1 / 13', '2 / 7')] },
  'WL PERF': { src: 'scripts/wl_calc.py', cells: () => [L('wl.summary', '1 / 13', '1 / 2'), L('wl.perf', '1 / 13', '2 / 7')] },
  'WL DEALS': { src: 'scripts/deal_calc.py', cells: () => [L('wl.deals', '1 / 13', '1 / 7')] },
  'WL TILES': { src: 'scripts/wl_calc.py', cells: () => [L('wl.tiles', '1 / 13', '1 / 7')] },
}
