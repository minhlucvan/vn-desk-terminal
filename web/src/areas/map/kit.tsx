// Shared pieces of the money-flow map (MAP area): the layer switcher, link-state colours, the hover card that carries
// every number's source and as-of date, and the /api/flowmap-history hook. Read-only; no order control.
import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import type { Envelope } from '@/data/api'
import { t, useLang } from '@/lib/i18n'

export const LAYERS: [string, string][] = [
  ['RIVER', 'Money river'],
  ['GLOBE', 'Trade map'],
  ['CITY', 'Market city'],
  ['CLOCK', 'Cycle clock'],
  ['HEAT', 'Heat × shock'],
  ['RADAR', 'Risk radar'],
]

/** Zoom bar: the layers of the map, the current one lit. */
export function LayerBar({ at, right }: { at: string; right?: ReactNode }) {
  useLang()
  return (
    <div className='flex min-w-0 flex-1 items-center gap-1 text-[11.5px]'>
      {LAYERS.map(([code, name], i) => code === at ? (
        <b key={code} className='flex-none px-1 text-[12.5px] text-ink'><span className='font-mono text-[10px] font-normal text-ink-3'>{i + 1}/{LAYERS.length}</span> {t(name)}</b>
      ) : (
        <Link key={code} to='/$area/$fn' params={{ area: 'MAP', fn: code }} title={t(name)}
          className='flex-none rounded px-1 font-mono text-[10px] text-ink-3 hover:text-ink'>{i + 1}</Link>
      ))}
      {right && <span className='ml-auto flex items-center gap-2'>{right}</span>}
    </div>
  )
}

// Link states as `invest liquidity system` names them (flowing / leaking / stuck), plus the unknown case.
export const STATE_COLOR: Record<string, string> = {
  flowing: '#26a69a',
  leaking: '#e8a33d',
  stuck: '#ef5350',
  unknown: '#666c78',
}
export const stateColor = (s?: string | null) => STATE_COLOR[(s ?? 'unknown').split(' ')[0]] ?? (s?.includes('below') ? STATE_COLOR.stuck : s?.includes('above') ? STATE_COLOR.flowing : STATE_COLOR.unknown)

/** Diverging colour for a return (−r..+r → red..grey..green). */
export function retColor(v: number | null | undefined, r = 0.1): string {
  if (v == null || Number.isNaN(v)) return '#3a3f4a'
  const x = Math.max(-1, Math.min(1, v / r))
  const a = [58, 63, 74]
  const b = x >= 0 ? [38, 166, 154] : [239, 83, 80]
  const k = Math.abs(x)
  const c = a.map((ai, i) => Math.round(ai + (b[i] - ai) * k))
  return `rgb(${c[0]},${c[1]},${c[2]})`
}

export const sg = (v: number | null | undefined, d = 1) => (v == null ? '–' : `${v > 0 ? '+' : ''}${v.toFixed(d)}`)
export const pc = (v: number | null | undefined, d = 1) => (v == null ? '–' : `${v > 0 ? '+' : ''}${(v * 100).toFixed(d)}%`)

/** A hover card: a title, rows of [label, value], and the source with its as-of date. */
export type Tip = { x: number; y: number; title: string; rows: [string, string][]; src: string; asOf?: string; note?: string }
export function TipCard({ tip }: { tip: Tip | null }) {
  useLang()
  if (!tip) return null
  return (
    <div className='pointer-events-none absolute z-20 max-w-[340px] rounded border border-desk-rule bg-desk-chip/95 px-2.5 py-1.5 text-[11px] shadow-lg'
      style={{ left: tip.x + 14, top: tip.y + 10 }}>
      <div className='font-semibold text-ink'>{tip.title}</div>
      {tip.rows.map(([k, v], i) => (
        <div key={i} className='flex gap-3'><span className='text-ink-3'>{k}</span><span className='ml-auto text-right text-ink'>{v}</span></div>
      ))}
      {tip.note && <div className='pt-0.5 text-ink-2'>{tip.note}</div>}
      <div className='mt-1 border-t border-desk-rule pt-0.5 font-mono text-[10px] text-ink-3'>{tip.src}{tip.asOf ? ` · ${t('as of')} ${tip.asOf}` : ''}</div>
    </div>
  )
}

