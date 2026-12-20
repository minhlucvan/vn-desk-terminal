// MKT MAP, History mode: VNINDEX and the market's breadth under it, week by week since 2013, on one time axis
// (the index, breadth as four stacked states, new highs vs lows, a sector strip), and a "then vs now" panel for any
// picked week. GET /api/breadth/history (server/scripts/breadth_calc.py: long HOSE panel + price cache, survivors
// only). Context, not a signal; the web only formats and colours.
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Envelope } from '@/data/api'
import { pct } from '@/lib/format'
import { t } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { Failed, Frame, Loading } from '@/widgets/frame'
import type { WidgetProps } from '@/screens/types'

type Metric = 'a50' | 'a200' | 'r4' | 'hl'
type Row = { name: string; market?: boolean; n: (number | null)[]; pct: Record<Metric, number | null> } & Record<Metric, (number | null)[]>
type StateKey = 's_both' | 's_200' | 's_50' | 's_none'
type Hist = {
  weeks: string[]; rows: Row[]; metrics: { key: Metric; name: string }[]; as_of: string; liq_bn: number; rule: string
  vni: (number | null)[]; states: Record<StateKey | 'hi' | 'lo', (number | null)[]>
  analogues: { date: string; dist: number; a50_mkt: number; vni_1m: number | null; vni_3m: number | null; vni_6m: number | null }[]
}
const MNAME: Record<Metric, string> = { a50: 'above 50d', a200: 'above 200d', r4: '4-week return', hl: 'highs − lows' }
/** The four breadth states, bottom of the stack first. */
const STATES: { k: StateKey; name: string; col: string }[] = [
  { k: 's_both', name: 'above 50d and 200d', col: '#26a69a' },
  { k: 's_200', name: 'above 200d only (pullback)', col: '#1f6b64' },
  { k: 's_50', name: 'above 50d only (bounce)', col: '#a07a2c' },
  { k: 's_none', name: 'below both', col: '#b8433f' },
]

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
const cell = (m: Metric, v: number | null | undefined) =>
  v == null ? '#1a1e26' : m === 'a50' || m === 'a200' ? heat(v / 100 - 0.5, 0.4) : m === 'r4' ? heat(v, 0.15) : heat(v / 100, 0.25)
const fmt = (m: Metric, v: number | null | undefined) => (v == null ? '—' : m === 'r4' ? fp(v) : m === 'hl' ? `${v > 0 ? '+' : ''}${v.toFixed(0)}` : `${v.toFixed(0)}%`)
const ret = (a: number | null | undefined, b: number | null | undefined) => (a && b ? b / a - 1 : null)

