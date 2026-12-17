// PORT: the portfolio area. Read-only views of the paper book; no order control anywhere.
import { L, type Screen, type WidgetEntry } from '@/screens/types'
import * as W from './widgets'

const e = (id: string, name: string, shows: string, fedBy: string, home: string, C: WidgetEntry['C'], params = '–'): WidgetEntry => ({
  id,
  name,
  shows,
  params,
  fedBy,
  home,
  C,
})

export const widgets: WidgetEntry[] = [
  e('port.mix', 'Target mix', 'the month’s posture, cash, gross and hedge targets, layers', 'invest alloc show', 'PORT BOOK', W.PortMix),
  e('port.byvalue', 'Deals by value', 'holdings by value and weight, cash', 'invest book', 'PORT BOOK', W.PortByValue),
  e('port.declog', 'Decision journal', 'decisions with P(up), EV and the mark since', 'invest grade', 'PORT DEC', W.PortDecLog, 'matured (no = only open calls)'),
  e('port.budget', 'Risk budget', 'net beta vs the posture band, futures sizing, VaR / ES', 'invest risk budget', 'PORT RISK', W.PortBudget),
  e('port.health', 'Health', 'NAV health checks', 'invest health', 'PORT RISK', W.PortHealth),
  e('port.advice', 'Advice at this state', 'tail phase and the prepared action, how deep falls went', 'invest tails board', 'PORT RISK', W.PortAdvice),
  e('port.crash', 'Crash families on today’s book', 'each fall family’s median and worst episode replayed on the book', 'invest tails board', 'PORT RISK', W.PortCrash),
  e('port.register', 'Risk register', 'not available (the command fetches the web)', 'invest risk board', 'PORT RISK', W.PortRegister),
  e('port.choice', 'Priced choices', 'the last choice set: alternatives by robust CE gain, chosen, model best', 'invest choice show', 'PORT DEC', W.PortChoice),
  e('port.record', 'Record', 'choice sets marked to market: regret, overrides, quadrants', 'invest choice review', 'PORT DEC', W.PortRecord),
  e('port.outcome', 'Outcome so far', 'each recorded choice vs doing nothing and the model’s best', 'invest choice review', 'PORT DEC', W.PortOutcome),
  e('port.pbcaps', 'Exposure against caps', 'playbook and sleeve weights vs caps', 'invest playbook exposure', 'PORT PB', W.PortPbCaps),
  e('port.pbuse', 'Playbooks in use', 'playbooks with theses: active, closed, hit, verdict', 'invest playbook board', 'PORT PB', W.PortPbUse, 'all (yes = every playbook)'),
  e('port.catalogue', 'The catalogue', 'every playbook: posterior edge, P(edge>0), gate g, cap, SPRT, proposals', 'invest learn board', 'PORT PB', W.PortCatalogue),
  e('port.money', 'Where the money is', 'NAV, free cash, reserves, idle money', 'invest treasury plan', 'PORT TSY', W.PortMoney),
  e('port.ladder', 'Deposit ladder', 'booked reserves and the advised ladder', 'invest treasury plan', 'PORT TSY', W.PortLadder),
  e('port.drypowder', 'Dry powder', 'pending and planned buys, buffer, opportunity add', 'invest treasury plan', 'PORT TSY', W.PortDryPowder),
  e('port.need', 'When the cash may be needed', 'the need curve by horizon', 'invest treasury plan', 'PORT TSY', W.PortNeed),
  e('port.tsypolicy', 'Treasury policy', 'market state, posture, hurdle, terms verified', 'invest treasury plan', 'PORT TSY', W.PortTsyPolicy),
  e('port.futacct', 'Futures account', 'VN30F1M price, net contracts, open P/L, margin, free cash', 'invest fut status', 'PORT FUT', W.PortFutAcct),
  e('port.futbooks', 'Futures books', 'each PB-fut book: holding, what its rule wants, the sized target, next date', 'invest fut plan', 'PORT FUT', W.PortFutBooks, 'view (why = why nothing is held)'),
  e('port.deviation', 'Deviations', 'not available yet', '–', 'PORT FUT', W.PortDeviations),
  e('port.futshadow', 'Shadow books', 'futures playbooks not yet tradable', 'invest playbook list', 'PORT FUT', W.PortFutShadow),
  e('port.bench', 'Against the benchmarks', 'desk vs B1, B2, the model book and VNINDEX', 'invest grade', 'PORT SCORE', W.PortBench),
  e('port.milestones', 'Milestones', 'end-2027 and end-2028 tests', 'invest grade', 'PORT SCORE', W.PortMilestones),
  e('port.calib', 'Calibration', 'Brier, hit rate, optimism of the graded calls', 'invest grade', 'PORT SCORE', W.PortCalib),
  e('port.deals', 'Deals', 'deal watch: status, re-price date and price, flags', 'invest deals watch', 'PORT DEALS', W.PortDeals),
  e('port.context', 'Priced under', 'the context stamp of each deal', 'invest deals watch', 'PORT DEALS', W.PortContext),
  e('port.rules', 'Deal watch rules', 'what forces a re-price', 'docs/DECISION_MODEL.md', 'PORT DEALS', W.PortRules),
  e('port.fair', 'Fair value check', 'price vs entry zone and review line, EV, over cash, bear', 'invest rank, invest thesis list', 'PORT DEALS', W.PortFair),
]

