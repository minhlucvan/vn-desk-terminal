// Layer 1, the money river: a vertical Sankey from the world to the sectors, built by riverGraph.ts from the desk's
// read-only sources (reference: vn-market-map, SPEC §3). Width is money only on the BOP reach (USD bn, 4 quarters) and
// a measured share for credit by use and sectors; other links are hollow pipes of fixed width (a gap the desk declares,
// never filled in). Only the six `invest liquidity system` chain links carry the verdict colours; context readings are
// blue / violet. Below: the monthly matrix since 2007 as a context strip (turnover, refi, VNINDEX).
import { sankey, type SankeyGraph, type SankeyLink, type SankeyNode } from 'd3-sankey'
import { linkVertical } from 'd3-shape'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSource } from '@/data/api'
import { t, useLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { EChart, C } from '@/widgets/charts'
import { Loading } from '@/widgets/frame'
import { Headline, LayerFrame, useFlowHistory } from './kit'
import {
  STAGES, buildRiver, type ChanBoard, type Credit, type CreditMix, type FxFlow, type LiqMap, type RLink, type RNode, type Reading,
  type RecapWeek, type River, type Sbv, type SysLiq, type Where,
} from './riverGraph'

// verdicts of `invest liquidity system` (chain.links[].state) and nothing else
const PROTOCOL: Record<string, string> = { flowing: '#26a69a', leaking: '#e8a33d', stuck: '#ef5350', 'below 200d': '#ef5350', 'above 200d': '#26a69a' }
const GLYPH: Record<string, string> = { flowing: '✔', leaking: '⚠', stuck: '✘', 'below 200d': '✘', 'above 200d': '✔' }
// context: direction only, never a verdict colour
const CTX_IN = '#4c8dff'
const CTX_OUT = '#7a6fb0'
// BOP reach: money without a verdict, and where it drains away
const MONEY = '#8fa3c8'
const LEAK = '#6b7388'
const CTX_POS = /(^in$|rising|^up$|inflow)/i
const CTX_NEG = /(^out$|^down$|outflow|leaving)/i
const colour = (verdict: string | null, kind: string) =>
  !verdict ? '#4a505c' : kind === 'protocol' ? PROTOCOL[verdict] ?? '#8b919c' : CTX_POS.test(verdict) ? CTX_IN : CTX_NEG.test(verdict) ? CTX_OUT : '#5c6370'

// display widths (presentation only, never printed as numbers)
const GAP_W = 5
const SHARE_BASE = 12
const MIN_W = 0.12
const displayValue = (l: RLink) =>
  l.basis === 'usd_bn_4q' && l.value != null ? Math.max(Math.abs(l.value), MIN_W) : l.basis === 'share' && l.value != null ? Math.max(l.value * SHARE_BASE, MIN_W) : GAP_W

type N = SankeyNode<RNode, RLink>
type L = SankeyLink<RNode, RLink>
type Pick = { kind: 'link'; l: RLink } | { kind: 'node'; n: RNode }

const fmtNum = (v: number) => { const a = Math.abs(v); return v.toLocaleString('en-US', { maximumFractionDigits: a >= 1000 ? 0 : a >= 100 ? 1 : a >= 1 ? 2 : 3 }) }
const fmtVal = (v: Reading['value'], unit: string) => v == null || v === '' ? '—' : `${typeof v === 'number' ? (v > 0 && /bn|%|pts|tn/.test(unit) ? '+' : '') + fmtNum(v) : v}${unit ? ` ${unit}` : ''}`

// plain words for the desk's six chain links and for where the money stops
const PLAIN: Record<string, { short: string; stop: string }> = {
  external: { short: 'Dollars in', stop: 'Money is not coming in from abroad' },
  sbv: { short: 'SBV', stop: 'The SBV is not passing the money on' },
  credit: { short: 'Lending', stop: 'Banks are not lending the money on' },
  deposits: { short: 'Deposits', stop: 'Loans are not coming back as deposits' },
  channel: { short: 'Into stocks', stop: 'Savers’ money is not reaching stocks' },
  price: { short: 'Prices', stop: 'The money is not lifting stock prices' },
}
const TIDE: Record<string, string> = {
  flood: 'money comes in from abroad and from bank credit',
  'outside in': 'money comes in from abroad, not from bank credit',
  'credit-made': 'money is made by bank credit, not from abroad',
  drain: 'neither door brings money in',
}
// the chain link each stage of the picture answers to
const STAGE_KEYS: Record<number, string[]> = { 2: ['external', 'sbv'], 3: ['credit'], 5: ['deposits'], 6: ['channel'], 8: ['price'] }
const PANEL = '#13161b'

export function MoneyRiver() {
  useLang()
  const sys = useSource<SysLiq>('liq.system')
  const map = useSource<LiqMap>('liq.map')
  const fx = useSource<FxFlow>('liq.fxflow')
  const cm = useSource<CreditMix>('liq.creditmix')
  const credit = useSource<Credit>('liq.credit')
  const sbv = useSource<Sbv>('mac.sbv')
  const where = useSource<Where>('liq.where')
  const board = useSource<ChanBoard>('liq.channels')
  const week = useSource<RecapWeek>('mkt.recap.week')
  const river = useMemo(() => sys.data && map.data
    ? buildRiver({ sys: sys.data, map: map.data, fx: fx.data, cm: cm.data, credit: credit.data, sbv: sbv.data, where: where.data, board: board.data, week: week.data })
    : null, [sys.data, map.data, fx.data, cm.data, credit.data, sbv.data, where.data, board.data, week.data])
  const [pick, setPick] = useState<Pick | null>(null)
  const [hist, setHist] = useState(false)
  const pending = [['liq.creditmix', cm], ['invest recap week', week], ['invest channels where', where]].filter(([, q]) => (q as { isLoading: boolean }).isLoading).map(([n]) => n as string)
  const right = (
    <>
      {pending.length > 0 && <span className='text-ink-3'>{t('loading')} {pending.join(', ')} …</span>}
      <button className={cn('rounded px-1.5', hist ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink')} onClick={() => setHist((h) => !h)}>{t('Since 2007')}</button>
    </>
  )
  return (
    <LayerFrame at='RIVER' asOf={river?.as_of} right={right} src='invest liquidity system · liquidity map · liquidity foreign · creditmix show · credit show · sbv show · channels where · channels board · recap week'
      foot={<span>{t('read top to bottom: money enters at the top and should reach stocks at the bottom')}</span>}>
      {!river ? <Loading what='invest liquidity system' /> : (
        <div className='grid h-full grid-cols-[minmax(0,1fr)_310px]'>
          <div className='flex min-h-0 flex-col'>
            <Answer river={river} />
            <Sankey river={river} pick={pick} onPick={setPick} />
            {hist && <History />}
          </div>
          <Side river={river} pick={pick} onClear={() => setPick(null)} />
        </div>
      )}
    </LayerFrame>
  )
}

function Answer({ river }: { river: River }) {
  const stuck = river.chain.find((c) => c.key === river.stuck)
  return (
    <Headline q='Where does the money stop?' a={<span style={{ color: PROTOCOL.stuck }}>{t(PLAIN[river.stuck]?.stop ?? stuck?.label ?? river.stuck)}</span>}
      sub={<><span className='font-mono text-[10.5px] text-ink-3'>{stuck?.label} · {stuck?.as_of}</span> · {t('Tide')}: <b className='text-ink'>{river.tide}</b>{TIDE[river.tide] ? ` (${t(TIDE[river.tide])})` : ''}</>}>
      <ol className='flex flex-wrap items-center gap-1'>
        {river.chain.map((c, i) => {
          const col = PROTOCOL[c.state] ?? '#8b919c'
          return (
            <li key={c.key} className='flex items-center gap-1'>
              {i > 0 && <span className='text-ink-3'>→</span>}
              <span title={`${c.label}: ${c.state} · ${c.as_of}`} className={cn('flex items-center gap-1 rounded-full px-2 py-0.5', c.key === river.stuck && 'ring-1 ring-[#ef5350]')} style={{ background: `${col}22`, color: col }}>
                {GLYPH[c.state] ?? '•'} <span className='text-ink'>{t(PLAIN[c.key]?.short ?? c.label)}</span>
              </span>
            </li>
          )
        })}
      </ol>
    </Headline>
  )
}

/** One sentence per stage, with the numbers that prove it (copied from the sources, signs kept). */
function story(river: River): { title: string; body: string }[] {
  const L = (id: string) => river.links.find((l) => l.id === id)?.value
  const n = (v: unknown, d = 1) => (typeof v === 'number' ? `${v > 0 ? '+' : ''}${v.toFixed(d)}` : '–')
  const sh = (v: unknown) => (typeof v === 'number' ? `${(v * 100).toFixed(0)}%` : '–')
  const i = river.inputs
  const secs = river.links.filter((l) => l.id.startsWith('sec_')).slice(0, 3)
  return [
    { title: 'Money arrives from abroad', body: `${t('Trade and services')} ${n(L('ca'))}, ${t('factory investment (FDI)')} ${n(L('fdi'))} ${t('bn USD in 4 quarters')}.` },
    { title: 'Most of it leaks back out', body: `${t('Portfolio money')} ${n(L('portfolio'))}, ${t('other investment')} ${n(L('other_inv'))}, ${t('unrecorded flows')} ${n(L('errors'))}.` },
    { title: 'The SBV buys what is left', body: `${n(L('reserves'))} ${t('bn USD went into reserves; the SBV pays for them with new dong')}.` },
    { title: 'Banks multiply it by lending', body: `${t('Loans')} ${n(i.loans_yoy)}% ${t('y/y')}; ${n(i.loans_chg2q)} ${t('pts over 2 quarters')}.` },
    { title: 'Where the loans go', body: `${t('Assets and property')} ${sh(L('cr_asset'))}, ${t('production')} ${sh(L('cr_prod'))}, ${t('households')} ${sh(L('cr_hh'))} ${t('of loans')}.` },
    { title: 'Loans come back as deposits', body: `${t('Deposits')} ${n(i.deposits_yoy)}% ${t('y/y')}.` },
    { title: 'Savers choose where to put it', body: `${t('Stocks: traded value')} ${n(i.value_60s_yoy_pct)}% ${t('vs a year ago')}.` },
    { title: 'Brokers add leverage', body: `${t('The liquidity map reads this layer as')} “${river.arrows['Brokers & margin'] ?? '–'}”.` },
    { title: 'The stock market', body: `VNINDEX ${n(i.vni_vs_200d_pct)}% ${t('vs its 200-session average')}.` },
    { title: 'Which sectors it trades in', body: `${secs.map((l) => `${t(l.label)} ${sh(l.value)}`).join(', ')}${river.fx_stage ? ` · ${t('foreign investors')}: ${river.fx_stage}` : ''}.` },
  ]
}

function Sankey({ river, pick, onPick }: { river: River; pick: Pick | null; onPick: (p: Pick | null) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 900, h: 700 })
  const [hover, setHover] = useState<{ x: number; y: number; p: Pick } | null>(null)
  const [focus, setFocus] = useState<Set<string> | null>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: Math.max(700, el.clientWidth), h: Math.max(740, el.clientHeight) }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const { w, h: H } = size
  const RAIL = 292
  const M = { top: 30, bottom: 92, left: RAIL + 24, right: 26 }
  const g = useMemo(() => {
    // vertical: lay out in (depth, breadth) = (y, x) and swap when drawing
    const gen = sankey<RNode, RLink>().nodeId((d) => d.id).nodeAlign((n) => (n as N).stage).nodeWidth(10).nodePadding(20)
      .nodeSort((a, b) => a.stage - b.stage || (a.kind === 'sink' ? 1 : 0) - (b.kind === 'sink' ? 1 : 0))
      .extent([[M.top, M.left], [H - M.bottom, w - M.right]])
    return gen({ nodes: river.nodes.map((d) => ({ ...d })), links: river.links.map((d) => ({ ...d, value: displayValue(d) })) as unknown as L[] }) as SankeyGraph<RNode, RLink>
  }, [river, w, H, M.top, M.left, M.bottom, M.right])
  const orig = useMemo(() => new Map(river.links.map((l) => [l.id, l])), [river])
  const lines = useMemo(() => story(river), [river])
  const path = linkVertical<L, [number, number]>().source((d) => [d.y0!, (d.source as N).x1!]).target((d) => [d.y1!, (d.target as N).x0!])
  const stageY = new Map<number, number>()
  for (const n of g.nodes as N[]) if (!stageY.has(n.stage) || n.kind !== 'sink') stageY.set(n.stage, (n.x0! + n.x1!) / 2)
  const chainBy = Object.fromEntries(river.chain.map((c) => [c.key, c]))
  const at = (e: React.MouseEvent) => { const r = ref.current!.getBoundingClientRect(); return { x: e.clientX - r.left + ref.current!.scrollLeft, y: e.clientY - r.top + ref.current!.scrollTop } }
  const pickedId = pick?.kind === 'link' ? pick.l.id : pick?.kind === 'node' ? pick.n.id : null
  const stageLinks = (s: number) => new Set((g.links as L[]).filter((l) => (l.target as N).stage === s || ((l.source as N).stage === s && (l.target as N).kind === 'sink')).map((l) => l.id))
  const stuckLink = (g.links as L[]).find((d) => d.verdict_kind === 'protocol' && d.verdict === 'stuck')
  return (
    <div ref={ref} className='relative min-h-0 flex-1 overflow-auto'>
      <style>{`@keyframes rflow{to{stroke-dashoffset:-22}} .rf{animation:rflow 1.1s linear infinite} @keyframes rpulse{0%,100%{opacity:1}50%{opacity:.45}} .rp{animation:rpulse 1.6s ease-in-out infinite}`}</style>
      <svg width={w} height={H} className='block' onClick={(e) => { if (e.target === e.currentTarget) onPick(null) }}>
        <defs>
          <filter id='rglow' x='-50%' y='-50%' width='200%' height='200%'><feGaussianBlur stdDeviation='5' result='b' /><feMerge><feMergeNode in='b' /><feMergeNode in='SourceGraphic' /></feMerge></filter>
          {(g.links as L[]).filter((d) => (d.target as N).kind === 'sink').map((d) => (
            <linearGradient key={d.id} id={`fade-${d.id}`} gradientUnits='userSpaceOnUse' x1='0' x2='0' y1={(d.source as N).x1} y2={(d.target as N).x0}>
              <stop offset='0%' stopColor={MONEY} stopOpacity='0.55' /><stop offset='100%' stopColor={LEAK} stopOpacity='0.25' />
            </linearGradient>
          ))}
        </defs>
        <rect x={M.left - 14} y='6' width={w - M.left - 4} height={H - 12} rx='10' fill='#161a23' />
        {[...stageY.entries()].map(([s, y]) => <line key={s} x1={M.left - 14} x2={w - 18} y1={y} y2={y} stroke='#1f2430' strokeDasharray='2 5' />)}
        <g fill='none'>
          {(g.links as L[]).map((d) => {
            const sink = (d.target as N).kind === 'sink'
            const c = d.verdict ? colour(d.verdict, d.verdict_kind) : MONEY
            const dim = focus ? !focus.has(d.id) : pickedId ? pickedId !== d.id && (d.source as N).id !== pickedId && (d.target as N).id !== pickedId : false
            const proto = d.verdict_kind === 'protocol'
            const flowing = proto && d.verdict === 'flowing', stuck = proto && d.verdict === 'stuck'
            const p = path(d) ?? ''
            const tube = proto ? 11 : 7
            return (
              <g key={d.id} className='cursor-pointer' opacity={dim ? 0.12 : 1}
                onMouseEnter={(e) => { setHover({ ...at(e), p: { kind: 'link', l: orig.get(d.id)! } }); setFocus(new Set([d.id])) }}
                onMouseMove={(e) => setHover((hv) => hv && { ...hv, ...at(e) })}
                onMouseLeave={() => { setHover(null); setFocus(null) }}
                onClick={() => onPick({ kind: 'link', l: orig.get(d.id)! })}>
                <path d={p} stroke='transparent' strokeWidth={Math.max(14, d.width! + 6)} />
                {d.basis === 'gap' ? <>
                  {/* a hollow pipe: the desk has no size for this flow */}
                  <path d={p} stroke={c} strokeOpacity={sink ? 0.45 : 0.9} strokeWidth={tube} strokeLinecap='round' filter={stuck ? 'url(#rglow)' : undefined} className={stuck ? 'rp' : undefined} />
                  <path d={p} stroke={PANEL} strokeWidth={tube - 3.2} strokeLinecap='round' />
                  {flowing && <path d={p} stroke={c} strokeWidth='2.4' strokeLinecap='round' strokeDasharray='2 9' className='rf' />}
                  {!proto && !sink && d.verdict && <path d={p} stroke={c} strokeOpacity='0.7' strokeWidth='1.4' strokeDasharray='1 7' strokeLinecap='round' className={CTX_POS.test(d.verdict) ? 'rf' : undefined} />}
                </> : <>
                  <path d={p} stroke={sink ? `url(#fade-${d.id})` : c} strokeOpacity={sink ? 1 : proto ? 0.7 : d.verdict ? 0.55 : 0.5} strokeWidth={Math.max(1.5, d.width!)} />
                  {(flowing || (!d.verdict && !sink)) && <path d={p} stroke='#fff' strokeOpacity='0.35' strokeWidth='1.2' strokeDasharray='3 9' className='rf' />}
                </>}
              </g>
            )
          })}
        </g>
        {(g.links as L[]).map((d) => {
          const o = orig.get(d.id)!
          if (o.basis !== 'usd_bn_4q' || o.value == null) return null
          const x = (d.y0! + d.y1!) / 2, y = ((d.source as N).x1! + (d.target as N).x0!) / 2
          return <text key={d.id} x={x} y={y + 4} fontSize='11.5' fontWeight='600' fill='#f1f3f6' textAnchor='middle' stroke={PANEL} strokeWidth='3' paintOrder='stroke' pointerEvents='none'>{o.value > 0 ? '+' : ''}{fmtNum(o.value)}</text>
        })}
        {stuckLink && (() => {
          const x = (stuckLink.y0! + stuckLink.y1!) / 2, y = ((stuckLink.source as N).x1! + (stuckLink.target as N).x0!) / 2
          const label = `✘ ${t('money stops here')}`, bw = label.length * 6.6 + 18
          return (
            <g pointerEvents='none' filter='url(#rglow)'>
              <rect x={x + 14} y={y - 11} width={bw} height='22' rx='11' fill={PROTOCOL.stuck} />
              <text x={x + 14 + bw / 2} y={y + 4} fontSize='11.5' fontWeight='700' fill='#fff' textAnchor='middle'>{label}</text>
            </g>
          )
        })()}
        {(g.nodes as N[]).map((d) => {
          const fill = d.badge ? PROTOCOL[d.badge.verdict] ?? '#8b919c' : d.kind === 'sink' ? '#39404d' : '#c9ced8'
          const ids = new Set<string>([...(d.sourceLinks ?? []), ...(d.targetLinks ?? [])].map((l) => (l as L).id))
          const cx = (d.y0! + d.y1!) / 2
          return (
            <g key={d.id} className='cursor-pointer'
              onMouseEnter={(e) => { setHover({ ...at(e), p: { kind: 'node', n: d } }); setFocus(ids) }}
              onMouseMove={(e) => setHover((hv) => hv && { ...hv, ...at(e) })}
              onMouseLeave={() => { setHover(null); setFocus(null) }}
              onClick={() => onPick({ kind: 'node', n: d })}>
              <rect x={d.y0! - 2} y={d.x0! - 14} width={Math.max(8, d.y1! - d.y0! + 4)} height={d.x1! - d.x0! + 18} fill='transparent' />
              <rect x={d.y0} y={d.x0} width={Math.max(4, d.y1! - d.y0!)} height={d.x1! - d.x0!} rx='3' fill={fill} stroke={pickedId === d.id ? '#fff' : 'none'} strokeWidth='1.5' />
              {d.kind === 'sector'
                ? <text transform={`translate(${cx + 3},${d.x1! + 9}) rotate(48)`} fontSize='10' fill='#9aa1ad'>{t(d.label)}</text>
                : <text x={Math.max(M.left + 4, Math.min(w - M.right - 4, cx))} y={d.x0! - 5} fontSize='11.5' textAnchor={cx < M.left + 60 ? 'start' : cx > w - M.right - 60 ? 'end' : 'middle'} fill={d.badge ? fill : d.kind === 'sink' ? '#8b919c' : '#eef0f4'} fontWeight={d.kind === 'sink' ? 400 : 600} stroke={PANEL} strokeWidth='3.5' paintOrder='stroke' fontStyle={d.kind === 'sink' ? 'italic' : undefined}>
                  {t(d.label)}
                </text>}
            </g>
          )
        })}
      </svg>
      {/* the story rail: one step per stage, in reading order */}
      {[...stageY.entries()].map(([s, y]) => {
        const keys = STAGE_KEYS[s] ?? []
        const here = keys.includes(river.stuck)
        return (
          <div key={s} className={cn('absolute left-2 flex cursor-default gap-2 rounded-md px-1.5 py-1 hover:bg-desk-chip/40', here && 'bg-[#ef5350]/10 ring-1 ring-[#ef5350]/60')} style={{ top: y - 30, width: RAIL }}
            onMouseEnter={() => setFocus(stageLinks(s))} onMouseLeave={() => setFocus(null)}>
            <span className='mt-0.5 grid h-[18px] w-[18px] flex-none place-items-center rounded-full bg-desk-chip font-mono text-[10px] text-ink-2'>{s + 1}</span>
            <div className='min-w-0 leading-snug'>
              <div className='flex flex-wrap items-center gap-x-1.5 text-[12px] font-semibold text-ink'>
                {t(lines[s]?.title ?? STAGES[s])}
                {keys.map((k) => chainBy[k] && <span key={k} title={`${chainBy[k].label} · ${chainBy[k].as_of}`} className='rounded-full px-1.5 text-[10px] font-semibold' style={{ color: PROTOCOL[chainBy[k].state] ?? '#8b919c', background: `${PROTOCOL[chainBy[k].state] ?? '#8b919c'}22` }}>{GLYPH[chainBy[k].state]} {t(chainBy[k].state)}</span>)}
              </div>
              <div className='line-clamp-2 text-[11px] text-ink-2' title={lines[s]?.body}>{lines[s]?.body}</div>
            </div>
          </div>
        )
      })}
      {hover && <Hover h={hover} />}
    </div>
  )
}

function Hover({ h }: { h: { x: number; y: number; p: Pick } }) {
  const p = h.p
  return (
    <div className='pointer-events-none absolute z-20 w-[320px] rounded border border-desk-rule bg-desk-chip/95 px-2.5 py-1.5 text-[11px] shadow-lg' style={{ left: h.x + 14, top: h.y + 12 }}>
      {p.kind === 'link' ? <>
        <b className='text-ink'>{t(p.l.label)}</b>
        <div className='flex gap-2'><span className='text-ink-3'>{t('value')}</span><span className='ml-auto'>{p.l.value == null ? <i className='text-ink-3'>{t('gap: no size from the desk')}</i> : fmtVal(p.l.value, p.l.unit)}</span></div>
        <div className='flex gap-2'><span className='text-ink-3'>{p.l.verdict_kind === 'protocol' ? t('verdict') : t('context')}</span><span className='ml-auto' style={{ color: colour(p.l.verdict, p.l.verdict_kind) }}>{p.l.verdict ?? '—'}</span></div>
        <div className='font-mono text-[10px] text-ink-3'>{p.l.src}{p.l.as_of ? ` · ${t('as of')} ${p.l.as_of}` : ''}</div>
      </> : <>
        <b className='text-ink'>{t(p.n.label)}</b> <span className='text-ink-3'>{p.n.sub}</span>
        {p.n.readings.slice(0, 5).map((r, i) => <div key={i} className='flex gap-2'><span className='truncate text-ink-3'>{r.name}</span><span className='ml-auto whitespace-nowrap'>{fmtVal(r.value, r.unit)}</span></div>)}
        {p.n.readings.length > 5 && <div className='text-ink-3'>+{p.n.readings.length - 5} … {t('click for all')}</div>}
      </>}
      <div className='mt-0.5 text-[10px] text-ink-3'>{t('click to pin the details')}</div>
    </div>
  )
}

function ReadingTable({ rs }: { rs: Reading[] }) {
  if (!rs.length) return null
  return (
    <table className='w-full'>
      <tbody>
        {rs.map((r, i) => (
          <tr key={i} className='border-t border-desk-rule/50 align-top'>
            <td className='py-0.5 pr-2'>
              <span className={r.measured ? 'text-ink-2' : 'text-ink-3'}>{r.name}</span>
              {!r.measured && <span className='ml-1 rounded bg-[#7a6fb0]/30 px-1 text-[9.5px] text-ink-2'>{t('not data')}</span>}
              <div className='font-mono text-[9.5px] text-ink-3'>{r.src}{r.note ? ` · ${r.note}` : ''}</div>
            </td>
            <td className='whitespace-nowrap py-0.5 text-right text-ink'>{fmtVal(r.value, r.unit)}</td>
            <td className='whitespace-nowrap py-0.5 pl-1.5 text-right font-mono text-[10px] text-ink-3'>{r.as_of ?? ''}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Side({ river, pick, onClear }: { river: River; pick: Pick | null; onClear: () => void }) {
  useLang()
  return (
    <aside className='flex min-h-0 flex-col gap-1.5 overflow-auto border-l border-desk-rule px-3 py-2 text-[11.5px]'>
      {pick ? <div className='relative rounded border border-ink-3/60 bg-desk-chip/30 p-2'>
        <button onClick={onClear} className='absolute right-1.5 top-1 text-ink-3 hover:text-ink' title={t('close')}>✕</button>
        {pick.kind === 'link' ? <>
          <b className='text-[12.5px]'>{t(pick.l.label)}</b>
          <div className='mt-1 flex gap-2'><span className='text-ink-3'>{t('value')}</span><span className='ml-auto'>{pick.l.value == null ? t('gap: no size from the desk') : fmtVal(pick.l.value, pick.l.unit)}</span></div>
          <div className='flex gap-2'><span className='text-ink-3'>{t('as of')}</span><span className='ml-auto font-mono text-[10.5px]'>{pick.l.as_of ?? '—'}</span></div>
          <div className='flex items-center gap-2'><span className='text-ink-3'>{pick.l.verdict_kind === 'protocol' ? t('verdict (protocol)') : pick.l.verdict_kind === 'context' ? t('context') : t('no verdict')}</span>
            <span className='ml-auto rounded px-1.5 text-[10.5px] text-white' style={{ background: colour(pick.l.verdict, pick.l.verdict_kind) }}>{pick.l.verdict ?? '—'}</span></div>
          {pick.l.verdict_src && <div className='font-mono text-[10px] text-ink-3'>{pick.l.verdict_src}</div>}
          <div className='font-mono text-[10px] text-ink-3'>{t('source')}: {pick.l.src}</div>
          <p className='mt-1 text-ink-2'>{pick.l.basis === 'usd_bn_4q' ? t('Width = |value| (USD bn over 4 quarters); the sign stays in the number.') : pick.l.basis === 'share' ? t('Width = the share the desk measures (not an amount of money).') : t('GAP: the desk has no size for this flow; a hollow pipe of fixed width.')}{pick.l.note ? ` ${pick.l.note}` : ''}</p>
          <ReadingTable rs={pick.l.readings} />
        </> : <>
          <b className='text-[12.5px]'>{t(pick.n.label)}</b> <span className='text-ink-3'>{pick.n.sub}</span>
          {pick.n.badge && <div className='mt-1 flex items-center gap-2'><span className='text-ink-3'>{t('verdict (protocol)')}</span><span className='ml-auto rounded px-1.5 text-[10.5px] text-white' style={{ background: PROTOCOL[pick.n.badge.verdict] ?? '#8b919c' }}>{pick.n.badge.verdict}</span></div>}
          {pick.n.badge && <ReadingTable rs={[pick.n.badge.reading]} />}
          {pick.n.readings.length ? <ReadingTable rs={pick.n.readings} /> : <div className='text-ink-3'>{t('No readings of its own for this node.')}</div>}
        </>}
      </div> : <div className='text-ink-3'>{t('Hover a flow or a node; click to pin its numbers here.')}</div>}
      <b className='pt-1 text-[12px]'>{t('How to read it')}</b>
      <ul className='space-y-1 text-ink-2'>
        <li className='flex items-center gap-2'><svg width='34' height='12'><rect y='1' width='34' height='10' rx='2' fill={MONEY} opacity='0.6' /></svg>{t('thick band: real money, USD bn over 4 quarters')}</li>
        <li className='flex items-center gap-2'><svg width='34' height='12'><rect x='1' y='2' width='32' height='8' rx='4' fill='none' stroke='#8b919c' strokeWidth='1.8' /></svg>{t('hollow pipe: the desk has no size for this flow')}</li>
        <li className='flex items-center gap-2'><span className='flex w-[34px] gap-0.5'>{(['flowing', 'leaking', 'stuck'] as const).map((k) => <i key={k} className='h-2.5 flex-1 rounded-sm' style={{ background: PROTOCOL[k] }} />)}</span>{t('the desk’s verdict: flowing, leaking, stuck')}</li>
        <li className='flex items-center gap-2'><span className='flex w-[34px] gap-0.5'><i className='h-2.5 flex-1 rounded-sm' style={{ background: CTX_IN }} /><i className='h-2.5 flex-1 rounded-sm' style={{ background: CTX_OUT }} /></span>{t('context: in / out (not a tested signal)')}</li>
      </ul>
      {river.channels_answer && <p className='text-ink-2'>{river.channels_answer} <span className='font-mono text-[10px] text-ink-3'>invest channels where · {t('context')}</span></p>}
      {(river.flags ?? []).length > 0 && <>
        <b className='pt-1 text-[12px]'>{t('Watch lines')}</b>
        {river.flags!.map((f, i) => <div key={i}><span className='mr-1 rounded bg-[#7a6fb0]/30 px-1 text-[10px]'>{f.status} · {t('context')}</span>{f.text}</div>)}
      </>}
      <b className='pt-1 text-[12px]'>{t('The desk’s read')}</b>
      <p className='text-ink-2'>{river.read}</p>
      {river.gaps && <details className='pt-1'>
        <summary className='cursor-pointer text-[12px] font-semibold text-ink'>{t('Gaps the desk declares')}</summary>
        {Object.entries(river.gaps).map(([k, v]) => <div key={k} className='text-ink-3'><b className='text-ink-2'>{k}</b>: {v.join('; ')}</div>)}
      </details>}
    </aside>
  )
}

/** Context strip: the desk's monthly matrix since 2007 (turnover 3m/12m, SBV refi, VNINDEX). Not a verdict. */
function History() {
  const fh = useFlowHistory()
  const rows = fh.data?.months ?? []
  const option = useMemo(() => ({
    grid: { left: 40, right: 44, top: 18, bottom: 20 },
    tooltip: { trigger: 'axis' },
    legend: { top: 0, right: 8, textStyle: { color: C.ink2, fontSize: 10 }, itemHeight: 6 },
    xAxis: { type: 'category', data: rows.map((r) => r.m), axisLabel: { color: C.ink3, fontSize: 10 }, axisLine: { lineStyle: { color: C.rule } } },
    yAxis: [
      { type: 'value', name: '', axisLabel: { color: C.ink3, fontSize: 10 }, splitLine: { lineStyle: { color: C.rule } } },
      { type: 'value', axisLabel: { color: C.ink3, fontSize: 10 }, splitLine: { show: false } },
    ],
    series: [
      { name: 'turnover 3m/12m', type: 'line', showSymbol: false, data: rows.map((r) => r.turnover), lineStyle: { width: 1.2, color: CTX_IN }, itemStyle: { color: CTX_IN },
        markLine: { silent: true, symbol: 'none', lineStyle: { color: C.ink3, type: 'dashed' }, data: [{ yAxis: 1 }] } },
      { name: 'SBV refi %', type: 'line', step: 'end', showSymbol: false, data: rows.map((r) => r.refi), lineStyle: { width: 1.2, color: CTX_OUT }, itemStyle: { color: CTX_OUT } },
      { name: 'VNINDEX', type: 'line', yAxisIndex: 1, showSymbol: false, data: rows.map((r) => r.vni), lineStyle: { width: 1, color: C.ink2 }, itemStyle: { color: C.ink2 } },
    ],
  }), [rows])
  return (
    <div className='h-[130px] flex-none border-t border-desk-rule'>
      <div className='flex items-center gap-2 px-3 pt-1 text-[10.5px] text-ink-3'>
        <b className='text-ink-2'>{t('Since 2007')}</b> <span>{t('context: the monthly matrix, not the desk’s link verdicts')}</span>
        <span className='ml-auto font-mono'>{fh.meta?.cmd ?? 'macro_matrix.parquet'}{rows.length ? ` · ${rows.at(-1)!.m}` : ''}</span>
      </div>
      {rows.length ? <div className='h-[100px]'><EChart option={option} /></div> : null}
    </div>
  )
}
