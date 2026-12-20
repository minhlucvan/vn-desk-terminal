// Overlay 5, heat × shock. The operator's idea (2026-12-20, inbox Q-20261220-07): how hot the market is decides how an
// outside shock lands. Hot: a small first drop, then a long fall. Cold: a sharp drop, then a rebound. Market mode: the
// thermometer's parts by month since 2007 (point-in-time percentiles), the shock months, and what VNINDEX did after
// each shock when it came hot vs cold. Stock mode: today's heat across the liquid universe, one stock's heat history
// and its own record around the shocks, and whether hot stocks fared worse than cold ones. GET /api/heat,
// /api/heat/stock/SYM (server/scripts/heat_calc.py over the desk's caches). EXPLORATORY: not pre-registered, context only.
import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Envelope } from '@/data/api'
import { t, useLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { Headline, LayerFrame, Stat, TipCard, pc, type Tip } from './kit'

type Part = { key: string; col: string; sign: number; name: string; what: string; in_heat3: boolean }
export type Shock = { key: string; col: string; op: string; line: number; name: string; what: string }
type Month = { m: string; vni: number | null; heat: number | null; heat3: number | null; pct: Record<string, number | null>; raw: Record<string, number | null>; shocks: string[] }
type Episode = { shock: string; m: string; value: number | null; heat_before: number | null; heat_full_before: number | null; state: 'hot' | 'cold' | null; during: number | null; after: number | null; path: (number | null)[] }
type Summ = { n: number; n_after: number; during: number | null; after: number | null; fell10: number | null; path: (number | null)[] }
export type StockRow = { sym: string; sector: string; heat: number; mom: number; stretch: number; crowd: number; dd: number; adv_bn: number; d20: number; p: Record<string, number>
  fam?: Record<string, number | null>; accel?: number | null; fp60?: number; ceil20?: number
  V?: { v: number | null; pb_own: number | null; pe_own: number | null; bank: boolean }
  F?: { f: number | null; foreign_share: number | null; room_used: number | null; locks2y: number | null; margin_list: string }
  ctx?: { news14: number; filings14: number; f20: number | null; f60: number | null } }
type SplitRow = { hot_after: number | null; cold_after: number | null; hot_during: number | null; cold_during: number | null; episodes: { m: string; n_stocks: number; hot_after: number | null; cold_after: number | null; hot_during: number | null; cold_during: number | null }[] }
export type HeatData = {
  months: Month[]; parts: Part[]; shocks: Shock[]; episodes: Episode[]; split: Record<string, { hot: Summ; cold: Summ }>
  baseline: { months: number; after: number | null; fell10: number | null; path: (number | null)[] }; lag: number; after: number
  lev_as_of: string | null; rules: Record<string, string>
  stocks: { rows: StockRow[]; as_of?: string; rule?: string; feed_from?: string; framework?: string; families?: { key: string; name: string; what: string; evidence?: string }[] }
  stock_split: Record<string, SplitRow> & { baseline_spread?: number | null; from?: string; to?: string; rule?: string; error?: string }
  stock_impact?: StockImpact
}
type StockHist = { sym: string; sector: string; error?: string; rule: string
  months: { m: string; close: number | null; xs: number | null; own: number | null; fam?: Record<string, number | null>; V?: number | null; pct: Record<string, number | null>; raw: Record<string, number | null> }[]
  episodes: { shock: string; m: string; xs_before: number | null; own_before: number | null; during: number | null; after: number | null }[]
  impact?: { shock: string; d0: string; h: number | null; dd60: number | null; d20: number | null; rec: boolean | null }[] }
export type ImpactType = { name: string; n: number; ic_dd60?: number; t_dd60?: number | null; halves_dd60?: (number | null)[]; ic_d20?: number; t_d20?: number | null; ic_rec?: number; t_rec?: number | null
  hot_dd60?: number | null; mid_dd60?: number | null; cold_dd60?: number | null; hot_d20?: number | null; mid_d20?: number | null; cold_d20?: number | null; hot_rec?: number | null; mid_rec?: number | null; cold_rec?: number | null }
export type StockImpact = { types: Record<string, ImpactType>; order: string[]; rule: string; gaps: string[] }
export const NEEDLE: Record<string, string> = { dxy: '$ DXY', eem: 'E EEM', spx: 'S S&P', chn: 'C China', vni: 'V VNINDEX fall', fwave: 'F foreign wave', all: 'all needles' }
/** The framework's bar for one shock type: IC < 0, t <= -2, the same sign in both halves, >= 8 events. */
export const meetsBar = (x?: ImpactType) => !!x && (x.ic_dd60 ?? 0) < 0 && (x.t_dd60 ?? 0) <= -2 && x.n >= 8 && (x.halves_dd60 ?? []).every((h) => h != null && h < 0)

export const HOT = '#ef5350', COLD = '#4c8dff', BASE = '#8b919c'
export const SHOCK_GLYPH: Record<string, string> = { dxy: '$', eem: 'E', spx: 'S', chn: 'C' }
// Earlier desk studies the operator lined up against the idea (2026-12-20); findings as their own studies state them.
const EVIDENCE: [string, string, string][] = [
  ['invest crowd', 'punished names bought with the crowd away beat crowd-in by +4.5 pts over 6m (t 1.8, a lean)', 'yes'],
  ['invest holders', 'foreign selling waves hit the most foreign-held names hardest, no rebound (t −2.8, 2019+)', 'yes'],
  ['rumour rules', 'a footprint before a catalyst: sell the news (approved, running)', 'yes'],
  ['risk stocks', 'volatility and beta are risk; illiquid and room-used names are washouts', 'partly'],
  ['crowd (sell)', 'names at highs with the crowd in kept rising: hot alone is not a sell', 'against'],
  ['risk radar', 'moving risk keeps moving (t −3.6); still = priced', 'yes'],
]
const STOCK_PARTS: [string, string, string][] = [
  ['Crowd', '20 / 250-session traded value; flowstory stage', 'on page'],
  ['Momentum', '12m return, stretch vs 200d, from the high', 'on page'],
  ['Holders', 'foreign / ETF share, fund clusters (invest holders who)', 'not yet'],
  ['Leverage', 'on the margin list, margin used per name', 'gap'],
  ['Valuation', 'PE, PB vs its own 5 years (invest stock)', 'not yet'],
  ['Footprint', 'rumour footprint, recap flags', 'not yet'],
]
const SRC = 'scripts/heat_calc.py: macro_matrix · house_legs.margin_quarterly · long HOSE panel · price cache'

/** Cold → neutral → hot: blue, slate, amber, red. */
export function heatColor(p: number | null | undefined): string {
  if (p == null || Number.isNaN(p)) return '#22262e'
  const stops: [number, number[]][] = [[0, [43, 108, 214]], [0.3, [64, 110, 170]], [0.5, [58, 63, 74]], [0.75, [232, 163, 61]], [1, [239, 83, 80]]]
  const x = Math.max(0, Math.min(1, p))
  let i = 0
  while (i < stops.length - 2 && x > stops[i + 1][0]) i++
  const [a, ca] = stops[i], [b, cb] = stops[i + 1]
  const k = (x - a) / (b - a)
  const c = ca.map((v, j) => Math.round(v + (cb[j] - v) * k))
  return `rgb(${c[0]},${c[1]},${c[2]})`
}
export const FAM_HIST: [string, string][] = [['price', 'A price'], ['crowd', 'B money'], ['footprint', 'C footprints']]
/** Foreign net buying share of traded value: selling red, buying green (context, not heat). */
export function flowColor(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return '#22262e'
  const k = Math.min(1, Math.abs(v) / 0.15)
  const a = [40, 44, 52], b = v >= 0 ? [38, 166, 154] : [239, 83, 80]
  const c = a.map((x, i) => Math.round(x + (b[i] - x) * k))
  return `rgb(${c[0]},${c[1]},${c[2]})`
}
export const pp = (p: number | null | undefined) => (p == null ? '–' : `p${Math.round(p * 100)}`)
export const word = (p: number | null | undefined) => (p == null ? '–' : p >= 0.8 ? 'very hot' : p >= 0.5 ? 'warm' : p >= 0.2 ? 'cool' : 'cold')

export function useHeat() {
  const q = useQuery({
    queryKey: ['heat'],
    queryFn: async () => { const r = await fetch('/api/heat'); if (!r.ok) throw new Error('heat unavailable'); return (await r.json()) as Envelope<HeatData> },
    staleTime: 600_000,
  })
  return { ...q, data: q.data?.data }
}
export function useStockHeat(sym: string | null) {
  const q = useQuery({
    queryKey: ['heat-stock', sym],
    enabled: !!sym,
    queryFn: async () => { const r = await fetch(`/api/heat/stock/${sym}`); if (!r.ok) throw new Error('stock heat unavailable'); return (await r.json()) as Envelope<StockHist> },
    staleTime: 600_000,
  })
  return { ...q, data: q.data?.data }
}

/** Size of an element, re-observed whenever the element mounts (a callback ref that also keeps `.current`), so a
 * panel that first renders a loading state still measures its chart once the chart appears. */
function useSize<T extends HTMLElement>(min = { w: 320, h: 200 }) {
  const [el, setEl] = useState<T | null>(null)
  const ref = useMemo(() => {
    const f = ((node: T | null) => { f.current = node; setEl(node) }) as ((node: T | null) => void) & { current: T | null }
    f.current = null
    return f
  }, [])
  const [sz, setSz] = useState({ w: 700, h: 400 })
  useEffect(() => {
    if (!el) return
    const ro = new ResizeObserver(() => setSz({ w: Math.max(min.w, el.clientWidth), h: Math.max(min.h, el.clientHeight) }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [el]) // eslint-disable-line react-hooks/exhaustive-deps
  return [ref, sz] as const
}

/** `title`: shown outside MAP (MKT HEAT) with a plain header, no MAP layer switcher. */
export function HeatShock({ title }: { title?: string } = {}) {
  useLang()
  const h = useHeat()
  const [mode, setMode] = useState<'market' | 'stocks'>('market')
  const right = (
    <span className='flex overflow-hidden rounded border border-desk-rule'>
      {(['market', 'stocks'] as const).map((m) => <button key={m} className={cn('px-2', mode === m ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink')} onClick={() => setMode(m)}>{t(m === 'market' ? 'Market' : 'Stocks')}</button>)}
    </span>
  )
  const d = h.data
  return (
    <LayerFrame at='HEAT' title={title} right={right} src={SRC} asOf={mode === 'market' ? d?.months.at(-1)?.m : d?.stocks.as_of}
      foot={<span className='text-[#e8a33d]'>{t('exploratory: not pre-registered (inbox Q-20261220-07), context only')}</span>}>
      {h.isLoading && <div className='grid h-full place-items-center text-[12px] text-ink-3'>{t('measuring the heat …')}</div>}
      {h.error && <div className='grid h-full place-items-center text-[12px] text-[#ef5350]'>{String(h.error)}</div>}
      {d && (mode === 'market' ? <MarketHeat d={d} /> : <StockHeat d={d} />)}
    </LayerFrame>
  )
}

// ------------------------------------------------------------------------------------------------ market
function MarketHeat({ d }: { d: HeatData }) {
  const rows = d.months
  const n = rows.length
  const [at, setAt] = useState(n - 1)
  const [playing, setPlaying] = useState(false)
  const [tip, setTip] = useState<Tip | null>(null)
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setAt((i) => { if (i >= n - 1) { setPlaying(false); return i } return i + 1 }), 90)
    return () => clearInterval(id)
  }, [playing, n])
  const first = rows.findIndex((r) => r.heat3 != null)
  const play = () => { if (!playing && at >= n - 1) setAt(Math.max(0, first)); setPlaying((p) => !p) }
  const cur = rows[Math.min(at, n - 1)]
  const now = rows[n - 1]
  const lev = now.pct.lev, cash = now.pct.cash
  const split = d.split.all
  const state = (now.heat3 ?? 0) >= 0.5 ? 'hot' : 'cold'
  const lit = now.shocks.length
  return (
    <div className='grid h-full grid-cols-[250px_minmax(0,1fr)_340px]'>
      {/* thermometer */}
      <div className='flex min-h-0 flex-col border-r border-desk-rule'>
        <div className='border-b border-desk-rule px-3 py-2'>
          <div className='text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-3'>{t('Thermometer')}</div>
          <div className='font-mono text-[15px] text-[#e8a33d]'>{cur.m}</div>
        </div>
        <Thermo m={cur} parts={d.parts} />
      </div>
      {/* timeline */}
      <div className='flex min-h-0 min-w-0 flex-col'>
        <Headline q='How hot is the market, and what does a shock do now?'
          a={<><span style={{ color: heatColor(now.heat3) }}>{t(word(now.heat3))} · {pp(now.heat3)}</span>{lev != null && lev >= 0.8 && <span className='text-[13px] font-normal text-ink-2'> · {t('but leverage is hot')} ({pp(lev)}, {t('customer cash')} {pp(cash)})</span>}</>}
          sub={t(state === 'cold'
            ? 'Cold markets took outside shocks as a sharp drop, then a rebound; the exception to watch is a margin call (S2 leverage unwind).'
            : 'Hot markets took outside shocks as a small first drop, then a long fall: watch the outside needles closely.')}>
          <Stat v={`${lit}/4`} k='shock lines crossed now' color={lit ? '#e8a33d' : undefined} />
          <Stat v={pc(split.hot.after)} k={`hot: 6m after (n ${split.hot.n})`} color={HOT} />
          <Stat v={pc(split.cold.after)} k={`cold: 6m after (n ${split.cold.n})`} color={COLD} />
          <Stat v={pc(d.baseline.after)} k='no shock' color={BASE} />
        </Headline>
        <div className='flex flex-none items-center gap-2 border-b border-desk-rule px-3 py-1 text-[11px]'>
          <button className='rounded bg-desk-chip px-2 text-ink hover:text-white' onClick={play}>{playing ? '❚❚' : '▶'} {t(playing ? 'pause' : 'play')}</button>
          <span className='text-ink-3'>{t('drag across the strips; each cell is a month ranked against the months before it')}</span>
          <span className='ml-auto flex items-center gap-1 text-ink-3'>{t('cold')}<span className='inline-block h-2 w-24 rounded-sm' style={{ background: `linear-gradient(90deg, ${[0, 0.25, 0.5, 0.75, 1].map(heatColor).join(',')})` }} />{t('hot')}</span>
        </div>
        <div className='relative min-h-0 flex-1'>
          <Strips d={d} at={at} setAt={(i) => { setPlaying(false); setAt(i) }} setTip={setTip} />
          <TipCard tip={tip} />
        </div>
      </div>
      {/* outcomes */}
      <aside className='flex min-h-0 flex-col gap-2 overflow-auto border-l border-desk-rule px-3 py-2 text-[11.5px]'>
        <div>
          <b className='text-[12px]'>{t('Same shock, two outcomes')}</b>
          <div className='text-ink-3'>{t('VNINDEX from 3 months before the shock month (0) to 6 months after; median path of the episodes')}</div>
        </div>
        <PathCard title={t('All four shocks')} s={d.split.all} base={d.baseline.path} lag={d.lag} big />
        <div className='grid grid-cols-2 gap-2'>
          {d.shocks.map((s) => <PathCard key={s.key} title={`${SHOCK_GLYPH[s.key]} ${s.name}`} s={d.split[s.key]} base={d.baseline.path} lag={d.lag} on={now.shocks.includes(s.key)} />)}
        </div>
        <ShockTable d={d} />
        <details className='text-ink-2'>
          <summary className='cursor-pointer text-ink-3'>{t('Rules and caveats')}</summary>
          {Object.entries(d.rules).map(([k, v]) => <div key={k} className='pt-0.5'><b className='text-ink'>{k}</b>: {v}</div>)}
          <div className='pt-1'>{t('Two to seven episodes a cell, four shocks tried and the heat chosen after 2018 was seen: chance can make any cell. It needs a frozen protocol, both halves and a forward log before any use.')}</div>
          <div className='pt-1 font-mono text-[10px] text-ink-3'>{t('leverage as of')} {d.lev_as_of ?? '–'}</div>
        </details>
      </aside>
    </div>
  )
}

function Thermo({ m, parts }: { m: Month; parts: Part[] }) {
  const v = m.heat ?? 0
  const H = 230, top = 16
  return (
    <div className='flex min-h-0 flex-1 flex-col overflow-auto'>
      <div className='flex items-end gap-3 px-3 pt-2'>
        <svg width='64' height={H + 50} className='flex-none'>
          <defs>
            <linearGradient id='tube' x1='0' y1='1' x2='0' y2='0'>
              {[0, 0.25, 0.5, 0.75, 1].map((s) => <stop key={s} offset={s} stopColor={heatColor(s)} />)}
            </linearGradient>
            <filter id='tglow'><feGaussianBlur stdDeviation='3' /></filter>
          </defs>
          <rect x='22' y={top} width='20' height={H} rx='10' fill='#1a1e26' stroke='#3a4150' />
          <rect x='26' y={top + 4 + (H - 8) * (1 - v)} width='12' height={(H - 8) * v} rx='6' fill='url(#tube)' style={{ transition: 'all .25s' }} />
          <circle cx='32' cy={top + H + 16} r='17' fill={heatColor(m.heat)} stroke='#3a4150' />
          <circle cx='32' cy={top + H + 16} r='17' fill={heatColor(m.heat)} opacity='0.5' filter='url(#tglow)' />
          {[0, 0.5, 1].map((s) => <text key={s} x='48' y={top + 4 + (H - 8) * (1 - s) + 3} fontSize='9' fill='#666c78'>{Math.round(s * 100)}</text>)}
          <text x='32' y={top + H + 20} fontSize='11' fontWeight='700' textAnchor='middle' fill='#fff'>{m.heat == null ? '–' : Math.round(m.heat * 100)}</text>
        </svg>
        <div className='min-w-0 pb-8 text-[11.5px]'>
          <div className='text-[10px] uppercase tracking-wide text-ink-3'>{t('all parts')}</div>
          <div className='text-[20px] font-semibold' style={{ color: heatColor(m.heat) }}>{pp(m.heat)}</div>
          <div className='pt-1 text-[10px] uppercase tracking-wide text-ink-3'>{t('price · stretch · crowd')}</div>
          <div className='text-[16px] font-semibold' style={{ color: heatColor(m.heat3) }}>{pp(m.heat3)}</div>
          <div className='text-ink-2'>{t(word(m.heat3))}</div>
          {m.shocks.length > 0 && <div className='pt-1 text-[#e8a33d]'>{t('shock lines')}: {m.shocks.map((s) => SHOCK_GLYPH[s]).join(' ')}</div>}
        </div>
      </div>
      <div className='flex flex-col gap-1.5 px-3 py-2'>
        {parts.map((p) => {
          const x = m.pct[p.key]
          return (
            <div key={p.key} title={p.what}>
              <div className='flex items-baseline gap-1 text-[11px]'>
                <span className='text-ink'>{t(p.name)}</span>{p.in_heat3 && <span className='text-[9px] text-ink-3'>●</span>}
                <span className='ml-auto font-mono text-ink-2'>{fmtRaw(p.key, m.raw[p.key])}</span>
                <span className='w-8 text-right font-mono' style={{ color: heatColor(x) }}>{pp(x)}</span>
              </div>
              <div className='relative h-1.5 rounded-full bg-[#1a1e26]'>
                {x != null && <div className='absolute inset-y-0 left-0 rounded-full' style={{ width: `${x * 100}%`, background: heatColor(x), transition: 'width .25s' }} />}
                <div className='absolute inset-y-[-2px] left-1/2 w-px bg-[#3a4150]' />
              </div>
            </div>
          )
        })}
        <div className='pt-1 text-[10px] text-ink-3'>● {t('in the exploratory split’s heat')} · {t('hover a bar for what it measures')}</div>
      </div>
    </div>
  )
}

function fmtRaw(k: string, v: number | null | undefined) {
  if (v == null) return '–'
  if (k === 'crowd' || k === 'cash') return v.toFixed(2)
  return pc(v)
}

function Strips({ d, at, setAt, setTip }: { d: HeatData; at: number; setAt: (i: number) => void; setTip: (t: Tip | null) => void }) {
  const [ref, { w, h }] = useSize<HTMLDivElement>({ w: 400, h: 300 })
  const rows = d.months, n = rows.length
  const L = 104, R = 12
  const x = (i: number) => L + (i / Math.max(1, n - 1)) * (w - L - R)
  const step = (w - L - R) / Math.max(1, n - 1)
  const lanes = [...d.parts.map((p) => ({ key: p.key, name: p.name, get: (r: Month) => r.pct[p.key] })),
    { key: 'heat3', name: 'Heat (3 parts)', get: (r: Month) => r.heat3 }, { key: 'heat', name: 'Heat (all)', get: (r: Month) => r.heat }]
  const laneH = Math.max(11, Math.min(20, (h * 0.5) / lanes.length)), top = 24
  const v0 = top + lanes.length * (laneH + 2) + 30, vH = Math.max(80, h - v0 - 26)
  const vn = rows.map((r) => r.vni).filter((v): v is number => v != null)
  const vMin = Math.min(...vn), vMax = Math.max(...vn)
  const vy = (v: number) => v0 + vH - ((v - vMin) / Math.max(1, vMax - vMin)) * vH
  const seek = (e: React.MouseEvent) => {
    const r = ref.current!.getBoundingClientRect()
    setAt(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left - L) / (w - L - R)) * (n - 1)))))
  }
  const years = useMemo(() => rows.map((r, i) => [r.m, i] as const).filter(([m]) => m.endsWith('-01')), [rows])
  const shockOn = d.episodes
  const px = x(at), cur = rows[at]
  const ttip = (e: React.MouseEvent, tp: Omit<Tip, 'x' | 'y'>) => {
    const r = ref.current!.getBoundingClientRect()
    setTip({ ...tp, x: e.clientX - r.left, y: e.clientY - r.top })
  }
  return (
    <div ref={ref} className='absolute inset-0 cursor-ew-resize select-none' onMouseDown={seek} onMouseMove={(e) => { if (e.buttons === 1) seek(e) }} onMouseLeave={() => setTip(null)}>
      <svg width={w} height={h} className='block'>
        {years.filter(([m]) => +m.slice(0, 4) % 2 === 0).map(([m, i]) => <g key={m}><line x1={x(i)} x2={x(i)} y1={top - 4} y2={h - 18} stroke='#1f2430' /><text x={x(i) + 3} y={h - 6} fontSize='10' fill='#666c78'>{m.slice(0, 4)}</text></g>)}
        {lanes.map((ln, k) => {
          const y = top + k * (laneH + 2) + (k >= d.parts.length ? 6 : 0)
          return (
            <g key={ln.key}>
              <text x='8' y={y + laneH * 0.72} fontSize='10.5' fill={k >= d.parts.length ? '#e6e8ec' : '#8b919c'} fontWeight={k >= d.parts.length ? 600 : 400}>{t(ln.name)}</text>
              {rows.map((r, i) => {
                const v = ln.get(r)
                return <rect key={r.m} x={x(i) - step / 2} y={y} width={step + 0.5} height={laneH} fill={heatColor(v)} opacity={i <= at ? 1 : 0.4}
                  onMouseMove={(e) => ttip(e, { title: `${t(ln.name)} · ${r.m}`, rows: [['percentile', pp(v)], ...(d.parts.find((p) => p.key === ln.key) ? [['value', fmtRaw(ln.key, r.raw[ln.key])] as [string, string]] : [])], src: 'scripts/heat_calc.py', note: d.parts.find((p) => p.key === ln.key)?.what })} />
              })}
            </g>
          )
        })}
        {/* VNINDEX with shock onsets, the marker coloured by the heat 3 months before */}
        <text x='8' y={v0 + 10} fontSize='10.5' fill='#8b919c'>VNINDEX</text>
        <text x='8' y={v0 + 23} fontSize='9.5' fill='#666c78'>{t('shock onsets')}</text>
        <polygon points={`${x(0)},${v0 + vH} ${rows.map((r, i) => (r.vni == null ? '' : `${x(i)},${vy(r.vni)}`)).join(' ')} ${x(n - 1)},${v0 + vH}`} fill='#c9ced8' opacity='0.06' />
        {rows.map((r, i) => r.shocks.length ? <rect key={'s' + r.m} x={x(i) - step / 2} y={v0} width={step + 0.5} height={vH} fill='#e8a33d' opacity={0.025 * r.shocks.length} /> : null)}
        <polyline points={rows.map((r, i) => (r.vni == null ? '' : `${x(i)},${vy(r.vni)}`)).join(' ')} fill='none' stroke='#c9ced8' strokeWidth='1.3' />
        {shockOn.map((e, k) => {
          const i = rows.findIndex((r) => r.m === e.m)
          if (i < 0 || rows[i].vni == null) return null
          const stackY = d.shocks.findIndex((s) => s.key === e.shock)
          const cy = vy(rows[i].vni!) - 14 - stackY * 11
          const col = e.state === 'hot' ? HOT : e.state === 'cold' ? COLD : '#666c78'
          return (
            <g key={k} onMouseMove={(ev) => ttip(ev, { title: `${d.shocks.find((s) => s.key === e.shock)?.name} · ${e.m}`, rows: [['heat 3 months before', `${pp(e.heat_before)} (${e.state ?? 'n/a'})`], ['VNINDEX in the 3 months to the shock', pc(e.during)], ['VNINDEX 6 months after', pc(e.after)]], src: 'scripts/heat_calc.py (episode = first month over the line)' })}>
              <line x1={x(i)} x2={x(i)} y1={cy + 5} y2={vy(rows[i].vni!)} stroke={col} strokeOpacity='0.5' />
              <circle cx={x(i)} cy={cy} r='5.5' fill='#13161b' stroke={col} strokeWidth='1.6' />
              <text x={x(i)} y={cy + 3} fontSize='7.5' fontWeight='700' textAnchor='middle' fill={col}>{SHOCK_GLYPH[e.shock]}</text>
            </g>
          )
        })}
        <line x1={px} x2={px} y1={top - 6} y2={h - 18} stroke='#e8a33d' strokeWidth='1.5' pointerEvents='none' />
        {cur?.vni != null && <circle cx={px} cy={vy(cur.vni)} r='4.5' fill='#e8a33d' stroke='#13161b' strokeWidth='1.5' pointerEvents='none' />}
        <g transform={`translate(${Math.max(L, Math.min(w - R - 170, px - 85))},2)`} pointerEvents='none'>
          <rect width='170' height='17' rx='4' fill='#e8a33d' />
          <text x='85' y='12.5' fontSize='10.5' fontWeight='700' textAnchor='middle' fill='#13161b'>{cur?.m} · {t('heat')} {pp(cur?.heat3)} · VNI {cur?.vni ? Math.round(cur.vni) : '–'}</text>
        </g>
        <text x='8' y={v0 + 44} fontSize='10' fill={HOT}>● {t('hot before')}</text>
        <text x='8' y={v0 + 57} fontSize='10' fill={COLD}>● {t('cold before')}</text>
        {[['$', 'DXY'], ['E', 'EEM'], ['S', 'S&P 500'], ['C', 'China CLI']].map(([g, nm], k) => <text key={g} x='8' y={v0 + 76 + k * 12} fontSize='9.5' fill='#8b919c'><tspan fontWeight='700'>{g}</tspan> {nm}</text>)}
      </svg>
    </div>
  )
}

