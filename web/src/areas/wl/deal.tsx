// Deals: WL DEALS lists every deal (thesis ID) with its health lights for a quick scan; /WL/DEALS/ID is one deal's
// own page, built to monitor its health: the lights, price against the plan, EV now vs at open, pillars, drivers,
// milestones, deal watch, case and red team, versions and fills, the story. GET /api/deals and /api/deals/ID
// (server/scripts/deal_calc.py). PRIVATE: the book and the deals; hidden in the public demo. Read-only.
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { useMemo, useState, type ReactNode } from 'react'
import type { Envelope } from '@/data/api'
import { useBars } from '@/data/api'
import { pct, price } from '@/lib/format'
import { t } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { PriceChart, type Level, type Marker } from '@/widgets/charts'
import { Failed, Frame, Loading } from '@/widgets/frame'
import type { WidgetProps } from '@/screens/types'

type State = 'red' | 'amber' | 'green' | 'grey'
type Light = { k: string; name: string; state: State; text: string }
type EvRow = { name: string; p: number; target: number; return: number; note?: string }
type Ev = { price: number; ev_return: number; excess_vs_cash: number; p_loss: number; downside?: number; upside?: number; verdict?: string; rows: EvRow[] }
type Held = { qty: number; avg: number; ret: number; weight: number; value: number }
export type DealRow = {
  id: string; sym: string; status: string; playbook?: string; tier?: string; opened: string; version?: number; versions: number; stage: string | null
  price: number | null; p_open: number | null; since_open: number | null; zone: [number | null, number | null]; review_line?: number | null
  trim?: number | null; fair?: number | null; review_by?: string; ev: number | null; excess: number | null; p_loss: number | null; verdict: string | null
  p_up: number | null; held: Held | null; watch: { status: string; n: number } | null; lights: Light[]; health: State; outcome?: string | null
}
type Pillar = { name: string; claim?: string; kpi?: string; evidence?: string; kill?: string; status?: string; status_note?: string }
type Milestone = { id: string; date: string; event: string; expect?: string; status: string; result?: string; note?: string }
type Driver = { name: string; low?: number | null; high?: number | null; unit?: string; source?: string; in_range: boolean | null; reading: null | { value: number; day: string; source?: string } }
type Version = { version?: number; written_at: string; price: number | null; ev: number | null; excess: number | null; p_loss: number | null; status?: string; reason?: string }
type Deal = DealRow & {
  error?: string; as_of?: string; ev_now?: Ev; ev_open?: Ev; market_implied?: Record<string, number | null>
  thesis: {
    narrative?: string; variant?: string; crowd?: string; odds_basis?: string; entry?: { zone?: number[]; plan?: string }; exit?: { plan?: string; trim_at?: number; fair_value?: number }
    kill?: string[]; catalysts?: string[]; catalyst_map?: { date?: string; event: string; pillar?: string; confirms?: string; kills?: string; impact?: number; p?: number }[]
    pillars?: Pillar[]; long_view?: { years?: number; value?: number; low?: number; high?: number; conditions?: string }; red_team?: { date?: string; objections?: number; changed?: string }
    context?: Record<string, unknown>; horizon_years?: number; hurdle?: number
  }
  case: { summary: null | { version?: string; mispricing?: string[]; holds?: number; contested?: number; fails?: number; objections?: number; open?: number; contested_q?: string[] }
    objections: { q: string; claim: string; evidence?: string; status: string; answer?: string }[]; mispricing?: string[] }
  versions: Version[]; fills: { day: string; side: string; qty: number; price: number; cost: number }[]; milestones: Milestone[]
  pace: null | { start: string; end: string; used: number; progress: number; planned_to_date: number; planned_pace: number; needed_pace: number | null }
  drivers: Driver[]; check: null | { status: string; review: string[]; watch: string[]; context?: Record<string, unknown> }
  pipeline: { id: string; stage: string; title: string }[]; other_deals: { id: string; status: string; opened: string }[]
}

const COL: Record<State, string> = { red: '#ef5350', amber: '#e8a33d', green: '#26a69a', grey: '#4a505c' }
const WORD: Record<State, string> = { red: 'act', amber: 'look', green: 'fine', grey: 'n/a' }
const fp = (x: number | null | undefined, d = 1) => (x == null || Number.isNaN(x) ? '—' : pct(x, d))
const px = (x: number | null | undefined) => (x == null ? '—' : price(x))
const sc = (x: number | null | undefined) => (x == null ? undefined : x > 0 ? '#26a69a' : x < 0 ? '#ef5350' : undefined)
const STAGE_NAME: Record<string, string> = { deal: 'Deal', executed: 'Bought', watching: 'Watching', closed: 'Closed', analysis: 'Analysis' }
const SRC = 'scripts/deal_calc.py: thesis, deals watch, milestones, ledger, pipeline, deal case, price cache'

