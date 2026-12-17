// SEC area: one house-view sector group at a time (world → VN → sector → stock), from the desk's sector dossiers.
// Numbers: `invest sector show G` (sec.show) and `invest sector board` (mkt.sectors); the trade-quadrant record by
// basket: `invest world board` (mac.world); policies: `invest policy register` (cal.policies). Text: the vault pages
// knowledge/sectors/<G>/<G> sector*.md. Nothing is computed here.
import { useSyncExternalStore } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { useSource, useVault } from '@/data/api'
import { Frame, Kv, td, th } from '@/widgets/frame'
import { C, EChart } from '@/widgets/charts'
import type { WidgetProps } from '@/screens/types'
import { cn } from '@/lib/utils'
import { pct, signClass } from '@/lib/format'
import { gate, Md, NA, num, sections } from '../eq2/common'

import { GROUPS } from '@/nav/catalog'
import { t } from '@/lib/i18n'
export { GROUPS }

// ---------- the selected group: kept in localStorage, shared by every SEC widget; ?g= in the URL sets it.
const KEY = 'sec.group'
const subs = new Set<() => void>()
function readGroup() {
  const q = new URLSearchParams(window.location.search).get('g')
  if (q && GROUPS.includes(q)) {
    localStorage.setItem(KEY, q)
    return q
  }
  const s = localStorage.getItem(KEY)
  return s && GROUPS.includes(s) ? s : 'Banks'
}
export function setGroup(g: string) {
  localStorage.setItem(KEY, g)
  const u = new URL(window.location.href)
  u.searchParams.delete('g')
  window.history.replaceState(window.history.state, '', u)
  subs.forEach((f) => f())
}
export function useGroup() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
    readGroup
  )
}

const STANCE: Record<string, string> = { overweight: 'text-up', underweight: 'text-down', neutral: 'text-ink-2' }

function GroupSelect() {
  const g = useGroup()
  return (
    <select
      value={g}
      onChange={(e) => setGroup(e.target.value)}
      className='max-w-[120px] rounded border border-desk-rule bg-desk-chip px-1 py-0.5 text-[11px] text-ink'
      title='sector group (house view)'
    >
      {GROUPS.map((x) => (
        <option key={x}>{x}</option>
      ))}
    </select>
  )
}

type Row = { symbol: string; close: number; pe: number | null; pe_pctile_5y: number | null; pb: number | null; roe: number | null; np_growth_ttm: number | null; ret_3m: number | null; adv20_value: number | null; verdict: string | null; dossier?: boolean; thesis?: string | null }
type Cal = { date: string; sym: string; event: string; kind: string; held?: boolean; undated?: boolean }
type Numbers = {
  group: string
  members: string[]
  as_of: string
  stance: string
  plan_month: string
  quadrant: string
  quadrant_record: Record<string, number>
  rows: Row[]
  median_pe_pctile_5y: number | null
  median_np_growth: number | null
  returns: Record<string, { basket: number; vs_vnindex: number }>
  drawdowns: Record<string, number>
  median_drawdown: number | null
  flow: { share_now: number; share_before: number; ratio: number; stages: Record<string, string> }
  calendar: Cal[]
}
type Status = { exists: boolean; filled: string[]; missing: string[]; completeness: number; last_review: string | null; fresh: boolean; basis: number; stance_line: string | null }
type Show = { numbers: Numbers; status: Status }
type BoardRow = { group: string; stance: string; basis: number; completeness: number; last_review: string | null; fresh: boolean; exists: boolean; missing: string[]; members: string[] }

const SHOW = (g: string) => `invest sector show ${g}`
const useShow = (g: string) => useSource<Show>('sec.show', { group: g })
const pageOf = (g: string, page = '') => `sectors/${g}/${g} sector${page ? ' ' + page : ''}.md`
const f1 = (x: number | null | undefined, d = 1) => (x == null ? '–' : pct(x, d))

