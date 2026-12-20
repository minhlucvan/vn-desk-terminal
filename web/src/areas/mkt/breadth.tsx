// MKT MAP, History mode: market and sector breadth by week since 2013, today against that history, and the heatmap
// as of any past week next to today's. GET /api/breadth/history and /api/breadth/at (server/scripts/breadth_calc.py:
// long HOSE panel + price cache, survivors only). Context, not a signal; the web only formats and colours.
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Envelope } from '@/data/api'
import { pct } from '@/lib/format'
import { t } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { C, EChart } from '@/widgets/charts'
import { Failed, Frame, Loading } from '@/widgets/frame'
import type { WidgetProps } from '@/screens/types'

type Metric = 'a50' | 'a200' | 'r4' | 'hl'
type Row = { name: string; market?: boolean; n: (number | null)[]; pct: Record<Metric, number | null> } & Record<Metric, (number | null)[]>
type Hist = {
  weeks: string[]; rows: Row[]; metrics: { key: Metric; name: string }[]; as_of: string; liq_bn: number; rule: string
  analogues: { date: string; dist: number; a50_mkt: number; vni_1m: number | null; vni_3m: number | null; vni_6m: number | null }[]
}
type At = { date: string; span: string; rows: { sym: string; sector: string; adv: number; ret: number | null }[]; market: Record<string, number | null>; rule: string }
type BSpan = '1w' | '1m' | '3m' | '6m' | '1y'
const BSPANS: BSpan[] = ['1w', '1m', '3m', '6m', '1y']
const FULL: Record<BSpan, number> = { '1w': 0.1, '1m': 0.2, '3m': 0.3, '6m': 0.4, '1y': 0.5 }
const MNAME: Record<Metric, string> = { a50: 'above 50d', a200: 'above 200d', r4: '4-week return', hl: 'highs − lows' }

const fp = (x: number | null | undefined, d = 1) => (x == null || Number.isNaN(x) ? '—' : pct(x, d))
const pp = (p: number | null | undefined) => (p == null ? '—' : `p${Math.round(p * 100)}`)

function heat(r: number | null | undefined, full = 0.3) {
  if (r == null || Number.isNaN(r)) return '#1a1e26'
  const k = Math.max(-1, Math.min(1, r / full))
  const base = [0x2a, 0x31, 0x40]
  const to = k >= 0 ? [0x26, 0xa6, 0x9a] : [0xef, 0x53, 0x50]
  const c = base.map((b, i) => Math.round(b + (to[i] - b) * Math.abs(k)))
  return `rgb(${c[0]},${c[1]},${c[2]})`
}
/** Colour of one matrix cell: breadth shares centred on 50%, returns and highs − lows on zero. */
const cell = (m: Metric, v: number | null | undefined) =>
  v == null ? '#1a1e26' : m === 'a50' || m === 'a200' ? heat(v / 100 - 0.5, 0.4) : m === 'r4' ? heat(v, 0.15) : heat(v / 100, 0.25)
const fmt = (m: Metric, v: number | null | undefined) => (v == null ? '—' : m === 'r4' ? fp(v) : m === 'hl' ? `${v > 0 ? '+' : ''}${v.toFixed(0)}` : `${v.toFixed(0)}%`)

function useBreadthHistory() {
  const q = useQuery({
    queryKey: ['breadth-history'],
    queryFn: async () => { const r = await fetch('/api/breadth/history'); if (!r.ok) throw new Error('breadth history unavailable'); return (await r.json()) as Envelope<Hist> },
    staleTime: 600_000,
  })
  return { ...q, data: q.data?.data }
}
function useBreadthAt(date: string | undefined, span: BSpan) {
  const q = useQuery({
    queryKey: ['breadth-at', date, span],
    enabled: !!date,
    queryFn: async () => { const r = await fetch(`/api/breadth/at?date=${date}&span=${span}`); if (!r.ok) throw new Error('snapshot unavailable'); return (await r.json()) as Envelope<At> },
    staleTime: 600_000,
  })
  return { ...q, data: q.data?.data }
}