export type HistRow = {
  m: string
  clock?: string | null
  cli_CHN_3m?: number | null
  cli_G20_3m?: number | null
  cli_USA_3m?: number | null
  refi?: number | null
  turnover?: number | null
  usdvnd_6m?: number | null
  dxy_3m?: number | null
  eem_6m?: number | null
  us_3m?: number | null
  trend?: number | null
  score?: number | null
  vni?: number | null
  drawdown?: number | null
  breadth?: number | null
  oil_6m?: number | null
  copper_6m?: number | null
  vn_policy?: number | null
}
export type QStat = { months: number; episodes: number; '3m': number; '6m': number; '12m': number; '6m_up': number; '6m_t': number }
export type FlowHist = {
  months: HistRow[]
  clock_stats: Record<string, QStat>
  baskets: Record<string, Record<string, number>>
  basket_members: Record<string, string[]>
  world_as_of?: string
}

/** The desk's monthly macro matrix since 2007 + the world-trade quadrant record (GET /api/flowmap-history). */
export function useFlowHistory() {
  const q = useQuery({
    queryKey: ['flowmap-history'],
    queryFn: async () => {
      const r = await fetch('/api/flowmap-history')
      if (!r.ok) throw new Error('flow-map history unavailable')
      return (await r.json()) as Envelope<FlowHist>
    },
    staleTime: 600_000,
  })
  return { ...q, data: q.data?.data, meta: q.data?.meta }
}

/** A full-panel layer: the zoom bar on top, the picture below, the source line at the foot. */
/** `title` set: a plain header (the view shown outside MAP, e.g. MKT HEAT) instead of the MAP layer switcher. */
export function LayerFrame(props: { at: string; title?: string; right?: ReactNode; src: string; asOf?: string; children: ReactNode; foot?: ReactNode }) {
  useLang()
  return (
    <section className='flex h-full min-h-0 min-w-0 flex-col rounded-md border border-desk-rule bg-desk-panel'>
      <header className='flex h-9 flex-none items-center gap-2 border-b border-desk-rule px-2'>
        {props.title ? (
          <div className='flex min-w-0 flex-1 items-center gap-1 text-[11.5px]'>
            <b className='flex-none px-1 text-[12.5px] text-ink'>{t(props.title)}</b>
            {props.right && <span className='ml-auto flex items-center gap-2'>{props.right}</span>}
          </div>
        ) : <LayerBar at={props.at} right={props.right} />}
      </header>
      <div className='relative min-h-0 flex-1'>{props.children}</div>
      <footer className='flex flex-none items-center gap-3 border-t border-desk-rule px-3 py-1 font-mono text-[10.5px] text-ink-3'>
        <span className='truncate'>{props.src}{props.asOf ? ` · ${t('as of')} ${props.asOf}` : ''}</span>
        {props.foot && <span className='ml-auto flex-none'>{props.foot}</span>}
      </footer>
    </section>
  )
}

/** The one-line answer on top of a layer: the question in small type, the desk's answer large, details to the right. */
export function Headline({ q, a, sub, children }: { q: string; a: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  useLang()
  return (
    <div className='flex flex-none flex-wrap items-center gap-x-5 gap-y-1 border-b border-desk-rule bg-gradient-to-r from-[#161b24] to-transparent px-4 py-2'>
      <div className='min-w-0'>
        <div className='text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-3'>{t(q)}</div>
        <div className='text-[17px] font-semibold leading-tight text-ink'>{a}</div>
        {sub && <div className='text-[11.5px] text-ink-2'>{sub}</div>}
      </div>
      {children && <div className='ml-auto flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px]'>{children}</div>}
    </div>
  )
}

/** A number with its label under it, for headline strips. */
export function Stat({ v, k, color }: { v: ReactNode; k: string; color?: string }) {
  return (
    <div className='text-center leading-tight'>
      <div className='text-[17px] font-semibold tabular-nums' style={{ color }}>{v}</div>
      <div className='text-[10px] uppercase tracking-wide text-ink-3'>{t(k)}</div>
    </div>
  )
}

/** SVG defs shared by the pictures: a soft glow and a dark vignette background. */
export function Glow() {
  return (
    <defs>
      <filter id='glow' x='-50%' y='-50%' width='200%' height='200%'>
        <feGaussianBlur stdDeviation='4' result='b' />
        <feMerge><feMergeNode in='b' /><feMergeNode in='SourceGraphic' /></feMerge>
      </filter>
      <filter id='glow-lg' x='-80%' y='-80%' width='260%' height='260%'>
        <feGaussianBlur stdDeviation='10' result='b' />
        <feMerge><feMergeNode in='b' /><feMergeNode in='SourceGraphic' /></feMerge>
      </filter>
      <radialGradient id='vignette' cx='50%' cy='50%' r='60%'>
        <stop offset='0%' stopColor='#1a2030' /><stop offset='100%' stopColor='#13161b' stopOpacity='0' />
      </radialGradient>
    </defs>
  )
}