// ---------- SEC BRD: every group
export function SecBoard({ size }: WidgetProps) {
  const q = useSource<BoardRow[]>('mkt.sectors')
  const nav = useNavigate()
  const open = (g: string) => {
    setGroup(g)
    nav({ to: '/$area/$fn', params: { area: 'SEC', fn: 'DES' } })
  }
  return (
    <Frame title='Sector groups' size={size} src='invest sector board' meta={q.meta}>
      {gate(q, 'invest sector board') ?? (
        <table className='w-full text-[11.5px]'>
          <thead>
            <tr>
              <th className={th}>{t('Group')}</th>
              <th className={th}>{t('Stance')}</th>
              <th className={th}>{t('Basis')}</th>
              <th className={th}>{t('Written')}</th>
              <th className={th}>{t('Last review')}</th>
              <th className={cn(th, '!text-left')}>{t('Members')}</th>
            </tr>
          </thead>
          <tbody>
            {q.data!.map((r) => (
              <tr key={r.group} className='cursor-pointer border-t border-desk-rule/50 hover:bg-desk-chip/50' onClick={() => open(r.group)}>
                <td className={cn(td, 'font-semibold text-fn')}>{r.group}</td>
                <td className={cn(td, STANCE[r.stance])}>{r.stance}</td>
                <td className={cn(td, r.basis < 0.7 && 'text-sym')} title='sections written × freshness (35 days); below 70% the tilt is thin'>
                  {pct(r.basis, 0, false)}
                </td>
                <td className={td}>{r.exists ? pct(r.completeness, 0, false) : 'no dossier'}</td>
                <td className={cn(td, !r.fresh && 'text-ink-3')}>{r.last_review ?? '–'}</td>
                <td className={cn(td, '!text-left')}>
                  {r.members.map((s) => (
                    <Link key={s} to='/EQ/$fn/$sym' params={{ fn: 'DES', sym: s }} onClick={(e) => e.stopPropagation()} className='mr-1.5 text-sym'>
                      {s}
                    </Link>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Frame>
  )
}

// ---------- SEC BRD: each basket's average 3-month excess by trade quadrant (China × US)
type World = { quadrant: string; months_in_quadrant: number; baskets_all_quadrants: Record<string, Record<string, number>>; as_of?: string }
const QUADS = ['both up', 'China up, US down', 'China down, US up', 'both down']
export function SecQuadrants({ size }: WidgetProps) {
  const q = useSource<World>('mac.world')
  const nav = useNavigate()
  return (
    <Frame title='Sectors by trade quadrant' size={size} src='invest world board' meta={q.meta}>
      {gate(q, 'invest world board') ?? (
        <div className='text-[11.5px]'>
          <div className='px-3 pt-2 text-ink-2'>
            Now <b className='text-ink'>{q.data!.quadrant}</b> for {q.data!.months_in_quadrant} months. Cells: the basket's average 3-month return vs VNINDEX in
            each quadrant since 2007.
          </div>
          <table className='w-full'>
            <thead>
              <tr>
                <th className={th}>{t('Basket')}</th>
                {QUADS.map((k) => (
                  <th key={k} className={cn(th, k === q.data!.quadrant && 'text-sym')}>{t(k)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries(q.data!.baskets_all_quadrants).map(([g, r]) => (
                <tr key={g} className='border-t border-desk-rule/50'>
                  <td className={td}>
                    <button className='text-fn' onClick={() => (setGroup(g), nav({ to: '/$area/$fn', params: { area: 'SEC', fn: 'DES' } }))}>
                      {g}
                    </button>
                  </td>
                  {QUADS.map((k) => (
                    <td key={k} className={cn(td, signClass(r[k]), k === q.data!.quadrant && 'bg-desk-chip/60 font-semibold')}>{f1(r[k])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Frame>
  )
}

// ---------- SEC DES: the hub (desk's view, stance and why)
export function SecHub({ size }: WidgetProps) {
  const g = useGroup()
  const n = useVault(pageOf(g))
  const s = useShow(g)
  const sec = n.data ? sections(n.data) : undefined
  const summary = n.data?.match(/>\s*\[!summary\][^\n]*\n((?:>.*\n?)+)/)?.[1]?.replace(/^>\s?/gm, '').trim()
  const keep = sec ? Object.entries(sec).filter(([h, b]) => h !== '_top' && !/\(auto/.test(h) && b.trim() && !/^_[^\n]*_$/.test(b.trim())) : []
  return (
    <Frame title="Desk's view" size={size} src={`vault: ${g} sector`} head={<GroupSelect />}>
      {n.isLoading ? (
        gate(n, 'vault')
      ) : !n.data ? (
        <div>
          <NA why={`no ${g} sector dossier written yet`} />
          {s.data?.status.missing && <div className='px-3 text-[11.5px] text-ink-3'>missing: {s.data.status.missing.join(' · ')}</div>}
        </div>
      ) : (
        <div>
          {summary && <Md text={summary} fn='SEC' />}
          {keep.map(([h, b]) => (
            <div key={h}>
              <div className='px-3 pt-1 text-[10.5px] font-semibold tracking-wide text-ink-2 uppercase'>{h}</div>
              <Md text={b} fn='SEC' />
            </div>
          ))}
        </div>
      )}
    </Frame>
  )
}

// ---------- SEC DES: the numbers
export function SecNumbers({ size }: WidgetProps) {
  const g = useGroup()
  const q = useShow(g)
  const N = q.data?.numbers
  const st = q.data?.status
  return (
    <Frame title='Numbers' size={size} src={SHOW(g)} meta={q.meta} asOf={N?.as_of} head={<GroupSelect />}>
      {gate(q, SHOW(g)) ?? (
        <div className='px-3 py-2 text-[12px]'>
          <Kv k={`house stance (${N!.plan_month})`} v={N!.stance} className={STANCE[N!.stance]} />
          <Kv k='dossier basis' v={`${pct(st!.basis, 0, false)}${st!.last_review ? ` · reviewed ${st!.last_review}` : ' · not reviewed'}`} className={st!.basis < 0.7 ? 'text-sym' : ''} />
          <div className='mt-2 grid grid-cols-[auto_1fr_1fr] gap-x-3 text-[11.5px]'>
            <span className='text-ink-3'>return</span>
            <span className='text-right text-ink-3'>basket</span>
            <span className='text-right text-ink-3'>vs VNINDEX</span>
            {Object.entries(N!.returns).map(([k, r]) => (
              <div key={k} className='contents'>
                <span className='text-ink-2'>{k}</span>
                <b className={cn('text-right', signClass(r.basket))}>{f1(r.basket)}</b>
                <b className={cn('text-right', signClass(r.vs_vnindex))}>{f1(r.vs_vnindex)}</b>
              </div>
            ))}
          </div>
          <div className='mt-2'>
            <Kv k='median PE, percentile of own 5 years' v={N!.median_pe_pctile_5y == null ? '–' : pct(N!.median_pe_pctile_5y, 0, false)} />
            <Kv k='median profit growth, TTM' v={f1(N!.median_np_growth)} className={signClass(N!.median_np_growth ?? 0)} />
            <Kv k='median drawdown from 12m high' v={f1(N!.median_drawdown)} className='text-down' />
            <Kv
              k='share of market traded value'
              v={`${pct(N!.flow.share_now, 1, false)} (was ${pct(N!.flow.share_before, 1, false)})`}
              className={N!.flow.ratio >= 1 ? 'text-up' : 'text-down'}
            />
          </div>
          <div className='mt-1 flex flex-wrap gap-x-2 text-[11px] text-ink-2'>
            crowd stage:
            {Object.entries(N!.flow.stages).map(([s, v]) => (
              <span key={s}>
                <Link to='/EQ/$fn/$sym' params={{ fn: 'DES', sym: s }} className='text-sym'>
                  {s}
                </Link>{' '}
                {v}
              </span>
            ))}
          </div>
        </div>
      )}
    </Frame>
  )
}

// ---------- SEC DES: the trade-quadrant record of this group
export function SecQuadrant({ size }: WidgetProps) {
  const g = useGroup()
  const q = useShow(g)
  const N = q.data?.numbers
  const rec = N?.quadrant_record ?? {}
  return (
    <Frame title='Trade quadrant' size={size} src={SHOW(g)} meta={q.meta} head={<GroupSelect />}>
      {gate(q, SHOW(g)) ??
        (Object.keys(rec).length === 0 ? (
          <NA why={`${g} has no measured quadrant record (not a world-trade basket)`} />
        ) : (
          <div className='flex h-full min-h-[160px] flex-col'>
            <div className='px-3 pt-2 text-[11.5px] text-ink-2'>
              Now <b className='text-sym'>{N!.quadrant}</b>. Average 3-month return vs VNINDEX in each China × US quadrant.
            </div>
            <div className='min-h-0 flex-1'>
              <EChart
                option={{
                  grid: { left: 120, right: 40, top: 8, bottom: 8 },
                  xAxis: { type: 'value', axisLabel: { color: C.ink3, fontSize: 10, formatter: (v: number) => `${(v * 100).toFixed(0)}%` }, splitLine: { lineStyle: { color: C.rule } } },
                  yAxis: { type: 'category', data: QUADS, inverse: true, axisLabel: { color: C.ink2, fontSize: 10.5 }, axisLine: { show: false }, axisTick: { show: false } },
                  series: [
                    {
                      type: 'bar',
                      barWidth: 12,
                      data: QUADS.map((k) => ({ value: rec[k], itemStyle: { color: rec[k] >= 0 ? C.up : C.down, opacity: k === N!.quadrant ? 1 : 0.45 } })),
                      label: { show: true, position: 'right', color: C.ink2, fontSize: 10, formatter: (p: { value: number }) => pct(p.value, 1) },
                    },
                  ],
                }}
              />
            </div>
          </div>
        ))}
    </Frame>
  )
}

// ---------- SEC DES: the members
export function SecStocks({ size }: WidgetProps) {
  const g = useGroup()
  const q = useShow(g)
  const N = q.data?.numbers
  return (
    <Frame title='Members' size={size} src={SHOW(g)} meta={q.meta} asOf={N?.as_of} head={<GroupSelect />}>
      {gate(q, SHOW(g)) ?? (
        <table className='w-full text-[11.5px]'>
          <thead>
            <tr>
              <th className={th}>{t('Name')}</th>
              <th className={th}>{t('Close')}</th>
              <th className={th} title='PE, and its percentile of its own 5 years'>{t('PE · 5y pct')}</th>
              <th className={th}>PB</th>
              <th className={th}>ROE</th>
              <th className={th}>{t('Profit growth')}</th>
              <th className={th}>{t('3m')}</th>
              <th className={th}>{t('Drawdown')}</th>
              <th className={th}>{t('Value/day')}</th>
              <th className={cn(th, '!text-left')}>{t('Desk verdict')}</th>
            </tr>
          </thead>
          <tbody>
            {N!.rows.map((r) => (
              <tr key={r.symbol} className='border-t border-desk-rule/50 align-top'>
                <td className={td}>
                  <Link to='/EQ/$fn/$sym' params={{ fn: 'DES', sym: r.symbol }} className='font-semibold text-sym'>
                    {r.symbol}
                  </Link>
                  {r.thesis && <span className='ml-1 text-[10px] text-fn'>thesis</span>}
                </td>
                <td className={td}>{num(r.close)}</td>
                <td className={td}>
                  {num(r.pe, 1)} <span className={cn('text-ink-3', (r.pe_pctile_5y ?? 1) <= 0.2 && 'text-up')}>{r.pe_pctile_5y == null ? '' : pct(r.pe_pctile_5y, 0, false)}</span>
                </td>
                <td className={td}>{num(r.pb, 2)}</td>
                <td className={td}>{f1(r.roe, 0)}</td>
                <td className={cn(td, signClass(r.np_growth_ttm ?? 0))}>{f1(r.np_growth_ttm, 0)}</td>
                <td className={cn(td, signClass(r.ret_3m ?? 0))}>{f1(r.ret_3m)}</td>
                <td className={cn(td, 'text-down')}>{f1(N!.drawdowns[r.symbol])}</td>
                <td className={td}>{r.adv20_value == null ? '–' : `${num(r.adv20_value / 1e9, 0)}bn`}</td>
                <td className={cn(td, '!text-left max-w-[340px] truncate text-ink-2')} title={r.verdict ?? ''}>
                  {r.verdict ? r.verdict.replace(/\*\*/g, '') : <span className='text-ink-3'>no verdict</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Frame>
  )
}

// ---------- any dossier page (Context, Story and flow, Cycle and valuation, Supply chain, Risks, Catalysts, Log)
export function SecPage({ size, params }: WidgetProps) {
  const g = useGroup()
  const page = params?.page ?? 'Context'
  const n = useVault(pageOf(g, page))
  const body = n.data?.replace(/^---[\s\S]*?---\n/, '').replace(/^# .*\n/, '').replace(/<!--.*?-->/g, '')
  return (
    <Frame title={page} size={size} src={`vault: ${g} sector ${page}`} head={<GroupSelect />}>
      {n.isLoading ? gate(n, 'vault') : body?.trim() ? <Md text={body} fn='SEC' /> : <NA why={`no ${g} sector ${page} page written yet`} />}
    </Frame>
  )
}

// ---------- SEC RISK: dated events for the members
export function SecCalendar({ size }: WidgetProps) {
  const g = useGroup()
  const q = useShow(g)
  const cal = q.data?.numbers.calendar ?? []
  return (
    <Frame title='Coming up' size={size} src={SHOW(g)} meta={q.meta} head={<GroupSelect />}>
      {gate(q, SHOW(g)) ??
        (cal.length === 0 ? (
          <NA why='no dated event for the members' />
        ) : (
          <div className='text-[11.5px]'>
              {cal.map((c, i) => (
                <div key={i} className='border-t border-desk-rule/50 px-3 py-1'>
                  <span className='text-ink-2'>{c.undated ? 'undated' : c.date}</span>{' '}
                  <Link to='/EQ/$fn/$sym' params={{ fn: 'DES', sym: c.sym }} className='font-semibold text-sym'>
                    {c.sym}
                  </Link>
                  {c.held && <span className='ml-1 text-[10px] text-fn'>held</span>}
                  <div>{c.event}</div>
                </div>
              ))}
          </div>
        ))}
    </Frame>
  )
}

// ---------- SEC RISK: policies naming the group or its members
type Policy = { id: string; title: string; origin: string; stage: string; importance: number; sectors_up?: string[]; sectors_down?: string[]; symbols_up?: string[]; symbols_down?: string[]; channel?: string; next?: { date: string; event: string } }
export function SecPolicies({ size }: WidgetProps) {
  const g = useGroup()
  const s = useShow(g)
  const q = useSource<{ policies: Policy[] }>('cal.policies')
  const mem = s.data?.numbers.members ?? []
  const gl = g.toLowerCase()
  const side = (p: Policy) => {
    const up = (p.sectors_up ?? []).some((x) => x.toLowerCase() === gl) || (p.symbols_up ?? []).some((x) => mem.includes(x))
    const dn = (p.sectors_down ?? []).some((x) => x.toLowerCase() === gl) || (p.symbols_down ?? []).some((x) => mem.includes(x))
    return up && dn ? 'mixed' : up ? 'for' : dn ? 'against' : null
  }
  const rows = (q.data?.policies ?? []).map((p) => ({ p, side: side(p) })).filter((x) => x.side)
  return (
    <Frame title='Policies' size={size} src='invest policy register' meta={q.meta} head={<GroupSelect />}>
      {gate(q, 'invest policy register') ??
        (rows.length === 0 ? (
          <NA why={`no policy in the register names ${g} or its members`} />
        ) : (
          rows.map(({ p, side }) => (
            <div key={p.id} className='border-b border-desk-rule/50 px-3 py-1.5 text-[11.5px]'>
              <div className='flex items-baseline gap-2'>
                <span className={cn('text-[10.5px] font-semibold', side === 'for' ? 'text-up' : side === 'against' ? 'text-down' : 'text-sym')}>{side}</span>
                <b>{p.title}</b>
              </div>
              <div className='text-ink-2'>
                {p.origin} · {p.stage} · importance {p.importance}
                {p.next ? ` · next ${p.next.date}: ${p.next.event}` : ''}
              </div>
              {p.channel && <div className='text-ink-3'>{p.channel}</div>}
            </div>
          ))
        ))}
    </Frame>
  )
}
