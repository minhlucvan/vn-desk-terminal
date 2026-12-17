// CAL area: WEEK, POL, EARN, IDX, EXP (DESIGN_DASHBOARD_UI.md §4.2). Sources: server/sources/cal.yml and core `calendar`.
import { L, type Screen, type WidgetEntry } from '@/screens/types'
import {
  CalAboutDates,
  CalDeadlines,
  CalEtf,
  CalExpiries,
  CalFutPlan,
  CalIdxWhy,
  CalIndexDates,
  CalMonth,
  CalMyReports,
  CalPolicy,
  CalRegister,
  CalReprice,
  CalReviews,
  CalSeason,
  CalShift,
  CalTracker,
} from './widgets'

const CAL = 'invest calendar --days 120'

export const widgets: WidgetEntry[] = [
  { id: 'cal.month', name: 'Month', shows: 'dated events on a month grid', params: '–', fedBy: CAL, home: 'CAL WEEK', C: CalMonth },
  { id: 'cal.tracker', name: 'Policy tracker', shows: 'dated policy milestones', params: '–', fedBy: 'invest policy dates', home: 'CAL WEEK', C: CalTracker },
  { id: 'cal.register', name: 'Policy register', shows: 'every policy: stage, direction, importance, next date', params: '–', fedBy: 'invest policy register', home: 'CAL POL', C: CalRegister },
  { id: 'cal.shift', name: 'Direction of policy', shows: 'net direction by domain, now vs before', params: '–', fedBy: 'invest policy register', home: 'CAL POL', C: CalShift },
  { id: 'cal.policy', name: 'Policy', shows: 'stage, who it helps and hurts, the desk verdict', params: 'id', fedBy: 'invest policy show', home: 'CAL POL', C: CalPolicy },
  { id: 'cal.season', name: 'Results season', shows: 'expected report dates', params: '–', fedBy: CAL, home: 'CAL EARN', C: CalSeason },
  { id: 'cal.myreports', name: 'My holdings report', shows: 'report dates for holdings', params: '–', fedBy: CAL, home: 'CAL EARN', C: CalMyReports },
  { id: 'cal.deadlines', name: 'Legal deadlines', shows: 'filing deadlines', params: '–', fedBy: CAL, home: 'CAL EARN', C: CalDeadlines },
  { id: 'cal.aboutdates', name: 'About the dates', shows: 'how report dates are estimated', params: '–', fedBy: 'analytics.events', home: 'CAL EARN', C: CalAboutDates },
  { id: 'cal.index', name: 'Index reviews', shows: 'index reviews and passive-flow dates', params: '–', fedBy: CAL, home: 'CAL IDX', C: CalIndexDates },
  { id: 'cal.etf', name: 'ETF money by index', shows: 'estimated ETF baskets (vault note)', params: '–', fedBy: 'knowledge/holders/_Holders.md', home: 'CAL IDX', C: CalEtf },
  { id: 'cal.idxwhy', name: 'Why index dates matter', shows: 'explanation', params: '–', fedBy: 'docs', home: 'CAL IDX', C: CalIdxWhy },
  { id: 'cal.expiries', name: 'Expiries and maturities', shows: 'VN30F expiries, holidays, treasury reserves', params: '–', fedBy: `${CAL}, invest treasury list`, home: 'CAL EXP', C: CalExpiries },
  { id: 'cal.reprice', name: 'Re-price due', shows: 'monthly deal re-price dates', params: '–', fedBy: CAL, home: 'CAL EXP', C: CalReprice },
  { id: 'cal.reviews', name: 'Thesis reviews', shows: 'thesis review dates', params: '–', fedBy: CAL, home: 'CAL EXP', C: CalReviews },
  { id: 'cal.futplan', name: 'Futures plan', shows: 'what each futures rule wants (not available yet)', params: '–', fedBy: 'invest fut plan', home: 'CAL EXP', C: CalFutPlan },
]

export const screens: Record<string, Screen> = {
  'CAL WEEK': {
    src: 'invest calendar · invest policy dates',
    cells: () => [L('cal.agenda', '1 / 5', '1 / 7'), L('cal.month', '5 / 10', '1 / 7'), L('cal.tracker', '10 / 13', '1 / 7')],
  },
  'CAL POL': {
    src: 'invest policy register · invest policy dates · invest policy show',
    cells: () => [
      L('cal.register', '1 / 8', '1 / 4'),
      L('cal.tracker', '1 / 5', '4 / 7'),
      L('cal.shift', '5 / 8', '4 / 7'),
      L('cal.policy', '8 / 13', '1 / 7'),
    ],
  },
  'CAL EARN': {
    src: CAL,
    cells: () => [
      L('cal.season', '1 / 6', '1 / 7'),
      L('cal.myreports', '6 / 10', '1 / 5'),
      L('cal.deadlines', '6 / 10', '5 / 7'),
      L('cal.aboutdates', '10 / 13', '1 / 7'),
    ],
  },
  'CAL IDX': {
    src: `${CAL} · knowledge/holders/_Holders.md`,
    cells: () => [L('cal.index', '1 / 6', '1 / 7'), L('cal.etf', '6 / 13', '1 / 5'), L('cal.idxwhy', '6 / 13', '5 / 7')],
  },
  'CAL EXP': {
    src: `${CAL} · invest treasury list`,
    cells: () => [
      L('cal.expiries', '1 / 6', '1 / 7'),
      L('cal.reprice', '6 / 10', '1 / 4'),
      L('cal.reviews', '6 / 10', '4 / 7'),
      L('cal.futplan', '10 / 13', '1 / 7'),
    ],
  },
}
