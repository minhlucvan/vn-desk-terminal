// Helpers for the company functions DES GP FA VAL CN FIL. Formatting and lookup only: every number shown
// comes from an invest source or a vault note as given (desk rule 1, libraries own numbers).
import { useSyncExternalStore, type ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useSource, useVault } from '@/data/api'
import { Failed, Frame, Loading, type Size } from '@/widgets/frame'

export type P = { size: Size; params?: Record<string, string> }
export const symOf = (p?: Record<string, string>) => (p?.symbol ?? 'FPT').toUpperCase()

// ---------- shapes (only the fields read)
export type Company = {
  symbol: string
  name: string
  sector: string
  price: number
  fundamentals: Record<string, number | string | boolean | null>
  price_features: Record<string, number>
  balance: Record<string, number | string | boolean | string[] | null> & { flags?: string[]; period?: string }
  events: {
    dividend_per_share_est?: number
    dividend_yield_est?: number
    broker_target?: number
    broker_rating?: string
    foreign_pct?: number
    foreign_cap?: number
    next_report?: Record<string, unknown>
  }
  supply_demand: {
    window_days: number
    up_down_volume: number
    accumulation: number
    obv_slope: number
    vol_trend_20_60: number
    vs_vwap_1y: number
    volume_spikes: { date: string; ret: number; vol_x: number }[] | unknown[]
    read_hint: string
  }
  seasonality: {
    next_month: number
    next_month_stats: Record<string, number>
    post_report_20d: Record<string, number>
    note: string
  }
  market_implied: { eps_ttm: number | null; exit_pe_5y_median: number | null; implied_eps_cagr_3y: number | null }
  base_rate_6m?: BaseRate
}
export type Summ = { n: number; n_eff?: number; mean?: number; median?: number; hit?: number; p10?: number; p90?: number }
export type BaseRate = { horizon_days: number; unconditional: Summ; similar_state: Summ; now: Record<string, number | null>; caveats: string }

export type ThesisRow = { id: string; status: string; tier: string; review_by: string; entry: [number, number] | null; review_line: number }
export type EvRow = { name: string; p: number; target: number; return: number; note: string }
export type ThesisEval = {
  thesis: {
    id: string
    symbol: string
    playbook?: string
    status: string
    narrative?: string
    horizon_years: number
    review_by?: string
    entry: { zone: [number, number]; plan?: string }
    exit: { trim_at?: number; fair_value?: number; plan?: string }
    review_line: number
    kill?: string[] | string
    catalysts?: unknown
    drivers?: { name: string; low?: number; high?: number; unit?: string; note?: string; range?: unknown }[]
    scenarios: { name: string; p: number; eps?: number; pe?: number; dps?: number; note?: string }[]
    odds_basis?: string
  }
  now: {
    price: number
    ev: {
      rows: EvRow[]
      ev_return: number
      ev_annual: number
      excess_vs_cash: number
      p_loss: number
      downside: number
      upside: number
      reward_risk: number
      kelly: number
      verdict: string
    }
    market_implied: Record<string, number | null> | null
    last_report?: string
    return_split: {
      yield: number
      growth: number
      rerating: number
      price_move: number
      total: number
      driver: string
      by_scenario: { name: string; p: number; yield: number; growth: number; rerating: number; total: number }[]
    } | null
    base_rate?: BaseRate | null
    odds_anchor?: { p_up_thesis: number; base_hit: number; base_n_eff: number; base_kind: string; gap: number }
  }
}
export type Filing = {
  id: string
  symbol: string
  source: string
  sources?: string[]
  type: string
  flags?: string[]
  severity?: number
  date: string
  published?: string
  title: string
  url?: string
  doc_url?: string
  doc_kind?: string
  period?: string
  summary?: string
  category?: string
  status?: string
  note?: string
  closed?: string
  // rank only
  score?: number
  p?: number
  tier?: string
  why?: string
  awaited?: unknown
}

// ---------- source gate
export function useOr<T>(name: string, cmd: string, params?: Record<string, string | undefined>, enabled = true) {
  const q = useSource<T>(name, params, { enabled })
  const gate = q.isLoading ? <Loading what={cmd} /> : q.error ? <Failed what={cmd} error={q.error} /> : null
  return { d: q.data, gate, meta: q.meta, src: q.meta?.cmd ?? cmd }
}

/** The active thesis id for a symbol, from `invest thesis list` (ids are T-YYYYMMDD-SYM). */
export function useThesisId(sym: string) {
  const q = useSource<ThesisRow[]>('eq.des.theses')
  const re = new RegExp(`-${sym}(-|$)`)
  const row = q.data?.find((t) => t.status === 'active' && re.test(t.id))
  return { id: row?.id, loading: q.isLoading, row }
}

export function useThesis(sym: string) {
  const t = useThesisId(sym)
  const q = useSource<ThesisEval>('eq.val.thesis', { id: t.id }, { enabled: !!t.id })
  return { id: t.id, listLoading: t.loading, d: q.data, meta: q.meta, isLoading: q.isLoading, error: q.error }
}

