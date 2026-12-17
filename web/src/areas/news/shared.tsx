// Helpers shared by the NEWS and CAL areas: a source gate, a tiny selection store (one pane picks, another shows),
// the feed item shapes, and small display pieces. Formatting only: no desk number is computed here.
import { useSyncExternalStore, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { useSource, type Params } from '@/data/api'
import { Failed, Loading } from '@/widgets/frame'
import { cn } from '@/lib/utils'

export function useOr<T>(name: string, cmd: string, params?: Params, opts?: { enabled?: boolean }) {
  const q = useSource<T>(name, params, opts)
  const gate = q.isLoading ? <Loading what={cmd} /> : q.error ? <Failed what={cmd} error={q.error} /> : null
  return { d: q.data, gate, meta: q.meta, src: cmd }
}

// ---- a minimal shared store (selection and filters across panes of one screen)
export type Store<T> = { get: () => T; set: (v: T) => void; sub: (f: () => void) => () => void }
export function store<T>(init: T): Store<T> {
  let v = init
  const subs = new Set<() => void>()
  return {
    get: () => v,
    set: (n) => {
      v = n
      subs.forEach((f) => f())
    },
    sub: (f) => {
      subs.add(f)
      return () => {
        subs.delete(f)
      }
    },
  }
}
export function useStore<T>(s: Store<T>): T {
  return useSyncExternalStore(s.sub, s.get)
}

// ---- the disclosure / news feed (journal/equity/disclosures.jsonl via invest disclosures list|rank|show)
export type FeedItem = {
  id: string
  symbol: string
  source: string
  sources?: string[]
  type: string
  flags?: string[]
  severity: number
  date: string
  published?: string
  title: string
  url?: string
  doc_url?: string
  doc_kind?: string
  doc_path?: string
  period?: string
  status?: string
  topic?: string | null
  summary?: string
  category?: string
  symbols?: string[]
  dated_by?: string
  note?: string
  via?: string
}
export type Ranked = FeedItem & {
  score: number
  p: number
  tier: string
  age_days: number
  held: boolean
  awaited: { id?: string; task?: string } | null
  why: string
}
export type Registry = {
  auto: { symbol: string; tiers: string[]; refs: string[]; awaiting: string[] }[]
  curated: { id: string; symbol: string; types?: string[]; period?: string; until?: string; task?: string }[]
}

/** Feed kind, from the item's own fields: MKT rows are market/macro headlines, HOSE and the CafeF library are filings. */
export const kindOf = (it: FeedItem) =>
  it.symbol === 'MKT' ? 'market' : it.source === 'hose' || it.source === 'cafef' ? 'filing' : 'news'

/** The selected feed item, shared by the panes of the NEWS screens. */
export const selItem = store<string | undefined>(undefined)
/** The selected company on NEWS CO. */
export const selCompany = store<string | undefined>(undefined)

export function Sym({ s, held, fn = 'CN' }: { s: string; held?: boolean; fn?: string }) {
  if (!s || s === 'MKT' || s === 'market' || s === 'VN30F' || !/^[A-Z0-9]{3}$/.test(s))
    return <span className='text-ink-3'>{s === 'MKT' ? 'mkt' : s || '–'}</span>
  return (
    <Link to='/EQ/$fn/$sym' params={{ fn, sym: s }} className={cn('font-semibold text-sym hover:underline', held && 'underline')}>
      {s}
    </Link>
  )
}

export function Chip({ children, tone }: { children: ReactNode; tone?: 'up' | 'down' | 'fn' | 'sym' }) {
  const t = tone === 'up' ? 'text-up' : tone === 'down' ? 'text-down' : tone === 'fn' ? 'text-fn' : tone === 'sym' ? 'text-sym' : 'text-ink-2'
  return <span className={cn('rounded bg-desk-chip px-1.5 py-[1px] text-[10.5px] whitespace-nowrap', t)}>{children}</span>
}

export const sevTone = (s: number) => (s >= 0.6 ? 'down' : s >= 0.4 ? 'sym' : undefined)

/** One line of the feed: date, symbol, type, title. Clicking selects it. */
export function FeedLine({ it, active, onPick, extra }: { it: FeedItem; active?: boolean; onPick?: () => void; extra?: ReactNode }) {
  return (
    <div
      onClick={onPick}
      className={cn(
        'flex cursor-pointer items-center gap-2 border-b border-desk-rule/60 px-3 py-[5px] last:border-0 hover:bg-desk-chip/50',
        active && 'bg-desk-chip',
      )}
    >
      <span className='w-[44px] flex-none font-mono text-[10.5px] text-ink-3'>{it.date.slice(5)}</span>
      <span className='w-[38px] flex-none'>
        <Sym s={it.symbol} />
      </span>
      <span className='w-[64px] flex-none'>
        <Chip tone={sevTone(it.severity)}>{it.type}</Chip>
      </span>
      <span className='min-w-0 flex-1 truncate' title={it.title}>
        {it.title}
      </span>
      {extra}
    </div>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className='p-3 text-ink-3'>{children}</div>
}

/** A pane with no read-only source yet. */
export function NotAvailable({ why }: { why: ReactNode }) {
  return (
    <div className='p-3 text-[12px] leading-relaxed text-ink-2'>
      <b className='text-sym'>Not available yet.</b> {why}
    </div>
  )
}

export function Prose({ children }: { children: ReactNode }) {
  return <div className='space-y-2 p-3 text-[12px] leading-relaxed text-ink-2 [&_b]:text-ink'>{children}</div>
}

/** Group rows by a key, keeping first-seen order (display only). */
export function groupBy<T>(rows: T[], key: (r: T) => string): [string, T[]][] {
  const m = new Map<string, T[]>()
  for (const r of rows) {
    const k = key(r)
    if (!m.has(k)) m.set(k, [])
    m.get(k)!.push(r)
  }
  return [...m.entries()]
}
