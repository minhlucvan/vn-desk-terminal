// WL widgets: every name the desk tracks (watching, bought, deal, research, watchlist) as a screener, a performance
// view since each name's stage date, and tiles. Numbers come from /api/wl (wl_calc.py) and /api/heat (heat H); the
// web only formats, sorts and colours. PRIVATE: the book and the deals.
import { Link, useNavigate } from '@tanstack/react-router'
import { Fragment, useMemo, useState } from 'react'
import { pct, price } from '@/lib/format'
import { t } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { C, EChart } from '@/widgets/charts'
import { Failed, Frame, Loading } from '@/widgets/frame'
import type { WidgetProps } from '@/screens/types'
import { heatColor, pp, useHeat } from '@/areas/map/heat'
import { RANK, STAGE, STAGES, useWl, type Stage, type Wl, type WlRow } from './data'

const SRC = 'scripts/wl_calc.py: pipeline board, thesis, ledger, deals watch, screen, catalysts, price cache'
const fp = (x: number | null | undefined, d = 1) => (x == null || Number.isNaN(x) ? '—' : pct(x, d))
const col = (x: number | null | undefined) => (x == null ? undefined : x > 0 ? '#26a69a' : x < 0 ? '#ef5350' : undefined)
const px = (x: number | null | undefined) => (x == null ? '—' : price(x))
const median = (xs: number[]) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }
function tint(r: number | null | undefined, full = 0.1) {
  if (r == null || Number.isNaN(r)) return '#232833'
  const k = Math.max(-1, Math.min(1, r / full))
  const base = [0x2a, 0x31, 0x40]
  const to = k >= 0 ? [0x26, 0xa6, 0x9a] : [0xef, 0x53, 0x50]
  const c = base.map((b, i) => Math.round(b + (to[i] - b) * Math.abs(k)))
  return `rgb(${c[0]},${c[1]},${c[2]})`
}

function Chip({ s, small }: { s: Stage; small?: boolean }) {
  const st = STAGE[s]
  return <span className={cn('inline-block rounded px-1 font-semibold uppercase', small ? 'text-[8.5px]' : 'text-[9.5px]')} title={t(st.what)}
    style={{ background: `${st.col}26`, color: st.col }}>{t(st.name)}</span>
}
function Gate({ q, what, size, title }: { q: ReturnType<typeof useWl>; what: string; size: WidgetProps['size']; title: string }) {
  return <Frame title={title} size={size} src={SRC}>{q.isLoading ? <Loading what={what} /> : <Failed what={what} error={q.error} />}</Frame>
}

/** Where the price sits against the entry zone: a bar with the zone shaded and the price marked. */
function ZoneBar({ r }: { r: WlRow }) {
  const z = r.thesis?.zone
  if (!z || z[0] == null || z[1] == null || r.close == null) return <span className='text-ink-3'>—</span>
  const lo = Math.min(z[0], r.close, r.thesis?.review_line ?? z[0]) * 0.97, hi = Math.max(z[1], r.close) * 1.03
  const X = (v: number) => ((v - lo) / (hi - lo)) * 100
  const d = r.thesis?.dist ?? null
  return (
    <span className='flex items-center gap-1' title={`${t('entry zone')} ${px(z[0])}–${px(z[1])} · ${t('review line')} ${px(r.thesis?.review_line)} · ${t('price')} ${px(r.close)}`}>
      <span className='relative inline-block h-2 w-16 rounded-sm bg-[#1a1e26]'>
        <span className='absolute inset-y-0 rounded-sm bg-[#26a69a]/40' style={{ left: `${X(z[0])}%`, width: `${X(z[1]) - X(z[0])}%` }} />
        {r.thesis?.review_line != null && <span className='absolute inset-y-0 w-px bg-[#ef5350]' style={{ left: `${X(r.thesis.review_line)}%` }} />}
        <span className='absolute top-1/2 h-2.5 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-sm bg-white' style={{ left: `${X(r.close)}%` }} />
      </span>
      <span className={cn('w-14 whitespace-nowrap text-right font-mono', d === 0 ? 'text-[#26a69a]' : 'text-ink-2')}>{d === 0 ? t('in zone') : fp(d, 0)}</span>
    </span>
  )
}