export function useDeals() {
  const q = useQuery({
    queryKey: ['deals'],
    queryFn: async () => { const r = await fetch('/api/deals'); if (!r.ok) throw new Error('deals unavailable'); return (await r.json()) as Envelope<{ as_of: string; rows: DealRow[]; rule: string }> },
    staleTime: 120_000,
  })
  return { ...q, data: q.data?.data }
}
function useDeal(id: string) {
  const q = useQuery({
    queryKey: ['deal', id],
    queryFn: async () => { const r = await fetch(`/api/deals/${id}`); if (!r.ok) throw new Error(`deal ${id} unavailable`); return (await r.json()) as Envelope<Deal> },
    staleTime: 120_000,
  })
  return { ...q, data: q.data?.data }
}

export function HealthBadge({ s, big }: { s: State; big?: boolean }) {
  return <span className={cn('inline-flex items-center gap-1 rounded font-semibold uppercase', big ? 'px-2 py-0.5 text-[13px]' : 'px-1 text-[9.5px]')}
    style={{ background: `${COL[s]}26`, color: COL[s] }}><span className={cn('rounded-full', big ? 'h-2.5 w-2.5' : 'h-1.5 w-1.5')} style={{ background: COL[s] }} />{t(WORD[s])}</span>
}
/** The eight lights as dots, hover for each rule's reading. */
export function Dots({ ls }: { ls: Light[] }) {
  return <span className='flex gap-[3px]'>{ls.map((l) => <span key={l.k} title={`${t(l.name)}: ${l.text}`} className='h-2.5 w-2.5 rounded-sm' style={{ background: COL[l.state] }} />)}</span>
}

/** Every deal on one symbol, each linking to its own page (EQ DEAL, WL). Private: renders nothing without /api/deals. */
export function DealLinks({ sym, label = true }: { sym: string; label?: boolean }) {
  const q = useDeals()
  const ds = (q.data?.rows ?? []).filter((r) => r.sym === sym)
  if (!ds.length) return null
  return (
    <span className='flex items-center gap-1' onClick={(e) => e.stopPropagation()}>
      {label && <span className='text-ink-3'>{t('deal page')}:</span>}
      {ds.map((r) => (
        <Link key={r.id} to='/WL/DEALS/$id' params={{ id: r.id }} title={`${r.id} · ${t(r.status)} · ${t(WORD[r.health])}`}
          className={cn('flex items-center gap-1 rounded bg-desk-chip px-1.5 font-mono hover:text-[#4c8dff]', r.status !== 'active' && 'opacity-60')}>
          <span className='h-1.5 w-1.5 rounded-full' style={{ background: COL[r.health] }} />{r.id.slice(2, 10)}
        </Link>
      ))}
    </span>
  )
}

/** Where the price sits: entry zone shaded, review line red, trim and fair marked. */
function PlanBar({ r, wide }: { r: Pick<DealRow, 'zone' | 'review_line' | 'trim' | 'fair' | 'price'>; wide?: boolean }) {
  const [lo, hi] = r.zone ?? [null, null]
  if (lo == null || hi == null || r.price == null) return <span className='text-ink-3'>—</span>
  const pts = [lo, hi, r.price, r.review_line, r.trim, r.fair].filter((x): x is number => x != null)
  const a = Math.min(...pts) * 0.97, b = Math.max(...pts) * 1.03
  const X = (v: number) => ((v - a) / (b - a)) * 100
  return (
    <span className={cn('relative inline-block rounded-sm bg-[#1a1e26]', wide ? 'h-3 w-full' : 'h-2 w-24')}
      title={`${t('zone')} ${px(lo)}–${px(hi)} · ${t('review line')} ${px(r.review_line)} · ${t('trim')} ${px(r.trim)} · ${t('fair')} ${px(r.fair)} · ${t('price')} ${px(r.price)}`}>
      <span className='absolute inset-y-0 rounded-sm bg-[#26a69a]/40' style={{ left: `${X(lo)}%`, width: `${X(hi) - X(lo)}%` }} />
      {r.review_line != null && <span className='absolute inset-y-0 w-0.5 bg-[#ef5350]' style={{ left: `${X(r.review_line)}%` }} />}
      {r.trim != null && <span className='absolute inset-y-0 w-0.5 bg-[#e8a33d]' style={{ left: `${X(r.trim)}%` }} />}
      {r.fair != null && <span className='absolute inset-y-0 w-0.5 bg-[#4c8dff]' style={{ left: `${X(r.fair)}%` }} />}
      <span className='absolute top-1/2 h-[140%] w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-sm bg-white' style={{ left: `${X(r.price)}%` }} />
    </span>
  )
}

