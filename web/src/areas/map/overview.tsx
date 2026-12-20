// MAP front page: the five layers as live cards, each with the one-line answer its layer gives today and a small
// picture of it. Every answer is read from the same desk sources as the layer itself; nothing is computed here.
import { Link } from '@tanstack/react-router'
import { useMemo, type ReactNode } from 'react'
import { useSource } from '@/data/api'
import { t, useLang } from '@/lib/i18n'
import { TONE, buildRoutes, type Tone } from './globe'
import { pc } from './kit'

type Sys = { as_of: string; state: string; bop_as_of: string; bop: { sum4: Record<string, number> }; chain: { stuck: string; links: { key: string; label: string; state: string; as_of: string }[] } }
type Week = { from: string; to: string; groups: { group: string; kind: string; share: number | null; ret: number }[] }
type World = { quadrant: string; months_in_quadrant: number; factors: { side: string; what: string; reads: string }[] }
type Chains = { as_of: string; chains: { id: string; name: string; stage_key: string; lit: number; known: number }[]; base_rate?: { p: number } }
type Gauge = { as_of: string; mode: string }

const ST: Record<string, string> = { flowing: '#26a69a', leaking: '#e8a33d', stuck: '#ef5350' }
const STAGE: Record<string, string> = { CASCADE: '#ef5350', HEAD: '#ff8a50', DOMESTIC: '#e8a33d', CALM: '#3a4150' }
const MODE: Record<string, string> = { normal: '#26a69a', edge: '#e8a33d', emergency: '#ef5350' }
const QUADS = ['China up, US down', 'both up', 'both down', 'China down, US up']

