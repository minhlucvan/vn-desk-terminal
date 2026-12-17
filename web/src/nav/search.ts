// The ⌘K palette's search: one query → ranked jumps to a ticker, a sector group, a function or the screen a widget
// lives on. Pure, so it is tested without a browser. Navigation only: nothing here can place an order.
import { AREA, AREAS, DEFAULT_TICKER, findGroup, GROUPS, groupWord } from './catalog'
import { parseCommand, targetLabel, type Target } from './command'

export type Kind = 'command' | 'recent' | 'ticker' | 'sector' | 'function' | 'widget'
export type Hit = { key: string; kind: Kind; title: string; sub: string; code: string; target: Target; score: number }
export type Ticker = { s: string; b: string; n: string | null }
export type WidgetRef = { id: string; name: string; shows: string; fedBy: string; home: string }
export type Ctx = { tickers: Ticker[]; widgets: WidgetRef[]; sym?: string; recents?: Target[] }

/** Lower case, no Vietnamese accents (đ → d), single spaces. */
export const norm = (s: string | null | undefined) =>
  (s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9&]+/g, ' ')
    .trim()

// Words a reader might type for a function, English and Vietnamese (no accents).
const FN_WORDS: Record<string, string> = {
  'EQ DES': 'profile company overview tong quan cong ty',
  'EQ GP': 'price chart gia bieu do',
  'EQ FA': 'financials income balance cash flow bctc bao cao tai chinh ket qua',
  'EQ VAL': 'valuation pe pb dinh gia',
  'EQ CN': 'news tin tuc',
  'EQ FIL': 'filings disclosures cong bo thong tin',
  'EQ OWN': 'holders ownership foreign room co dong so huu nuoc ngoai',
  'EQ REL': 'relations links group lien ket',
  'EQ CHN': 'supply chain chuoi cung ung bank nim funding casa npl',
  'EQ RISK': 'risk rui ro',
  'EQ DEAL': 'thesis deal ev luan diem',
  'EQ NOTE': 'notes dossier ghi chu',
  'SEC BRD': 'sectors industries nganh',
  'MAC SBV': 'interest rates ngan hang nha nuoc lai suat',
  'MAC FX': 'dollar usd vnd ty gia',
  'MAC POL': 'policy chinh sach',
  'LIQ FLOW': 'khoi ngoai foreign net',
  'LIQ MRGN': 'margin ky quy',
  'LIQ CHAN': 'channels kenh dong tien gold vang sjc deposit tiet kiem lai suat bond trai phieu dollar usd',
  'PORT BOOK': 'portfolio positions danh muc',
  'CAL WEEK': 'agenda lich',
}

const plus = (s: number, b: number) => (s ? s + b : 0)

/** How well `q` (normalised) matches `text` (normalised): 0 = not at all. */
export function score(text: string, q: string): number {
  if (!q) return 0
  if (text === q) return 100
  if (text.startsWith(q)) return 85
  const words = text.split(' ')
  if (words.some((w) => w.startsWith(q))) return 70
  if (text.includes(q)) return 50
  const qs = q.split(' ')
  if (qs.length > 1 && qs.every((x) => words.some((w) => w.startsWith(x)))) return 45
  // initials: "ff" → "foreign flow", "ddt" → "dong duong ..."
  if (q.length >= 2 && !q.includes(' ') && words.map((w) => w[0]).join('').startsWith(q)) return 30
  return 0
}

const fnHit = (a: string, f: string, sym: string | undefined, s: number, kind: Kind = 'function'): Hit => {
  const fn = AREA[a].fns.find((x) => x.code === f)!
  const target: Target = { area: a, fn: f, sym: a === 'EQ' ? sym ?? DEFAULT_TICKER : undefined }
  return { key: `f:${a}:${f}:${target.sym ?? ''}`, kind, title: fn.name, sub: AREA[a].name, code: targetLabel(target), target, score: s }
}