// ---------- vault markdown
/** Turn Obsidian wikilinks into plain text ([[a|b]] → b, [[a]] → a) and drop the auto markers. */
export function cleanMd(md: string) {
  return md
    .replace(/^---\n[\s\S]*?\n---\n/, '')
    .replace(/\[\[([^\]|]+?)\\?\|([^\]]+?)\]\]/g, '$2')
    .replace(/\[\[([^\]]+?)\]\]/g, '$1')
    .replace(/<!--[\s\S]*?-->/g, '')
}

/** The body under the first heading whose text starts with `title`, up to the next heading of the same or higher level. */
export function section(md: string | undefined, title: string): string | undefined {
  if (!md) return undefined
  const lines = md.split('\n')
  const i = lines.findIndex((l) => /^#{1,6} /.test(l) && l.replace(/^#+ /, '').trim().toLowerCase().startsWith(title.toLowerCase()))
  if (i < 0) return undefined
  const level = lines[i].match(/^#+/)![0].length
  const out: string[] = []
  for (const l of lines.slice(i + 1)) {
    const h = l.match(/^(#+) /)
    if (h && h[1].length <= level) break
    if (/^<!-- auto:end -->/.test(l)) break
    out.push(l)
  }
  const body = out.join('\n').trim()
  return body || undefined
}

/** Parse a markdown table (the first one in `md`) into header + rows of cell strings. Display only. */
export function mdTable(md: string | undefined): { head: string[]; rows: string[][] } | undefined {
  if (!md) return undefined
  const lines = md.split('\n').filter((l) => l.trim().startsWith('|'))
  if (lines.length < 3) return undefined
  const cells = (l: string) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
  return { head: cells(lines[0]), rows: lines.slice(2).map(cells) }
}

/** A vault table cell as printed ("2,723", "-1,002", "26.0%") read back as the number it shows. */
export function cellNum(s: string | undefined): number | null {
  if (!s) return null
  const pctSign = s.trim().endsWith('%')
  const v = Number(s.replace(/[,%\s]/g, ''))
  if (!Number.isFinite(v)) return null
  return pctSign ? v / 100 : v
}

export function Md({ text, className }: { text: string; className?: string }) {
  return (
    <div className={className ?? 'md px-3 py-2 leading-relaxed'}>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{cleanMd(text)}</ReactMarkdown>
    </div>
  )
}

/** A pane that shows one section of a company vault note. */
export function VaultSection(props: { title: string; size: Size; sym: string; page: string; heading: string | string[]; empty?: ReactNode; extra?: ReactNode }) {
  const { title, size, sym, page, heading, empty, extra } = props
  const path = `companies/${sym}/${sym}${page ? ' ' + page : ''}.md`
  const q = useVault(path)
  const src = `knowledge/${path}`
  const heads = Array.isArray(heading) ? heading : [heading]
  const body = heads.map((h) => section(q.data, h)).filter(Boolean) as string[]
  return (
    <Frame title={title} size={size} src={src}>
      {q.isLoading ? (
        <Loading what={src} />
      ) : q.error ? (
        <NotAvailable why={`no ${sym}${page ? ' ' + page : ''} note in the vault yet (/stock-research ${sym})`} />
      ) : body.length ? (
        <>
          {extra}
          {body.map((b, i) => (
            <Md key={i} text={b} />
          ))}
        </>
      ) : (
        empty ?? <NotAvailable why={`the ${sym}${page ? ' ' + page : ''} note has no "${heads.join('" or "')}" section`} />
      )}
    </Frame>
  )
}

export function NotAvailable({ why }: { why: string }) {
  return <div className='p-3 text-ink-3'>Not available yet: {why}.</div>
}

// ---------- shared selection (CN: the feed row shown in "Selected")
let selected: Record<string, string> = {}
const subs = new Set<() => void>()
export function useSelected(key: string): [string | undefined, (v: string) => void] {
  const v = useSyncExternalStore(
    (cb) => {
      subs.add(cb)
      return () => subs.delete(cb)
    },
    () => selected[key]
  )
  return [
    v,
    (nv: string) => {
      selected = { ...selected, [key]: nv }
      subs.forEach((f) => f())
    },
  ]
}

// ---------- formatting
export const num = (x: number | null | undefined, d = 2) => (x == null || !Number.isFinite(x) ? '–' : x.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d }))
export const bn = (vnd: number | null | undefined, d = 0) => (vnd == null || !Number.isFinite(vnd) ? '–' : `${(vnd / 1e9).toLocaleString('en-US', { maximumFractionDigits: d })} bn`)
export const vnd = (x: number | null | undefined) => (x == null || !Number.isFinite(x) ? '–' : x.toLocaleString('en-US', { maximumFractionDigits: 0 }))
export const pc = (x: number | null | undefined, d = 1, sign = true) =>
  x == null || !Number.isFinite(x) ? '–' : `${sign && x > 0 ? '+' : ''}${(x * 100).toFixed(d)}%`
export const sc = (x: number | null | undefined) => (x == null ? 'text-ink-2' : x > 0 ? 'text-up' : x < 0 ? 'text-down' : 'text-ink-2')
export const isNews = (f: Filing) => (f.sources ?? [f.source]).some((s) => s.includes('news')) || f.source === 'vietstock'