function PathCard({ title, s, base, lag, big, on }: { title: string; s: { hot: Summ; cold: Summ }; base: (number | null)[]; lag: number; big?: boolean; on?: boolean }) {
  const W = big ? 316 : 152, H = big ? 130 : 86, P = 6
  const all = [...s.hot.path, ...s.cold.path, ...base].filter((v): v is number => v != null)
  const lo = Math.min(-0.1, ...all), hi = Math.max(0.1, ...all)
  const len = Math.max(s.hot.path.length, s.cold.path.length, base.length)
  const x = (j: number) => P + (j / Math.max(1, len - 1)) * (W - 2 * P)
  const y = (v: number) => P + (1 - (v - lo) / (hi - lo)) * (H - 2 * P)
  const ln = (p: (number | null)[]) => p.map((v, j) => (v == null ? '' : `${x(j)},${y(v)}`)).join(' ')
  return (
    <div className={cn('rounded border px-1.5 py-1', on ? 'border-[#e8a33d]/60 bg-[#e8a33d]/5' : 'border-desk-rule')}>
      <div className='flex items-baseline gap-1'>
        <span className={cn('truncate text-ink', big ? 'text-[12px] font-semibold' : 'text-[10.5px]')}>{title}</span>
        {on && <span className='ml-auto flex-none text-[9.5px] text-[#e8a33d]'>{t('lit now')}</span>}
      </div>
      <svg width={W} height={H} className='block'>
        <line x1={P} x2={W - P} y1={y(0)} y2={y(0)} stroke='#3a4150' />
        <line x1={x(lag)} x2={x(lag)} y1={P} y2={H - P} stroke='#e8a33d' strokeOpacity='0.5' strokeDasharray='2 2' />
        <polyline points={ln(base)} fill='none' stroke={BASE} strokeDasharray='3 2' strokeWidth='1' />
        {s.cold.path.length > 0 && <polyline points={ln(s.cold.path)} fill='none' stroke={COLD} strokeWidth={big ? 2.2 : 1.6} />}
        {s.hot.path.length > 0 && <polyline points={ln(s.hot.path)} fill='none' stroke={HOT} strokeWidth={big ? 2.2 : 1.6} />}
        {big && <><text x={x(lag) + 3} y={H - P - 2} fontSize='9' fill='#e8a33d'>{t('shock')}</text><text x={P} y={H - P - 2} fontSize='9' fill='#666c78'>−3m</text><text x={W - P} y={H - P - 2} fontSize='9' fill='#666c78' textAnchor='end'>+6m</text></>}
      </svg>
      <div className='flex gap-2 font-mono text-[10px]'>
        <span style={{ color: HOT }}>{t('hot')} {pc(s.hot.after, 0)} <span className='text-ink-3'>n{s.hot.n}</span></span>
        <span style={{ color: COLD }}>{t('cold')} {pc(s.cold.after, 0)} <span className='text-ink-3'>n{s.cold.n}</span></span>
      </div>
    </div>
  )
}