/** WL DEALS: every deal, worst health first; one click opens the deal's page. */
export function WlDeals({ size }: WidgetProps) {
  const q = useDeals()
  const nav = useNavigate()
  const [closed, setClosed] = useState(false)
  const [only, setOnly] = useState<'all' | 'held' | 'unbought'>('all')
  const rows = useMemo(() => (q.data?.rows ?? []).filter((r) => (closed || r.status === 'active') && (only === 'all' || (only === 'held' ? !!r.held : !r.held))), [q.data, closed, only])
  if (!q.data) return <Frame title='Deals' size={size} src={SRC}>{q.isLoading ? <Loading what='deals' /> : <Failed what='deals' error={q.error} />}</Frame>
  const d = q.data
  const lightNames = (d.rows.find((r) => r.lights.length)?.lights ?? []).map((l) => l.name)
  const n = (s: State) => rows.filter((r) => r.health === s).length
  const head = (
    <span className='flex items-center gap-2 text-[11px]'>
      {(['red', 'amber', 'green'] as State[]).map((s) => <span key={s} className='flex items-center gap-1'><HealthBadge s={s} /><span className='font-mono'>{n(s)}</span></span>)}
      <span className='flex gap-0.5'>{(['all', 'held', 'unbought'] as const).map((k) => (
        <button key={k} onClick={() => setOnly(k)} className={cn('whitespace-nowrap rounded px-1.5', only === k ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink-2')}>{t(k === 'all' ? 'all' : k === 'held' ? 'held' : 'not bought')}</button>
      ))}</span>
      <label className='flex items-center gap-1 text-ink-2'><input type='checkbox' checked={closed} onChange={(e) => setClosed(e.target.checked)} />{t('closed')}</label>
    </span>
  )
  return (
    <Frame title='Deals' size={size} src={SRC} asOf={d.as_of} head={head}>
      <div className='h-full overflow-auto'>
        <table className='w-full text-[11px]'>
          <thead className='sticky top-0 z-10 bg-desk-panel text-ink-3'>
            <tr className='border-b border-desk-rule'>
              <th className='px-1.5 py-1 text-left font-normal'>{t('Health')}</th>
              <th className='px-1.5 text-left font-normal' title={lightNames.map((x) => t(x)).join(' · ')}>{t('Lights')}</th>
              <th className='px-1.5 text-left font-normal'>{t('Deal')}</th>
              <th className='px-1.5 text-left font-normal'>{t('Stage')}</th>
              <th className='px-1.5 text-left font-normal'>{t('Playbook')}</th>
              <th className='px-1.5 text-right font-normal'>{t('Price')}</th>
              <th className='px-1.5 font-normal' title={t('zone shaded, review line red, trim amber, fair blue')}>{t('Plan')}</th>
              <th className='px-1.5 text-right font-normal'>{t('Since open')}</th>
              <th className='px-1.5 text-right font-normal'>{t('EV vs cash')}</th>
              <th className='px-1.5 text-right font-normal'>p up</th>
              <th className='px-1.5 text-right font-normal'>{t('Book')}</th>
              <th className='px-1.5 text-left font-normal'>{t('Worst reading')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const worst = [...r.lights].sort((a, b) => ['grey', 'green', 'amber', 'red'].indexOf(b.state) - ['grey', 'green', 'amber', 'red'].indexOf(a.state))[0]
              return (
                <tr key={r.id} onClick={() => nav({ to: '/WL/DEALS/$id', params: { id: r.id } })} className='cursor-pointer border-b border-desk-rule/40 hover:bg-white/[0.04]'>
                  <td className='px-1.5 py-[4px]'><HealthBadge s={r.health} /></td>
                  <td className='px-1.5'><Dots ls={r.lights} /></td>
                  <td className='px-1.5'><span className='font-mono font-semibold text-ink'>{r.sym}</span> <span className='font-mono text-[10px] text-ink-3'>{r.id.slice(2, 10)}{r.versions > 1 ? ` v${r.versions}` : ''}</span>
                    {r.status !== 'active' && <span className='ml-1 text-[10px] text-ink-3'>({t(r.status)})</span>}</td>
                  <td className='px-1.5 text-ink-2'>{t(STAGE_NAME[r.stage ?? ''] ?? (r.stage ?? '—'))}</td>
                  <td className='max-w-[130px] truncate px-1.5 text-ink-3'>{r.playbook?.replace('PB-', '')} · {t(r.tier ?? '')}</td>
                  <td className='px-1.5 text-right font-mono'>{px(r.price)}</td>
                  <td className='px-1.5'><PlanBar r={r} /></td>
                  <td className='px-1.5 text-right font-mono' style={{ color: sc(r.since_open) }}>{fp(r.since_open)}</td>
                  <td className='px-1.5 text-right font-mono' style={{ color: sc(r.excess) }} title={r.verdict ?? undefined}>{fp(r.excess, 0)}</td>
                  <td className='px-1.5 text-right font-mono'>{r.p_up == null ? '—' : `${Math.round(r.p_up * 100)}%`}</td>
                  <td className='px-1.5 text-right font-mono'>{r.held ? <><span className='text-ink-2'>{Math.round(r.held.weight * 100)}%</span> <span style={{ color: sc(r.held.ret) }}>{fp(r.held.ret)}</span></> : '—'}</td>
                  <td className='max-w-[320px] truncate px-1.5 text-ink-2' title={worst?.text}>{worst && worst.state !== 'green' && worst.state !== 'grey' ? <><span style={{ color: COL[worst.state] }}>{t(worst.name)}</span> {worst.text}</> : <span className='text-ink-3'>—</span>}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <div className='p-2 font-mono text-[10px] text-ink-3'>{d.rule}</div>
      </div>
    </Frame>
  )
}

function Box({ title, right, children, className }: { title: string; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn('flex min-h-0 flex-col rounded-md border border-desk-rule bg-desk-panel', className)}>
      <header className='flex items-baseline gap-2 border-b border-desk-rule px-2.5 py-1.5'><b className='text-[12px] text-ink'>{t(title)}</b>{right && <span className='ml-auto text-[10.5px] text-ink-3'>{right}</span>}</header>
      <div className='min-h-0 flex-1 overflow-auto px-2.5 py-2 text-[11.5px]'>{children}</div>
    </section>
  )
}
const PSTATE: Record<string, State> = { intact: 'green', at_risk: 'amber', broken: 'red' }
const MSTATE: Record<string, State> = { hit: 'green', partial: 'amber', missed: 'red', pending: 'grey' }

function Chart({ d }: { d: Deal }) {
  const b = useBars(d.sym, 400)
  const levels: Level[] = []
  const [lo, hi] = d.zone ?? []
  if (lo != null) levels.push({ price: lo, label: 'zone low', color: '#26a69a', dashed: true })
  if (hi != null) levels.push({ price: hi, label: 'zone high', color: '#26a69a', dashed: true })
  if (d.review_line) levels.push({ price: d.review_line, label: 'review line', color: '#ef5350' })
  if (d.trim) levels.push({ price: d.trim, label: 'trim', color: '#e8a33d', dashed: true })
  if (d.fair) levels.push({ price: d.fair, label: 'fair value', color: '#4c8dff', dashed: true })
  if (d.held) levels.push({ price: d.held.avg, label: 'our avg', color: '#c9ced8', dashed: true })
  const markers: Marker[] = [
    { time: d.opened, label: t('opened'), color: '#e8a33d', position: 'above', shape: 'circle' },
    ...d.fills.map((f) => ({ time: f.day, label: `${f.side} ${f.qty}`, color: f.side === 'buy' ? '#26a69a' : '#ef5350', position: (f.side === 'buy' ? 'below' : 'above') as 'below' | 'above', shape: (f.side === 'buy' ? 'arrowUp' : 'arrowDown') as 'arrowUp' | 'arrowDown' })),
    ...d.milestones.filter((m) => m.status !== 'pending').map((m) => ({ time: m.date, label: m.status, color: COL[MSTATE[m.status] ?? 'grey'], position: 'above' as const, shape: 'square' as const })),
  ]
  const start = new Date(new Date(d.opened).getTime() - 180 * 86_400_000).toISOString().slice(0, 10)
  const bars = (b.data ?? []).filter((x) => x.time >= start).map((x) => ({ ...x, volume: x.volume ?? undefined }))
  if (b.isLoading) return <Loading what='bars' />
  if (!bars.length) return <div className='p-3 text-ink-3'>{t('no price cache')}</div>
  return <PriceChart bars={bars} levels={levels} markers={markers} className='h-full' />
}

function EvCompare({ now, open }: { now?: Ev; open?: Ev }) {
  if (!now) return <div className='text-ink-3'>—</div>
  const names = now.rows.map((r) => r.name)
  const o = (n: string) => open?.rows.find((r) => r.name === n)
  return (
    <table className='w-full text-[11px]'>
      <thead className='text-ink-3'><tr><th className='text-left font-normal'>{t('scenario')}</th><th className='text-right font-normal'>p</th><th className='text-right font-normal'>{t('target')}</th><th className='text-right font-normal'>{t('return now')}</th><th className='text-right font-normal'>{t('at open')}</th></tr></thead>
      <tbody>
        {names.map((n) => {
          const r = now.rows.find((x) => x.name === n)!, a = o(n)
          return (
            <tr key={n} className='border-t border-desk-rule/40' title={r.note}>
              <td className='text-ink-2'>{t(n)}</td>
              <td className='text-right font-mono'>{Math.round(r.p * 100)}%{a && a.p !== r.p ? <span className='text-ink-3'> ({Math.round(a.p * 100)})</span> : ''}</td>
              <td className='text-right font-mono'>{px(r.target)}{a && a.target !== r.target ? <span className='text-ink-3'> ({px(a.target)})</span> : ''}</td>
              <td className='text-right font-mono' style={{ color: sc(r.return) }}>{fp(r.return, 0)}</td>
              <td className='text-right font-mono text-ink-3'>{a ? fp(a.return, 0) : '—'}</td>
            </tr>
          )
        })}
        {([['EV', 'ev_return'], ['over cash', 'excess_vs_cash'], ['p loss', 'p_loss']] as [string, keyof Ev][]).map(([l, k]) => (
          <tr key={l} className='border-t border-desk-rule'>
            <td className='text-ink-2' colSpan={3}>{t(l)}</td>
            <td className='text-right font-mono font-semibold' style={{ color: k === 'p_loss' ? undefined : sc(now[k] as number) }}>{k === 'p_loss' ? `${Math.round((now[k] as number) * 100)}%` : fp(now[k] as number)}</td>
            <td className='text-right font-mono text-ink-3'>{open ? (k === 'p_loss' ? `${Math.round((open[k] as number) * 100)}%` : fp(open[k] as number)) : '—'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** One deal's own page: /WL/DEALS/ID. */
export function DealPage({ id }: { id: string }) {
  const q = useDeal(id)
  const d = q.data
  if (q.isLoading) return <div className='p-6'><Loading what={`deal ${id}`} /></div>
  if (!d || d.error) return <div className='p-6'><Failed what={`deal ${id}`} error={q.error ?? new Error(d?.error ?? 'not found')} /></div>
  const th = d.thesis
  return (
    <div className='flex h-full min-h-0 flex-col gap-2 overflow-auto p-2'>
      {/* header */}
      <div className='flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md border border-desk-rule bg-desk-panel px-3 py-2'>
        <Link to='/$area/$fn' params={{ area: 'WL', fn: 'DEALS' }} className='text-[11px] text-[#4c8dff] hover:underline'>← {t('Deals')}</Link>
        <Link to='/EQ/$fn/$sym' params={{ fn: 'DES', sym: d.sym }} className='font-mono text-[20px] font-semibold text-ink hover:text-[#4c8dff]'>{d.sym}</Link>
        <span className='font-mono text-[12px] text-ink-2'>{d.id}</span>
        <span className='rounded bg-white/5 px-1.5 text-[11px] text-ink-2'>{t(d.status)}{d.stage ? ` · ${t(STAGE_NAME[d.stage] ?? d.stage)}` : ''}</span>
        <span className='text-[11px] text-ink-3'>{d.playbook} · {t(d.tier ?? '')} · {t('opened')} {d.opened} · v{d.version ?? d.versions} · {t('horizon')} {th.horizon_years ?? '—'}y · {t('review by')} {d.review_by ?? '—'}</span>
        {d.other_deals.length > 0 && <span className='text-[11px] text-ink-3'>{t('other deals on')} {d.sym}: {d.other_deals.map((o) => <Link key={o.id} to='/WL/DEALS/$id' params={{ id: o.id }} className='ml-1 font-mono text-[#4c8dff] hover:underline'>{o.id.slice(2, 10)} ({t(o.status)})</Link>)}</span>}
        <span className='ml-auto flex items-center gap-3'>
          <span className='text-right'><div className='font-mono text-[16px] text-ink'>{px(d.price)}</div><div className='text-[10px] text-ink-3'>{t('since open')} <span style={{ color: sc(d.since_open) }}>{fp(d.since_open)}</span></div></span>
          {d.held && <span className='text-right'><div className='font-mono text-[13px]'><span className='text-ink-2'>{d.held.qty} @ {px(d.held.avg)}</span></div><div className='text-[10px] text-ink-3'>{Math.round(d.held.weight * 100)}% NAV · <span style={{ color: sc(d.held.ret) }}>{fp(d.held.ret)}</span></div></span>}
          <HealthBadge s={d.health} big />
        </span>
      </div>
      {/* lights */}
      <div className='grid grid-cols-4 gap-2'>
        {d.lights.map((l) => (
          <div key={l.k} className='rounded-md border bg-desk-panel px-2.5 py-1.5' style={{ borderColor: `${COL[l.state]}66`, borderLeftWidth: 3, borderLeftColor: COL[l.state] }}>
            <div className='flex items-baseline'><b className='text-[11.5px] text-ink'>{t(l.name)}</b><span className='ml-auto text-[9.5px] font-semibold uppercase' style={{ color: COL[l.state] }}>{t(WORD[l.state])}</span></div>
            <div className='line-clamp-2 text-[11px] text-ink-2' title={l.text}>{l.text}</div>
          </div>
        ))}
      </div>
      {/* chart + plan */}
      <div className='grid min-h-[340px] grid-cols-3 gap-2'>
        <Box title='Price against the plan' className='col-span-2' right={<span className='flex items-center gap-2'><span className='w-40'><PlanBar r={d} wide /></span>{t('zone · review line · trim · fair · our avg')}</span>}>
          <div className='h-[300px]'><Chart d={d} /></div>
        </Box>
        <Box title='EV now vs at open' right={d.verdict ?? undefined}>
          <EvCompare now={d.ev_now} open={d.ev_open} />
          {d.pace && <div className='mt-2 rounded border border-desk-rule/60 px-2 py-1 text-[11px]'><b className='text-ink-2'>{t('Pace')}</b> {Math.round(d.pace.used * 100)}% {t('of the horizon used')} ({d.pace.start} → {d.pace.end}); {t('progress')} <span style={{ color: sc(d.pace.progress) }}>{fp(d.pace.progress)}</span> {t('vs planned')} {fp(d.pace.planned_to_date)}</div>}
          {th.entry?.plan && <div className='mt-2'><b className='text-ink-2'>{t('Entry plan')}</b><div className='text-ink-2'>{th.entry.plan}</div></div>}
          {th.exit?.plan && <div className='mt-1.5'><b className='text-ink-2'>{t('Exit plan')}</b><div className='text-ink-2'>{th.exit.plan}</div></div>}
        </Box>
      </div>
      {/* pillars, drivers + kill, milestones */}
      <div className='grid min-h-[260px] grid-cols-3 gap-2'>
        <Box title='Pillars' right={`${(th.pillars ?? []).filter((p) => p.status === 'intact').length}/${(th.pillars ?? []).length} ${t('intact')}`}>
          {(th.pillars ?? []).length ? th.pillars!.map((p) => (
            <div key={p.name} className='mb-2 border-l-2 pl-2' style={{ borderColor: COL[PSTATE[p.status ?? ''] ?? 'grey'] }}>
              <div className='flex items-baseline gap-1'><b className='text-ink'>{p.name}</b><span className='text-[9.5px] font-semibold uppercase' style={{ color: COL[PSTATE[p.status ?? ''] ?? 'grey'] }}>{t((p.status ?? '').replace('_', ' '))}</span></div>
              <div className='text-ink-2'>{p.claim}</div>
              {p.evidence && <div className='text-[10.5px] text-ink-3'><span className='text-ink-2'>{t('evidence')}:</span> {p.evidence}</div>}
              {p.kill && <div className='text-[10.5px] text-ink-3'><span className='text-[#ef5350]'>{t('kill')}:</span> {p.kill}</div>}
              {p.status_note && <div className='text-[10.5px] italic text-ink-3'>{p.status_note}</div>}
            </div>
          )) : <div className='text-ink-3'>{t('no pillars written')}</div>}
        </Box>
        <Box title='Drivers and kill lines'>
          {d.drivers.map((x) => {
            const v = x.reading?.value
            const lo = x.low ?? null, hi = x.high ?? null
            const span = lo != null && hi != null ? hi - lo : null
            const pos = v != null && span ? Math.max(-0.1, Math.min(1.1, (v - lo!) / span)) : null
            return (
              <div key={x.name} className='mb-1.5'>
                <div className='flex items-baseline gap-1'><span className='text-ink'>{x.name.replaceAll('_', ' ')}</span>
                  <span className='ml-auto font-mono' style={{ color: x.in_range == null ? undefined : x.in_range ? '#26a69a' : '#ef5350' }}>{v ?? '—'}</span><span className='text-[10px] text-ink-3'>[{lo ?? '…'}, {hi ?? '…'}]</span></div>
                <div className='relative h-1.5 rounded-full bg-[#1a1e26]'><div className='absolute inset-y-0 left-[10%] right-[10%] rounded-full bg-[#26a69a]/25' />
                  {pos != null && <div className='absolute top-1/2 h-2.5 w-1 -translate-y-1/2 rounded-sm' style={{ left: `${10 + pos * 80}%`, background: x.in_range ? '#26a69a' : '#ef5350' }} />}</div>
                <div className='truncate text-[10px] text-ink-3' title={x.reading?.source ?? x.source}>{x.reading ? `${x.reading.day}: ${x.reading.source ?? ''}` : t('no reading logged')}</div>
              </div>
            )
          })}
          {!d.drivers.length && <div className='mb-2 text-ink-3'>{t('no drivers named')}</div>}
          <div className='mt-2 border-t border-desk-rule pt-1.5'>
            <b className='text-[#ef5350]'>{t('Kill conditions')}</b>
            <ul className='mt-0.5 list-disc pl-4 text-ink-2'>{(th.kill ?? []).map((k, i) => <li key={i}>{k}</li>)}</ul>
          </div>
        </Box>
        <Box title='Milestones and catalysts'>
          {d.milestones.map((m) => (
            <div key={m.id} className='mb-1.5 flex gap-2'>
              <span className='mt-1 h-2 w-2 flex-none rounded-full' style={{ background: COL[MSTATE[m.status] ?? 'grey'] }} />
              <div><div><span className='font-mono text-ink-2'>{m.date}</span> {m.event} <span className='text-[10px] uppercase' style={{ color: COL[MSTATE[m.status] ?? 'grey'] }}>{t(m.status)}</span></div>
                {m.expect && <div className='text-[10.5px] text-ink-3'>{t('expect')}: {m.expect}</div>}{m.result && <div className='text-[10.5px] text-ink-2'>{m.result}</div>}</div>
            </div>
          ))}
          {!d.milestones.length && <div className='mb-1 text-ink-3'>{t('no dated milestones')}</div>}
          {(th.catalyst_map ?? []).length > 0 && <div className='mt-2 border-t border-desk-rule pt-1.5'>
            <b className='text-ink-2'>{t('Catalyst map')}</b>
            {th.catalyst_map!.map((c, i) => (
              <div key={i} className='mt-1 text-[11px]'><span className='font-mono text-ink-3'>{c.date ?? '—'}</span> {c.event}
                <span className='text-ink-3'> → {c.pillar}{c.p != null ? ` · p ${Math.round(c.p * 100)}%` : ''}{c.impact != null ? ` · ${fp(c.impact, 0)}` : ''}</span></div>
            ))}
          </div>}
        </Box>
      </div>
      {/* deal watch, case */}
      <div className='grid min-h-[200px] grid-cols-2 gap-2'>
        <Box title='Deal watch' right={d.check ? `${d.check.status} · invest deals watch` : undefined}>
          {d.check ? <>
            {d.check.review.map((x, i) => <div key={'r' + i} className='mb-0.5'><span className='font-semibold text-[#ef5350]'>REVIEW</span> {x}</div>)}
            {d.check.watch.map((x, i) => <div key={'w' + i} className='mb-0.5 text-ink-2'><span className='font-semibold text-[#e8a33d]'>WATCH</span> {x}</div>)}
            {!d.check.review.length && !d.check.watch.length && <div className='text-ink-3'>{t('no flags')}</div>}
          </> : <div className='text-ink-3'>{t('not in the deal watch (not active)')}</div>}
        </Box>
        <Box title='Deal case and red team' right={d.case.summary ? `${d.case.summary.version} · ${(d.case.mispricing ?? []).join(', ')}` : undefined}>
          {d.case.summary && <div className='mb-1.5 flex gap-3'><span className='text-[#26a69a]'>{d.case.summary.holds} {t('hold')}</span><span className='text-[#e8a33d]'>{d.case.summary.contested} {t('contested')}</span><span className='text-[#ef5350]'>{d.case.summary.fails} {t('fail')}</span>
            {(d.case.summary.contested_q ?? []).length > 0 && <span className='text-ink-3'>{t('contested')}: {d.case.summary.contested_q!.join(' ')}</span>}</div>}
          {d.case.objections.map((o, i) => (
            <div key={i} className='mb-1 border-l-2 pl-2' style={{ borderColor: o.status === 'open' ? '#e8a33d' : o.status === 'accepted' ? '#ef5350' : '#4a505c' }}>
              <div><span className='font-mono text-ink-3'>{o.q}</span> <span className='text-[9.5px] uppercase' style={{ color: o.status === 'open' ? '#e8a33d' : '#8b919c' }}>{t(o.status)}</span> {o.claim}</div>
              {o.answer && <div className='text-[10.5px] text-ink-3'>{o.answer}</div>}
            </div>
          ))}
          {th.red_team?.changed && <div className='mt-1.5 text-[10.5px] text-ink-3'><b className='text-ink-2'>{t('Red team')} {th.red_team.date}</b>: {th.red_team.changed}</div>}
        </Box>
      </div>
      {/* versions + fills, story */}
      <div className='grid min-h-[220px] grid-cols-2 gap-2'>
        <Box title='Versions and fills' right={`${d.versions.length} ${t('versions')}`}>
          <table className='w-full text-[11px]'>
            <thead className='text-ink-3'><tr><th className='text-left font-normal'>v</th><th className='text-left font-normal'>{t('written')}</th><th className='text-right font-normal'>{t('price')}</th><th className='text-right font-normal'>EV</th><th className='text-right font-normal'>{t('over cash')}</th><th className='text-left font-normal'>{t('why')}</th></tr></thead>
            <tbody>{[...d.versions].reverse().map((v, i) => (
              <tr key={i} className='border-t border-desk-rule/40 align-top'>
                <td className='font-mono text-ink-3'>{v.version ?? '—'}</td><td className='font-mono'>{v.written_at}</td><td className='text-right font-mono'>{px(v.price)}</td>
                <td className='text-right font-mono' style={{ color: sc(v.ev) }}>{fp(v.ev, 0)}</td><td className='text-right font-mono' style={{ color: sc(v.excess) }}>{fp(v.excess, 0)}</td>
                <td className='line-clamp-2 pl-2 text-ink-2' title={v.reason}>{v.reason}</td>
              </tr>
            ))}</tbody>
          </table>
          {d.fills.length > 0 && <div className='mt-2 border-t border-desk-rule pt-1.5'><b className='text-ink-2'>{t('Fills')}</b>
            {d.fills.map((f, i) => <div key={i} className='font-mono text-[11px]'><span className='text-ink-3'>{f.day}</span> <span style={{ color: f.side === 'buy' ? '#26a69a' : '#ef5350' }}>{f.side}</span> {f.qty} @ {px(f.price)}</div>)}</div>}
          {d.pipeline.length > 0 && <div className='mt-2 border-t border-desk-rule pt-1.5'><b className='text-ink-2'>{t('Pipeline')}</b>
            {d.pipeline.map((p) => <div key={p.id}><Link to='/RES/PIPE/$id' params={{ id: p.id }} className='font-mono text-[#4c8dff] hover:underline'>{p.id}</Link> <span className='text-ink-3'>{t(STAGE_NAME[p.stage] ?? p.stage)}</span> {p.title}</div>)}</div>}
        </Box>
        <Box title='The story' right={<Link to='/EQ/$fn/$sym' params={{ fn: 'DEAL', sym: d.sym }} className='text-[#4c8dff] hover:underline'>EQ DEAL {d.sym} →</Link>}>
          {th.variant && <p className='mb-1.5'><b className='text-ink-2'>{t('Variant')}:</b> {th.variant}</p>}
          {th.crowd && <p className='mb-1.5 text-ink-2'><b>{t('The crowd')}:</b> {th.crowd}</p>}
          {th.long_view && <p className='mb-1.5 text-ink-2'><b>{t('Long view')}</b> ({th.long_view.years}y): {px(th.long_view.value)} [{px(th.long_view.low)}–{px(th.long_view.high)}]{th.long_view.conditions ? ` · ${th.long_view.conditions}` : ''}</p>}
          {th.narrative && <p className='text-ink-3'>{th.narrative}</p>}
        </Box>
      </div>
    </div>
  )
}
