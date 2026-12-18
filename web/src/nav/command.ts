// The command line: `<TICKER> <FN>`, `<AREA> <FN>`, `EQ <TICKER> <FN>` or `SEC <GROUP> <FN>`, then Enter
// (DESIGN_DASHBOARD_UI.md §3). Pure functions so they can be tested without a browser.
import { AREA, DEFAULT_TICKER, findCommodity, findGroup, GROUPS, groupWord } from './catalog'

/** group: a SEC group to select (the SEC screens read it from their shared store). */
/** com: a commodity to select (the COM screens read it from their shared store). */
export type Target = { area: string; fn: string; sym?: string; group?: string; com?: string }
export type Parsed =
  | { kind: 'go'; target: Target }
  | { kind: 'refuse'; message: string }
  | { kind: 'error'; message: string }

// PAPER ONLY: a trade verb never becomes an order; it parses to a refusal.
const TRADE_VERBS = new Set(['BUY', 'SELL', 'SHORT', 'COVER', 'ORDER', 'MUA', 'BÁN', 'BAN'])

const hasFn = (area: string, fn: string) => !!AREA[area]?.fns.some((f) => f.code === fn)
const firstFn = (area: string) => AREA[area].fns[0].code

export function parseCommand(input: string, isTicker: (s: string) => boolean): Parsed {
  const toks = input.trim().toUpperCase().split(/\s+/).filter(Boolean)
  if (toks.length === 0) return { kind: 'error', message: 'Type an area or a ticker, e.g. PORT BOOK or HPG FA.' }
  if (toks.some((t) => TRADE_VERBS.has(t)))
    return { kind: 'refuse', message: 'The terminal is read-only (paper desk): it has no order path. Decisions go through invest.' }
  const [a, b, c] = toks
  const area = AREA[a] ? a : undefined
  const ticker = isTicker(a)

  // Three words, or an area plus what it is about: EQ FPT DES, SEC BANK DES (either order after the area).
  if (area === 'EQ' && b !== undefined && toks.length <= 3) {
    const [s, f] = isTicker(b) && (c === undefined || hasFn('EQ', c)) ? [b, c] : c !== undefined && isTicker(c) && hasFn('EQ', b) ? [c, b] : []
    if (s) return { kind: 'go', target: { area: 'EQ', fn: f ?? 'DES', sym: s } }
    if (c !== undefined) return { kind: 'error', message: `Use EQ <TICKER> <FN>, e.g. EQ FPT DES. Functions: ${AREA.EQ.fns.map((x) => x.code).join(' ')}.` }
  }
  if (area === 'SEC' && b !== undefined && toks.length <= 3) {
    const [g, f] = findGroup(b) && (c === undefined || hasFn('SEC', c)) && !(c === undefined && hasFn('SEC', b))
      ? [findGroup(b), c]
      : c !== undefined && findGroup(c) && hasFn('SEC', b) ? [findGroup(c), b] : []
    if (g) return { kind: 'go', target: { area: 'SEC', fn: f ?? 'DES', group: g } }
    if (c !== undefined || !hasFn('SEC', b))
      return { kind: 'error', message: `Use SEC <GROUP> <FN>, e.g. SEC BANK DES. Groups: ${GROUPS.map(groupWord).join(' ')}.` }
  }
  if (area === 'COM' && b !== undefined && toks.length <= 3) {
    const [k, f] = findCommodity(b) && (c === undefined || hasFn('COM', c)) ? [findCommodity(b), c] : c !== undefined && findCommodity(c) && hasFn('COM', b) ? [findCommodity(c), b] : []
    if (k) return { kind: 'go', target: { area: 'COM', fn: f ?? 'DES', com: k } }
    if (c !== undefined || !hasFn('COM', b)) return { kind: 'error', message: 'Use COM <COMMODITY>, e.g. COM GOLD or COM OIL.' }
  }
  // A group word alone (not a ticker, not an area): BANK, STEEL DES, PROPERTY RISK.
  const g0 = !area && !ticker && toks.length <= 2 ? findGroup(a) : undefined
  if (g0 && (b === undefined || hasFn('SEC', b))) return { kind: 'go', target: { area: 'SEC', fn: b ?? 'DES', group: g0 } }
  // A commodity word alone (not a ticker, area or group): GOLD, VANG, OIL, DAU.
  const k0 = !area && !ticker && !g0 && toks.length === 1 ? findCommodity(a) : undefined
  if (k0) return { kind: 'go', target: { area: 'COM', fn: 'DES', com: k0 } }
  if (toks.length > 2) return { kind: 'error', message: `Too many words: "${input.trim()}". Use <TICKER> <FN>, <AREA> <FN>, EQ <TICKER> <FN> or SEC <GROUP> <FN>.` }

  if (b === undefined) {
    // A word that is both an area and a ticker (MAC): bare means the stock.
    if (ticker) return { kind: 'go', target: { area: 'EQ', fn: 'DES', sym: a } }
    if (area) return { kind: 'go', target: { area, fn: firstFn(area), sym: area === 'EQ' ? DEFAULT_TICKER : undefined } }
    return { kind: 'error', message: `Unknown area or ticker: ${a}.` }
  }
  if (area && hasFn(area, b)) return { kind: 'go', target: { area, fn: b, sym: area === 'EQ' ? DEFAULT_TICKER : undefined } }
  if (ticker && hasFn('EQ', b)) return { kind: 'go', target: { area: 'EQ', fn: b, sym: a } }
  if (area) return { kind: 'error', message: `${a} has no function ${b}. Functions: ${AREA[area].fns.map((f) => f.code).join(' ')}.` }
  if (ticker) return { kind: 'error', message: `No company function ${b}. Functions: ${AREA.EQ.fns.map((f) => f.code).join(' ')}.` }
  return { kind: 'error', message: `Unknown area or ticker: ${a}.` }
}

export const targetPath = (t: Target) => (t.area === 'EQ' ? `/EQ/${t.fn}/${t.sym ?? DEFAULT_TICKER}` : `/${t.area}/${t.fn}`)
export const targetLabel = (t: Target) =>
  t.area === 'EQ' ? `${t.sym ?? DEFAULT_TICKER} ${t.fn}` : t.group ? `SEC ${groupWord(t.group)} ${t.fn}` : t.com ? `COM ${t.com.toUpperCase()}` : `${t.area} ${t.fn}`
