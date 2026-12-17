// Company functions DES GP FA VAL CN FIL (eq2 has the others). DESIGN_DASHBOARD_UI.md §4.1.
// Read-only: no order control anywhere. Sources in server/sources/eq1.yml.
import { L, type Screen, type WidgetEntry } from '@/screens/types'
import { CnFeed, CnLog, CnSelected, FilAwaited, FilDigest, FilList, FilThesis } from './cn'
import { DesFigures, DesFlags, DesOwners, DesPeers, DesPrice, DesProfile, DesView } from './des'
import { FaBalance, FaCash, FaNote, FaPriced, FaQuarters, FaSummary } from './fa'
import { GpChart, GpLevels, GpPerf, GpTrading } from './gp'
import { ValImplied, ValMultiples, ValScenarios } from './val'

const W = (id: string, name: string, shows: string, fedBy: string, home: string, C: WidgetEntry['C']): WidgetEntry => ({ id, name, shows, params: 'symbol', fedBy, home, C })

export const widgets: WidgetEntry[] = [
  W('eq.des.profile', 'Profile', 'name, sector, shares, foreign room, broker target, the desk view', 'invest company, SYM hub note', 'EQ DES', DesProfile),
  W('eq.des.price', 'Price, 1 year', 'daily close line', 'desk price cache', 'EQ DES', DesPrice),
  W('eq.des.figures', 'Key figures', 'PE, PB, ROE, margins, growth, yield', 'invest company', 'EQ DES', DesFigures),
  W('eq.des.peers', 'Peers', 'sector names by factor score', 'invest screen --sector', 'EQ DES', DesPeers),
  W('eq.des.owners', 'Who owns it', 'holders note', 'SYM Holders note', 'EQ DES', DesOwners),
  W('eq.des.flags', 'Flags', 'balance-sheet flags, opportunity flags, setup, top-down', 'invest company, invest stock --opps', 'EQ DES', DesFlags),
  W('eq.des.view', 'Desk view', 'opportunity dims, tilt, thesis EV, catalysts, verdict', 'invest stock --opps, hub note', 'EQ DES', DesView),
  W('eq.gp.chart', 'Price chart', 'candles, volume, thesis levels, filings', 'desk price cache, invest thesis eval', 'EQ GP', GpChart),
  W('eq.gp.levels', 'Desk levels', 'entry zone, review line, trim, fair value, scenario targets', 'invest thesis eval', 'EQ GP', GpLevels),
  W('eq.gp.perf', 'Performance', 'returns, range, drawdown, own base rate', 'invest company', 'EQ GP', GpPerf),
  W('eq.gp.trading', 'Trading', 'traded value, supply and demand, seasonality', 'invest company', 'EQ GP', GpTrading),
  W('eq.fa.summary', 'Financial summary', 'profit, growth, margins, returns', 'invest company', 'EQ FA', FaSummary),
  W('eq.fa.quarters', 'Revenue by quarter', 'net sales and profit to parent, 8 quarters', 'SYM Financials note', 'EQ FA', FaQuarters),
  W('eq.fa.note', 'Reading note', 'how to read the accounts', 'SYM Financials note', 'EQ FA', FaNote),
  W('eq.fa.cash', 'Cash flow, 12 months', 'last 12 months and the projection', 'invest cashflow', 'EQ FA', FaCash),
  W('eq.fa.balance', 'Balance sheet', 'cash, debt, liquidity, quality flags', 'invest company', 'EQ FA', FaBalance),
  W('eq.fa.priced', 'Priced in', 'implied EPS growth, thesis return split', 'invest company, invest thesis eval', 'EQ FA', FaPriced),
  W('eq.val.multiples', 'P/E and P/B', '8 quarters TTM and the 5-year range', 'SYM Financials and Valuation notes', 'EQ VAL', ValMultiples),
  W('eq.val.implied', 'What the price assumes', 'implied EPS growth by exit PE, EV lenses', 'invest implied, SYM Valuation note', 'EQ VAL', ValImplied),
  W('eq.val.scenarios', 'Scenarios', 'thesis scenarios, EV, P(loss), verdict', 'invest thesis eval', 'EQ VAL', ValScenarios),
  W('eq.cn.feed', 'News and filings', 'the feed for one company', 'invest disclosures list --sym', 'EQ CN', CnFeed),
  W('eq.cn.selected', 'Selected item', 'one feed item with the desk note', 'invest disclosures list --sym', 'EQ CN', CnSelected),
  W('eq.cn.log', 'What the desk logged', 'the company log, newest first', 'SYM Log note', 'EQ CN', CnLog),
  W('eq.fil.list', 'Filings', 'filings (not news) with status', 'invest disclosures list --sym', 'EQ FIL', FilList),
  W('eq.fil.digest', 'Digest', 'latest statement lines, forensics', 'SYM Disclosures note', 'EQ FIL', FilDigest),
  W('eq.fil.thesis', 'Against the thesis', 'kill conditions, open items ranked', 'invest disclosures rank --sym, invest thesis eval', 'EQ FIL', FilThesis),
  W('eq.fil.awaited', 'Awaited', 'awaited reports and drivers', 'SYM Disclosures note', 'EQ FIL', FilAwaited),
]

