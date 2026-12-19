// Data access. The terminal asks the API (server/, proxied at /api) for a *source* by name with
// typed params; the server runs that read-only `invest --json` command and returns
// { data, meta }. Widgets show `data` as given (formatting only) and its source line from `meta`.
// If the API is down, sources without params fall back to public/fixtures/<name>.json.
import { useQuery } from '@tanstack/react-query'
import { DEMO } from '@/demo/demo'

export type Meta = {
  source: string
  cmd: string
  computed_at: number
  age_s: number
  seconds?: number
  ttl: number
  stale: boolean
  refreshing: boolean
  fixture?: boolean
}
export type Envelope<T> = { data: T; meta: Meta }
export type Params = Record<string, string | number | undefined>

const qs = (p?: Params) => {
  const e = Object.entries(p ?? {}).filter(([, v]) => v !== undefined && v !== '')
  return e.length ? '?' + new URLSearchParams(e.map(([k, v]) => [k, String(v)])).toString() : ''
}

export async function fetchSource<T>(name: string, params?: Params): Promise<Envelope<T>> {
  try {
    const r = await fetch(`/api/src/${name}${qs(params)}`)
    if (r.ok) return (await r.json()) as Envelope<T>
    if (r.status !== 502 && r.status !== 504 && r.status !== 500) {
      const body = await r.json().catch(() => ({}))
      throw new Error(body.detail ?? `${name}: HTTP ${r.status}`)
    }
    throw new Error((await r.json().catch(() => ({}))).detail ?? `${name}: HTTP ${r.status}`)
  } catch (e) {
    if (DEMO || (params && Object.values(params).some((v) => v !== undefined))) throw e
    const f = await fetch(`/fixtures/${name}.json`)
    if (!f.ok) throw e
    const data = (await f.json()) as T
    return { data, meta: { source: name, cmd: `fixture ${name}.json`, computed_at: 0, age_s: 0, ttl: 0, stale: true, refreshing: false, fixture: true } }
  }
}

/** One source. `data` is the command's JSON; `meta` says which command and how old. */
export function useSource<T>(name: string, params?: Params, opts?: { enabled?: boolean }) {
  const q = useQuery({
    queryKey: ['src', name, params ?? {}],
    queryFn: () => fetchSource<T>(name, params),
    staleTime: 30_000,
    refetchInterval: (query) => (query.state.data?.meta.refreshing ? 5_000 : 120_000),
    retry: 1,
    enabled: opts?.enabled ?? true,
  })
  return { ...q, data: q.data?.data, meta: q.data?.meta }
}

export function useTickers() {
  return useQuery({
    queryKey: ['tickers'],
    queryFn: async () => (await (await fetch('/fixtures/tickers.json')).json()) as { s: string; b: string; n: string }[],
    staleTime: Infinity,
  })
}

/** Read a vault note (knowledge/<path>.md), read-only. */
export function useVault(path: string | undefined) {
  return useQuery({
    queryKey: ['vault', path],
    queryFn: async () => {
      const r = await fetch(`/api/vault/${encodeURI(path!)}`)
      if (!r.ok) throw new Error(`${path}: not found`)
      return r.text()
    },
    enabled: !!path,
    retry: false, // a missing note is an answer, not a flaky request
    staleTime: 300_000,
  })
}

export function useVaultList(path: string | undefined) {
  return useQuery({
    queryKey: ['vault-list', path],
    queryFn: async () => {
      const r = await fetch(`/api/vault-list/${encodeURI(path!)}`)
      if (!r.ok) throw new Error(`${path}: not found`)
      return (await r.json()) as string[]
    },
    enabled: !!path,
    staleTime: 300_000,
  })
}

// ---- shapes of the core sources (only the fields the widgets read)
export type Book = {
  as_of: string
  nav: number
  cash: number
  market_value: number
  exposure: number
  unrealised: number
  return: number
  benchmark: string
  benchmark_return: number
  positions: {
    symbol: string
    qty: number
    avg_cost: number
    price: number
    price_src: string
    value: number
    weight: number
    unrealised: number
    unrealised_pct: number
    review_line: number
    trim_at: number
  }[]
}
export type Rank = {
  cash_weight: number
  ranking: {
    symbol: string
    thesis: string
    held: boolean
    price: number
    ev: number
    excess_vs_cash: number
    p_loss: number
    bear_risk: number
    ev_per_risk: number
    in_entry_zone: boolean
  }[]
}
export type Deals = {
  date: string
  rows: { thesis: string; symbol: string; playbook: string; held: boolean; status: string; reviewed: string; review: string[] }[]
}
export type Gauge = {
  as_of: string
  mode: 'normal' | 'edge' | 'emergency'
  side: string
  levels: Record<string, string>
  tails: Record<string, Record<string, { p10: number; median: number; p90: number; worst: number }>>
}
export type Calendar = {
  from: string
  to: string
  rows: { date: string; sym: string; event: string; kind: string; source: string; held: boolean; undated?: boolean }[]
}
export type Agenda = {
  as_of: string
  tasks: { p: number; kind: string; what: string; why: string; cmd: string; owner: string }[]
}