/** The stage strip: per stage, how many, the median move since the stage date and against VNINDEX, flags, in zone. */
export function WlSummary({ size }: WidgetProps) {
  const q = useWl()
  if (!q.data) return <Gate q={q} what='watchlist' size={size} title='By stage' />
  const d = q.data
  return (
    <Frame title='By stage' size={size} src={SRC} asOf={d.as_of}>
      <div className='grid h-full grid-cols-5 gap-2 p-2 text-[11px]'>
        {STAGES.map((s) => {
          const rs = d.rows.filter((r) => r.stage === s.k)
          const since = median(rs.map((r) => r.since_ret).filter((x): x is number => x != null))
          const rel = median(rs.map((r) => r.rel_since).filter((x): x is number => x != null))
          const m1 = median(rs.map((r) => r.r1m).filter((x): x is number => x != null))
          const flagged = rs.filter((r) => r.watch && r.watch.status !== 'OK').length
          const inZone = rs.filter((r) => r.thesis?.dist === 0).length
          return (
            <div key={s.k} className='rounded border border-desk-rule/60 px-2 py-1' style={{ borderTopColor: s.col, borderTopWidth: 2 }}>
              <div className='flex items-baseline gap-1'><b style={{ color: s.col }}>{t(s.name)}</b><span className='ml-auto font-mono text-[15px] text-ink'>{rs.length}</span></div>
              <div className='truncate text-[10px] text-ink-3' title={t(s.what)}>{t(s.what)}</div>
              <div className='mt-1 flex flex-wrap gap-x-3'>
                <span><span className='text-ink-3'>{t('since stage')}</span> <span className='font-mono' style={{ color: col(since) }}>{fp(since)}</span></span>
                <span><span className='text-ink-3'>{t('vs VNI')}</span> <span className='font-mono' style={{ color: col(rel) }}>{fp(rel)}</span></span>
                <span><span className='text-ink-3'>1m</span> <span className='font-mono' style={{ color: col(m1) }}>{fp(m1)}</span></span>
                {flagged > 0 && <span className='text-[#e8a33d]'>{flagged} {t('flagged')}</span>}
                {inZone > 0 && <span className='text-[#26a69a]'>{inZone} {t('in zone')}</span>}
              </div>
            </div>
          )
        })}
      </div>
    </Frame>
  )
}

type SortKey = 'stage' | 'sym' | 'r1d' | 'r1w' | 'r1m' | 'r3m' | 'since_ret' | 'rel_since' | 'dist' | 'ev' | 'p_up' | 'heat' | 'pe_pct5y' | 'next' | 'weight'

