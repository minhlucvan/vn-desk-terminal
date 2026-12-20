// WL data: GET /api/wl (server/scripts/wl_calc.py). PRIVATE: the book and the deals; never in the public demo.
import { useQuery } from '@tanstack/react-query'
import type { Envelope } from '@/data/api'

export type Stage = 'watching' | 'bought' | 'deal' | 'research' | 'watchlist'
export const STAGES: { k: Stage; name: string; col: string; what: string }[] = [
  { k: 'watching', name: 'Watching', col: '#4c8dff', what: 'held and managed (pipeline watching)' },
  { k: 'bought', name: 'Bought', col: '#26a69a', what: 'executed, or an open position' },
  { k: 'deal', name: 'Deal', col: '#e8a33d', what: 'priced: a pipeline deal or an active thesis, not bought' },
  { k: 'research', name: 'Research', col: '#b48ead', what: 'an open pipeline item before deal' },
  { k: 'watchlist', name: 'Watchlist', col: '#8b919c', what: 'on journal/equity/watchlist.yml only' },
]
export const STAGE = Object.fromEntries(STAGES.map((s) => [s.k, s])) as Record<Stage, (typeof STAGES)[number]>

export type WlRow = {
  sym: string; stage: Stage; since: string | null; why?: string; on_watchlist: boolean; sector: string | null
  pipe: { id: string; stage: string; title: string; since: string }[]
  close: number | null; r1d: number | null; r1w: number | null; r1m: number | null; r3m: number | null; r1y: number | null
  px_since: number | null; since_ret: number | null; vni_since: number | null; rel_since: number | null
  thesis: null | {
    id: string; playbook?: string; tier?: string; zone?: [number | null, number | null]; dist?: number | null; review_line?: number | null
    review_by?: string; fair?: number | null; trim?: number | null; ev?: number | null; ev_annual?: number | null; excess?: number | null
    p_loss?: number | null; verdict?: string | null; status?: string; p_up?: number | null
  }
  watch: null | { status: 'OK' | 'WATCH' | 'REVIEW'; review: string[]; watch: string[] }
  held: null | { qty: number; avg: number; ret: number; weight: number }
  screen: { pe: number | null; pe_pct5y: number | null; roe: number | null; np_growth: number | null; adv_bn: number | null; score: number | null }
  next: null | { date: string; event: string; kind?: string }
}
export type Wl = { as_of: string; rows: WlRow[]; series: Record<string, [string, number | null][]>; nav: number | null; counts: Record<Stage, number>; rule: string }

export function useWl() {
  const q = useQuery({
    queryKey: ['wl'],
    queryFn: async () => { const r = await fetch('/api/wl'); if (!r.ok) throw new Error('watchlist unavailable'); return (await r.json()) as Envelope<Wl> },
    staleTime: 120_000,
  })
  return { ...q, data: q.data?.data }
}

export const RANK: Record<Stage, number> = { watching: 0, bought: 1, deal: 2, research: 3, watchlist: 4 }