function ShockTable({ d }: { d: HeatData }) {
  return (
    <table className='w-full text-[10.5px]'>
      <thead className='text-ink-3'>
        <tr><th className='text-left font-normal'>{t('shock')}</th><th className='font-normal'>{t('before')}</th><th className='text-right font-normal'>{t('during')}</th><th className='text-right font-normal'>{t('6m after')}</th><th className='text-right font-normal'>&lt;−10%</th></tr>
      </thead>
      <tbody>
        {d.shocks.map((s) => (['hot', 'cold'] as const).map((st, k) => {
          const x = d.split[s.key][st]
          return (
            <tr key={s.key + st} className={k === 0 ? 'border-t border-desk-rule/60' : ''}>
              <td className='text-ink-2'>{k === 0 ? s.name : ''}</td>
              <td className='text-center' style={{ color: st === 'hot' ? HOT : COLD }}>{t(st)} ({x.n})</td>
              <td className='text-right font-mono'>{pc(x.during)}</td>
              <td className='text-right font-mono' style={{ color: (x.after ?? 0) >= 0 ? '#26a69a' : '#ef5350' }}>{pc(x.after)}</td>
              <td className='text-right font-mono'>{x.fell10 == null ? '–' : `${Math.round(x.fell10 * 100)}%`}</td>
            </tr>
          )
        }))}
        <tr className='border-t border-desk-rule/60 text-ink-2'><td>{t('no shock')}</td><td className='text-center'>{d.baseline.months}m</td><td /><td className='text-right font-mono'>{pc(d.baseline.after)}</td><td className='text-right font-mono'>{d.baseline.fell10 == null ? '–' : `${Math.round(d.baseline.fell10 * 100)}%`}</td></tr>
      </tbody>
    </table>
  )
}