/** The screener: one row per tracked name; filter by stage, sector, flags; click a header to sort; open a row. */
export function WlList({ size }: WidgetProps) {
  const q = useWl()
  const h = useHeat()
  const [stages, setStages] = useState<Set<Stage>>(new Set(['watching', 'bought', 'deal', 'research', 'watchlist']))
  const [sector, setSector] = useState('')
  const [text, setText] = useState('')
  const [flagged, setFlagged] = useState(false)
  const [sort, setSort] = useState<{ k: SortKey; dir: 1 | -1 }>({ k: 'stage', dir: 1 })
  const [open, setOpen] = useState<string | null>(null)
  const heat = useMemo(() => new Map((h.data?.stocks.rows ?? []).map((r) => [r.sym, r])), [h.data])
  const d = q.data
  const rows = useMemo(() => {
    if (!d) return []
    const val = (r: WlRow): number | string | null => {
      switch (sort.k) {
        case 'stage': return RANK[r.stage] * 10 + (r.watch?.status === 'REVIEW' ? 0 : r.watch?.status === 'WATCH' ? 1 : 2)
        case 'sym': return r.sym
        case 'dist': return r.thesis?.dist ?? null
        case 'ev': return r.thesis?.excess ?? null
        case 'p_up': return r.thesis?.p_up ?? null
        case 'heat': return heat.get(r.sym)?.heat ?? null
        case 'pe_pct5y': return r.screen.pe_pct5y
        case 'next': return r.next?.date ?? null
        case 'weight': return r.held?.weight ?? null
        default: return r[sort.k]
      }
    }
    return d.rows
      .filter((r) => stages.has(r.stage) && (!sector || r.sector === sector) && (!flagged || (r.watch && r.watch.status !== 'OK'))
        && (!text || `${r.sym} ${r.why ?? ''} ${r.pipe.map((p) => p.title).join(' ')}`.toLowerCase().includes(text.toLowerCase())))
      .sort((a, b) => {
        const x = val(a), y = val(b)
        if (x == null && y == null) return a.sym.localeCompare(b.sym)
        if (x == null) return 1
        if (y == null) return -1
        return (x < y ? -1 : x > y ? 1 : a.sym.localeCompare(b.sym)) * sort.dir
      })
  }, [d, stages, sector, flagged, text, sort, heat])
  if (!d) return <Gate q={q} what='watchlist' size={size} title='Watchlist' />
  const sectors = [...new Set(d.rows.map((r) => r.sector).filter((x): x is string => !!x))].sort()
  const H = ({ k, label, right, title }: { k: SortKey; label: string; right?: boolean; title?: string }) => (
    <th title={title ? t(title) : undefined} onClick={() => setSort((s) => ({ k, dir: s.k === k ? (s.dir === 1 ? -1 : 1) : k === 'sym' || k === 'stage' || k === 'next' || k === 'dist' || k === 'pe_pct5y' ? 1 : -1 }))}
      className={cn('cursor-pointer select-none whitespace-nowrap px-1.5 py-1 font-normal hover:text-ink', right && 'text-right', sort.k === k && 'text-[#e8a33d]')}>
      {t(label)}{sort.k === k ? (sort.dir === 1 ? ' ↑' : ' ↓') : ''}
    </th>
  )
  const head = (
    <span className='flex items-center gap-1.5'>
      {STAGES.map((s) => {
        const on = stages.has(s.k)
        return (
          <button key={s.k} onClick={() => setStages((x) => { const n = new Set(x); if (n.has(s.k)) n.delete(s.k); else n.add(s.k); return n })}
            onDoubleClick={() => setStages(new Set([s.k]))} title={t('click to toggle, double-click for only this stage')}
            className={cn('whitespace-nowrap rounded px-1.5 text-[11px]', on ? 'text-ink' : 'text-ink-3 line-through')} style={{ background: on ? `${s.col}30` : undefined }}>
            {t(s.name)} <span className='font-mono text-ink-3'>{d.counts[s.k] ?? 0}</span>
          </button>
        )
      })}
      <select value={sector} onChange={(e) => setSector(e.target.value)} className='rounded border border-desk-rule bg-desk-panel px-1 text-[11px] text-ink-2'>
        <option value=''>{t('all sectors')}</option>{sectors.map((s) => <option key={s} value={s}>{t(s)}</option>)}
      </select>
      <label className='flex items-center gap-1 text-[11px] text-ink-2'><input type='checkbox' checked={flagged} onChange={(e) => setFlagged(e.target.checked)} />{t('flagged')}</label>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t('filter: ticker, word')} className='w-32 rounded border border-desk-rule bg-desk-panel px-1.5 text-[11px]' />
    </span>
  )
  return (
    <Frame title='Watchlist' size={size} src={SRC} asOf={d.as_of} head={head}>
      <div className='h-full overflow-auto'>
        <table className='w-full text-[11px]'>
          <thead className='sticky top-0 z-10 bg-desk-panel text-ink-3'>
            <tr className='border-b border-desk-rule'>
              <H k='sym' label='Ticker' /><H k='stage' label='Stage' /><th className='px-1.5 text-left font-normal'>{t('Sector')}</th>
              <th className='px-1.5 text-right font-normal'>{t('Price')}</th>
              <H k='r1d' label='1d' right /><H k='r1w' label='1w' right /><H k='r1m' label='1m' right /><H k='r3m' label='3m' right />
              <H k='since_ret' label='Since stage' right title='price change since the name entered its stage' />
              <H k='rel_since' label='vs VNI' right title='since stage, against VNINDEX over the same days' />
              <H k='dist' label='Entry zone' title='price against the thesis entry zone (red tick = review line)' />
              <H k='ev' label='EV vs cash' right title='thesis expected return minus cash, at today’s price' />
              <H k='p_up' label='p up' right />
              <H k='weight' label='Book' right title='weight of NAV and open P&L' />
              <th className='px-1.5 font-normal'>{t('Watch')}</th>
              <H k='heat' label='Heat' right title='heat H vs all liquid stocks (EQ HEAT)' />
              <H k='pe_pct5y' label='PE / own 5y' right />
              <H k='next' label='Next event' />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const hr = heat.get(r.sym)
              const isOpen = open === r.sym
              return (
                <Fragment key={r.sym}>
                  <tr onClick={() => setOpen(isOpen ? null : r.sym)} className={cn('cursor-pointer border-b border-desk-rule/40 hover:bg-white/[0.03]', isOpen && 'bg-white/[0.04]')}>
                    <td className='px-1.5 py-[3px]'>
                      <Link to='/EQ/$fn/$sym' params={{ fn: 'DES', sym: r.sym }} onClick={(e) => e.stopPropagation()} className='font-mono font-semibold text-ink hover:text-[#4c8dff]'>{r.sym}</Link>
                      {r.on_watchlist && r.stage !== 'watchlist' && <span className='ml-1 text-[9px] text-ink-3' title={t('also on the watchlist')}>★</span>}
                    </td>
                    <td className='px-1.5'>{r.thesis?.id
                      ? <Link to='/WL/DEALS/$id' params={{ id: r.thesis.id }} onClick={(e) => e.stopPropagation()} title={`${t('Deal page')} ${r.thesis.id}`} className='hover:opacity-80'><Chip s={r.stage} /> <span className='text-[10px] text-[#4c8dff]'>↗</span></Link>
                      : <Chip s={r.stage} />}</td>
                    <td className='max-w-[120px] truncate px-1.5 text-ink-3'>{t(r.sector ?? '')}</td>
                    <td className='px-1.5 text-right font-mono'>{px(r.close)}</td>
                    {(['r1d', 'r1w', 'r1m', 'r3m'] as const).map((k) => <td key={k} className='px-1.5 text-right font-mono' style={{ color: col(r[k]) }}>{fp(r[k])}</td>)}
                    <td className='px-1.5 text-right font-mono' title={r.since ? `${t('since')} ${r.since} ${t('at')} ${px(r.px_since)}` : undefined}>
                      <span style={{ color: col(r.since_ret) }}>{fp(r.since_ret)}</span> <span className='text-[9.5px] text-ink-3'>{r.since?.slice(5) ?? ''}</span>
                    </td>
                    <td className='px-1.5 text-right font-mono' style={{ color: col(r.rel_since) }}>{fp(r.rel_since)}</td>
                    <td className='px-1.5'><ZoneBar r={r} /></td>
                    <td className='px-1.5 text-right font-mono' title={r.thesis?.verdict ?? undefined} style={{ color: col(r.thesis?.excess) }}>{fp(r.thesis?.excess, 0)}</td>
                    <td className='px-1.5 text-right font-mono'>{r.thesis?.p_up == null ? '—' : `${Math.round(r.thesis.p_up * 100)}%`}</td>
                    <td className='px-1.5 text-right font-mono'>{r.held ? <><span className='text-ink-2'>{Math.round(r.held.weight * 100)}%</span> <span style={{ color: col(r.held.ret) }}>{fp(r.held.ret)}</span></>
                      : r.stage === 'bought' || r.stage === 'watching' ? <span className='text-[10px] text-[#e8a33d]' title={t('the pipeline says bought, the ledger has no position')}>{t('not in book')}</span> : <span className='text-ink-3'>—</span>}</td>
                    <td className='px-1.5 text-center'>{r.watch ? <span className={cn('rounded px-1 text-[9.5px] font-semibold', r.watch.status === 'REVIEW' ? 'bg-[#ef5350]/20 text-[#ef5350]' : r.watch.status === 'WATCH' ? 'bg-[#e8a33d]/15 text-[#e8a33d]' : 'text-ink-3')}>{r.watch.status}</span> : <span className='text-ink-3'>—</span>}</td>
                    <td className='px-1.5 text-right font-mono' style={{ color: heatColor(hr?.heat) }}>{hr ? pp(hr.heat) : '—'}</td>
                    <td className='px-1.5 text-right font-mono'>{r.screen.pe == null ? '—' : r.screen.pe.toFixed(1)} <span className='text-ink-3'>{r.screen.pe_pct5y == null ? '' : `p${Math.round(r.screen.pe_pct5y * 100)}`}</span></td>
                    <td className='max-w-[180px] truncate px-1.5 text-ink-2' title={r.next?.event}>{r.next ? <><span className='font-mono text-ink-3'>{r.next.date.slice(5)}</span> {r.next.event}</> : '—'}</td>
                  </tr>
                  {isOpen && (
                    <tr className='border-b border-desk-rule bg-white/[0.02]'>
                      <td colSpan={18} className='px-3 py-2'>
                        <div className='grid grid-cols-3 gap-4 text-[11px]'>
                          <div>
                            {r.why && <div><span className='text-ink-3'>{t('Why we watch')}:</span> {r.why}</div>}
                            {r.thesis && (
                              <div className='mt-1 space-y-0.5'>
                                <div><span className='text-ink-3'>{t('Thesis')}</span> <span className='font-mono'>{r.thesis.id}</span> · {r.thesis.playbook} · {t(r.thesis.tier ?? '')}{r.thesis.status && r.thesis.status !== 'active' && <span className='ml-1 text-[#e8a33d]'>({t(r.thesis.status)})</span>}</div>
                                <div><span className='text-ink-3'>{t('zone')}</span> <span className='font-mono'>{px(r.thesis.zone?.[0])}–{px(r.thesis.zone?.[1])}</span> · <span className='text-ink-3'>{t('review line')}</span> <span className='font-mono'>{px(r.thesis.review_line)}</span> · <span className='text-ink-3'>{t('fair')}</span> <span className='font-mono'>{px(r.thesis.fair)}</span></div>
                                <div><span className='text-ink-3'>EV</span> <span className='font-mono'>{fp(r.thesis.ev)}</span> ({fp(r.thesis.ev_annual)}/{t('yr')}) · <span className='text-ink-3'>p loss</span> <span className='font-mono'>{r.thesis.p_loss == null ? '—' : `${Math.round(r.thesis.p_loss * 100)}%`}</span> · {r.thesis.verdict} · <span className='text-ink-3'>{t('review by')}</span> {r.thesis.review_by}</div>
                                <span className='flex gap-3'><Link to='/WL/DEALS/$id' params={{ id: r.thesis.id }} className='font-semibold text-[#4c8dff] hover:underline'>{t('Deal page')} →</Link>
                                  <Link to='/EQ/$fn/$sym' params={{ fn: 'DEAL', sym: r.sym }} className='text-ink-3 hover:underline'>EQ DEAL {r.sym}</Link></span>
                              </div>
                            )}
                            {r.held && <div className='mt-1'><span className='text-ink-3'>{t('Book')}</span> <span className='font-mono'>{r.held.qty} @ {px(r.held.avg)}</span></div>}
                          </div>
                          <div>
                            <div className='text-ink-3'>{t('Pipeline')}</div>
                            {r.pipe.length ? r.pipe.map((p) => <div key={p.id + p.stage} className='truncate'><span className='font-mono text-ink-3'>{p.id}</span> <Chip s={(p.stage === 'executed' ? 'bought' : ['event', 'insight', 'hypothesis', 'analysis'].includes(p.stage) ? 'research' : p.stage) as Stage} small /> {p.title}</div>) : <div className='text-ink-3'>—</div>}
                            {r.next && <div className='mt-1'><span className='text-ink-3'>{t('Next event')}</span> <span className='font-mono'>{r.next.date}</span> {r.next.event}</div>}
                          </div>
                          <div>
                            <div className='text-ink-3'>{t('Deal watch')}</div>
                            {r.watch ? [...r.watch.review.map((x) => ['REVIEW', x]), ...r.watch.watch.map((x) => ['WATCH', x])].slice(0, 8).map(([k, x], i) => (
                              <div key={i} className='truncate' title={x}><span className={k === 'REVIEW' ? 'text-[#ef5350]' : 'text-[#e8a33d]'}>{k}</span> {x}</div>
                            )) : <div className='text-ink-3'>{t('no active thesis')}</div>}
                            <div className='mt-1 flex gap-3'><span className='text-ink-3'>ROE</span> <span className='font-mono'>{fp(r.screen.roe, 0)}</span><span className='text-ink-3'>{t('profit growth')}</span> <span className='font-mono'>{fp(r.screen.np_growth, 0)}</span><span className='text-ink-3'>{t('value/day')}</span> <span className='font-mono'>{r.screen.adv_bn ?? '—'}bn</span></div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
          </tbody>
        </table>
        {!rows.length && <div className='p-4 text-center text-ink-3'>{t('no names match the filters')}</div>}
        <div className='p-2 font-mono text-[10px] text-ink-3'>{d.rule}</div>
      </div>
    </Frame>
  )
}

type Look = 'since' | '1m' | '3m' | '1y'
const LOOK_N: Record<Exclude<Look, 'since'>, number> = { '1m': 21, '3m': 63, '1y': 250 }

function rebased(d: Wl, sym: string, start: string) {
  const s = d.series[sym] ?? []
  const i = s.findIndex(([dt]) => dt >= start)
  if (i < 0 || s[i][1] == null) return []
  const b = s[i][1]!
  return s.slice(i).map(([dt, v]) => [dt, v == null ? null : (v / b) * 100] as [string, number | null])
}

/** How each name moved since its stage date (or over a look-back), rebased to 100, VNINDEX dashed. */
export function WlPerf({ size }: WidgetProps) {
  const q = useWl()
  const nav = useNavigate()
  const [look, setLook] = useState<Look>('since')
  const [stages, setStages] = useState<Set<Stage>>(new Set(['watching', 'bought', 'deal']))
  const d = q.data
  const view = useMemo(() => {
    if (!d) return null
    const vni = d.series.VNINDEX ?? []
    const rows = d.rows.filter((r) => stages.has(r.stage))
    const startOf = (r: WlRow) => (look === 'since' ? r.since ?? vni[0]?.[0] : vni[Math.max(0, vni.length - 1 - LOOK_N[look])]?.[0]) ?? ''
    const lines = rows.map((r) => {
      const st = startOf(r)
      const pts = rebased(d, r.sym, st)
      const v = rebased(d, 'VNINDEX', st)
      const last = pts.at(-1)?.[1] ?? null, vl = v.at(-1)?.[1] ?? null
      return { r, st, pts, ret: last == null ? null : last / 100 - 1, rel: last == null || vl == null ? null : last / vl - 1 }
    }).filter((l) => l.pts.length > 1)
    const start = lines.map((l) => l.st).sort()[0] ?? vni[0]?.[0]
    const vline = rebased(d, 'VNINDEX', start)
    return { lines: lines.sort((a, b) => (b.ret ?? -9) - (a.ret ?? -9)), vline }
  }, [d, look, stages])
  if (!d || !view) return <Gate q={q} what='watchlist' size={size} title='Since we started watching' />
  const option = {
    grid: { left: 44, right: 64, top: 12, bottom: 28 },
    tooltip: { trigger: 'axis', valueFormatter: (v: number) => (v == null ? '—' : `${(v - 100).toFixed(1)}%`) },
    xAxis: { type: 'time', axisLabel: { color: C.ink3, fontSize: 10 }, axisLine: { lineStyle: { color: C.rule } }, splitLine: { show: false } },
    yAxis: { type: 'value', scale: true, axisLabel: { color: C.ink3, fontSize: 10, formatter: (v: number) => `${v - 100 > 0 ? '+' : ''}${(v - 100).toFixed(0)}%` }, splitLine: { lineStyle: { color: C.rule } } },
    series: [
      ...view.lines.map((l) => ({
        name: l.r.sym, type: 'line', showSymbol: false, data: l.pts, lineStyle: { width: l.r.held ? 2 : 1.2, color: STAGE[l.r.stage].col, opacity: 0.85 },
        itemStyle: { color: STAGE[l.r.stage].col }, emphasis: { focus: 'series', lineStyle: { width: 2.5 } },
        endLabel: { show: true, formatter: l.r.sym, color: STAGE[l.r.stage].col, fontSize: 9.5 },
      })),
      { name: 'VNINDEX', type: 'line', showSymbol: false, data: view.vline, lineStyle: { width: 1.5, type: 'dashed', color: '#c9ced8' }, itemStyle: { color: '#c9ced8' },
        endLabel: { show: true, formatter: 'VNI', color: '#c9ced8', fontSize: 9.5 } },
      { type: 'line', data: [], markLine: { silent: true, symbol: 'none', data: [{ yAxis: 100 }], lineStyle: { color: '#ffffff30' }, label: { show: false } } },
    ],
  }
  const head = (
    <span className='flex items-center gap-2'>
      {STAGES.map((s) => {
        const on = stages.has(s.k)
        return <button key={s.k} onClick={() => setStages((x) => { const n = new Set(x); if (n.has(s.k)) n.delete(s.k); else n.add(s.k); return n })}
          className={cn('whitespace-nowrap rounded px-1.5 text-[11px]', on ? 'text-ink' : 'text-ink-3 line-through')} style={{ background: on ? `${s.col}30` : undefined }}>{t(s.name)}</button>
      })}
      <span className='flex gap-0.5'>
        {(['since', '1m', '3m', '1y'] as Look[]).map((k) => <button key={k} onClick={() => setLook(k)} className={cn('rounded px-1.5 text-[11px]', look === k ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink-2')}>{t(k === 'since' ? 'since stage' : k)}</button>)}
      </span>
    </span>
  )
  return (
    <Frame title='Since we started watching' size={size} src={SRC} asOf={d.as_of} head={head}>
      <div className='flex h-full min-h-0 gap-2 p-2'>
        <div className='min-h-0 min-w-0 flex-1'><EChart option={option} onClick={(p) => { const s = (p as { seriesName?: string }).seriesName; if (s && s !== 'VNINDEX') nav({ to: '/EQ/$fn/$sym', params: { fn: 'DES', sym: s } }) }} /></div>
        <div className='w-[260px] flex-none overflow-auto text-[11px]'>
          <table className='w-full'>
            <thead className='text-ink-3'><tr><th className='text-left font-normal'>{t('Ticker')}</th><th className='text-left font-normal'>{t('from')}</th><th className='text-right font-normal'>{t('return')}</th><th className='text-right font-normal'>{t('vs VNI')}</th></tr></thead>
            <tbody>
              {view.lines.map((l) => (
                <tr key={l.r.sym} className='border-t border-desk-rule/40'>
                  <td><Link to='/EQ/$fn/$sym' params={{ fn: 'DES', sym: l.r.sym }} className='font-mono font-semibold hover:text-[#4c8dff]' style={{ color: STAGE[l.r.stage].col }}>{l.r.sym}</Link></td>
                  <td className='font-mono text-ink-3'>{l.st.slice(5)}</td>
                  <td className='text-right font-mono' style={{ color: col(l.ret) }}>{fp(l.ret)}</td>
                  <td className='text-right font-mono' style={{ color: col(l.rel) }}>{fp(l.rel)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className='mt-2 text-[10px] text-ink-3'>{t('Thick lines are held. "since stage" starts each name on the day it entered its stage; the other spans start all names on the same day.')}</div>
        </div>
      </div>
    </Frame>
  )
}

type TSpan = 'r1d' | 'r1w' | 'r1m' | 'r3m' | 'since_ret'
const TFULL: Record<TSpan, number> = { r1d: 0.04, r1w: 0.08, r1m: 0.15, r3m: 0.25, since_ret: 0.1 }

/** Tiles by stage, coloured by the chosen span; a white dot = in the entry zone, an amber corner = deal-watch flag. */
export function WlTiles({ size }: WidgetProps) {
  const q = useWl()
  const [span, setSpan] = useState<TSpan>('r1d')
  const d = q.data
  if (!d) return <Gate q={q} what='watchlist' size={size} title='Tiles' />
  const head = (
    <span className='flex gap-0.5'>
      {([['r1d', '1d'], ['r1w', '1w'], ['r1m', '1m'], ['r3m', '3m'], ['since_ret', 'since stage']] as [TSpan, string][]).map(([k, l]) => (
        <button key={k} onClick={() => setSpan(k)} className={cn('rounded px-1.5 text-[11px]', span === k ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink-2')}>{t(l)}</button>
      ))}
    </span>
  )
  return (
    <Frame title='Tiles' size={size} src={SRC} asOf={d.as_of} head={head}>
      <div className='flex h-full flex-col gap-2 overflow-auto p-2'>
        {STAGES.map((s) => {
          const rs = d.rows.filter((r) => r.stage === s.k).sort((a, b) => (b[span] ?? -9) - (a[span] ?? -9))
          if (!rs.length) return null
          return (
            <div key={s.k}>
              <div className='mb-1 flex items-baseline gap-2 text-[11px]'><b style={{ color: s.col }}>{t(s.name)}</b><span className='text-ink-3'>{rs.length} · {t(s.what)}</span></div>
              <div className='flex flex-wrap gap-1'>
                {rs.map((r) => {
                  const flag = r.watch && r.watch.status !== 'OK'
                  return (
                    <Link key={r.sym} {...(r.thesis?.id ? { to: '/WL/DEALS/$id' as const, params: { id: r.thesis.id } } : { to: '/EQ/$fn/$sym' as const, params: { fn: 'DES', sym: r.sym } })}
                      title={`${r.sym} · ${t(r.sector ?? '')}${r.thesis?.dist === 0 ? ` · ${t('in zone')}` : ''}${flag ? ` · ${r.watch!.status}` : ''}`}
                      className='relative flex h-[54px] w-[86px] flex-col items-center justify-center rounded text-white/90 hover:outline hover:outline-1 hover:outline-white/50'
                      style={{ background: tint(r[span], TFULL[span]) }}>
                      <span className='font-mono text-[12.5px] font-semibold'>{r.sym}</span>
                      <span className='font-mono text-[11px]'>{fp(r[span])}</span>
                      {r.held && <span className='absolute bottom-0.5 left-1 text-[8.5px] text-white/70'>{Math.round(r.held.weight * 100)}%</span>}
                      {r.thesis?.dist === 0 && <span className='absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-white' />}
                      {flag && <span className='absolute left-0 top-0 h-0 w-0 border-l-[9px] border-t-[9px] border-l-transparent' style={{ borderTopColor: r.watch!.status === 'REVIEW' ? '#ef5350' : '#e8a33d', borderLeftColor: 'transparent', transform: 'scaleX(-1)' }} />}
                    </Link>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </Frame>
  )
}