/** Daily bars from the desk's price cache (prices in VND; indices in points). Oldest first. */
export type DailyBar = { time: string; open: number; high: number; low: number; close: number; volume: number | null }
export function useBars(symbol: string | undefined, days = 260) {
  const q = useQuery({
    queryKey: ['bars', symbol, days],
    queryFn: async () => {
      const r = await fetch(`/api/bars/${symbol}?days=${days}`)
      if (!r.ok) throw new Error(`${symbol}: no price cache`)
      return (await r.json()) as Envelope<DailyBar[]>
    },
    enabled: !!symbol,
    staleTime: 600_000,
  })
  return { ...q, data: q.data?.data, meta: q.data?.meta }
}

/** Last close and close-to-close changes (1 day, 5 sessions, 21 sessions) for every name in the price cache. */
export type BoardRow = { symbol: string; date: string; close: number; chg_1d: number | null; chg_1w: number | null; chg_1m: number | null; value_1d: number | null }
export function useMarketBoard() {
  const q = useQuery({
    queryKey: ['market-board'],
    queryFn: async () => {
      const r = await fetch('/api/market-board')
      if (!r.ok) throw new Error('market board unavailable')
      return (await r.json()) as Envelope<BoardRow[]>
    },
    staleTime: 600_000,
  })
  return { ...q, data: q.data?.data, meta: q.data?.meta }
}

/** A world or macro series from the desk's macro cache (e.g. yahoo_HRC_F, yahoo_TIO_F, DEXCHUS), values as cached. */
export function useSeries(name: string | undefined, days = 1100) {
  const q = useQuery({
    queryKey: ['series', name, days],
    queryFn: async () => {
      const r = await fetch(`/api/series/${name}?days=${days}`)
      if (!r.ok) throw new Error(`${name}: no cached series`)
      return (await r.json()) as Envelope<{ time: string; value: number }[]>
    },
    enabled: !!name,
    staleTime: 600_000,
  })
  return { ...q, data: q.data?.data, meta: q.data?.meta }
}

/** A bank's quarterly book from the desk's fundamentals cache: vendor ratios, balance-sheet and income lines (VND bn). */
export type BankRatio = { q: string } & Record<string, number | null>
export type BankLines = { quarters: string[]; rows: { code: string; label: string; values: (number | null)[] }[] }
export type BankBook = { symbol: string; as_of: string; source: string; is_bank: boolean; ratios: BankRatio[]; balance: BankLines; income: BankLines }
export function useBankBook(sym: string | undefined) {
  const q = useQuery({
    queryKey: ['bankbook', sym],
    queryFn: async () => {
      const r = await fetch(`/api/bankbook/${sym}`)
      if (!r.ok) throw new Error(`${sym}: no fundamentals cache`)
      return (await r.json()) as Envelope<BankBook>
    },
    enabled: !!sym,
    retry: false,
    staleTime: 600_000,
  })
  return { ...q, data: q.data?.data, meta: q.data?.meta }
}

export type DeskStatus = { api: boolean; ok: boolean; desk_found?: boolean; invest_found?: boolean; desk_root?: string; invest?: string; sources?: number }

/** Is there a desk behind the terminal? api false: the server is not running; ok false: no `invest` to run. */
export function useDeskStatus() {
  return useQuery({
    queryKey: ['desk-status'],
    queryFn: async (): Promise<DeskStatus> => {
      try {
        const r = await fetch('/api/health')
        if (!r.ok) return { api: false, ok: false }
        return { api: true, ...(await r.json()) }
      } catch {
        return { api: false, ok: false }
      }
    },
    staleTime: 15_000,
    refetchInterval: (q) => (q.state.data?.ok ? 300_000 : 10_000),
  })
}

/** An error that means "no desk connected" rather than a broken source. */
export const isNoDesk = (e: unknown) => /no desk connected|HTTP 503/i.test(String((e as Error)?.message ?? e))