export const screens: Record<string, Screen> = {
  'PORT BOOK': {
    src: 'invest book, alloc show, grade, pipeline review, risk budget, playbook exposure',
    cells: () => [
      L('port.nav', '1 / 13', '1 / 2'),
      L('port.book', '1 / 6', '2 / 5'),
      L('port.mix', '6 / 9', '2 / 5'),
      L('port.byvalue', '9 / 13', '2 / 5'),
      L('port.declog', '1 / 5', '5 / 7'),
      L('res.funnel', '5 / 8', '5 / 7'),
      L('port.budget', '8 / 10', '5 / 7', { compact: 'yes' }),
      L('port.pbcaps', '10 / 13', '5 / 7', { title: 'Playbooks' }),
    ],
  },
  'PORT DEALS': {
    src: 'invest deals watch, rank, thesis list',
    cells: () => [
      L('port.deals', '1 / 9', '1 / 4'),
      L('port.rules', '9 / 13', '1 / 4'),
      L('port.context', '1 / 7', '4 / 7'),
      L('port.fair', '7 / 13', '4 / 7'),
    ],
  },
  'PORT RISK': {
    src: 'invest risk budget|gauge, tails board, health',
    cells: () => [
      L('port.register', '1 / 5', '1 / 3'),
      L('port.budget', '5 / 9', '1 / 4'),
      L('risk.gauge', '9 / 13', '1 / 4'),
      L('port.advice', '1 / 5', '3 / 7'),
      L('port.crash', '5 / 9', '4 / 7'),
      L('port.health', '9 / 13', '4 / 7'),
    ],
  },
  'PORT DEC': {
    src: 'invest choice show|review, grade, kb list lesson',
    cells: () => [
      L('port.choice', '1 / 8', '1 / 5'),
      L('port.record', '8 / 13', '1 / 3'),
      L('port.outcome', '8 / 13', '3 / 5'),
      L('port.declog', '1 / 8', '5 / 7'),
      L('res.kb', '8 / 13', '5 / 7', { kind: 'lesson', reader: 'no' }),
    ],
  },
  'PORT PB': {
    src: 'invest playbook exposure|board, learn board',
    cells: () => [
      L('port.pbcaps', '1 / 5', '1 / 4'),
      L('port.pbuse', '5 / 13', '1 / 4'),
      L('port.catalogue', '1 / 13', '4 / 7'),
    ],
  },
  'PORT TSY': {
    src: 'invest treasury plan (terms unverified)',
    cells: () => [
      L('port.money', '1 / 5', '1 / 4'),
      L('port.ladder', '5 / 10', '1 / 4'),
      L('port.drypowder', '10 / 13', '1 / 4'),
      L('port.need', '1 / 7', '4 / 7'),
      L('port.tsypolicy', '7 / 13', '4 / 7'),
    ],
  },
  'PORT FUT': {
    src: 'invest fut plan|status, playbook list',
    cells: () => [
      L('port.futacct', '1 / 5', '1 / 4'),
      L('port.futbooks', '5 / 13', '1 / 4'),
      L('port.futbooks', '1 / 6', '4 / 7', { view: 'why' }),
      L('port.deviation', '6 / 9', '4 / 7'),
      L('port.futshadow', '9 / 13', '4 / 7'),
    ],
  },
  'PORT SCORE': {
    src: 'invest grade (benchmarks, milestones)',
    cells: () => [
      L('port.bench', '1 / 7', '1 / 4'),
      L('port.milestones', '7 / 13', '1 / 4'),
      L('port.calib', '1 / 5', '4 / 7'),
      L('port.declog', '5 / 13', '4 / 7', { matured: 'no' }),
    ],
  },
}
