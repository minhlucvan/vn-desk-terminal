// MAP: the money-flow map, four zoom layers and two overlays (river, globe, city, clock, radar). Sources:
// server/sources/map.yml plus other areas' read-only sources and GET /api/flowmap-history. Read-only, no order control.
import { lazy, Suspense } from 'react'
import { L, type Screen, type WidgetEntry, type WidgetProps } from '@/screens/types'
import { MoneyRiver } from './river'
import { CycleClock } from './clock'
import { RiskRadar } from './radar'
import { MapOverview } from './overview'
import { HeatShock } from './heat'

// The globe (globe.gl) and the city (three.js) load on first view: they are heavy and need a browser window.
const LazyGlobe = lazy(() => import('./globe').then((m) => ({ default: m.SupplyGlobe })))
const LazyCity = lazy(() => import('./city').then((m) => ({ default: m.MarketCity })))
const wait = <div className='grid h-full place-items-center text-[12px] text-ink-3'>loading the 3D view …</div>
const SupplyGlobe = (_: WidgetProps) => <Suspense fallback={wait}><LazyGlobe /></Suspense>
const MarketCity = (_: WidgetProps) => <Suspense fallback={wait}><LazyCity /></Suspense>

const w = (id: string, name: string, shows: string, fedBy: string, home: string, C: WidgetEntry['C']): WidgetEntry => ({ id, name, shows, params: '–', fedBy, home, C })

export const widgets: WidgetEntry[] = [
  w('map.ovr', 'Map overview', 'the five layers as live cards, each with the answer its layer gives today', 'invest liquidity system, recap week, world board, risk chains, risk gauge, chain watch, policy list', 'MAP OVR', (_: WidgetProps) => <MapOverview />),
  w('map.river', 'Money river', 'world → external door → SBV → banks → savers’ channels → brokers → market → sectors, each link coloured flowing / leaking / stuck, with a replay since 2007',
    'invest liquidity system, liquidity map, channels board/history, creditmix show, liquidity foreign; macro_matrix', 'MAP RIVER', MoneyRiver),
  w('map.globe', 'Supply-chain globe', 'Vietnam between China, the US, Gulf oil, Australian ore and Asian FDI; routes light when a desk board names them; zoom to the sites behind listed names',
    'invest chain watch, commodity board, oil board, risk chains, policy list, world board, liquidity system', 'MAP GLOBE', SupplyGlobe),
  w('map.city', 'Market city', 'sectors as districts, stocks as buildings: height = traded value, colour = return, glow = today’s attention; click for links',
    'invest screen universe, market board, links graph (deals watch, local only)', 'MAP CITY', MarketCity),
  w('map.clock', 'Cycle clock', 'China × US leading indicators with a trail since 2007, the Merrill Lynch phase, baskets by quadrant, the AI transition phase',
    'macro_matrix, invest world board/study, regimes now, transition board', 'MAP CLOCK', CycleClock),
  w('map.radar', 'Risk radar', 'risk sources on the outer ring, chains filling inward as their links light, sectors inside, the gauge in the centre',
    'invest risk radar, risk chains, risk gauge', 'MAP RADAR', RiskRadar),
]

widgets.push(w('map.heat', 'Heat × shock', 'the market thermometer by month since 2007 and the outside shocks on it; what VNINDEX did after a shock that came hot vs cold; stock heat today and one stock’s record',
  'macro_matrix, house_legs.margin_quarterly, long HOSE panel, price cache (scripts/heat_calc.py; exploratory)', 'MAP HEAT', (_: WidgetProps) => <HeatShock />))

const full = (id: string): Screen => ({ src: '', cells: () => [L(id, '1 / 13', '1 / 7')] })
export const screens: Record<string, Screen> = {
  'MAP OVR': { ...full('map.ovr'), src: 'invest liquidity system · recap week · world board · risk chains · risk gauge' },
  'MAP RIVER': { ...full('map.river'), src: 'invest liquidity system · liquidity map · channels board · creditmix show · liquidity foreign' },
  'MAP GLOBE': { ...full('map.globe'), src: 'invest chain watch · commodity board · oil board · risk chains · policy list · world board' },
  'MAP CITY': { ...full('map.city'), src: 'invest screen universe · market board · links graph' },
  'MAP CLOCK': { ...full('map.clock'), src: 'macro_matrix · invest world board · regimes now · transition board' },
  'MAP HEAT': { ...full('map.heat'), src: 'macro_matrix · broker margin · HOSE panel · price cache (exploratory)' },
  'MAP RADAR': { ...full('map.radar'), src: 'invest risk radar · risk chains · risk gauge' },
}
