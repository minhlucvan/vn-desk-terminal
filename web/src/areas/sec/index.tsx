// SEC area: the sector layer of the top-down (world → VN → sector → stock), one house-view group at a time.
// Sources: server/sources/sec.yml (`invest sector show`), core mkt.sectors, mac.world, cal.policies; vault sector pages.
import { L, type Screen, type WidgetEntry } from '@/screens/types'
import * as W from './widgets'

const w = (id: string, name: string, shows: string, fedBy: string, home: string, C: WidgetEntry['C'], params = '–'): WidgetEntry => ({ id, name, shows, params, fedBy, home, C })

export const widgets: WidgetEntry[] = [
  w('sec.board', 'Sector groups', 'every house-view group: stance, dossier basis, members', 'invest sector board', 'SEC BRD', W.SecBoard),
  w('sec.quads', 'Sectors by trade quadrant', "each basket's 3-month excess in each China × US quadrant", 'invest world board', 'SEC BRD', W.SecQuadrants),
  w('sec.hub', "The desk's view", 'summary, stance and why, open questions', 'vault G sector', 'SEC DES', W.SecHub),
  w('sec.numbers', 'Where the group stands', 'stance, returns vs VNINDEX, valuation, growth, drawdown, flow', 'invest sector show', 'SEC DES', W.SecNumbers),
  w('sec.quadrant', 'Trade quadrant record', "the group's record in each China × US quadrant", 'invest sector show', 'SEC DES', W.SecQuadrant),
  w('sec.stocks', 'Members', 'valuation vs own 5 years, ROE, growth, returns, verdicts', 'invest sector show', 'SEC DES', W.SecStocks),
  w('sec.page', 'Dossier page', 'one page of the sector dossier', 'vault G sector <page>', 'SEC CTX', W.SecPage, 'page'),
  w('sec.calendar', 'Coming up', 'dated events for the members', 'invest sector show', 'SEC RISK', W.SecCalendar),
  w('sec.policies', 'Policies touching the group', 'register entries naming the group or its members', 'invest policy register', 'SEC RISK', W.SecPolicies),
]

const page = (p: string) => ({ page: p })
export const screens: Record<string, Screen> = {
  'SEC BRD': {
    src: 'invest sector board · invest world board',
    cells: () => [L('sec.board', '1 / 8', '1 / 7'), L('sec.quads', '8 / 13', '1 / 7')],
  },
  'SEC DES': {
    src: 'vault sector dossier · invest sector show',
    cells: () => [
      L('sec.hub', '1 / 6', '1 / 4'),
      L('sec.numbers', '6 / 9', '1 / 4'),
      L('sec.quadrant', '9 / 13', '1 / 4'),
      L('sec.stocks', '1 / 13', '4 / 7'),
    ],
  },
  'SEC CTX': {
    src: 'vault sector Context · Story and flow',
    cells: () => [L('sec.page', '1 / 7', '1 / 7', page('Context')), L('sec.page', '7 / 13', '1 / 7', page('Story and flow'))],
  },
  'SEC CYC': {
    src: 'vault sector Cycle and valuation · Supply chain',
    cells: () => [L('sec.page', '1 / 7', '1 / 7', page('Cycle and valuation')), L('sec.page', '7 / 13', '1 / 7', page('Supply chain'))],
  },
  'SEC RISK': {
    src: 'vault sector Risks · Catalysts · invest sector show · invest policy register',
    cells: () => [
      L('sec.page', '1 / 5', '1 / 7', page('Risks')),
      L('sec.page', '5 / 9', '1 / 7', page('Catalysts')),
      L('sec.policies', '9 / 13', '1 / 4'),
      L('sec.calendar', '9 / 13', '4 / 7'),
    ],
  },
  'SEC LOG': {
    src: 'vault sector Log · Stocks',
    cells: () => [L('sec.page', '1 / 7', '1 / 7', page('Stocks')), L('sec.page', '7 / 13', '1 / 7', page('Log'))],
  },
}
