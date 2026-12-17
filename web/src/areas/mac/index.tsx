// MAC: macro (DESIGN_DASHBOARD_UI.md §4.4). Sources: server/sources/mac.yml. Read-only, no order control.
import { L, type Screen, type WidgetEntry } from '@/screens/types'
import * as W from './widgets'
import { PolLanding, PolList, PolVn, PolWorld } from './pol'

const PLAN = 'invest monthly show'
const POL = 'invest policy board'
const w = (id: string, name: string, shows: string, fedBy: string, home: string, C: WidgetEntry['C'], params = '–'): WidgetEntry => ({
  id, name, shows, params, fedBy, home, C,
})

export const widgets: WidgetEntry[] = [
  w('mac.read', 'Market read', "the desk's newest hand-written market read", 'vault macro/Market state.md', 'MAC OVR', W.MacRead),
  w('mac.themes', 'News themes', "share of the month's headlines by theme", PLAN, 'MAC OVR', W.MacThemes),
  w('mac.house', 'House view', 'six legs, bias by horizon', PLAN, 'MAC HOUSE', W.MacHouse),
  w('mac.worldsum', 'World', 'trade clock quadrant, side scores, baskets', 'invest world board', 'MAC OVR', W.MacWorldSum),
  w('mac.policysum', 'Policy', 'binding regime, SBV odds, where the chain is stuck', POL, 'MAC OVR', W.MacPolicySum),
  w('mac.legs', 'Six legs', 'the leg table and bias from the monthly plan note', 'vault Monthly plan', 'MAC HOUSE', W.MacLegs),
  w('mac.scen', 'Scenarios', 'bull / base / bear with odds, triggers, actions', 'vault Monthly plan', 'MAC HOUSE', W.MacScenarios),
  w('mac.secmap', 'Sector map', 'which groups the legs favour', 'vault Monthly plan', 'MAC HOUSE', W.MacSectorMap),
  w('mac.target', 'Target in stocks', 'posture by layer, cash, gross, hedge', 'invest alloc show', 'MAC HOUSE', W.MacTarget),
  w('mac.regime', 'Regime today', 'VN and US rate regimes, trend, FX', 'invest regimes now', 'MAC REG', W.MacRegime),
  w('mac.regsec', 'Sectors in this regime', 'excess return by sector in past months of this regime', 'invest regimes now', 'MAC REG', W.MacRegSectors),
  w('mac.reghist', 'Regime history', 'the weekly regime log', 'vault macro/Regime history.md', 'MAC REG', W.MacRegHistory),
  w('mac.next', 'SBV / Fed next move', 'base-rate odds by regime and horizon', POL, 'MAC REG', W.MacNext),
  w('mac.objectives', 'Objectives', 'GDP, CPI, credit targets vs now', POL, 'MAC SBV', W.MacObjectives),
  w('mac.binding', 'Binding regime', 'regime, playbook, SBV odds vs base', POL, 'MAC SBV', W.MacBinding),
  w('mac.sbvidx', 'SBV conditions index', 'index v1, components, monthly series', 'invest sbv show', 'MAC SBV', W.MacSbvIndex),
  w('mac.lines', 'Lines that change the regime', 'CPI, FX, GDP, drawdown lines and what follows', POL, 'MAC SBV', W.MacLines),
  w('mac.chain', 'Growth-push chain', 'target → investment → credit → liquidity → inflation → stocks', POL, 'MAC SBV', W.MacChain),
  w('mac.moves', 'Recent moves', 'SBV and government actions', POL, 'MAC SBV', W.MacMoves),
  w('mac.dong', 'The dong', 'USD/VND level and changes', 'invest liquidity map, invest policy board', 'MAC FX', W.MacDong),
  w('mac.fxline', 'FX-defence line', 'distance to the line and what followed past it', POL, 'MAC FX', W.MacFxLine),
  w('mac.dollar', 'Dollar and rates', 'DXY, US 3m and 10y, VIX', 'invest liquidity map', 'MAC FX', W.MacDollar),
  w('mac.yuan', 'The yuan link', "dong's beta on the yuan, PBOC easing and SBV odds", POL, 'MAC FX', W.MacYuan),
  w('mac.fxread', 'FX reading', 'how China reaches the VN market', 'vault macro/China channel.md', 'MAC FX', W.MacFxRead),
  w('mac.wprices', 'World prices', "the liquidity map's world rows", 'invest liquidity map', 'MAC WORLD', W.MacWorldPrices),
  w('mac.external', 'External leg', 'leg score, matrix groups, flags', PLAN, 'MAC WORLD', W.MacExternal),
  w('mac.fed', 'Fed next move', 'base-rate odds and VNINDEX after', POL, 'MAC WORLD', W.MacFed),
  w('mac.wread', 'World reading', 'world macro transmission to VN', 'vault macro/SBV framework.md', 'MAC WORLD', W.MacWorldRead),
  w('mac.clock', 'Trade clock', 'China × US quadrant and VNINDEX after', 'invest world board', 'MAC TRADE', W.MacClock),
  w('mac.indic', 'Trade indicators', 'China supply and US demand factors with z-scores', 'invest world board', 'MAC TRADE', W.MacIndicators),
  w('mac.baskets', 'Baskets by quadrant', 'stock baskets vs VNINDEX in each quadrant', 'invest world board', 'MAC TRADE', W.MacBaskets),
  w('mac.china', 'China watch', "China's imports line and China-side reads", 'invest world board', 'MAC TRADE', W.MacChina),
  w('mac.pol.world', 'World policy makers', 'Fed and PBOC base rates, the yuan, the trade clock', 'invest policy board, invest world board', 'MAC POL', PolWorld),
  w('mac.pol.vn', 'SBV and targets', 'binding regime, SBV next-move base rates, growth-push chain, recent actions', 'invest policy board', 'MAC POL', PolVn),
  w('mac.pol.list', 'Policies by origin', 'the register split into world (origin) and VN policies', 'invest policy register', 'MAC POL', PolList),
  w('mac.pol.landing', 'Where policy lands', 'each sector the register names, with the policies for and against it', 'invest policy register', 'MAC POL', PolLanding),
]

