// Overlay 5, the risk radar. Outer ring: the sources: the emerging-risk cards (invest risk radar, by state) and the
// risk chains (invest risk chains, by stage). Each chain's spoke fills inward by the share of its links that are lit,
// so an alert reads as spreading from the source (HEAD) through the VN links (CASCADE) toward the market. Inner ring:
// the market's sectors by their radar state. Centre: the gauge's mode and the base rate of a 10% fall in 6 months.
// Local only: holdings in a card's exposed basket are marked (invest deals watch); the public demo never serves them.
import { useNavigate } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { DEMO } from '@/demo/demo'
import { useSource } from '@/data/api'
import { t, useLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { Glow, Headline, LayerFrame, STATE_COLOR, Stat, TipCard, pc, type Tip } from './kit'

const pr = (v: number | null | undefined, d = 0) => (v == null ? '–' : `${(v * 100).toFixed(d)}%`)

type Card = { id: string; name: string; archetype: string; horizon: string; odds_12m: string; chain: string; state: string; action: string; exposed: string[]; beneficiaries: string[]; exposed_motion?: { x3: number | null; x12: number | null; as_of: string }; signals: { name: string; level: number; value: number | null; as_of: string }[]; signal_level: number }
type Radar = { as_of: string; cards: Card[]; sectors: { sector: string; x12: number | null; x3: number | null; state: string; as_of: string }[] }
type Link = { id: string; name: string; level: number; value: number | null; as_of: string; evidence?: string }
type Chain = { id: string; name: string; stage_key: string; stage: string; lit: number; known: number; p_event: number; p_next: number; next?: string; action: string; links: Link[]; risks: string[] }
type Chains = { as_of: string; chains: Chain[]; base_rate: { p: number; p_all?: number; n: number; bucket: string; dd_now: number; since: string; horizon: number } }
type Gauge = { as_of: string; mode: string; side: string; levels: Record<string, string>; values: Record<string, number | string[]> }
type Deals = { rows: { symbol: string; held: boolean }[] }

const CARD_STATE: Record<string, string> = { moving: '#ef5350', building: '#e8a33d', turning: '#26a69a', still: '#8b919c', dormant: '#3a4150' }
const STAGE: Record<string, string> = { CASCADE: '#ef5350', HEAD: '#ff8a50', DOMESTIC: '#e8a33d', CALM: '#3a4150' }
const MODE: Record<string, string> = { normal: '#26a69a', edge: '#e8a33d', emergency: '#ef5350' }

export function RiskRadar() {
  useLang()
  const nav = useNavigate()
  const radar = useSource<Radar>('map.radar')
  const chains = useSource<Chains>('map.chains')
  const gauge = useSource<Gauge>('gauge')
  const deals = useSource<Deals>('deals', undefined, { enabled: !DEMO })
  const [tip, setTip] = useState<Tip | null>(null)
  const [sel, setSel] = useState<string | null>(null)
  const held = useMemo(() => new Set((deals.data?.rows ?? []).filter((d) => d.held).map((d) => d.symbol)), [deals.data])
  const cards = radar.data?.cards ?? []
  const ch = chains.data?.chains ?? []
  const secs = radar.data?.sectors ?? []
  const srcN = [...ch.map((c) => ({ kind: 'chain' as const, c })), ...cards.map((c) => ({ kind: 'card' as const, c }))]
  const ang = (i: number, n: number) => (i / Math.max(1, n)) * Math.PI * 2 - Math.PI / 2
  const P = (r: number, a: number) => [400 + r * Math.cos(a), 400 + r * Math.sin(a)]
  const tipAt = (e: React.MouseEvent, tp: Omit<Tip, 'x' | 'y'>) => {
    const r = (e.currentTarget as SVGElement).ownerSVGElement!.getBoundingClientRect()
    setTip({ ...tp, x: e.clientX - r.left, y: e.clientY - r.top })
  }
  const g = gauge.data
  const br = chains.data?.base_rate
  const cur = sel ? srcN.find((s) => s.c.id === sel && (s.kind === 'chain' ? true : true)) : null
  const nCasc = ch.filter((c) => c.stage_key === 'CASCADE').length
  const loading = radar.isLoading || chains.isLoading
  return (
    <LayerFrame at='RADAR' asOf={chains.data?.as_of ?? radar.data?.as_of} src='invest risk radar · invest risk chains · invest risk gauge'
      foot={<span className='flex gap-2'>
        <span className='text-ink-3'>{t('sources: risk chains (squares) and emerging risks (dots)')}</span>
        {Object.entries(STAGE).map(([k, c]) => <span key={k} style={{ color: c }}>■ {k}</span>)}
        <span className='text-ink-3'>·</span>
        {Object.entries(CARD_STATE).map(([k, c]) => <span key={k} style={{ color: c }}>● {t(k)}</span>)}
      </span>}>
      {loading ? <div className='grid h-full place-items-center text-ink-3'>{t('loading')} invest risk radar / chains … ({t('about 1–2 minutes on a cold cache')})</div> : (
        <div className='grid h-full grid-cols-[minmax(0,1fr)_340px]'>
          <div className='flex min-h-0 flex-col'>
            <Headline q='What could hit the market?' a={<><span style={{ color: STAGE.CASCADE }}>{nCasc}</span> {t('of')} {ch.length} {t('risk chains have reached Vietnam')}</>}
              sub={t('Each spoke is one risk; the bar grows toward the centre as its warning links light. Click one for its links and the prepared action.')}>
              {g && <Stat v={g.mode} k='market mode' color={MODE[g.mode]} />}
              {br && <Stat v={pr(br.p)} k='P(−10% in 6 months), base rate' />}
              <Stat v={cards.filter((c) => c.state === 'moving').length} k='emerging risks moving' color={CARD_STATE.moving} />
              <Stat v={cards.filter((c) => c.state === 'building').length} k='building' color={CARD_STATE.building} />
            </Headline>
            <div className='relative min-h-0 flex-1'>
            <svg viewBox='0 0 800 800' className='h-full w-full' onMouseLeave={() => setTip(null)}>
              <Glow />
              <defs><linearGradient id='sweep' x1='0' y1='0' x2='1' y2='0'><stop offset='0%' stopColor='#4c8dff' stopOpacity='0' /><stop offset='100%' stopColor='#4c8dff' stopOpacity='0.22' /></linearGradient></defs>
              <circle cx='400' cy='400' r='390' fill='url(#vignette)' />
              {[360, 270, 170, 95].map((r) => <circle key={r} cx='400' cy='400' r={r} fill='none' stroke='#232a36' />)}
              <g pointerEvents='none'>
                <path d='M400,400 L760,400 A360,360 0 0 0 711.8,220 Z' fill='url(#sweep)' />
                <line x1='400' y1='400' x2='760' y2='400' stroke='#4c8dff' strokeOpacity='0.5' />
                <animateTransform attributeName='transform' type='rotate' from='0 400 400' to='360 400 400' dur='9s' repeatCount='indefinite' />
              </g>
              {/* spokes: chains fill inward by the lit share */}
              {srcN.map((s, i) => {
                const a = ang(i, srcN.length)
                const [x1, y1] = P(340, a)
                if (s.kind === 'card') {
                  const c = s.c as Card
                  const [x2, y2] = P(340 - 180 * (c.signal_level / 2), a)
                  return <line key={'card-' + c.id + 'l'} x1={x1} y1={y1} x2={x2} y2={y2} stroke={CARD_STATE[c.state] ?? '#3a4150'} strokeOpacity='0.5' strokeWidth='2' strokeDasharray='4 4' />
                }
                const c = s.c as Chain
                const f = c.known ? c.lit / c.known : 0
                const [x2, y2] = P(340 - 245 * f, a)
                const [x3, y3] = P(95, a)
                return (
                  <g key={c.id + 'l'}>
                    <line x1={x1} y1={y1} x2={x3} y2={y3} stroke='#20242c' strokeWidth='6' />
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={STAGE[c.stage_key] ?? '#3a4150'} strokeWidth='6' strokeLinecap='round' opacity='0.9' filter={c.stage_key === 'CASCADE' ? 'url(#glow)' : undefined} />
                  </g>
                )
              })}
              {/* inner ring: sectors */}
              {secs.map((s, i) => {
                const a = ang(i + 0.5, secs.length)
                const [x, y] = P(170, a)
                return (
                  <g key={s.sector} onMouseMove={(e) => tipAt(e, { title: s.sector, rows: [['state', s.state], ['excess vs market, 3m', pc(s.x3)], ['excess vs market, 12m', pc(s.x12)]], src: 'invest risk radar (sectors)', asOf: s.as_of })}>
                    <circle cx={x} cy={y} r='9' fill={CARD_STATE[s.state] ?? '#3a4150'} opacity='0.85' />
                    <text x={P(198, a)[0]} y={P(198, a)[1]} fontSize='9.5' fill='#8b919c' textAnchor='middle' dominantBaseline='middle'>{s.sector.length > 12 ? s.sector.slice(0, 11) + '…' : s.sector}</text>
                  </g>
                )
              })}
              {/* sources */}
              {srcN.map((s, i) => {
                const a = ang(i, srcN.length)
                const [x, y] = P(340, a)
                const [lx, ly] = P(378, a)
                const on = sel === s.c.id
                if (s.kind === 'chain') {
                  const c = s.c as Chain
                  return (
                    <g key={c.id} className='cursor-pointer' onClick={() => setSel(c.id)}
                      onMouseMove={(e) => tipAt(e, { title: `${c.id}: ${c.name}`, rows: [['stage', c.stage_key], ['links lit', `${c.lit} / ${c.known}`], ['P(VNINDEX −10% in 6m)', pr(c.p_event)], ['P(next link lights)', pr(c.p_next)], ['next link', c.next ?? '–']], src: 'invest risk chains', asOf: chains.data?.as_of })}>
                      <rect x={x - 9} y={y - 9} width='18' height='18' rx='3' fill={STAGE[c.stage_key] ?? '#3a4150'} stroke={on ? '#fff' : 'none'} strokeWidth='2' />
                      <text x={lx} y={ly} fontSize='10.5' fill='#e6e8ec' textAnchor='middle' dominantBaseline='middle'>{c.id}</text>
                    </g>
                  )
                }
                const c = s.c as Card
                const hit = !DEMO && c.exposed.some((x) => held.has(x))
                return (
                  <g key={'card-' + c.id} className='cursor-pointer' onClick={() => setSel(c.id)}
                    onMouseMove={(e) => tipAt(e, { title: c.name, rows: [['state', c.state], ['horizon', c.horizon], ['odds 12m', c.odds_12m], ['exposed', c.exposed.join(', ')], ['exposed basket 3m', pc(c.exposed_motion?.x3)], ['beneficiaries', c.beneficiaries.join(', ')]], src: 'invest risk radar', asOf: radar.data?.as_of, note: hit ? 'a holding is in the exposed basket (local only)' : undefined })}>
                    <circle cx={x} cy={y} r='9' fill={CARD_STATE[c.state] ?? '#3a4150'} stroke={on ? '#fff' : hit ? '#e8a33d' : 'none'} strokeWidth={hit ? 3 : 2} />
                    <text x={lx} y={ly} fontSize='10' fill='#8b919c' textAnchor='middle' dominantBaseline='middle'>{c.id}</text>
                  </g>
                )
              })}
              {/* centre */}
              {g && <g onMouseMove={(e) => tipAt(e, { title: `${t('gauge')}: ${g.mode} (${g.side})`, rows: Object.entries(g.levels).map(([k, v]) => [k, v]), src: 'invest risk gauge', asOf: g.as_of })}>
                <circle cx='400' cy='400' r='78' fill={MODE[g.mode] ?? '#3a4150'} opacity='0.2' />
                <circle cx='400' cy='400' r='78' fill='none' stroke={MODE[g.mode] ?? '#3a4150'} strokeWidth='2' filter='url(#glow)' />
                <text x='400' y='380' fontSize='13' fill='#e6e8ec' textAnchor='middle' fontWeight='700'>{t('VN market')}</text>
                <text x='400' y='400' fontSize='12' fill={MODE[g.mode]} textAnchor='middle'>{t('mode')}: {g.mode} ({g.side})</text>
                {br && <text x='400' y='420' fontSize='11' fill='#8b919c' textAnchor='middle'>P(−10% / 6m) {pr(br.p)} · {t('all buckets')} {pr(br.p_all ?? br.p)}</text>}
              </g>}
            </svg>
            <TipCard tip={tip} />
            </div>
          </div>
          <aside className='flex min-h-0 flex-col gap-1 overflow-auto border-l border-desk-rule px-3 py-2 text-[11.5px]'>
            {br && <div className='rounded border border-desk-rule p-2'>
              <b>{t('Base rate')}</b>: P(VNINDEX −10% {t('within')} {br.horizon} {t('sessions')}) = <b>{pr(br.p, 1)}</b> {t('at today’s drawdown bucket')} {br.bucket} (n {br.n}, {t('since')} {br.since})
            </div>}
            <b className='pt-1 text-[12px]'>{t('Chains, most advanced first')}</b>
            {[...ch].sort((a, b) => b.lit / Math.max(1, b.known) - a.lit / Math.max(1, a.known)).map((c) => (
              <button key={c.id} onClick={() => setSel(c.id)} className={cn('rounded px-1 py-0.5 text-left hover:bg-desk-chip/50', sel === c.id && 'bg-desk-chip/70')}>
                <span className='font-semibold' style={{ color: STAGE[c.stage_key] }}>{c.stage_key}</span> <b>{c.id}</b> <span className='text-ink-3'>{c.lit}/{c.known}</span>
                <div className='truncate text-ink-2'>{c.name}</div>
              </button>
            ))}
            {cur && <div className='mt-1 rounded border border-desk-rule p-2'>
              {cur.kind === 'chain' ? <>
                <b>{(cur.c as Chain).name}</b>
                <ol className='mt-1 space-y-0.5'>
                  {(cur.c as Chain).links.map((l) => <li key={l.id} className='flex gap-2'><span style={{ color: l.level >= 2 ? STATE_COLOR.stuck : l.level === 1 ? STATE_COLOR.leaking : '#666c78' }}>●</span><span className='text-ink-2'>{l.name}</span><span className='ml-auto font-mono text-[10px] text-ink-3'>{l.as_of}</span></li>)}
                </ol>
                <div className='mt-1 text-ink-2'>{t('Prepared action')}: {(cur.c as Chain).action}</div>
              </> : <>
                <b>{(cur.c as Card).name}</b>
                <div className='text-ink-2'>{(cur.c as Card).chain}</div>
                <div className='mt-1 text-ink-2'>{t('Prepared action')}: {(cur.c as Card).action}</div>
                <div className='mt-1'>{t('exposed')}: {(cur.c as Card).exposed.map((s) => <button key={s} className='mr-1 text-sym hover:underline' onClick={() => nav({ to: '/EQ/$fn/$sym', params: { fn: 'DES', sym: s } })}>{s}</button>)}</div>
                <div>{t('beneficiaries')}: {(cur.c as Card).beneficiaries.map((s) => <button key={s} className='mr-1 text-up hover:underline' onClick={() => nav({ to: '/EQ/$fn/$sym', params: { fn: 'DES', sym: s } })}>{s}</button>)}</div>
              </>}
            </div>}
          </aside>
        </div>
      )}
    </LayerFrame>
  )
}