const s = (sym?: string) => ({ symbol: sym ?? 'FPT' })

export const screens: Record<string, Screen> = {
  'EQ DES': {
    src: 'invest company, stock --opps, screen --sector, vault hub and Holders notes',
    cells: (sym) => [
      L('eq.des.profile', '1 / 5', '1 / 4', s(sym)),
      L('eq.des.price', '5 / 10', '1 / 4', s(sym)),
      L('eq.des.figures', '10 / 13', '1 / 4', s(sym)),
      L('eq.des.flags', '1 / 4', '4 / 7', s(sym)),
      L('eq.des.peers', '4 / 7', '4 / 7', s(sym)),
      L('eq.des.owners', '7 / 10', '4 / 7', s(sym)),
      L('eq.des.view', '10 / 13', '4 / 7', s(sym)),
    ],
  },
  'EQ GP': {
    src: 'desk price cache, invest thesis eval, company, disclosures list',
    cells: (sym) => [
      L('eq.gp.chart', '1 / 10', '1 / 7', s(sym)),
      L('eq.gp.levels', '10 / 13', '1 / 3', s(sym)),
      L('eq.gp.perf', '10 / 13', '3 / 5', s(sym)),
      L('eq.gp.trading', '10 / 13', '5 / 7', s(sym)),
    ],
  },
  'EQ FA': {
    src: 'invest company, cashflow, thesis eval, vault Financials note',
    cells: (sym) => [
      L('eq.fa.summary', '1 / 4', '1 / 4', s(sym)),
      L('eq.fa.quarters', '4 / 9', '1 / 4', s(sym)),
      L('eq.fa.note', '9 / 13', '1 / 7', s(sym)),
      L('eq.fa.cash', '1 / 4', '4 / 7', s(sym)),
      L('eq.fa.balance', '4 / 7', '4 / 7', s(sym)),
      L('eq.fa.priced', '7 / 9', '4 / 7', s(sym)),
    ],
  },
  'EQ VAL': {
    src: 'invest implied, thesis eval, screen --sector, vault Financials and Valuation notes',
    cells: (sym) => [
      L('eq.val.multiples', '1 / 6', '1 / 4', s(sym)),
      L('eq.val.implied', '6 / 13', '1 / 4', s(sym)),
      L('eq.val.scenarios', '1 / 7', '4 / 7', s(sym)),
      L('eq.des.peers', '7 / 13', '4 / 7', s(sym)),
    ],
  },
  'EQ CN': {
    src: 'invest disclosures list --sym, vault Log note',
    cells: (sym) => [
      L('eq.cn.feed', '1 / 8', '1 / 7', s(sym)),
      L('eq.cn.selected', '8 / 13', '1 / 4', s(sym)),
      L('eq.cn.log', '8 / 13', '4 / 7', s(sym)),
    ],
  },
  'EQ FIL': {
    src: 'invest disclosures list|rank --sym, thesis eval, vault Disclosures note',
    cells: (sym) => [
      L('eq.fil.list', '1 / 7', '1 / 7', s(sym)),
      L('eq.fil.digest', '7 / 13', '1 / 4', s(sym)),
      L('eq.fil.thesis', '7 / 10', '4 / 7', s(sym)),
      L('eq.fil.awaited', '10 / 13', '4 / 7', s(sym)),
    ],
  },
}
