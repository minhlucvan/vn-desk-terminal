// Overlay 4, the cycle clock. Inside: China's and the world's OECD leading indicators (3-month change) month by month
// since 2007, today's dot with its trail; the four quadrants carry what VNINDEX did after such months (invest world
// study, research/equity/world_trade_results.json). Middle ring: the Merrill Lynch investment clock phase the desk's
// monthly matrix records. Outer ring: the world-trade baskets, coloured by their measured excess return in today's
// quadrant. Side: the AI transition's Perez phase and two clocks (invest transition board), and the rate regimes.
import { useMemo, useState } from 'react'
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
  const trail = rows.slice(-span)
  const last = rows.at(-1)
  const phaseNow = (fh.data?.months ?? []).at(-1)?.clock ?? undefined
  const quad = world.data?.quadrant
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
      <span className='text-ink-3'>{t('trail')}</span>
      {[12, 36, 120, 240].map((n) => <button key={n} className={cn('rounded px-1.5', span === n ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink')} onClick={() => setSpan(n)}>{n === 240 ? t('since 2007') : `${n}m`}</button>)}
    </>
  )
  return (
    <LayerFrame at='CLOCK' right={right} asOf={last?.m} src='macro_matrix (OECD CLIs, Merrill Lynch clock) · world_trade_results.json · invest world board · regimes now · transition board'
      foot={<span>{t('inside: US (x) and China (y) leading indicators, 3-month change; the desk’s quadrant uses a wider score')}</span>}>
      <div className='grid h-full grid-cols-[minmax(0,1fr)_330px]'>
        <div className='flex min-h-0 flex-col'>
          <Headline q='Where are we in the cycle?' a={<>{t(quad ?? '–')} <span className='text-[12px] font-normal text-ink-2'>· {world.data?.months_in_quadrant ?? '–'} {t('months')}</span></>}
            sub={t('The gold dot is this month; the trail is where we came from. Hover anything for its record.')}>
            <Stat v={<span style={{ color: PHASE_COLOR[phaseNow ?? ''] }}>{t(phaseNow ?? '–')}</span>} k='Merrill Lynch phase' />
            {qs && <Stat v={pc(qs['6m'])} k='VNINDEX 6m after such months' color={qs['6m'] > 0 ? '#26a69a' : '#ef5350'} />}
            {qs && <Stat v={`${Math.round(qs['6m_up'] * 100)}%`} k='of them rose' />}
            {qs && <Stat v={qs.months} k='months on record' />}
          </Headline>
          <div className='relative min-h-0 flex-1'>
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
                  {on && <text x={400 + d.x * R0 * 0.55} y={400 - d.y * R0 * 0.84 + 30} fontSize='10.5' fill='#e8a33d' textAnchor='middle'>★ {t('the desk’s quadrant')} ({world.data?.months_in_quadrant} {t('months')})</text>}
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
        </div>
        <aside className='flex min-h-0 flex-col gap-1 overflow-auto border-l border-desk-rule px-3 py-2 text-[11.5px]'>
          <b className='text-[12px]'>{t('Where we are')}</b>
          <Row k='World trade quadrant' v={`${quad ?? '–'} (${world.data?.months_in_quadrant ?? '–'} ${t('months')})`} a='invest world board' />
          <Row k='China / US score' v={`${sg(world.data?.china_score, 2)} / ${sg(world.data?.us_score, 2)}`} />
          <Row k='Merrill Lynch clock' v={phaseNow ?? '–'} a={last?.m} />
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

function Row({ k, v, a }: { k: string; v: string; a?: string }) {
  return (
    <div className='flex gap-2 border-t border-desk-rule/50 py-0.5'>
      <span className='text-ink-2'>{t(k)}</span>
      <span className='ml-auto text-right text-ink'>{v}</span>
      {a && <span className='font-mono text-[10px] text-ink-3'>{a}</span>}
    </div>
  )
}
