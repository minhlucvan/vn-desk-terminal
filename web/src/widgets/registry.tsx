// The widget catalogue. A widget call is { widget, params, size } (DESIGN_DASHBOARD_UI.md §5):
// screens, the ASK page and reports all render through <WidgetView>. Next step: package each entry
// also as an MCP App (ui:// resource) so the same widget renders inside Claude.
import { AREA_WIDGETS } from '@/areas'
import type { WidgetCall, WidgetEntry } from '@/screens/types'
import { CalAgenda, EqDeal, PortBook, PortNav, ResEv, RiskGauge } from './widgets'

export type { WidgetCall }

const CORE: WidgetEntry[] = [
  { id: 'port.nav', name: 'Account', shows: 'NAV, return, exposure', params: '–', fedBy: 'invest book', home: 'PORT BOOK', C: PortNav },
  { id: 'port.book', name: 'Book', shows: 'positions, cost, P&L, review lines', params: '–', fedBy: 'invest book', home: 'PORT BOOK', C: PortBook },
  { id: 'eq.deal', name: 'Deal card', shows: 'EV, odds, zone', params: 'symbol', fedBy: 'invest rank, deals watch', home: 'EQ DEAL', C: EqDeal },
  { id: 'res.ev', name: 'EV by thesis', shows: 'ranking of every thesis', params: 'n', fedBy: 'invest rank', home: 'RES THS', C: ResEv },
  { id: 'risk.gauge', name: 'Risk mode', shows: 'mode and its seven lines', params: '–', fedBy: 'invest risk gauge', home: 'MKT BRD', C: RiskGauge },
  { id: 'cal.agenda', name: 'Coming up', shows: 'dated events ahead', params: 'symbol', fedBy: 'invest calendar', home: 'CAL WEEK', C: CalAgenda },
]
export const WIDGETS: WidgetEntry[] = [...CORE, ...AREA_WIDGETS]
const BY_ID = Object.fromEntries(WIDGETS.map((w) => [w.id, w]))

export function WidgetView({ widget, params, size }: WidgetCall) {
  const w = BY_ID[widget]
  if (!w) return <div className='rounded border border-down p-2 text-down'>Unknown widget {widget}</div>
  return <w.C size={size} params={params} />
}