export function search(raw: string, ctx: Ctx): Hit[] {
  const q = norm(raw)
  const isTicker = (s: string) => ctx.tickers.some((t) => t.s === s)
  const hits: Hit[] = []
  if (!q) {
    for (const t of ctx.recents ?? [])
      hits.push({ key: `r:${targetLabel(t)}:${t.group ?? ''}`, kind: 'recent', title: titleOf(t), sub: 'recent', code: targetLabel(t), target: t, score: 1 })
    for (const a of AREAS) for (const f of a.fns) hits.push(fnHit(a.code, f.code, ctx.sym, 0))
    return dedupe(hits)
  }

  // 1. The whole query is a command (EQ FPT DES, SEC BANK RISK, HPG FA).
  const p = parseCommand(raw, isTicker)
  const toks = q.split(' ')
  // (a bare ticker or group word is listed below with its name, so no separate "go" row for it)
  if (p.kind === 'go' && toks.length > 1) hits.push({ key: 'cmd', kind: 'command', title: titleOf(p.target), sub: 'go', code: targetLabel(p.target), target: p.target, score: 1000 })

  // 2. A ticker first, then words for a function: "hpg chain", "ctg nim".
  const head = toks[0].toUpperCase()
  if (isTicker(head) && toks.length > 1) {
    const rest = toks.slice(1).join(' ')
    for (const f of AREA.EQ.fns) {
      const s = Math.max(score(norm(`${f.code} ${f.name} ${FN_WORDS[`EQ ${f.code}`] ?? ''}`), rest), score(norm(f.code), rest))
      if (s) hits.push(fnHit('EQ', f.code, head, 600 + s))
    }
  }

  // 3. Tickers by symbol or company name.
  const tk: Hit[] = []
  for (const t of ctx.tickers) {
    const sym = norm(t.s)
    const s = sym === q ? 500 : sym.startsWith(q) ? 300 - sym.length : q.length >= 3 ? score(norm(t.n), q) * 3 : 0
    if (s) tk.push({ key: `t:${t.s}`, kind: 'ticker', title: t.n ?? t.s, sub: t.b ?? '', code: t.s, target: { area: 'EQ', fn: 'DES', sym: t.s }, score: s })
  }
  hits.push(...tk.sort((a, b) => b.score - a.score).slice(0, 8))

  // 4. Sector groups by name or short word (bank, bds, thep, oil).
  const g = findGroup(toks[0])
  for (const grp of GROUPS) {
    const s = grp === g ? 400 : score(norm(grp), q) * 3
    if (!s) continue
    const restFn = toks.length > 1 ? AREA.SEC.fns.find((f) => score(norm(`${f.code} ${f.name}`), toks.slice(1).join(' '))) : undefined
    const target: Target = { area: 'SEC', fn: restFn?.code ?? 'DES', group: grp }
    hits.push({ key: `g:${grp}:${target.fn}`, kind: 'sector', title: grp, sub: `sector · ${restFn?.name ?? 'overview'}`, code: `SEC ${groupWord(grp)} ${target.fn}`, target, score: s })
  }

  // 5. Functions by code, name or common words.
  for (const a of AREAS)
    for (const f of a.fns) {
      const text = norm(`${a.code} ${f.code} ${a.name} ${f.name} ${FN_WORDS[`${a.code} ${f.code}`] ?? ''}`)
      const s = Math.max(score(text, q), plus(score(norm(`${a.code} ${f.code}`), q), 10), plus(score(norm(f.name), q), 5))
      if (s) hits.push(fnHit(a.code, f.code, ctx.sym, 200 + s))
    }

  // 6. Widgets: what a pane shows → the screen it lives on.
  if (q.length >= 2)
    for (const w of ctx.widgets) {
      const s = Math.max(plus(score(norm(w.name), q), 5), score(norm(`${w.name} ${w.shows}`), q), plus(score(norm(w.fedBy), q), -10))
      if (s <= 0) continue
      const [area, fn] = w.home.split(' ')
      if (!AREA[area]) continue
      const target: Target = { area, fn, sym: area === 'EQ' ? ctx.sym ?? DEFAULT_TICKER : undefined }
      hits.push({ key: `w:${w.id}`, kind: 'widget', title: w.name, sub: w.shows, code: targetLabel(target), target, score: 100 + s })
    }

  return dedupe(hits.sort((a, b) => b.score - a.score))
}

function titleOf(t: Target) {
  if (t.group) return `${t.group} · ${AREA.SEC.fns.find((f) => f.code === t.fn)?.name ?? t.fn}`
  const f = AREA[t.area]?.fns.find((x) => x.code === t.fn)?.name ?? t.fn
  return t.area === 'EQ' ? `${t.sym} · ${f}` : `${AREA[t.area]?.name ?? t.area} · ${f}`
}

// One row per destination (the best-scored one), except panes: several panes may share a screen.
function dedupe(hits: Hit[]) {
  const seen = new Set<string>()
  const dest = (h: Hit) => (h.kind === 'widget' ? h.key : `${h.target.area} ${h.target.fn} ${h.target.sym ?? ''} ${h.target.group ?? ''}`)
  return hits.filter((h) => (seen.has(dest(h)) ? false : (seen.add(dest(h)), true)))
}