export function MapOverview() {
  useLang()
  const sys = useSource<Sys>('liq.system')
  const week = useSource<Week>('mkt.recap.week')
  const world = useSource<World>('mac.world')
  const chains = useSource<Chains>('map.chains')
  const gauge = useSource<Gauge>('gauge')
  const cw = useSource<Parameters<typeof buildRoutes>[0]['cw']>('eq.chn.watch')
  const com = useSource<{ rows: Parameters<typeof buildRoutes>[0]['com'] }>('com.board')
  const oil = useSource<Parameters<typeof buildRoutes>[0]['oil']>('com.oil')
  const pol = useSource<{ policies: Parameters<typeof buildRoutes>[0]['pol'] }>('cal.policies')
  const routes = useMemo(() => buildRoutes({ cw: cw.data, com: com.data?.rows, oil: oil.data, chains: chains.data as never, pol: pol.data?.policies, world: world.data, sys: sys.data }),
    [cw.data, com.data, oil.data, chains.data, pol.data, world.data, sys.data])
  const tally = (k: Tone) => routes.filter((r) => r.tone === k).length
  const links = sys.data?.chain.links ?? []
  const stuck = links.find((l) => l.key === sys.data?.chain.stuck)
  const secs = (week.data?.groups ?? []).filter((g) => g.kind === 'sector' && g.share != null).sort((a, b) => b.share! - a.share!)
  const ch = chains.data?.chains ?? []
  const nCasc = ch.filter((c) => c.stage_key === 'CASCADE').length
  const ready = world.data && cw.data && pol.data

  return (
    <section className='flex h-full min-h-0 flex-col overflow-auto rounded-md border border-desk-rule bg-desk-panel' style={{ backgroundImage: 'radial-gradient(1200px 500px at 20% -10%, rgba(76,141,255,0.10), transparent 60%), radial-gradient(900px 500px at 95% 110%, rgba(232,163,61,0.07), transparent 60%)' }}>
      <header className='px-8 pb-2 pt-7'>
        <div className='text-[10.5px] font-semibold uppercase tracking-[0.2em] text-ink-3'>{t('Money-flow map')}</div>
        <h1 className='mt-1 text-[26px] font-semibold leading-tight text-ink'>{t('Where is the money, and where is it going?')}</h1>
        <p className='mt-1 max-w-[760px] text-[12.5px] text-ink-2'>{t('Five pictures of the same market, from the whole world down to one stock. Each card shows what that picture says today; open one to see why.')}</p>
      </header>
      <div className='grid flex-1 grid-cols-1 gap-4 px-8 pb-8 pt-3 md:grid-cols-2 xl:grid-cols-6'>
        <Card n={1} fn='RIVER' span='xl:col-span-3' name='Money river' q='Where does the money stop?' accent='#ef5350'
          a={stuck ? <span style={{ color: ST.stuck }}>{stuck.label}</span> : '…'}
          sub={sys.data ? `${t('Tide')}: ${sys.data.state} · ${sys.data.as_of}` : ''} src='invest liquidity system'>
          <svg viewBox='0 0 300 70' className='h-[70px] w-full'>
            {links.map((l, i) => {
              const x = 22 + i * (256 / Math.max(1, links.length - 1)), c = ST[l.state] ?? (l.state.includes('below') ? ST.stuck : l.state.includes('above') ? ST.flowing : '#8b919c')
              return (
                <g key={l.key}>
                  {i > 0 && <line x1={x - 256 / (links.length - 1) + 9} x2={x - 9} y1='26' y2='26' stroke={c} strokeWidth={l.state === 'flowing' ? 6 : 3} strokeDasharray={l.state === 'flowing' ? undefined : '3 4'} opacity='0.8' />}
                  <circle cx={x} cy='26' r='8' fill={c} />
                  <text x={x} y='54' textAnchor='middle' fontSize='9' fill='#8b919c'>{l.label.split(' ')[0]}</text>
                </g>
              )
            })}
          </svg>
        </Card>
        <Card n={2} fn='GLOBE' span='xl:col-span-3' name='Trade map' q='What is the world doing to Vietnam now?' accent='#26a69a'
          a={ready ? <><span style={{ color: TONE.help }}>{tally('help')}</span> {t('routes helping')}, <span style={{ color: TONE.hurt }}>{tally('hurt')}</span> {t('hurting')}, <span style={{ color: TONE.mixed }}>{tally('mixed')}</span> {t('mixed')}</> : '…'}
          sub={t('China, the US, Gulf oil, Australian ore, Korean and Japanese factories, Europe')} src='invest world board · chain watch · policy list · risk chains'>
          <svg viewBox='0 0 300 70' className='h-[70px] w-full'>
            {routes.map((r, i) => {
              const a = Math.PI * (0.08 + 0.84 * (i / Math.max(1, routes.length - 1))), x = 150 - 130 * Math.cos(a), y = 64 - 54 * Math.sin(a)
              return <g key={r.id}><path d={`M150,64 Q${(150 + x) / 2},${y - 10} ${x},${y}`} fill='none' stroke={TONE[r.tone]} strokeWidth={1.2 + Math.min(r.items.length, 8) * 0.35} strokeDasharray={r.tone === 'calm' ? '2 4' : undefined} opacity='0.9' /><circle cx={x} cy={y} r='3' fill={TONE[r.tone]} /></g>
            })}
            <circle cx='150' cy='64' r='5' fill='#e8a33d' />
          </svg>
        </Card>
        <Card n={3} fn='CITY' span='xl:col-span-2' name='Market city' q='Where is the money trading?' accent='#4c8dff'
          a={secs[0] ? <>{t(secs[0].group)} <span className='text-[13px] font-normal text-ink-2'>{(secs[0].share! * 100).toFixed(0)}%</span></> : '…'}
          sub={week.data ? `${t('share of traded value, week')} ${week.data.from}..${week.data.to}` : ''} src='invest recap week'>
          <svg viewBox='0 0 300 70' className='h-[70px] w-full'>
            {secs.slice(0, 14).map((g, i) => {
              const h = 6 + 58 * Math.sqrt(g.share! / (secs[0].share || 1))
              return <rect key={g.group} x={8 + i * 20.5} y={68 - h} width='16' height={h} rx='1.5' fill={g.ret > 0 ? '#18d6ba' : '#ff4852'} opacity={0.35 + 0.65 * Math.min(1, Math.abs(g.ret) / 0.03)}><title>{`${g.group} ${(g.share! * 100).toFixed(1)}% · ${pc(g.ret)}`}</title></rect>
            })}
          </svg>
        </Card>
        <Card n={4} fn='CLOCK' span='xl:col-span-2' name='Cycle clock' q='Where are we in the cycle?' accent='#e8a33d'
          a={world.data ? t(world.data.quadrant) : '…'} sub={world.data ? `${world.data.months_in_quadrant} ${t('months')} · ${t('China and US leading indicators')}` : ''} src='invest world board'>
          <svg viewBox='0 0 300 70' className='h-[70px] w-full'>
            {QUADS.map((k, i) => {
              const on = k === world.data?.quadrant, x = 30 + (i % 2) * 122, y = 2 + Math.floor(i / 2) * 34
              return <g key={k}><rect x={x} y={y} width='118' height='30' rx='4' fill={on ? '#e8a33d' : '#232a38'} opacity={on ? 0.9 : 1} /><text x={x + 59} y={y + 19} textAnchor='middle' fontSize='8.5' fill={on ? '#13161b' : '#666c78'} fontWeight={on ? 700 : 400}>{t(k)}</text></g>
            })}
          </svg>
        </Card>
        <Card n={5} fn='RADAR' span='xl:col-span-2' name='Risk radar' q='What could hit the market?' accent='#ef5350'
          a={ch.length ? <><span style={{ color: STAGE.CASCADE }}>{nCasc}</span> {t('of')} {ch.length} {t('risk chains have reached Vietnam')}</> : '…'}
          sub={gauge.data ? <>{t('market mode')}: <b style={{ color: MODE[gauge.data.mode] }}>{gauge.data.mode}</b>{chains.data?.base_rate ? ` · P(−10% / 6m) ${(chains.data.base_rate.p * 100).toFixed(0)}%` : ''}</> : ''} src='invest risk chains · risk gauge'>
          <svg viewBox='0 0 300 70' className='h-[70px] w-full'>
            {ch.map((c, i) => {
              const x = 14 + i * (272 / Math.max(1, ch.length - 1)), h = 8 + 50 * (c.known ? c.lit / c.known : 0)
              return <g key={c.id}><rect x={x - 5} y='6' width='10' height='58' rx='2' fill='#232a38' /><rect x={x - 5} y={64 - h} width='10' height={h} rx='2' fill={STAGE[c.stage_key] ?? '#3a4150'}><title>{`${c.name}: ${c.lit}/${c.known}`}</title></rect></g>
            })}
          </svg>
        </Card>
      </div>
    </section>
  )
}