function Toggle<T extends string>({ v, set, opts, label }: { v: T; set: (x: T) => void; opts: T[]; label?: (x: T) => string }) {
  return (
    <span className='flex gap-0.5'>
      {opts.map((o) => (
        <button key={o} onClick={() => set(o)} className={cn('whitespace-nowrap rounded px-1.5 text-[11px]', o === v ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink-2')}>
          {t(label ? label(o) : o)}
        </button>
      ))}
    </span>
  )
}

/** The weekly matrix on a canvas: rows = market + sectors, columns = weeks; click or drag to pick a week. */
function Matrix({ h, m, sel, setSel }: { h: Hist; m: Metric; sel: number; setSel: (i: number) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const [w, setW] = useState(800)
  const [hov, setHov] = useState<{ i: number; r: number; x: number; y: number } | null>(null)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const LW = 168, RW = 92, RH = 13, GAP = 4, TOP = 2
  const n = h.weeks.length
  const H = TOP + h.rows.length * RH + GAP + 16
  const cw = Math.max(1, w - LW - RW) / n
  const yOf = (r: number) => TOP + r * RH + (r > 0 ? GAP : 0)
  useEffect(() => {
    const c = cv.current
    if (!c) return
    const dpr = window.devicePixelRatio || 1
    c.width = Math.round(w * dpr); c.height = Math.round(H * dpr)
    const g = c.getContext('2d')!
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, H)
    h.rows.forEach((row, r) => {
      const y = yOf(r)
      const vals = row[m]
      for (let i = 0; i < n; i++) { g.fillStyle = cell(m, vals[i]); g.fillRect(LW + i * cw, y, Math.ceil(cw) + 0.3, RH - 1) }
      g.fillStyle = row.market ? '#e6e9ef' : '#a9b0bc'
      g.font = `${row.market ? 600 : 400} 10.5px ui-sans-serif, system-ui`
      g.textBaseline = 'middle'
      g.fillText(t(row.name), 2, y + RH / 2, LW - 6)
      const now = vals[n - 1]
      g.fillStyle = cell(m, now); g.fillRect(w - RW + 4, y + 1, 8, RH - 3)
      g.fillStyle = '#c9ced8'; g.font = '10px ui-monospace, monospace'
      g.fillText(fmt(m, now), w - RW + 16, y + RH / 2)
      const p = row.pct[m]
      g.fillStyle = p == null ? '#666c78' : p <= 0.1 ? '#ef5350' : p >= 0.9 ? '#26a69a' : '#8b919c'
      g.fillText(pp(p), w - 34, y + RH / 2)
    })
    const yb = yOf(h.rows.length - 1) + RH + 11
    g.fillStyle = '#666c78'; g.font = '9.5px ui-monospace, monospace'; g.textAlign = 'center'
    let last = ''
    h.weeks.forEach((d, i) => { const yr = d.slice(0, 4); if (yr !== last) { last = yr; if (+yr % 2 === 0) g.fillText(yr, LW + i * cw, yb) } })
    g.textAlign = 'left'
    const x = LW + (sel + 0.5) * cw
    g.strokeStyle = '#e8a33d'; g.lineWidth = 1.5
    g.beginPath(); g.moveTo(x, TOP); g.lineTo(x, yb - 9); g.stroke()
  }, [h, m, sel, w, H, cw, n]) // eslint-disable-line react-hooks/exhaustive-deps

  const at = (e: React.MouseEvent) => {
    const r = cv.current!.getBoundingClientRect()
    const x = e.clientX - r.left, y = e.clientY - r.top
    const i = Math.max(0, Math.min(n - 1, Math.floor((x - LW) / cw)))
    let row = -1
    h.rows.forEach((_, k) => { if (y >= yOf(k) && y < yOf(k) + RH) row = k })
    return { i, r: row, x, y, inside: x >= LW && x < w - RW }
  }
  const hr = hov && hov.r >= 0 ? h.rows[hov.r] : null
  return (
    <div ref={box} className='relative w-full' onMouseLeave={() => setHov(null)}>
      <canvas ref={cv} style={{ width: w, height: H }} className='block cursor-ew-resize'
        onMouseDown={(e) => { const a = at(e); if (a.inside) setSel(a.i) }}
        onMouseMove={(e) => { const a = at(e); setHov(a.inside ? a : null); if (a.inside && e.buttons === 1) setSel(a.i) }} />
      <div className='pointer-events-none absolute right-1 top-0 font-mono text-[9.5px] text-ink-3' style={{ width: RW - 8 }}>
        <span className='inline-block w-[42px]' />
      </div>
      {hov && hr && (
        <div className='pointer-events-none absolute z-10 rounded border border-desk-rule bg-desk-panel px-2 py-1 text-[10.5px] shadow-lg'
          style={{ left: Math.min(hov.x + 12, w - 220), top: hov.y + 12 }}>
          <div className='font-semibold text-ink'>{t(hr.name)} · {h.weeks[hov.i]}</div>
          {(['a50', 'a200', 'r4', 'hl'] as Metric[]).map((k) => (
            <div key={k} className='flex gap-3'><span className='text-ink-3'>{t(MNAME[k])}</span><span className='ml-auto font-mono' style={{ color: k === m ? '#e8a33d' : undefined }}>{fmt(k, hr[k][hov.i])}</span></div>
          ))}
          <div className='text-ink-3'>{hr.n[hov.i] ?? '—'} {t('liquid names')}</div>
        </div>
      )}
    </div>
  )
}

/** A treemap of one date: size = 20-session traded value, colour = return over the span to that date. */
function Snapshot({ date, span, label, extra }: { date: string | undefined; span: BSpan; label: string; extra?: ReactNode }) {
  const s = useBreadthAt(date, span)
  const nav = useNavigate()
  const option = useMemo(() => {
    if (!s.data?.rows.length) return null
    const by = new Map<string, { name: string; sym: string; value: number; ret: number | null; itemStyle: { color: string } }[]>()
    for (const r of s.data.rows) {
      if (!by.has(r.sector)) by.set(r.sector, [])
      by.get(r.sector)!.push({ name: r.sym, sym: r.sym, value: r.adv, ret: r.ret, itemStyle: { color: heat(r.ret, FULL[span]) } })
    }
    return {
      tooltip: { formatter: (p: { name: string; data: { sym?: string; ret?: number | null; value: number } }) => (p.data.sym ? `${p.name}: ${span} ${fp(p.data.ret)} · ${p.data.value.toFixed(1)}bn/day` : `${p.name} · ${p.data.value.toFixed(0)}bn/day`) },
      series: [{
        type: 'treemap', data: [...by.entries()].map(([name, children]) => ({ name, children })), roam: false, nodeClick: false, breadcrumb: { show: false },
        left: 0, right: 0, top: 0, bottom: 0,
        label: { show: true, fontSize: 10, color: C.ink, formatter: (p: { name: string; data: { ret?: number | null } }) => `${p.name}\n${fp(p.data.ret, 0)}` },
        upperLabel: { show: true, height: 14, color: C.ink2, fontSize: 9.5 },
        levels: [{ itemStyle: { borderColor: C.bg, borderWidth: 0, gapWidth: 2 } }, { itemStyle: { borderColor: C.bg, borderWidth: 2, gapWidth: 1 } }],
      }],
    }
  }, [s.data, span])
  const mk = s.data?.market
  return (
    <div className='flex min-h-0 min-w-0 flex-1 flex-col'>
      <div className='flex items-baseline gap-2 px-1 pb-0.5 text-[11px]'>
        <b className='text-ink'>{t(label)}</b><span className='font-mono text-[#e8a33d]'>{s.data?.date ?? date ?? ''}</span>
        {mk && <span className='text-ink-3'>{t('above 50d')} <span className='font-mono text-ink-2'>{fmt('a50', mk.a50)}</span> · {t('200d')} <span className='font-mono text-ink-2'>{fmt('a200', mk.a200)}</span> · {t('names')} <span className='font-mono text-ink-2'>{s.data?.rows.length}</span></span>}
        {extra && <span className='ml-auto'>{extra}</span>}
      </div>
      <div className='min-h-0 flex-1'>
        {s.isLoading ? <Loading what='snapshot' /> : s.error ? <Failed what='snapshot' error={s.error} /> : option ? (
          <EChart option={option} onClick={(p) => { const x = (p as { data?: { sym?: string } }).data?.sym; if (x) nav({ to: '/EQ/$fn/$sym', params: { fn: 'DES', sym: x } }) }} />
        ) : null}
      </div>
    </div>
  )
}

export function BreadthHistory({ size, modeToggle }: { size: WidgetProps['size']; modeToggle: ReactNode }) {
  const q = useBreadthHistory()
  const h = q.data
  const [m, setM] = useState<Metric>('a50')
  const [span, setSpan] = useState<BSpan>('1m')
  const [sel, setSel] = useState<number | null>(null)
  const n = h?.weeks.length ?? 0
  const si = sel ?? Math.max(0, n - 53)
  const mkt = h?.rows[0]
  const head = (
    <>
      {modeToggle}
      <Toggle v={m} set={setM} opts={['a50', 'a200', 'r4', 'hl'] as Metric[]} label={(x) => MNAME[x]} />
    </>
  )
  if (!h) return <Frame title='Heatmap' size={size} src='scripts/breadth_calc.py' head={head}>{q.isLoading ? <Loading what='breadth history' /> : <Failed what='breadth history' error={q.error} />}</Frame>
  const now = mkt![m][n - 1], p = mkt!.pct[m]
  const name = h.metrics.find((x) => x.key === m)?.name ?? m
  return (
    <Frame title='Heatmap' size={size} src='scripts/breadth_calc.py · long HOSE panel + price cache (survivors only)' asOf={h.as_of} head={head}>
      <div className='flex h-full min-h-0 flex-col gap-1.5 overflow-auto p-2 text-[11px]'>
        <div className='flex flex-wrap items-baseline gap-x-4 gap-y-0.5'>
          <span><span className='text-ink-3'>{t('This week')}, {t(name)}:</span> <b className='font-mono text-[14px]' style={{ color: cell(m, now) === '#1a1e26' ? undefined : cell(m, now) }}>{fmt(m, now)}</b>{' '}
            <span className='text-ink-2'>{p == null ? '' : `${t('higher than')} ${Math.round(p * 100)}% ${t('of weeks since')} ${h.weeks[0].slice(0, 4)}`}</span></span>
          {(['a50', 'a200', 'r4', 'hl'] as Metric[]).filter((k) => k !== m).map((k) => (
            <span key={k} className='text-ink-3'>{t(MNAME[k])} <span className='font-mono text-ink-2'>{fmt(k, mkt![k][n - 1])}</span> <span className='font-mono'>{pp(mkt!.pct[k])}</span></span>
          ))}
          <span className='ml-auto text-[10px] text-ink-3'>{t('right: this week, and its rank in the row’s own history')}</span>
        </div>
        <Matrix h={h} m={m} sel={si} setSel={setSel} />
        <div className='flex flex-wrap items-center gap-1.5 text-[10.5px]'>
          <span className='text-ink-3'>{t('closest past weeks by sector breadth (above 50d), and VNINDEX after:')}</span>
          {h.analogues.map((a) => {
            const i = h.weeks.indexOf(a.date)
            return (
              <button key={a.date} onClick={() => i >= 0 && setSel(i)} title={`${t('distance')} ${a.dist} · ${t('market above 50d')} ${a.a50_mkt}%`}
                className={cn('rounded border px-1.5 py-0.5 font-mono', i === si ? 'border-[#e8a33d] text-ink' : 'border-desk-rule text-ink-2 hover:border-ink-3')}>
                {a.date} <span className='text-ink-3'>1m</span> <span style={{ color: heat(a.vni_1m, 0.1) }}>{fp(a.vni_1m, 0)}</span>{' '}
                <span className='text-ink-3'>3m</span> <span style={{ color: heat(a.vni_3m, 0.15) }}>{fp(a.vni_3m, 0)}</span>{' '}
                <span className='text-ink-3'>6m</span> <span style={{ color: heat(a.vni_6m, 0.2) }}>{fp(a.vni_6m, 0)}</span>
              </button>
            )
          })}
          <span className='text-[10px] text-ink-3'>{t('context, not a forecast')}</span>
        </div>
        <div className='flex min-h-[260px] flex-1 gap-2'>
          <Snapshot date={h.as_of} span={span} label='Now' extra={<Toggle v={span} set={setSpan} opts={BSPANS} />} />
          <Snapshot date={h.weeks[si]} span={span} label='Then' extra={<span className='text-[10px] text-ink-3'>{t('click or drag the matrix to pick a week')}</span>} />
        </div>
        <div className='font-mono text-[10px] text-ink-3'>{h.rule}</div>
      </div>
    </Frame>
  )
}