export const screens: Record<string, Screen> = {
  'MAC OVR': {
    src: `vault Market state · ${PLAN} · ${POL} · invest world board · invest liquidity map · invest calendar`,
    cells: () => [
      L('mac.read', '1 / 6', '1 / 4'),
      L('mac.house', '6 / 10', '1 / 4'),
      L('mac.policysum', '10 / 13', '1 / 4'),
      L('mac.themes', '1 / 4', '4 / 7'),
      L('cal.agenda', '4 / 7', '4 / 7'),
      L('mac.worldsum', '7 / 10', '4 / 7'),
      L('liq.chain', '10 / 13', '4 / 7'),
    ],
  },
  'MAC HOUSE': {
    src: `${PLAN} · invest alloc show · vault Monthly plan`,
    cells: () => [
      L('mac.house', '1 / 5', '1 / 4'),
      L('mac.legs', '5 / 13', '1 / 4'),
      L('mac.scen', '1 / 7', '4 / 7'),
      L('mac.secmap', '7 / 10', '4 / 7'),
      L('mac.target', '10 / 13', '4 / 7'),
    ],
  },
  'MAC REG': {
    src: `invest regimes now · ${POL} · vault Regime history`,
    cells: () => [
      L('mac.regime', '1 / 5', '1 / 4'),
      L('mac.next', '5 / 13', '1 / 4'),
      L('mac.regsec', '1 / 6', '4 / 7'),
      L('mac.reghist', '6 / 13', '4 / 7'),
    ],
  },
  'MAC SBV': {
    src: `${POL} · invest sbv show`,
    cells: () => [
      L('mac.objectives', '1 / 5', '1 / 3'),
      L('mac.binding', '5 / 9', '1 / 3'),
      L('mac.sbvidx', '9 / 13', '1 / 5'),
      L('mac.lines', '1 / 9', '3 / 5'),
      L('mac.chain', '1 / 9', '5 / 7'),
      L('mac.moves', '9 / 13', '5 / 7'),
    ],
  },
  'MAC FX': {
    src: `invest liquidity map · ${POL} · vault China channel`,
    cells: () => [
      L('mac.dong', '1 / 5', '1 / 4'),
      L('mac.fxline', '5 / 9', '1 / 4'),
      L('mac.dollar', '9 / 13', '1 / 4'),
      L('mac.yuan', '1 / 6', '4 / 7'),
      L('mac.fxread', '6 / 13', '4 / 7'),
    ],
  },
  'MAC WORLD': {
    src: `invest liquidity map · ${PLAN} · ${POL} · vault SBV framework`,
    cells: () => [
      L('mac.wprices', '1 / 8', '1 / 4'),
      L('mac.external', '8 / 13', '1 / 4'),
      L('mac.fed', '1 / 7', '4 / 7'),
      L('mac.wread', '7 / 13', '4 / 7'),
    ],
  },
  'MAC TRADE': {
    src: 'invest world board',
    cells: () => [
      L('mac.clock', '1 / 5', '1 / 4'),
      L('mac.indic', '5 / 13', '1 / 5'),
      L('mac.baskets', '1 / 5', '4 / 7'),
      L('mac.china', '5 / 13', '5 / 7'),
    ],
  },
  'MAC POL': {
    src: 'invest policy board · invest world board · invest policy register · invest policy dates',
    cells: () => [
      L('mac.pol.world', '1 / 5', '1 / 4'),
      L('mac.pol.list', '1 / 5', '4 / 7', { origin: 'world' }),
      L('mac.pol.vn', '5 / 9', '1 / 4'),
      L('mac.pol.list', '5 / 9', '4 / 7', { origin: 'VN' }),
      L('cal.shift', '9 / 13', '1 / 3'),
      L('mac.pol.landing', '9 / 13', '3 / 5'),
      L('cal.tracker', '9 / 13', '5 / 7'),
    ],
  },
}