function Card(p: { n: number; fn: string; name: string; q: string; a: ReactNode; sub?: ReactNode; src: string; accent: string; span: string; children: ReactNode }) {
  return (
    <Link to='/$area/$fn' params={{ area: 'MAP', fn: p.fn }}
      className={`group relative flex min-h-[210px] flex-col overflow-hidden rounded-xl border border-desk-rule bg-[#161a22]/80 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-ink-3 hover:shadow-[0_12px_40px_-12px_rgba(0,0,0,0.8)] ${p.span}`}>
      <span className='pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full opacity-20 blur-3xl transition-opacity group-hover:opacity-40' style={{ background: p.accent }} />
      <div className='flex items-baseline gap-2'>
        <span className='font-mono text-[11px] text-ink-3'>0{p.n}</span>
        <b className='text-[13px] text-ink'>{t(p.name)}</b>
        <span className='ml-auto text-[11px] text-ink-3 transition group-hover:translate-x-0.5 group-hover:text-ink'>{t('open')} →</span>
      </div>
      <div className='mt-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-3'>{t(p.q)}</div>
      <div className='mt-0.5 text-[20px] font-semibold leading-snug text-ink'>{p.a}</div>
      {p.sub && <div className='mt-0.5 text-[11.5px] text-ink-2'>{p.sub}</div>}
      <div className='mt-auto pt-3'>{p.children}</div>
      <div className='mt-1 truncate font-mono text-[9.5px] text-ink-3'>{p.src}</div>
    </Link>
  )
}