function useBreadthHistory() {
  const q = useQuery({
    queryKey: ['breadth-history'],
    queryFn: async () => { const r = await fetch('/api/breadth/history'); if (!r.ok) throw new Error('breadth history unavailable'); return (await r.json()) as Envelope<Hist> },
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

/** One canvas, one time axis: VNINDEX (log), breadth states stacked to 100%, % at 52-week highs vs lows, and a
 * strip per sector in the chosen measure. Hover reads a week; click or drag picks one. */
function Timeline({ h, m, sel, setSel }: { h: Hist; m: Metric; sel: number; setSel: (i: number) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const [sz, setSz] = useState({ w: 900, h: 560 })
  const [hov, setHov] = useState<{ i: number; x: number; y: number } | null>(null)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setSz({ w: el.clientWidth, h: Math.max(420, el.clientHeight) }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const { w, h: H } = sz
  const n = h.weeks.length
  const secs = h.rows.slice(1)
  const LW = 150, R = 10, AX = 16
  const SRH = Math.max(7, Math.min(12, Math.floor((H * 0.32) / secs.length)))
  const strip = secs.length * SRH
  const rest = H - AX - strip - 3 * 10
  const pA = { y: 4, h: Math.round(rest * 0.48) }
  const pB = { y: pA.y + pA.h + 10, h: Math.round(rest * 0.34) }
  const pC = { y: pB.y + pB.h + 10, h: rest - pA.h - pB.h }
  const pD = { y: pC.y + pC.h + 10, h: strip }
  const cw = Math.max(0.5, (w - LW - R) / n)
  const x = (i: number) => LW + (i + 0.5) * cw

  useEffect(() => {
    const c = cv.current
    if (!c) return
    const dpr = window.devicePixelRatio || 1
    c.width = Math.round(w * dpr); c.height = Math.round(H * dpr)
    const g = c.getContext('2d')!
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, H)
    const label = (s: string, y: number, sub?: string) => {
      g.fillStyle = '#c9ced8'; g.font = '600 11px ui-sans-serif, system-ui'; g.textBaseline = 'top'; g.fillText(t(s), 2, y + 2, LW - 8)
      if (sub) { g.fillStyle = '#666c78'; g.font = '9.5px ui-sans-serif, system-ui'; g.fillText(t(sub), 2, y + 16, LW - 8) }
    }
    // year grid
    let last = ''
    g.font = '9.5px ui-monospace, monospace'; g.textBaseline = 'alphabetic'; g.textAlign = 'center'
    h.weeks.forEach((d, i) => {
      const yr = d.slice(0, 4)
      if (yr === last) return
      last = yr
      g.strokeStyle = '#ffffff10'; g.lineWidth = 1; g.beginPath(); g.moveTo(LW + i * cw, pA.y); g.lineTo(LW + i * cw, pD.y + pD.h); g.stroke()
      g.fillStyle = '#666c78'; g.fillText(yr, LW + i * cw + 14, H - 3)
    })
    g.textAlign = 'left'

    // A: VNINDEX, log scale
    const vs = h.vni.filter((v): v is number => v != null)
    const lo = Math.log(Math.min(...vs)), hi = Math.log(Math.max(...vs))
    const yA = (v: number) => pA.y + pA.h - ((Math.log(v) - lo) / Math.max(1e-9, hi - lo)) * (pA.h - 6) - 3
    const grad = g.createLinearGradient(0, pA.y, 0, pA.y + pA.h)
    grad.addColorStop(0, 'rgba(76,141,255,0.22)'); grad.addColorStop(1, 'rgba(76,141,255,0)')
    g.beginPath()
    let started = false
    h.vni.forEach((v, i) => { if (v == null) return; if (!started) { g.moveTo(x(i), yA(v)); started = true } else g.lineTo(x(i), yA(v)) })
    g.strokeStyle = '#8fb4ff'; g.lineWidth = 1.3; g.stroke()
    g.lineTo(x(n - 1), pA.y + pA.h); g.lineTo(x(0), pA.y + pA.h); g.closePath(); g.fillStyle = grad; g.fill()
    for (const v of [500, 800, 1000, 1200, 1500]) {
      if (Math.log(v) < lo || Math.log(v) > hi) continue
      g.fillStyle = '#666c78'; g.font = '9px ui-monospace, monospace'; g.fillText(String(v), LW - 30, yA(v) + 3)
      g.strokeStyle = '#ffffff0d'; g.beginPath(); g.moveTo(LW, yA(v)); g.lineTo(w - R, yA(v)); g.stroke()
    }
    label('VNINDEX', pA.y, 'weekly close, log scale')

    // B: breadth states stacked to 100%
    const yB = (p: number) => pB.y + pB.h - (p / 100) * pB.h
    let base = new Array(n).fill(0) as number[]
    for (const st of STATES) {
      const vals = h.states[st.k]
      const top = base.map((b, i) => b + (vals[i] ?? 0))
      g.beginPath()
      for (let i = 0; i < n; i++) (i ? g.lineTo : g.moveTo).call(g, x(i), yB(top[i]))
      for (let i = n - 1; i >= 0; i--) g.lineTo(x(i), yB(base[i]))
      g.closePath(); g.fillStyle = st.col; g.fill()
      base = top
    }
    g.setLineDash([3, 3]); g.strokeStyle = '#ffffff55'; g.beginPath(); g.moveTo(LW, yB(50)); g.lineTo(w - R, yB(50)); g.stroke(); g.setLineDash([])
    label('Breadth', pB.y, '% of liquid names by state')

    // C: % at 52-week highs (up) vs lows (down)
    const hm = Math.max(5, ...h.states.hi.map((v) => v ?? 0), ...h.states.lo.map((v) => v ?? 0))
    const mid = pC.y + pC.h / 2
    for (let i = 0; i < n; i++) {
      const a = h.states.hi[i] ?? 0, b = h.states.lo[i] ?? 0
      g.fillStyle = '#26a69a'; g.fillRect(LW + i * cw, mid - (a / hm) * (pC.h / 2), Math.max(1, cw), (a / hm) * (pC.h / 2))
      g.fillStyle = '#ef5350'; g.fillRect(LW + i * cw, mid, Math.max(1, cw), (b / hm) * (pC.h / 2))
    }
    g.strokeStyle = '#ffffff22'; g.beginPath(); g.moveTo(LW, mid); g.lineTo(w - R, mid); g.stroke()
    label('Highs / lows', pC.y, '% at a 52-week high / low')

    // D: sector strip in the chosen measure
    secs.forEach((row, r) => {
      const y = pD.y + r * SRH
      for (let i = 0; i < n; i++) { g.fillStyle = cell(m, row[m][i]); g.fillRect(LW + i * cw, y, Math.ceil(cw) + 0.3, SRH - 1) }
      g.fillStyle = '#a9b0bc'; g.font = `${Math.min(10.5, SRH)}px ui-sans-serif, system-ui`; g.textBaseline = 'middle'
      g.fillText(t(row.name), 2, y + SRH / 2, LW - 6)
    })
    g.textBaseline = 'alphabetic'

    // picked week
    g.strokeStyle = '#e8a33d'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x(sel), pA.y); g.lineTo(x(sel), pD.y + pD.h); g.stroke()
    const v = h.vni[sel]
    if (v != null) { g.fillStyle = '#e8a33d'; g.beginPath(); g.arc(x(sel), yA(v), 3.5, 0, 7); g.fill() }
  }, [h, m, sel, w, H]) // eslint-disable-line react-hooks/exhaustive-deps

  const at = (e: React.MouseEvent) => {
    const r = cv.current!.getBoundingClientRect()
    const px = e.clientX - r.left
    return { i: Math.max(0, Math.min(n - 1, Math.floor((px - LW) / cw))), x: px, y: e.clientY - r.top, inside: px >= LW }
  }
  const hi = hov?.i
  return (
    <div ref={box} className='relative h-full min-h-[420px] w-full' onMouseLeave={() => setHov(null)}>
      <canvas ref={cv} style={{ width: w, height: H }} className='absolute inset-0 cursor-crosshair'
        onMouseDown={(e) => { const a = at(e); if (a.inside) setSel(a.i) }}
        onMouseMove={(e) => { const a = at(e); setHov(a.inside ? a : null); if (a.inside && e.buttons === 1) setSel(a.i) }} />
      {hov && hi != null && <div className='pointer-events-none absolute top-1 bottom-4 w-px bg-white/30' style={{ left: x(hi) }} />}
      {hov && hi != null && (
        <div className='pointer-events-none absolute z-10 w-[210px] rounded border border-desk-rule bg-desk-panel/95 px-2 py-1 text-[10.5px] shadow-lg'
          style={{ left: Math.min(hov.x + 14, w - 220), top: Math.min(hov.y + 10, H - 170) }}>
          <div className='flex font-semibold text-ink'>{h.weeks[hi]}<span className='ml-auto font-mono text-[#8fb4ff]'>{h.vni[hi]?.toFixed(0) ?? '—'}</span></div>
          {STATES.slice().reverse().map((s) => (
            <div key={s.k} className='flex items-center gap-1'><span className='h-2 w-2 rounded-sm' style={{ background: s.col }} /><span className='text-ink-3'>{t(s.name)}</span>
              <span className='ml-auto font-mono'>{h.states[s.k][hi]?.toFixed(0) ?? '—'}%</span></div>
          ))}
          <div className='flex'><span className='text-ink-3'>{t('at highs / lows')}</span><span className='ml-auto font-mono'><span className='text-[#26a69a]'>{h.states.hi[hi]?.toFixed(1)}</span> / <span className='text-[#ef5350]'>{h.states.lo[hi]?.toFixed(1)}</span>%</span></div>
          <div className='flex'><span className='text-ink-3'>{t('liquid names')}</span><span className='ml-auto font-mono'>{h.rows[0].n[hi] ?? '—'}</span></div>
        </div>
      )}
    </div>
  )
}

function StackBar({ h, i }: { h: Hist; i: number }) {
  return (
    <div className='flex h-3 w-full overflow-hidden rounded-sm'>
      {STATES.map((s) => <div key={s.k} title={`${t(s.name)} ${h.states[s.k][i]?.toFixed(0)}%`} style={{ width: `${h.states[s.k][i] ?? 0}%`, background: s.col }} />)}
    </div>
  )
}

/** The picked week next to this week: the index, the breadth stack, what came after, and each sector then → now. */
function ThenNow({ h, m, sel, setSel }: { h: Hist; m: Metric; sel: number; setSel: (i: number) => void }) {
  const n = h.weeks.length, now = n - 1
  const after = (k: number) => (sel + k <= now ? ret(h.vni[sel], h.vni[sel + k]) : null)
  const rows = h.rows.slice(1).map((r) => ({ name: r.name, then: r[m][sel], now: r[m][now] })).sort((a, b) => (b.now ?? -1e9) - (a.now ?? -1e9))
  const isPct = m === 'a50' || m === 'a200'
  const all = rows.flatMap((r) => [r.then, r.now]).filter((v): v is number => v != null)
  const lo = isPct ? 0 : Math.min(0, ...all), hi = isPct ? 100 : Math.max(0, ...all)
  const X = (v: number) => ((v - lo) / Math.max(1e-9, hi - lo)) * 100
  return (
    <div className='flex h-full min-h-0 flex-col gap-2 overflow-auto text-[11px]'>
      <div className='grid grid-cols-[74px_1fr_1fr] items-baseline gap-x-2 gap-y-1'>
        <span />
        <span className='font-mono text-[#e8a33d]'>{t('then')} {h.weeks[sel]}</span>
        <span className='font-mono text-ink'>{t('now')} {h.weeks[now]}</span>
        <span className='text-ink-3'>VNINDEX</span>
        <span className='font-mono'>{h.vni[sel]?.toFixed(0)}</span>
        <span className='font-mono'>{h.vni[now]?.toFixed(0)} <span className='text-ink-3'>({fp(ret(h.vni[sel], h.vni[now]), 0)})</span></span>
        <span className='text-ink-3'>{t('breadth')}</span><StackBar h={h} i={sel} /><StackBar h={h} i={now} />
        <span className='text-ink-3'>{t('above both')}</span>
        <span className='font-mono'>{h.states.s_both[sel]?.toFixed(0)}%</span><span className='font-mono'>{h.states.s_both[now]?.toFixed(0)}%</span>
        <span className='text-ink-3'>{t('below both')}</span>
        <span className='font-mono'>{h.states.s_none[sel]?.toFixed(0)}%</span><span className='font-mono'>{h.states.s_none[now]?.toFixed(0)}%</span>
      </div>
      <div className='rounded border border-desk-rule/60 px-2 py-1'>
        <div className='text-ink-3'>{t('VNINDEX after the picked week')}</div>
        <div className='flex gap-4 font-mono'>
          {([['1m', 4], ['3m', 13], ['6m', 26], ['1y', 52]] as [string, number][]).map(([k, w]) => (
            <span key={k}><span className='text-ink-3'>{k}</span> <span style={{ color: after(w) == null ? undefined : after(w)! >= 0 ? '#26a69a' : '#ef5350' }}>{fp(after(w), 0)}</span></span>
          ))}
        </div>
      </div>
      <div>
        <div className='mb-0.5 flex items-baseline'><span className='text-ink-3'>{t('Sectors')}, {t(MNAME[m])}</span>
          <span className='ml-auto flex items-center gap-2 text-[10px] text-ink-3'><span className='inline-block h-2 w-2 rounded-full border border-[#e8a33d]' />{t('then')}<span className='inline-block h-2 w-2 rounded-full bg-ink' />{t('now')}</span></div>
        {rows.map((r) => (
          <div key={r.name} className='flex items-center gap-1.5 py-[1px]'>
            <span className='w-[118px] flex-none truncate text-ink-2' title={t(r.name)}>{t(r.name)}</span>
            <div className='relative h-2.5 flex-1 rounded-sm bg-[#1a1e26]'>
              {isPct && <div className='absolute inset-y-0 w-px bg-white/20' style={{ left: '50%' }} />}
              {!isPct && lo < 0 && <div className='absolute inset-y-0 w-px bg-white/20' style={{ left: `${X(0)}%` }} />}
              {r.then != null && r.now != null && <div className='absolute top-1/2 h-px -translate-y-1/2' style={{ left: `${Math.min(X(r.then), X(r.now))}%`, width: `${Math.abs(X(r.now) - X(r.then))}%`, background: '#ffffff40' }} />}
              {r.then != null && <div className='absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#e8a33d]' style={{ left: `${X(r.then)}%` }} />}
              {r.now != null && <div className='absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full' style={{ left: `${X(r.now)}%`, background: cell(m, r.now) === '#1a1e26' ? '#c9ced8' : cell(m, r.now), boxShadow: '0 0 0 1px #0008' }} />}
            </div>
            <span className='w-[64px] flex-none text-right font-mono text-[10px]'><span className='text-[#e8a33d]'>{fmt(m, r.then)}</span> → {fmt(m, r.now)}</span>
          </div>
        ))}
      </div>
      <div>
        <div className='text-ink-3'>{t('Closest past weeks (sector breadth like now)')}</div>
        <div className='mt-0.5 flex flex-col gap-0.5'>
          {h.analogues.map((a) => {
            const i = h.weeks.indexOf(a.date)
            return (
              <button key={a.date} onClick={() => i >= 0 && setSel(i)} title={`${t('distance')} ${a.dist}`}
                className={cn('flex gap-2 rounded border px-1.5 py-0.5 text-left font-mono text-[10.5px]', i === sel ? 'border-[#e8a33d] text-ink' : 'border-desk-rule/60 text-ink-2 hover:border-ink-3')}>
                <span>{a.date}</span>
                {([['3m', a.vni_3m], ['6m', a.vni_6m]] as [string, number | null][]).map(([k, v]) => <span key={k}><span className='text-ink-3'>{k}</span> <span style={{ color: heat(v, 0.15) }}>{fp(v, 0)}</span></span>)}
              </button>
            )
          })}
        </div>
        <div className='mt-0.5 text-[10px] text-ink-3'>{t('context, not a forecast')}</div>
      </div>
    </div>
  )
}

export function BreadthHistory({ size, modeToggle }: { size: WidgetProps['size']; modeToggle: ReactNode }) {
  const q = useBreadthHistory()
  const h = q.data
  const [m, setM] = useState<Metric>('a50')
  const [sel, setSel] = useState<number | null>(null)
  const head = (
    <>
      {modeToggle}
      <span className='text-[10.5px] text-ink-3'>{t('sectors by')}</span>
      <Toggle v={m} set={setM} opts={['a50', 'a200', 'r4', 'hl'] as Metric[]} label={(x) => MNAME[x]} />
    </>
  )
  if (!h || !h.vni) return <Frame title='Heatmap' size={size} src='scripts/breadth_calc.py' head={head}>{q.isLoading ? <Loading what='breadth history' /> : <Failed what='breadth history' error={q.error ?? new Error('old data shape: reload')} />}</Frame>
  const n = h.weeks.length
  const si = sel ?? Math.max(0, h.weeks.indexOf(h.analogues[0]?.date ?? '') >= 0 ? h.weeks.indexOf(h.analogues[0].date) : n - 53)
  const mkt = h.rows[0]
  return (
    <Frame title='Heatmap' size={size} src='scripts/breadth_calc.py · long HOSE panel + price cache (survivors only)' asOf={h.as_of} head={head}>
      <div className='flex h-full min-h-0 flex-col gap-1 p-2 text-[11px]'>
        <div className='flex flex-wrap items-baseline gap-x-4 gap-y-0.5'>
          <span className='text-ink-2'>{t('This week')}: VNINDEX <b className='font-mono text-[#8fb4ff]'>{h.vni[n - 1]?.toFixed(0)}</b>,{' '}
            <b className='font-mono' style={{ color: STATES[3].col }}>{h.states.s_none[n - 1]?.toFixed(0)}%</b> {t('of liquid names below both averages')}</span>
          {(['a50', 'a200', 'hl'] as Metric[]).map((k) => (
            <span key={k} className='text-ink-3'>{t(MNAME[k])} <span className='font-mono text-ink-2'>{fmt(k, mkt[k][n - 1])}</span> <span className='font-mono' title={t('rank against every earlier week')}>{pp(mkt.pct[k])}</span></span>
          ))}
          <span className='ml-auto flex items-center gap-2 text-[10px] text-ink-3'>
            {STATES.map((s) => <span key={s.k} className='flex items-center gap-1'><span className='h-2 w-2 rounded-sm' style={{ background: s.col }} />{t(s.name)}</span>)}
          </span>
        </div>
        <div className='flex min-h-0 flex-1 gap-3'>
          <div className='min-h-0 min-w-0 flex-1'><Timeline h={h} m={m} sel={si} setSel={setSel} /></div>
          <div className='w-[330px] flex-none border-l border-desk-rule pl-3'><ThenNow h={h} m={m} sel={si} setSel={setSel} /></div>
        </div>
        <div className='truncate font-mono text-[10px] text-ink-3' title={h.rule}>{h.rule}</div>
      </div>
    </Frame>
  )
}
