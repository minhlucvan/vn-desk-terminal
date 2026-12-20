// Overlay 4, the cycle clock. Inside: China's and the world's OECD leading indicators (3-month change) month by month
// since 2007, today's dot with its trail; the four quadrants carry what VNINDEX did after such months (invest world
// study, research/equity/world_trade_results.json). Middle ring: the Merrill Lynch investment clock phase the desk's
// monthly matrix records. Outer ring: the world-trade baskets, coloured by their measured excess return in today's
// quadrant. Side: the AI transition's Perez phase and two clocks (invest transition board), and the rate regimes.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSource } from '@/data/api'
import { t, useLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { Glow, Headline, LayerFrame, Stat, TipCard, pc, retColor, sg, useFlowHistory, type HistRow, type Tip } from './kit'

type World = { quadrant: string; months_in_quadrant: number; china_score: number; us_score: number }
type Regime = { month: string; us: string; us_curve: string; vn: string; trend: string; fx: string; combo: string }
type Ai = { name: string; as_of: string; phase_now: { phase: string; date: string; why: string }; clocks: { quadrant: string; reading: string; capability?: { doubling_months: number; release: string }; diffusion?: { recent: number; trend_2010_19: number; as_of: string } }; scenarios: { id: string; name: string; for: number; against: number }[]; sync?: { lit: string[]; read: number; n: number } }

const PHASES = ['Recovery', 'Overheat', 'Stagflation', 'Reflation'] // clockwise from top-left: growth ↑ inflation ↓, …
const PHASE_COLOR: Record<string, string> = { Recovery: '#26a69a', Overheat: '#e8a33d', Stagflation: '#ef5350', Reflation: '#4c8dff' }
const QUAD: Record<string, { x: number; y: number }> = { 'both up': { x: 1, y: 1 }, 'China up, US down': { x: -1, y: 1 }, 'China down, US up': { x: 1, y: -1 }, 'both down': { x: -1, y: -1 } }

const R0 = 190 // scatter half-size
const S = 1.6 // CLI 3m change at the edge

export function CycleClock() {
  useLang()
  const fh = useFlowHistory()
  const world = useSource<World>('mac.world')
  const reg = useSource<Regime>('mac.regime')
  const ai = useSource<Ai>('map.ai')
  const [tip, setTip] = useState<Tip | null>(null)
  const [span, setSpan] = useState(36)
  const rows = useMemo(() => (fh.data?.months ?? []).filter((r) => r.cli_CHN_3m != null && (r.cli_USA_3m ?? r.cli_G20_3m) != null), [fh.data])
  const xy = (r: HistRow) => {
    const x = Math.max(-S, Math.min(S, (r.cli_USA_3m ?? r.cli_G20_3m)!)) / S * R0
    const y = -Math.max(-S, Math.min(S, r.cli_CHN_3m!)) / S * R0
    return [400 + x, 400 + y]
  }
  // timeline mode: the clock shrinks to the left and shows the month under the playhead
  const [tl, setTl] = useState(false)
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const n = rows.length
  useEffect(() => { if (n) setAt(n - 1) }, [n])
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setAt((i) => { if (i >= n - 1) { setPlaying(false); return i } return i + 1 }), 110)
    return () => clearInterval(id)
  }, [playing, n])
  const play = () => { if (!playing && at >= n - 1) setAt(0); setPlaying((p) => !p) }
  const idx = tl ? Math.min(at, n - 1) : n - 1
  const trail = rows.slice(Math.max(0, idx - span + 1), idx + 1)
  const last = rows[idx]
  const nowPhase = (fh.data?.months ?? []).at(-1)?.clock ?? undefined
  const phaseNow = tl ? last?.clock ?? undefined : nowPhase
  const quad = tl ? (last ? scatterQuad(last) : undefined) : world.data?.quadrant
  const bk = Object.entries(fh.data?.baskets ?? {})
  const qs = quad ? fh.data?.clock_stats[quad] : undefined
  const tipAt = (e: React.MouseEvent, tp: Omit<Tip, 'x' | 'y'>) => {
    const r = (e.currentTarget as SVGElement).ownerSVGElement!.getBoundingClientRect()
    setTip({ ...tp, x: e.clientX - r.left, y: e.clientY - r.top })
  }
  const arc = (r1: number, r2: number, a1: number, a2: number) => {
    const p = (r: number, a: number) => `${400 + r * Math.cos(a)},${400 + r * Math.sin(a)}`
    const large = a2 - a1 > Math.PI ? 1 : 0
    return `M${p(r2, a1)} A${r2},${r2} 0 ${large} 1 ${p(r2, a2)} L${p(r1, a2)} A${r1},${r1} 0 ${large} 0 ${p(r1, a1)} Z`
  }
  const right = (
    <>
      <span className='flex overflow-hidden rounded border border-desk-rule'>
        <button className={cn('px-2', !tl ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink')} onClick={() => { setTl(false); setPlaying(false) }}>{t('Clock')}</button>
        <button className={cn('px-2', tl ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink')} onClick={() => setTl(true)}>{t('Timeline')}</button>
      </span>
      {tl && <button className='rounded bg-desk-chip px-2 text-ink hover:text-white' onClick={play}>{playing ? '❚❚' : '▶'} {t(playing ? 'pause' : 'play')}</button>}
      <span className='text-ink-3'>{t('trail')}</span>
      {[12, 36, 120, 240].map((n) => <button key={n} className={cn('rounded px-1.5', span === n ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink')} onClick={() => setSpan(n)}>{n === 240 ? t('since 2007') : `${n}m`}</button>)}
    </>
  )
  return (
    <LayerFrame at='CLOCK' right={right} asOf={last?.m} src='macro_matrix (OECD CLIs, Merrill Lynch clock) · world_trade_results.json · invest world board · regimes now · transition board'
      foot={<span>{t('inside: US (x) and China (y) leading indicators, 3-month change; the desk’s quadrant uses a wider score')}</span>}>
      <div className='grid h-full grid-cols-[minmax(0,1fr)_330px]'>
        <div className='flex min-h-0 flex-col'>
          <Headline q={tl ? 'Where were we in the cycle?' : 'Where are we in the cycle?'}
            a={tl ? <><span className='font-mono text-[15px] text-[#e8a33d]'>{last?.m}</span> {t(quad ?? '–')}</> : <>{t(quad ?? '–')} <span className='text-[12px] font-normal text-ink-2'>· {world.data?.months_in_quadrant ?? '–'} {t('months')}</span></>}
            sub={t(tl ? 'Drag across the timeline or press play: the clock on the left shows that month. Quadrant here = the dot’s position, not the desk’s wider score.' : 'The gold dot is this month; the trail is where we came from. Hover anything for its record.')}>
            <Stat v={<span style={{ color: PHASE_COLOR[phaseNow ?? ''] }}>{t(phaseNow ?? '–')}</span>} k='Merrill Lynch phase' />
            {qs && <Stat v={pc(qs['6m'])} k='VNINDEX 6m after such months' color={qs['6m'] > 0 ? '#26a69a' : '#ef5350'} />}
            {qs && <Stat v={`${Math.round(qs['6m_up'] * 100)}%`} k='of them rose' />}
            {qs && <Stat v={qs.months} k='months on record' />}
          </Headline>
          <div className='flex min-h-0 flex-1'>
          <div className='relative min-h-0 flex-none transition-[width] duration-700 ease-in-out' style={{ width: tl ? 'min(38%, 420px)' : '100%' }}>
          <svg viewBox='0 0 800 800' className='h-full w-full' onMouseLeave={() => setTip(null)}>
            <Glow />
            <circle cx='400' cy='400' r='390' fill='url(#vignette)' />
            {/* outer ring: baskets by their excess in today's quadrant */}
            {bk.map(([name, q], i) => {
              const a1 = (i / bk.length) * Math.PI * 2 - Math.PI / 2, a2 = ((i + 1) / bk.length) * Math.PI * 2 - Math.PI / 2 - 0.02
              const v = quad ? q[quad] : null
              const am = (a1 + a2) / 2
              return (
                <g key={name} onMouseMove={(e) => tipAt(e, { title: name, rows: Object.entries(q).map(([k, x]) => [k, pc(x)]), src: 'invest world study (baskets, 3m excess)', note: (fh.data?.basket_members[name] ?? []).join(', ') })}>
                  <path d={arc(330, 372, a1, a2)} fill={retColor(v, 0.05)} stroke='#13161b' />
                  <text x={400 + 351 * Math.cos(am)} y={400 + 351 * Math.sin(am)} fontSize='11' fill='#e6e8ec' textAnchor='middle' dominantBaseline='middle'>{name.length > 14 ? name.slice(0, 13) + '…' : name}</text>
                </g>
              )
            })}
            {/* middle ring: Merrill Lynch phases */}
            {PHASES.map((p, i) => {
              const a1 = (i / 4) * Math.PI * 2 - Math.PI, a2 = ((i + 1) / 4) * Math.PI * 2 - Math.PI - 0.015
              const am = (a1 + a2) / 2
              const on = p === phaseNow
              return (
                <g key={p} onMouseMove={(e) => tipAt(e, { title: `Merrill Lynch clock: ${p}`, rows: [['months in this phase since 2007', String((fh.data?.months ?? []).filter((r) => r.clock === p).length)], ['now', phaseNow ?? '–']], src: 'macro_matrix clock (G20 OECD CLI × CPI direction)', asOf: last?.m })}>
                  <path d={arc(270, on ? 322 : 312, a1, a2)} fill={PHASE_COLOR[p]} opacity={on ? 0.95 : 0.22} filter={on ? 'url(#glow)' : undefined} />
                  <text x={400 + 292 * Math.cos(am)} y={400 + 292 * Math.sin(am)} fontSize='12' fontWeight={on ? 700 : 400} fill='#e6e8ec' textAnchor='middle' dominantBaseline='middle'>{t(p)}</text>
                </g>
              )
            })}
            {/* quadrants */}
            {Object.entries(QUAD).map(([k, d]) => {
              const s = fh.data?.clock_stats[k]
              const on = k === quad
              return (
                <g key={k} onMouseMove={(e) => tipAt(e, { title: k, rows: s ? [['months', String(s.months)], ['episodes', String(s.episodes)], ['VNINDEX 3m after', pc(s['3m'])], ['6m after', `${pc(s['6m'])} (${Math.round(s['6m_up'] * 100)}% up, t ${s['6m_t']})`], ['12m after', pc(s['12m'])]] : [], src: 'invest world study (clock)', note: on ? `now, for ${world.data?.months_in_quadrant ?? '–'} months` : undefined })}>
                  <rect x={d.x > 0 ? 400 : 400 - R0} y={d.y > 0 ? 400 - R0 : 400} width={R0} height={R0} fill={retColor(s?.['6m'] ?? null, 0.12)} opacity={on ? 0.42 : 0.16} stroke={on ? '#e6e8ec' : 'none'} strokeOpacity='0.5' />
                  <text x={400 + d.x * R0 * 0.55} y={400 - d.y * R0 * 0.84} fontSize='11.5' fill='#e6e8ec' textAnchor='middle'>{t(k)}</text>
                  <text x={400 + d.x * R0 * 0.55} y={400 - d.y * R0 * 0.84 + 14} fontSize='10.5' fill='#8b919c' textAnchor='middle'>{s ? `${t('6m after')} ${pc(s['6m'])}` : ''}</text>
                  {on && !tl && <text x={400 + d.x * R0 * 0.55} y={400 - d.y * R0 * 0.84 + 30} fontSize='10.5' fill='#e8a33d' textAnchor='middle'>★ {t('the desk’s quadrant')} ({world.data?.months_in_quadrant} {t('months')})</text>}
                </g>
              )
            })}
            <line x1={400 - R0} y1='400' x2={400 + R0} y2='400' stroke='#3a4150' />
            <line x1='400' y1={400 - R0} x2='400' y2={400 + R0} stroke='#3a4150' />
            <text x={400 + R0 - 4} y='392' fontSize='10' fill='#666c78' textAnchor='end'>{t('US / world ↑')}</text>
            <text x='406' y={400 - R0 + 12} fontSize='10' fill='#666c78'>{t('China ↑')}</text>
            {/* trail */}
            <polyline points={trail.map((r) => xy(r).join(',')).join(' ')} fill='none' stroke='#c9ced8' strokeOpacity='0.55' strokeWidth='1.4' strokeLinejoin='round' />
            {last && <circle cx={xy(last)[0]} cy={xy(last)[1]} r='8' fill='none' stroke='#e8a33d' strokeWidth='1.5' pointerEvents='none'><animate attributeName='r' values='8;26' dur='2.2s' repeatCount='indefinite' /><animate attributeName='opacity' values='0.9;0' dur='2.2s' repeatCount='indefinite' /></circle>}
            {trail.map((r, i) => {
              const [x, y] = xy(r)
              const isLast = i === trail.length - 1
              return (
                <circle key={r.m} cx={x} cy={y} r={isLast ? 8 : 2.4} fill={isLast ? '#e8a33d' : PHASE_COLOR[r.clock ?? ''] ?? '#8b919c'} opacity={isLast ? 1 : 0.35 + 0.65 * (i / trail.length)}
                  stroke={isLast ? '#fff' : 'none'} filter={isLast ? 'url(#glow)' : undefined}
                  onMouseMove={(e) => tipAt(e, { title: r.m, rows: [['China CLI 3m change', sg(r.cli_CHN_3m, 2)], ['US CLI 3m change', sg(r.cli_USA_3m, 2)], ['G20 CLI 3m change', sg(r.cli_G20_3m, 2)], ['Merrill Lynch phase', r.clock ?? '–'], ['VNINDEX', r.vni ? String(Math.round(r.vni)) : '–']], src: 'macro_matrix.parquet · CLI_USA', asOf: r.m })} />
              )
            })}
          </svg>
          <TipCard tip={tip} />
          </div>
          <div className={cn('min-h-0 min-w-0 flex-1 overflow-hidden border-l border-desk-rule transition-opacity duration-700', tl ? 'opacity-100' : 'pointer-events-none opacity-0')}>
            {tl && <Timeline rows={rows} at={idx} setAt={(i) => { setPlaying(false); setAt(i) }} />}
          </div>
          </div>
        </div>
        <aside className='flex min-h-0 flex-col gap-1 overflow-auto border-l border-desk-rule px-3 py-2 text-[11.5px]'>
          <b className='text-[12px]'>{t('Where we are')}</b>
          <Row k='World trade quadrant' v={`${world.data?.quadrant ?? '–'} (${world.data?.months_in_quadrant ?? '–'} ${t('months')})`} a='invest world board' />
          <Row k='China / US score' v={`${sg(world.data?.china_score, 2)} / ${sg(world.data?.us_score, 2)}`} />
          <Row k='Merrill Lynch clock' v={nowPhase ?? '–'} a={rows.at(-1)?.m} />
          {reg.data && <>
            <Row k='US rates' v={`${reg.data.us} (${reg.data.us_curve} curve)`} a={reg.data.month?.slice(0, 7)} />
            <Row k='VN rates' v={reg.data.vn} />
            <Row k='VNINDEX trend' v={reg.data.trend} />
            <Row k='Dong' v={reg.data.fx} />
          </>}
          <b className='pt-2 text-[12px]'>{t('Merrill Lynch phase, last 60 months')}</b>
          <div className='flex h-3 w-full flex-none overflow-hidden rounded-sm'>
            {(fh.data?.months ?? []).slice(-60).map((r) => <span key={r.m} title={`${r.m} ${r.clock}`} className='flex-1' style={{ background: PHASE_COLOR[r.clock ?? ''] ?? '#3a4150' }} />)}
          </div>
          {ai.data && <>
            <b className='pt-2 text-[12px]'>{t('AI transition (Perez)')}</b>
            <div className='text-ink'>{ai.data.phase_now.phase}</div>
            <div className='text-ink-2'>{ai.data.phase_now.why}</div>
            <Row k='clocks' v={ai.data.clocks.quadrant.replace('_', ' / ')} a={ai.data.phase_now.date} />
            {ai.data.clocks.capability && <Row k='capability doubling' v={`${ai.data.clocks.capability.doubling_months} ${t('months')}`} />}
            {ai.data.sync && <Row k='turning-point signs lit' v={`${ai.data.sync.lit.length} / ${ai.data.sync.n} (${ai.data.sync.lit.join(', ') || '–'})`} />}
            <div className='pt-1 text-ink-3'>{t('scenario tally (a count, not odds)')}</div>
            {ai.data.scenarios.map((s) => <Row key={s.id} k={`${s.id}. ${s.name.split(':')[0]}`} v={`${s.for} ${t('for')} · ${s.against} ${t('against')}`} />)}
            <div className='font-mono text-[10px] text-ink-3'>invest transition board · {t('as of')} {ai.data.as_of}</div>
          </>}
        </aside>
      </div>
    </LayerFrame>
  )
}

const usOf = (r: HistRow) => r.cli_USA_3m ?? r.cli_G20_3m ?? 0
/** The quadrant a month's dot sits in (sign of the two 3-month changes): a position, not the desk's wider score. */
function scatterQuad(r: HistRow): string {
  const c = (r.cli_CHN_3m ?? 0) >= 0, u = usOf(r) >= 0
  return c && u ? 'both up' : c ? 'China up, US down' : u ? 'China down, US up' : 'both down'
}
const QUAD_COLOR: Record<string, string> = { 'both up': '#26a69a', 'China up, US down': '#4c8dff', 'China down, US up': '#b48ead', 'both down': '#ef5350' }

/** The clock unrolled: every month since 2007 left to right, with a playhead and a filmstrip of year-end clocks. */
function Timeline({ rows, at, setAt }: { rows: HistRow[]; at: number; setAt: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [sz, setSz] = useState({ w: 700, h: 420 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setSz({ w: Math.max(320, el.clientWidth), h: Math.max(300, el.clientHeight) }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const { w, h } = sz
  const n = rows.length, L = 118, R = 18
  const x = (i: number) => L + (i / Math.max(1, n - 1)) * (w - L - R)
  const step = (w - L - R) / Math.max(1, n - 1)
  const cliH = Math.min(120, h * 0.24), top = 84, vH = Math.max(60, h - top - cliH - 58)
  const vn = rows.map((r) => r.vni).filter((v): v is number => v != null)
  const vMin = Math.min(...vn), vMax = Math.max(...vn)
  const vy = (v: number) => top + vH - ((v - vMin) / Math.max(1, vMax - vMin)) * vH
  const c0 = top + vH + 30, cy = (v: number) => c0 + cliH / 2 - (Math.max(-S, Math.min(S, v)) / S) * (cliH / 2)
  const line = (f: (r: HistRow) => number | null | undefined, y: (v: number) => number) => rows.map((r, i) => (f(r) == null ? null : `${x(i)},${y(f(r)!)}`)).filter(Boolean).join(' ')
  const cur = rows[at]
  const seek = (e: React.MouseEvent) => {
    const r = ref.current!.getBoundingClientRect()
    setAt(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left - L) / (w - L - R)) * (n - 1)))))
  }
  const years = useMemo(() => {
    const out: { y: string; i: number }[] = []
    rows.forEach((r, i) => { const y = r.m.slice(0, 4); if (out.at(-1)?.y === y) out[out.length - 1].i = i; else out.push({ y, i }) })
    return out
  }, [rows])
  const px = x(at)
  if (!n) return null
  return (
    <div className='flex h-full min-h-0 flex-col'>
      <div ref={ref} className='relative min-h-0 flex-1 cursor-ew-resize select-none' onMouseDown={seek} onMouseMove={(e) => { if (e.buttons === 1) seek(e) }}>
        <svg width={w} height={h} className='block'>
          {years.filter((_, k) => k % 2 === 0).map(({ y, i }) => { const first = rows.findIndex((r) => r.m.startsWith(y)); return <g key={y}><line x1={x(first)} x2={x(first)} y1='22' y2={h - 8} stroke='#1f2430' /><text x={x(first) + 3} y={h - 10} fontSize='10' fill='#666c78'>{y}</text><title>{i}</title></g> })}
          <text x='8' y='41' fontSize='10.5' fill='#8b919c'>{t('Merrill Lynch')}</text>
          {rows.map((r, i) => <rect key={r.m} x={x(i) - step / 2} y='30' width={step + 0.6} height='16' fill={PHASE_COLOR[r.clock ?? ''] ?? '#2a2f3a'} opacity={i <= at ? 1 : 0.35} />)}
          <text x='8' y='67' fontSize='10.5' fill='#8b919c'>{t('China × US')}</text>
          {rows.map((r, i) => <rect key={r.m} x={x(i) - step / 2} y='56' width={step + 0.6} height='16' fill={QUAD_COLOR[scatterQuad(r)]} opacity={i <= at ? 1 : 0.35} />)}
          <text x='8' y={top + 12} fontSize='10.5' fill='#8b919c'>VNINDEX</text>
          <polygon points={`${x(0)},${top + vH} ${line((r) => r.vni, vy)} ${x(n - 1)},${top + vH}`} fill='#c9ced8' opacity='0.07' />
          <polyline points={line((r) => r.vni, vy)} fill='none' stroke='#c9ced8' strokeWidth='1.4' />
          <text x='8' y={c0 + 12} fontSize='10.5' fill='#8b919c'>{t('leading indicators')}</text>
          <text x='8' y={c0 + 25} fontSize='9.5' fill='#666c78'>{t('3-month change')}</text>
          <line x1={L} x2={w - R} y1={c0 + cliH / 2} y2={c0 + cliH / 2} stroke='#3a4150' />
          <polyline points={line((r) => r.cli_CHN_3m, cy)} fill='none' stroke='#ef8a4c' strokeWidth='1.3' />
          <polyline points={line(usOf, cy)} fill='none' stroke='#4c8dff' strokeWidth='1.3' />
          <text x={w - R} y={c0 + 10} fontSize='10' textAnchor='end'><tspan fill='#ef8a4c'>■ {t('China')}</tspan><tspan fill='#4c8dff'>  ■ {t('US')}</tspan></text>
          {/* playhead */}
          <line x1={px} x2={px} y1='22' y2={h - 22} stroke='#e8a33d' strokeWidth='1.5' />
          {cur?.vni != null && <circle cx={px} cy={vy(cur.vni)} r='4.5' fill='#e8a33d' stroke='#13161b' strokeWidth='1.5' />}
          <g transform={`translate(${Math.max(L, Math.min(w - R - 150, px - 75))},2)`}>
            <rect width='150' height='19' rx='4' fill='#e8a33d' />
            <text x='75' y='13.5' fontSize='11' fontWeight='700' textAnchor='middle' fill='#13161b'>{cur?.m}{cur?.vni != null ? ` · VNINDEX ${Math.round(cur.vni)}` : ''}</text>
          </g>
        </svg>
      </div>
      <div className='flex flex-none items-end gap-1 overflow-x-auto border-t border-desk-rule px-2 py-1.5'>
        {years.map(({ y, i }) => {
          const r = rows[i], on = rows[at]?.m.startsWith(y)
          const dx = Math.max(-S, Math.min(S, usOf(r))) / S * 15, dy = -Math.max(-S, Math.min(S, r.cli_CHN_3m ?? 0)) / S * 15
          return (
            <button key={y} onClick={() => setAt(i)} title={`${r.m} · ${r.clock ?? ''} · ${scatterQuad(r)}`} className={cn('flex-none rounded px-0.5 pb-0.5 text-center', on ? 'bg-desk-chip' : 'hover:bg-desk-chip/50')}>
              <svg width='44' height='44' viewBox='-22 -22 44 44'>
                <circle r='19' fill='none' stroke={PHASE_COLOR[r.clock ?? ''] ?? '#3a4150'} strokeWidth='3.5' />
                <line x1='-15' x2='15' stroke='#3a4150' /><line y1='-15' y2='15' stroke='#3a4150' />
                <circle cx={dx} cy={dy} r='3.2' fill={on ? '#e8a33d' : '#e6e8ec'} />
              </svg>
              <div className={cn('font-mono text-[9.5px]', on ? 'text-[#e8a33d]' : 'text-ink-3')}>{y}</div>
            </button>
          )
        })}
      </div>
      <div className='flex flex-none flex-wrap gap-x-3 px-3 pb-1 text-[10px] text-ink-3'>
        {PHASES.map((p) => <span key={p}><i className='mr-1 inline-block h-2 w-2 rounded-sm' style={{ background: PHASE_COLOR[p] }} />{t(p)}</span>)}
        <span>·</span>
        {Object.entries(QUAD_COLOR).map(([k, c]) => <span key={k}><i className='mr-1 inline-block h-2 w-2 rounded-sm' style={{ background: c }} />{t(k)}</span>)}
      </div>
    </div>
  )
}

function Row({ k, v, a }: { k: string; v: string; a?: string }) {
  return (
    <div className='flex gap-2 border-t border-desk-rule/50 py-0.5'>
      <span className='text-ink-2'>{t(k)}</span>
      <span className='ml-auto text-right text-ink'>{v}</span>
      {a && <span className='font-mono text-[10px] text-ink-3'>{a}</span>}
    </div>
  )
}