// ------------------------------------------------------------------------------------------------ stocks
function StockHeat({ d }: { d: HeatData }) {
  const rows = d.stocks.rows
  const [sym, setSym] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const [tip, setTip] = useState<Tip | null>(null)
  const sectors = useMemo(() => {
    const g = new Map<string, StockRow[]>()
    rows.forEach((r) => g.set(r.sector, [...(g.get(r.sector) ?? []), r]))
    return [...g.entries()].map(([s, xs]) => ({ s, xs: xs.sort((a, b) => b.heat - a.heat), med: [...xs].sort((a, b) => a.heat - b.heat)[Math.floor(xs.length / 2)].heat }))
      .sort((a, b) => b.med - a.med)
  }, [rows])
  useEffect(() => { if (!sym && rows.length) setSym(rows.some((r) => r.sym === 'HPG') ? 'HPG' : rows[0].sym) }, [rows, sym])
  const hotShare = rows.length ? rows.filter((r) => r.heat >= 0.8).length / rows.length : 0
  const mkt = d.months.at(-1)!
  const ss = d.stock_split
  const pool = (k: 'hot_after' | 'cold_after') => {
    const v = d.shocks.map((s) => ss[s.key]?.[k]).filter((x): x is number => x != null)
    return v.length ? v.sort((a, b) => a - b)[Math.floor(v.length / 2)] : null
  }
  const ref = useRef<HTMLDivElement>(null)
  const tipAt = (e: React.MouseEvent, tp: Omit<Tip, 'x' | 'y'>) => {
    const r = ref.current!.getBoundingClientRect()
    setTip({ ...tp, x: e.clientX - r.left, y: e.clientY - r.top })
  }
  const hit = q ? rows.find((r) => r.sym === q.toUpperCase()) : undefined
  return (
    <div className='grid h-full grid-cols-[minmax(0,1fr)_420px]'>
      <div className='flex min-h-0 flex-col'>
        <Headline q='Which stocks are hot, and which sectors?' a={<>{sectors[0]?.s ?? '–'} <span className='text-[13px] font-normal text-ink-2'>{t('runs hottest')} · {sectors.at(-1)?.s} {t('coldest')}</span></>}
          sub={t('Each tile is a liquid stock coloured by H, its heat ranked against all others today: A price extension, B money attention, C footprints. Price paid (V) and fragility (F) are kept apart, in the hover card and on EQ HEAT. Click a tile for its history.')}>
          <Stat v={`${Math.round(hotShare * 100)}%`} k='stocks above p80' color={HOT} />
          <Stat v={pp(mkt.heat3)} k='market heat' color={heatColor(mkt.heat3)} />
          <Stat v={rows.length} k='liquid names' />
          <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && hit) setSym(hit.sym) }} placeholder={t('find a stock')}
            className='w-24 rounded border border-desk-rule bg-desk-chip px-1.5 py-0.5 font-mono text-[11px] uppercase text-ink outline-none' />
        </Headline>
        <div ref={ref} className='relative min-h-0 flex-1 overflow-auto px-3 py-2' onMouseLeave={() => setTip(null)}>
          <div className='flex flex-col gap-1.5'>
            {sectors.map(({ s, xs, med }) => (
              <div key={s} className='flex items-start gap-2'>
                <div className='w-40 flex-none pt-0.5 text-[11px]'>
                  <div className='truncate text-ink'>{t(s)}</div>
                  <div className='flex items-center gap-1'>
                    <span className='inline-block h-1.5 w-12 rounded-full bg-[#1a1e26]'><span className='block h-full rounded-full' style={{ width: `${med * 100}%`, background: heatColor(med) }} /></span>
                    <span className='font-mono text-[10px] text-ink-3'>{pp(med)} · {xs.length}</span>
                  </div>
                </div>
                <div className='flex min-w-0 flex-wrap gap-[3px]'>
                  {xs.map((r) => (
                    <button key={r.sym} onClick={() => setSym(r.sym)}
                      onMouseMove={(e) => tipAt(e, { title: `${r.sym} · ${r.sector}`, rows: [['H heat (rank)', pp(r.heat)], ['A price / B money / C footprints', `${pp(r.fam?.price)} / ${pp(r.fam?.crowd)} / ${pp(r.fam?.footprint)}`], ['V price paid (own 5y)', pp(r.V?.v)], ['F fragility', `${pp(r.F?.f)} (foreign ${r.F?.foreign_share == null ? '–' : Math.round(r.F.foreign_share * 100) + '%'})`], ['context: news / filings 14d', `${r.ctx?.news14 ?? '–'} / ${r.ctx?.filings14 ?? '–'}`], ['context: foreign net 20d', pc(r.ctx?.f20)], ['traded value', `${r.adv_bn} bn/day`]], src: 'price cache', asOf: d.stocks.as_of })}
                      className={cn('h-6 w-[46px] rounded-sm font-mono text-[10px] font-semibold text-white/90 transition-transform hover:scale-110', sym === r.sym && 'ring-2 ring-[#e8a33d]')}
                      style={{ background: heatColor(r.heat), opacity: 0.55 + 0.45 * Math.min(1, Math.log10(1 + r.adv_bn) / 2) }}>
                      {r.sym}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <TipCard tip={tip} />
        </div>
        <div className='flex-none border-t border-desk-rule px-3 py-1.5 text-[11px]'>
          <b>{t('Hot vs cold stocks around the same shocks')}</b>
          <span className='text-ink-3'> · {t('top vs bottom third by heat 3 months before, median 6m after')} ({ss.from}–{ss.to})</span>
          <div className='mt-1 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10.5px]'>
            {d.shocks.map((s) => ss[s.key] && (
              <span key={s.key}><span className='text-ink-2'>{SHOCK_GLYPH[s.key]} {s.name.split(' ')[0]}</span>{' '}
                <span style={{ color: HOT }}>{pc(ss[s.key].hot_after, 0)}</span> / <span style={{ color: COLD }}>{pc(ss[s.key].cold_after, 0)}</span>
                <span className='text-ink-3'> n{ss[s.key].episodes.length}</span></span>
            ))}
            <span className='text-ink-2'>{t('median over shocks')}: <span style={{ color: HOT }}>{pc(pool('hot_after'), 0)}</span> / <span style={{ color: COLD }}>{pc(pool('cold_after'), 0)}</span></span>
            <span className='text-ink-3'>{t('every month, hot − cold')}: {pc(ss.baseline_spread, 1)}</span>
          </div>
          <div className='text-[10.5px] text-ink-3'>{t('At the stock level the pattern is mixed: hot names normally beat cold ones (momentum), and a shock does not reliably turn that around.')}</div>
          <details className='mt-1'>
            <summary className='cursor-pointer text-[11px] text-ink-2'>{t('What the desk already knows at the stock level, and what is missing')}</summary>
            <div className='grid grid-cols-2 gap-x-4 gap-y-0.5 pt-1 text-[10.5px]'>
              <div>
                <div className='text-ink-3'>{t('Earlier studies that touch heat × shock')}</div>
                {EVIDENCE.map(([cmd, finding, fit]) => <div key={cmd} className='flex gap-1 border-t border-desk-rule/40 py-0.5'><span className='w-28 flex-none font-mono text-ink-2'>{cmd}</span><span className='text-ink'>{t(finding)}</span><span className={cn('ml-auto flex-none', fit === 'yes' ? 'text-[#26a69a]' : fit === 'against' ? 'text-[#ef5350]' : 'text-[#e8a33d]')}>{t(fit)}</span></div>)}
              </div>
              <div>
                <div className='text-ink-3'>{t('Stock thermometer: the parts')}</div>
                {STOCK_PARTS.map(([part, src, on]) => <div key={part} className='flex gap-1 border-t border-desk-rule/40 py-0.5'><span className='w-20 flex-none text-ink'>{t(part)}</span><span className='text-ink-2'>{src}</span><span className={cn('ml-auto flex-none', on === 'on page' ? 'text-[#26a69a]' : on === 'gap' ? 'text-[#ef5350]' : 'text-ink-3')}>{t(on)}</span></div>)}
                <div className='pt-1 text-ink-3'>{t('Shocks come in three kinds that travel differently: market (VNINDEX, foreign selling waves), sector or chain (tariffs, commodities), company (results, inspections, dilution). This page measures only the four outside market shocks.')}</div>
                <div className='pt-1 text-ink-3'>{t('Caveats: the long panel is HOSE names alive today since 2012 (survivorship); stocks hit by one shock move together, so each shock counts once (medians per episode), not once per stock.')}</div>
              </div>
            </div>
          </details>
        </div>
      </div>
      <aside className='flex min-h-0 flex-col border-l border-desk-rule'>
        {sym ? <StockPanel sym={sym} shocks={d.shocks} now={rows.find((r) => r.sym === sym)} /> : null}
      </aside>
    </div>
  )
}

export function StockPanel({ sym, now, tall }: { sym: string; shocks?: Shock[]; now?: StockRow; tall?: boolean }) {
  const s = useStockHeat(sym)
  const [ref, { w }] = useSize<HTMLDivElement>({ w: 300, h: 100 })
  const [hov, setHov] = useState<number | null>(null)
  const d = s.data
  if (s.isLoading) return <div className='grid h-full place-items-center text-[12px] text-ink-3'>{t('loading')} {sym} …</div>
  if (!d || d.error) return <div className='p-3 text-[12px] text-ink-3'>{sym}: {d?.error ?? String(s.error ?? '')}</div>
  const ms = d.months.filter((m) => m.close != null)
  const n = ms.length, L = tall ? 104 : 54, R = 8, H = tall ? 210 : 110
  const x = (i: number) => L + (i / Math.max(1, n - 1)) * (w - L - R)
  const step = (w - L - R) / Math.max(1, n - 1)
  const cs = ms.map((m) => m.close!), lo = Math.min(...cs), hi = Math.max(...cs)
  // strips on top: the combined heat vs the market and vs itself; tall: its families and foreign flow (context)
  const strips: { k: string; label: string; col: (m: (typeof ms)[number]) => string; bold?: boolean }[] = [
    { k: 'x', label: 'vs market', col: (m) => heatColor(m.xs), bold: true },
    { k: 'o', label: 'vs itself', col: (m) => heatColor(m.own), bold: true },
    ...(tall ? [
      ...FAM_HIST.map(([fk, nm]) => ({ k: fk, label: nm, col: (m: (typeof ms)[number]) => heatColor(m.fam?.[fk]) })),
      { k: 'v', label: 'V price paid', col: (m: (typeof ms)[number]) => heatColor(m.V) },
      { k: 's', label: 'F foreign share', col: (m: (typeof ms)[number]) => heatColor(m.raw.foreign_share == null ? null : Math.min(1, m.raw.foreign_share / 0.49)) },
      { k: 'f', label: 'foreign flow (ctx)', col: (m: (typeof ms)[number]) => flowColor(m.raw.f20) },
    ] : []),
  ]
  const SH = tall ? 11 : 12, T = strips.length * (SH + 3) + 14
  const y = (v: number) => T + H - ((Math.log(v) - Math.log(lo)) / Math.max(1e-9, Math.log(hi) - Math.log(lo))) * H
  const cur = hov != null ? ms[hov] : ms[n - 1]
  return (
    <div className='flex min-h-0 flex-1 flex-col overflow-auto px-3 py-2 text-[11.5px]'>
      <div className='flex items-baseline gap-2'>
        <b className='text-[18px] text-ink'>{sym}</b><span className='text-ink-3'>{t(d.sector)}</span>
        {now && <span className='ml-auto text-[15px] font-semibold' style={{ color: heatColor(now.heat) }}>{pp(now.heat)} {t('today')}</span>}
      </div>
      <div ref={ref} className='relative mt-1' onMouseLeave={() => setHov(null)}
        onMouseMove={(e) => { const r = ref.current!.getBoundingClientRect(); setHov(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left - L) / (w - L - R)) * (n - 1))))) }}>
        <svg width={w} height={T + H + 18} className='block'>
          {strips.map((st, k) => {
            const yy = 4 + k * (SH + 3) + (k >= 2 ? 6 : 0)
            return (
              <g key={st.k}>
                <text x='0' y={yy + SH - 2} fontSize={st.bold ? 10 : 9} fill={st.bold ? '#c9ced8' : '#8b919c'}>{t(st.label)}</text>
                {ms.map((m, i) => <rect key={st.k + m.m} x={x(i) - step / 2} y={yy} width={step + 0.4} height={SH} fill={st.col(m)} />)}
              </g>
            )
          })}
          <polyline points={ms.map((m, i) => `${x(i)},${y(m.close!)}`).join(' ')} fill='none' stroke='#c9ced8' strokeWidth='1.3' />
          {d.episodes.map((e, k) => {
            const i = ms.findIndex((m) => m.m === e.m)
            if (i < 0) return null
            const col = e.xs_before == null ? '#666c78' : e.xs_before >= 2 / 3 ? HOT : e.xs_before <= 1 / 3 ? COLD : '#8b919c'
            return <g key={k}><circle cx={x(i)} cy={y(ms[i].close!)} r='4.5' fill='#13161b' stroke={col} strokeWidth='1.5' /><text x={x(i)} y={y(ms[i].close!) + 2.6} fontSize='6.5' textAnchor='middle' fill={col} fontWeight='700'>{SHOCK_GLYPH[e.shock]}</text></g>
          })}
          {ms.filter((m) => m.m.endsWith('-01') && +m.m.slice(0, 4) % 3 === 0).map((m) => { const i = ms.indexOf(m); return <text key={m.m} x={x(i)} y={T + H + 14} fontSize='9.5' fill='#666c78' textAnchor='middle'>{m.m.slice(0, 4)}</text> })}
          {hov != null && <line x1={x(hov)} x2={x(hov)} y1='2' y2={T + H} stroke='#e8a33d' />}
        </svg>
      </div>
      <div className='grid grid-cols-4 gap-1 border-y border-desk-rule py-1 text-center'>
        <div><div className='font-mono text-[#e8a33d]'>{cur.m}</div><div className='text-[9.5px] text-ink-3'>{t('month')}</div></div>
        <div><div style={{ color: heatColor(cur.xs) }}>{pp(cur.xs)}</div><div className='text-[9.5px] text-ink-3'>{t('vs market')}</div></div>
        <div><div style={{ color: heatColor(cur.own) }}>{pp(cur.own)}</div><div className='text-[9.5px] text-ink-3'>{t('vs itself')}</div></div>
        <div><div className='font-mono'>{pc(cur.raw.mom)}</div><div className='text-[9.5px] text-ink-3'>{t('12m return')}</div></div>
      </div>
      <b className='pt-2 text-[12px]'>{t('This stock when a needle came')}</b>
      <div className='text-[10.5px] text-ink-3'>{t('its heat H at the month end before, then vs VNINDEX: the worst drop in 60 sessions, the first 20 sessions, and whether it was back by session 120')}</div>
      <table className='mt-1 w-full text-[10.5px]'>
        <thead className='text-ink-3'><tr><th className='text-left font-normal'>{t('needle')}</th><th className='text-left font-normal'>{t('day 0')}</th><th className='font-normal'>H</th><th className='text-right font-normal'>{t('max drop 60s')}</th><th className='text-right font-normal'>{t('20s')}</th><th className='text-right font-normal'>{t('back by 120s')}</th></tr></thead>
        <tbody>
          {(d.impact ?? []).slice().reverse().map((e, k) => (
            <tr key={k} className='border-t border-desk-rule/40'>
              <td className='text-ink-2'>{t(NEEDLE[e.shock] ?? e.shock)}</td>
              <td className='font-mono text-ink-3'>{e.d0}</td>
              <td className='text-center font-mono' style={{ color: heatColor(e.h) }}>{pp(e.h)}</td>
              <td className='text-right font-mono' style={{ color: e.dd60 == null ? undefined : e.dd60 <= -0.15 ? '#ef5350' : e.dd60 <= -0.07 ? '#e8a33d' : undefined }}>{pc(e.dd60)}</td>
              <td className='text-right font-mono'>{pc(e.d20)}</td>
              <td className='text-right'>{e.rec == null ? '–' : e.rec ? <span className='text-[#26a69a]'>{t('yes')}</span> : <span className='text-[#ef5350]'>{t('no')}</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className='pt-2 font-mono text-[10px] text-ink-3'>{d.rule}</div>
    </div>
  )
}
