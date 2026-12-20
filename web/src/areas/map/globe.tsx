// Layer 2, the trade map: Vietnam between China's supply side, US demand, Gulf oil, Australian ore, Korean / Japanese
// FDI and Europe. A flat, Pacific-centred map (every route visible at once). Each route is one trade or money link;
// its colour is what the desk's boards say about it now: the world-trade board's factors, the chain watch (fired
// signals), the policy register (live trade policies), the risk chains (stage), the oil and commodity boards and the
// BOP's FDI line. That reading is context, not a tested signal. "Vietnam" zooms to the plant, port or park behind the
// listed names; those locations are public and approximate and carry no market number.
import { geoEqualEarth, geoGraticule10, geoMercator, geoPath, type GeoPermissibleObjects } from 'd3-geo'
import { useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useMarketBoard, useSource } from '@/data/api'
import { t, useLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { Glow, Headline, LayerFrame, Stat, pc } from './kit'

type Card = { symbol: string; chain: string; fired: { signal: string; sign: string; status: string; z: number | null; as_of: string }[] }
type ChainWatch = { as_of: string; cards: Card[] }
type ComRow = { key: string; name: string; state: string; as_of: string; '3m': number | null; '6m': number | null }
type Oil = { as_of: string; state: string; wti: number; wti_6m: number; lit: string[] }
type RiskChain = { id: string; name: string; stage_key: string; lit: number; known: number }
type Chains = { as_of: string; chains: RiskChain[] }
type Policy = { id: string; title: string; origin: string; domain: string; stage: string; direction: string; symbols_up?: string[]; symbols_down?: string[] }
type World = { factors: { side: string; what: string; reads: string }[] }
type Sys = { bop_as_of: string; bop: { sum4: Record<string, number> } }

export type Tone = 'help' | 'hurt' | 'mixed' | 'calm'
export const TONE: Record<Tone, string> = { help: '#26a69a', hurt: '#ef5350', mixed: '#e8a33d', calm: '#5c6370' }
const TONE_WORD: Record<Tone, string> = { help: 'Helping', hurt: 'Hurting', mixed: 'Mixed', calm: 'Quiet' }
type Item = { k: 'help' | 'hurt' | 'note'; text: string }
type Route = { id: string; from: string; to: string; title: string; carries: string; items: Item[]; tone: Tone; chains: string[]; src: string; asOf?: string }
type Site = { sym: string; lat: number; lng: number; site: string; chain: string }

// lon, lat of each end (a port or a capital: a drawing anchor, not data)
const PLACE: Record<string, { name: string; at: [number, number] }> = {
  VN: { name: 'Vietnam', at: [107.2, 15.6] }, CN: { name: 'China', at: [116.5, 33] }, US: { name: 'United States', at: [-118.24, 36] },
  ME: { name: 'Gulf', at: [50.16, 26.64] }, AU: { name: 'Australia', at: [121, -23] }, KR: { name: 'Korea', at: [127.5, 37.2] },
  JP: { name: 'Japan', at: [139.2, 36] }, EU: { name: 'Europe', at: [8, 50] },
}

// Public, approximate locations of the plant, port or park behind each name (no market data).
const SITES: Site[] = [
  { sym: 'HPG', lat: 15.39, lng: 108.79, site: 'Dung Quat steel complex', chain: 'steel' },
  { sym: 'BSR', lat: 15.4, lng: 108.82, site: 'Dung Quat refinery', chain: 'oil' },
  { sym: 'DPM', lat: 10.6, lng: 107.05, site: 'Phu My fertiliser plant', chain: 'fertiliser' },
  { sym: 'DCM', lat: 9.17, lng: 105.1, site: 'Ca Mau fertiliser plant', chain: 'fertiliser' },
  { sym: 'GAS', lat: 10.56, lng: 107.08, site: 'Phu My gas hub', chain: 'oil' },
  { sym: 'GMD', lat: 20.83, lng: 106.77, site: 'Nam Dinh Vu port, Hai Phong', chain: 'ports & shipping' },
  { sym: 'VSC', lat: 20.86, lng: 106.72, site: 'Hai Phong container terminals', chain: 'ports & shipping' },
  { sym: 'HAH', lat: 20.84, lng: 106.74, site: 'Hai Phong (container shipping)', chain: 'ports & shipping' },
  { sym: 'KBC', lat: 21.16, lng: 106.16, site: 'Que Vo industrial park, Bac Ninh', chain: 'industrial parks' },
  { sym: 'BCM', lat: 11.07, lng: 106.67, site: 'Binh Duong industrial parks', chain: 'industrial parks' },
  { sym: 'SZC', lat: 10.62, lng: 107.22, site: 'Chau Duc industrial park', chain: 'industrial parks' },
  { sym: 'IDC', lat: 10.64, lng: 107.06, site: 'Phu My II industrial park', chain: 'industrial parks' },
  { sym: 'VHC', lat: 10.46, lng: 105.63, site: 'Cao Lanh pangasius plants', chain: 'seafood' },
  { sym: 'ANV', lat: 10.38, lng: 105.43, site: 'Long Xuyen pangasius plants', chain: 'seafood' },
  { sym: 'FMC', lat: 9.6, lng: 105.97, site: 'Soc Trang shrimp plants', chain: 'seafood' },
  { sym: 'TNG', lat: 21.59, lng: 105.84, site: 'Thai Nguyen garment plants', chain: 'textiles' },
  { sym: 'MSH', lat: 20.42, lng: 106.17, site: 'Nam Dinh garment plants', chain: 'textiles' },
  { sym: 'STK', lat: 11.02, lng: 106.5, site: 'Cu Chi / Tay Ninh yarn plants', chain: 'textiles' },
  { sym: 'MSR', lat: 21.65, lng: 105.68, site: 'Nui Phao tungsten mine', chain: 'tungsten' },
  { sym: 'PPC', lat: 21.11, lng: 106.3, site: 'Pha Lai coal power', chain: 'power' },
  { sym: 'NT2', lat: 10.68, lng: 106.95, site: 'Nhon Trach 2 gas power', chain: 'power' },
  { sym: 'PAN', lat: 10.0, lng: 105.6, site: 'Mekong rice and seed', chain: 'rice' },
]

export function buildRoutes(x: { cw?: ChainWatch; com?: ComRow[]; oil?: Oil; chains?: Chains; pol?: Policy[]; world?: World; sys?: Sys }): Route[] {
  const H = (text: string): Item => ({ k: 'help', text })
  const B = (text: string): Item => ({ k: 'hurt', text })
  const W = (text: string): Item => ({ k: 'note', text })
  const chain = (id: string): Item[] => {
    const c = x.chains?.chains.find((q) => q.id === id)
    return c && c.stage_key !== 'CALM' && c.lit > 0 ? [B(`Risk chain "${c.name}": ${c.lit} of ${c.known} warning links are lit (${c.stage_key.toLowerCase()})`)] : []
  }
  const shock = (k: string): Item[] => { const r = x.com?.find((q) => q.key === k); return r && r.state !== 'normal' ? [W(`${r.name} price: ${r.state} (6 months ${pc(r['6m'])})`)] : [] }
  const fac = (side: string): Item[] => (x.world?.factors ?? []).filter((f) => f.side === side && f.reads !== 'neutral').map((f) => (f.reads === 'supportive' ? H : B)(f.what))
  const fired = (chains: string[], sig?: RegExp): Item[] => {
    const by = new Map<string, { syms: string[]; plus: boolean; status: string; as_of: string }>()
    for (const c of x.cw?.cards ?? []) if (chains.includes(c.chain)) for (const f of c.fired) if (!sig || sig.test(f.signal)) {
      const e = by.get(f.signal) ?? { syms: [], plus: f.sign === '+', status: f.status, as_of: f.as_of }
      e.syms.push(c.symbol); by.set(f.signal, e)
    }
    return [...by.entries()].map(([s, e]) => (e.plus ? H : B)(`Chain-watch signal "${s.replaceAll('_', ' ')}" fired for ${e.syms.join(', ')} (${e.status}${e.status === 'tested' ? '' : ', not yet tested'}, ${e.as_of})`))
  }
  const pols = (origin: string): Item[] => (x.pol ?? []).filter((p) => p.origin === origin && p.domain === 'trade' && !/expired/.test(p.stage))
    .map((p) => (p.direction === 'support' ? H : p.direction === 'restrict' ? B : W)(`Policy: ${p.title} (${p.stage}) [${p.id}]`))
  const fdi = x.sys?.bop.sum4.fdi_net
  const fdiItems: Item[] = fdi != null ? [(fdi > 0 ? H : B)(`Net FDI into Vietnam over 4 quarters: ${fdi > 0 ? '+' : ''}${fdi.toFixed(1)}bn USD, all countries (BOP ${x.sys?.bop_as_of})`)] : []
  const oil: Item[] = x.oil ? [(x.oil.state !== 'normal' ? B : W)(`WTI ${x.oil.wti} USD, 6 months ${pc(x.oil.wti_6m)}: ${x.oil.state}`), ...x.oil.lit.map(W)] : []
  const R = (id: string, from: string, to: string, carries: string, items: Item[], chains: string[], src: string, asOf?: string): Route => {
    const h = items.filter((i) => i.k === 'help').length, b = items.filter((i) => i.k === 'hurt').length
    const tone: Tone = h && b ? 'mixed' : h ? 'help' : b ? 'hurt' : items.length ? 'mixed' : 'calm'
    return { id, from, to, title: `${PLACE[from].name} → ${PLACE[to].name}`, carries, items, tone, chains, src, asOf }
  }
  return [
    R('vn-us', 'VN', 'US', 'Exports: garments, seafood, wood, electronics', [...fac('US'), ...fired(['textiles']), ...pols('US'), ...chain('US-TRADE')], ['textiles', 'seafood', 'ports & shipping'], 'invest world board · chain watch · policy list · risk chains', x.cw?.as_of),
    R('us-vn', 'US', 'VN', 'The dollar and interest rates', [...chain('FED-FX'), ...chain('US-FISCAL')], [], 'invest risk chains', x.chains?.as_of),
    R('cn-vn', 'CN', 'VN', 'Inputs: steel, yarn, chemicals, machinery', [...fac('China').filter((i) => i.k === 'hurt'), ...chain('CN-PROP'), ...shock('steel')], ['steel', 'textiles'], 'invest world board · risk chains · commodity board', x.chains?.as_of),
    R('vn-cn', 'VN', 'CN', 'Exports: seafood, rice, fruit, rubber', [...fac('China').filter((i) => i.k === 'help'), ...fired(['seafood', 'rice'], /cn_imports/), ...shock('rice')], ['seafood', 'rice'], 'invest world board · chain watch', x.cw?.as_of),
    R('me-vn', 'ME', 'VN', 'Crude oil and LNG', [...oil, ...chain('ME-OIL')], ['oil', 'fertiliser', 'power'], 'invest oil board · risk chains', x.oil?.as_of),
    R('au-vn', 'AU', 'VN', 'Iron ore and coking coal for the steel mills', [...shock('ironore'), ...shock('steel')], ['steel'], 'invest commodity board', x.com?.find((q) => q.key === 'ironore')?.as_of),
    R('kr-vn', 'KR', 'VN', 'Factory investment (FDI), electronics', fdiItems, ['industrial parks'], 'invest liquidity system (BOP)', x.sys?.bop_as_of),
    R('jp-vn', 'JP', 'VN', 'Factory investment (FDI)', fdiItems, ['industrial parks'], 'invest liquidity system (BOP)', x.sys?.bop_as_of),
    R('vn-eu', 'VN', 'EU', 'Exports under the EVFTA: garments, shoes, seafood', [], ['textiles', 'seafood'], 'no desk board reads this route yet'),
  ]
}

type Feat = { type: 'Feature'; properties: { n: string; iso: string }; geometry: object }
/** Natural Earth 110m countries, served from public/geo (public domain). */
function useGeo() {
  const [f, setF] = useState<Feat[] | null>(null)
  useEffect(() => { fetch('/geo/world110.json').then((r) => r.json()).then((d) => setF(d.features)).catch(() => setF([])) }, [])
  return f
}
function useSize() {
  const ref = useRef<HTMLDivElement>(null)
  const [s, setS] = useState({ w: 800, h: 520 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setS({ w: Math.max(360, el.clientWidth), h: Math.max(300, el.clientHeight) }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, s] as const
}
const count = (r: Route, k: Item['k']) => r.items.filter((i) => i.k === k).length

export function SupplyGlobe() {
  useLang()
  const nav = useNavigate()
  const cw = useSource<ChainWatch>('eq.chn.watch')
  const com = useSource<{ as_of: string; rows: ComRow[] }>('com.board')
  const oil = useSource<Oil>('com.oil')
  const chains = useSource<Chains>('map.chains')
  const pol = useSource<{ policies: Policy[] }>('cal.policies')
  const world = useSource<World>('mac.world')
  const sys = useSource<Sys>('liq.system')
  const board = useMarketBoard()
  const geo = useGeo()
  const [sel, setSel] = useState<string>('vn-us')
  const [hov, setHov] = useState<string | null>(null)
  const [view, setView] = useState<'world' | 'vn'>('world')
  const [box, size] = useSize()

  const routes = useMemo(() => buildRoutes({ cw: cw.data, com: com.data?.rows, oil: oil.data, chains: chains.data, pol: pol.data?.policies, world: world.data, sys: sys.data }),
    [cw.data, com.data, oil.data, chains.data, pol.data, world.data, sys.data])
  const cur = routes.find((r) => r.id === sel)
  const sites = useMemo(() => SITES.map((s) => {
    const fired = cw.data?.cards.find((c) => c.symbol === s.sym)?.fired ?? []
    const up = (pol.data?.policies ?? []).filter((p) => p.symbols_up?.includes(s.sym))
    const down = (pol.data?.policies ?? []).filter((p) => p.symbols_down?.includes(s.sym))
    const good = up.length + fired.filter((f) => f.sign === '+').length, bad = down.length + fired.filter((f) => f.sign !== '+').length
    const tone: Tone = good && bad ? 'mixed' : good ? 'help' : bad ? 'hurt' : 'calm'
    const why = [...fired.map((f) => `signal ${f.signal.replaceAll('_', ' ')} ${f.sign} (${f.status}, ${f.as_of})`), ...up.map((p) => `${p.id}: named a winner`), ...down.map((p) => `${p.id}: named a loser`)]
    const b = board.data?.find((q) => q.symbol === s.sym)
    return { ...s, tone, why, chg1m: b?.chg_1m ?? null, date: b?.date }
  }), [cw.data, pol.data, board.data])
  const onRoute = (s: Site) => !!cur?.chains.includes(s.chain)
  const tally = (k: Tone) => routes.filter((r) => r.tone === k).length
  const best = [...routes].sort((a, b) => b.items.length - a.items.length)[0]
  const asOf = [cw.data?.as_of, chains.data?.as_of, oil.data?.as_of].filter(Boolean).sort().at(-1)
  const open = (sym: string) => nav({ to: '/EQ/$fn/$sym', params: { fn: 'DES', sym } })

  const right = (
    <>
      <button className={cn('rounded px-1.5', view === 'world' ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink')} onClick={() => setView('world')}>{t('World routes')}</button>
      <button className={cn('rounded px-1.5', view === 'vn' ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink')} onClick={() => setView('vn')}>{t('Vietnam: plants and ports')}</button>
    </>
  )
  return (
    <LayerFrame at='GLOBE' right={right} asOf={asOf}
      src='invest world board · chain watch · policy list · risk chains · oil board · commodity board · liquidity system'
      foot={<span>{t('colour = what the desk’s boards read on the route now (context, not a tested signal); thicker = more readings')}</span>}>
      <div className='grid h-full grid-cols-[minmax(0,1fr)_350px]'>
        <div className='flex min-h-0 flex-col'>
          <Headline q='What is the world doing to Vietnam now?' a={best ? <>{t(PLACE[best.from].name)} → {t(PLACE[best.to].name)}: <span style={{ color: TONE[best.tone] }}>{t(TONE_WORD[best.tone]).toLowerCase()}</span></> : '–'}
            sub={t('Each line is one trade or money route. Click a line or a card to see why.')}>
            <Stat v={tally('help')} k='helping' color={TONE.help} />
            <Stat v={tally('hurt')} k='hurting' color={TONE.hurt} />
            <Stat v={tally('mixed')} k='mixed' color={TONE.mixed} />
            <Stat v={tally('calm')} k='quiet' color='#8b919c' />
          </Headline>
          <div ref={box} className='relative min-h-0 flex-1 overflow-hidden'>
            {view === 'world'
              ? <WorldMap geo={geo} w={size.w} h={size.h} routes={routes} sel={sel} hov={hov} onSel={setSel} onHov={setHov} />
              : <VnMap geo={geo} w={size.w} h={size.h} sites={sites} onRoute={onRoute} open={open} />}
          </div>
        </div>
        <aside className='flex min-h-0 flex-col gap-1.5 overflow-auto border-l border-desk-rule px-3 py-2 text-[11.5px]'>
          {routes.map((r) => {
            const on = r.id === sel
            return (
              <div key={r.id} onMouseEnter={() => setHov(r.id)} onMouseLeave={() => setHov(null)} onClick={() => setSel(r.id)}
                className={cn('cursor-pointer rounded border px-2 py-1.5', on ? 'border-ink-3 bg-desk-chip/60' : 'border-desk-rule hover:bg-desk-chip/30')} style={{ borderLeft: `3px solid ${TONE[r.tone]}` }}>
                <div className='flex items-baseline gap-2'>
                  <b className='text-[12px]'>{t(PLACE[r.from].name)} → {t(PLACE[r.to].name)}</b>
                  <span className='ml-auto whitespace-nowrap rounded px-1.5 text-[10.5px] font-semibold' style={{ color: TONE[r.tone], background: `${TONE[r.tone]}22` }}>{t(TONE_WORD[r.tone])}</span>
                </div>
                <div className='text-ink-2'>{t(r.carries)}</div>
                {!on && r.items.length > 0 && <div className='text-[10.5px] text-ink-3'>
                  {count(r, 'help') > 0 && <span style={{ color: TONE.help }}>▲ {count(r, 'help')} </span>}
                  {count(r, 'hurt') > 0 && <span style={{ color: TONE.hurt }}>▼ {count(r, 'hurt')} </span>}
                  {count(r, 'note') > 0 && <span>• {count(r, 'note')} {t('to watch')}</span>}
                </div>}
                {on && <RouteDetail r={r} sites={sites.filter(onRoute)} open={open} />}
              </div>
            )
          })}
        </aside>
      </div>
    </LayerFrame>
  )
}

type SiteRow = Site & { tone: Tone; why: string[]; chg1m: number | null; date?: string }

function RouteDetail({ r, sites, open }: { r: Route; sites: SiteRow[]; open: (s: string) => void }) {
  const group = (k: Item['k'], head: string, mark: string, col: string) => {
    const xs = r.items.filter((i) => i.k === k)
    return xs.length ? (
      <div className='mt-1.5'>
        <div className='text-[10.5px] font-semibold uppercase tracking-wide' style={{ color: col }}>{mark} {t(head)} ({xs.length})</div>
        <ul className='text-ink-2'>{xs.map((i, n) => <li key={n} className='border-t border-desk-rule/40 py-0.5'>{i.text}</li>)}</ul>
      </div>
    ) : null
  }
  return (
    <div onClick={(e) => e.stopPropagation()} className='cursor-default'>
      {r.items.length === 0 && <div className='mt-1 text-ink-3'>{t('No desk board reads this route yet: drawn so the gap is visible.')}</div>}
      {group('help', 'Helping Vietnam', '▲', TONE.help)}
      {group('hurt', 'Hurting Vietnam', '▼', TONE.hurt)}
      {group('note', 'To watch', '•', '#8b919c')}
      {sites.length > 0 && <div className='mt-1.5'>
        <div className='text-[10.5px] font-semibold uppercase tracking-wide text-ink-3'>{t('Listed names on this route')}</div>
        <div className='mt-0.5 flex flex-wrap gap-1'>
          {sites.map((s) => <button key={s.sym} title={`${s.site} · ${s.chain}`} onClick={() => open(s.sym)} className='rounded bg-desk-chip px-1.5 py-0.5 font-mono text-[10.5px] hover:text-white' style={{ borderBottom: `2px solid ${TONE[s.tone]}` }}>{s.sym}</button>)}
        </div>
      </div>}
      <div className='mt-1.5 font-mono text-[10px] text-ink-3'>{r.src}{r.asOf ? ` · ${t('as of')} ${r.asOf}` : ''}</div>
    </div>
  )
}

/** Pacific-centred world: Europe on the left edge, the US west coast on the right, Vietnam near the middle. */
function WorldMap({ geo, w, h, routes, sel, hov, onSel, onHov }: { geo: Feat[] | null; w: number; h: number; routes: Route[]; sel: string; hov: string | null; onSel: (id: string) => void; onHov: (id: string | null) => void }) {
  const proj = useMemo(() => geoEqualEarth().rotate([-128, 0]).fitExtent([[56, 26], [w - 70, h - 22]], { type: 'MultiPoint', coordinates: [[2, 58], [-112, 44], [121, -34], [50, 10]] }), [w, h])
  const path = useMemo(() => geoPath(proj), [proj])
  const grat = useMemo(() => path(geoGraticule10()) ?? '', [path])
  const land = useMemo(() => (geo ?? []).map((f) => ({ iso: f.properties.iso, d: path(f as unknown as GeoPermissibleObjects) ?? '' })), [geo, path])
  const P = (k: string) => proj(PLACE[k].at) as [number, number]
  const curve = (r: Route) => {
    const [x0, y0] = P(r.from), [x1, y1] = P(r.to)
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1
    const bend = Math.min(90, len * 0.22)
    const cx = (x0 + x1) / 2 - (dy / len) * bend, cy = (y0 + y1) / 2 + (dx / len) * bend
    // stop short of the ends so the arrow head and the dots stay readable
    const a = 9 / len, b = 1 - 13 / len
    const q = (s: number) => [(1 - s) ** 2 * x0 + 2 * (1 - s) * s * cx + s ** 2 * x1, (1 - s) ** 2 * y0 + 2 * (1 - s) * s * cy + s ** 2 * y1]
    const [sx, sy] = q(a), [ex, ey] = q(b), [mx, my] = q(0.5)
    return { d: `M${sx},${sy} Q${cx},${cy} ${ex},${ey}`, mx, my }
  }
  const order = [...routes].sort((a, b) => Number(a.id === sel) - Number(b.id === sel))
  const partners = Object.keys(PLACE).filter((k) => k !== 'VN')
  const labelSide: Record<string, [number, number, 'start' | 'end' | 'middle']> = { CN: [-10, -8, 'end'], KR: [0, -11, 'middle'], JP: [10, -2, 'start'], US: [0, -12, 'middle'], ME: [0, -12, 'middle'], AU: [0, 20, 'middle'], EU: [0, -12, 'middle'] }
  const [vx, vy] = P('VN')
  return (
    <svg width={w} height={h} className='block'>
      <style>{`@keyframes gflow{to{stroke-dashoffset:-28}} .gf{animation:gflow 1.6s linear infinite}`}</style>
      <defs>
        {(Object.keys(TONE) as Tone[]).map((k) => <marker key={k} id={`ah-${k}`} viewBox='0 0 10 10' refX='7' refY='5' markerWidth='4.2' markerHeight='4.2' orient='auto-start-reverse'><path d='M0,0 L10,5 L0,10 z' fill={TONE[k]} /></marker>)}
      </defs>
      <Glow />
      <rect width={w} height={h} fill='url(#vignette)' />
      <path d={grat} fill='none' stroke='#1d2330' strokeWidth='0.5' />
      <g>{land.map((f, i) => <path key={i} d={f.d} fill={f.iso === 'VNM' ? '#e8a33d' : '#222938'} stroke='#39425a' strokeWidth='0.5' />)}</g>
      {order.map((r) => {
        const c = curve(r), on = r.id === sel, hot = on || r.id === hov
        const wd = 1.6 + Math.min(r.items.length, 8) * 0.45
        return (
          <g key={r.id} className='cursor-pointer' opacity={hot ? 1 : 0.55} filter={hot ? 'url(#glow)' : undefined} onClick={() => onSel(r.id)} onMouseEnter={() => onHov(r.id)} onMouseLeave={() => onHov(null)}>
            <path d={c.d} fill='none' stroke='transparent' strokeWidth='14' />
            <path d={c.d} fill='none' stroke={TONE[r.tone]} strokeWidth={hot ? wd + 1 : wd} strokeDasharray={r.tone === 'calm' ? '3 5' : undefined} markerEnd={`url(#ah-${r.tone})`} strokeLinecap='round' />
            {r.tone !== 'calm' && <path d={c.d} fill='none' stroke='#fff' strokeOpacity='0.45' strokeWidth='1' strokeDasharray='3 11' className='gf' />}
          </g>
        )
      })}
      {partners.map((k) => {
        const [x, y] = P(k), [dx, dy, anchor] = labelSide[k]
        const rs = routes.filter((r) => r.from === k || r.to === k)
        return (
          <g key={k} pointerEvents='none'>
            <circle cx={x} cy={y} r='4' fill='#0e131b' stroke='#e6e8ec' strokeWidth='1.3' />
            <text x={x + dx} y={y + dy} textAnchor={anchor} fontSize='12' fontWeight='600' fill='#e6e8ec' stroke='#0b0e13' strokeWidth='3' paintOrder='stroke'>{t(PLACE[k].name)}</text>
            <text x={x + dx} y={y + dy + 12} textAnchor={anchor} fontSize='10' stroke='#0b0e13' strokeWidth='3' paintOrder='stroke'>
              {rs.map((r) => <tspan key={r.id} fill={TONE[r.tone]}>{r.from === 'VN' ? '← ' : '→ '}{t(TONE_WORD[r.tone]).toLowerCase()}  </tspan>)}
            </text>
          </g>
        )
      })}
      <g pointerEvents='none'>
        <circle cx={vx} cy={vy} r='7' fill='none' stroke='#e8a33d' strokeWidth='1.5'><animate attributeName='r' values='7;22' dur='2.4s' repeatCount='indefinite' /><animate attributeName='opacity' values='0.9;0' dur='2.4s' repeatCount='indefinite' /></circle>
        <circle cx={vx} cy={vy} r='6' fill='#e8a33d' stroke='#0b0e13' strokeWidth='1.5' filter='url(#glow)' />
        <text x={vx - 10} y={vy + 22} textAnchor='end' fontSize='13' fontWeight='700' fill='#e8a33d' stroke='#0b0e13' strokeWidth='3' paintOrder='stroke'>{t('Vietnam')}</text>
      </g>
      {(() => {
        const r = routes.find((q) => q.id === (hov ?? sel))
        if (!r) return null
        const c = curve(r), label = `${t(PLACE[r.from].name)} → ${t(PLACE[r.to].name)}: ${t(r.carries)}`
        const bw = Math.min(w - 16, label.length * 6.1 + 16), bx = Math.max(8, Math.min(w - bw - 8, c.mx - bw / 2))
        return (
          <g pointerEvents='none'>
            <rect x={bx} y={c.my - 26} width={bw} height='20' rx='3' fill='#232833' stroke={TONE[r.tone]} />
            <text x={bx + bw / 2} y={c.my - 12} textAnchor='middle' fontSize='11' fill='#e6e8ec'>{label}</text>
          </g>
        )
      })()}
      <g transform={`translate(12,${h - 62})`} fontSize='10.5' fill='#8b919c'>
        {(Object.keys(TONE) as Tone[]).map((k, i) => (
          <g key={k} transform={`translate(0,${i * 14})`}>
            <line x1='0' x2='22' y1='-3' y2='-3' stroke={TONE[k]} strokeWidth='3' strokeDasharray={k === 'calm' ? '3 4' : undefined} />
            <text x='28'>{t(k === 'help' ? 'helping Vietnam' : k === 'hurt' ? 'hurting Vietnam' : k === 'mixed' ? 'mixed, or only things to watch' : 'no desk reading yet')}</text>
          </g>
        ))}
      </g>
    </svg>
  )
}

/** Vietnam: the plant, port or park behind each listed name; the selected route's names are ringed. */
function VnMap({ geo, w, h, sites, onRoute, open }: { geo: Feat[] | null; w: number; h: number; sites: SiteRow[]; onRoute: (s: Site) => boolean; open: (s: string) => void }) {
  const proj = useMemo(() => geoMercator().fitExtent([[60, 20], [w - 150, h - 20]], { type: 'MultiPoint', coordinates: [[102.2, 8.4], [109.6, 23.4]] }), [w, h])
  const path = useMemo(() => geoPath(proj), [proj])
  const [tip, setTip] = useState<SiteRow | null>(null)
  // spread labels that share a spot (Hai Phong, Phu My, Dung Quat)
  const placed = useMemo(() => {
    const out: (SiteRow & { x: number; y: number; ly: number; left: boolean })[] = []
    for (const s of [...sites].sort((a, b) => b.lat - a.lat)) {
      const [x, y] = proj([s.lng, s.lat]) as [number, number]
      const left = s.lng < 106.2
      let ly = y + 3
      while (out.some((o) => o.left === left && Math.abs(o.ly - ly) < 12)) ly += 12
      out.push({ ...s, x, y, ly, left })
    }
    return out
  }, [sites, proj])
  const lx = (s: { x: number; left: boolean }) => (s.left ? Math.min(s.x - 26, proj([102.6, 0])![0]) : Math.max(s.x + 26, proj([109.8, 0])![0]))
  return (
    <div className='relative h-full w-full'>
      <svg width={w} height={h} className='block'>
        {(geo ?? []).map((f, i) => <path key={i} d={path(f as unknown as GeoPermissibleObjects) ?? ''} fill={f.properties.iso === 'VNM' ? '#2a2f3a' : '#161b23'} stroke={f.properties.iso === 'VNM' ? '#e8a33d' : '#2c3340'} strokeWidth={f.properties.iso === 'VNM' ? 1 : 0.5} />)}
        {placed.map((s) => {
          const on = onRoute(s), x2 = lx(s)
          return (
            <g key={s.sym} className='cursor-pointer' opacity={on ? 1 : 0.55} onClick={() => open(s.sym)} onMouseEnter={() => setTip(s)} onMouseLeave={() => setTip(null)}>
              <line x1={s.x} y1={s.y} x2={x2} y2={s.ly - 4} stroke='#3a4150' strokeWidth='0.8' />
              <circle cx={s.x} cy={s.y} r={on ? 5 : 3.5} fill={TONE[s.tone]} stroke={on ? '#fff' : '#0b0e13'} strokeWidth='1.2' />
              <text x={x2 + (s.left ? -4 : 4)} y={s.ly} textAnchor={s.left ? 'end' : 'start'} fontSize='11'>
                <tspan fontWeight='700' fill={on ? '#fff' : '#e6e8ec'}>{s.sym}</tspan><tspan fill='#8b919c'> {s.chain}</tspan>
              </text>
            </g>
          )
        })}
      </svg>
      <div className='absolute left-3 top-2 max-w-[260px] text-[11px] text-ink-3'>{t('Where the listed names make or ship things. Ringed dots sit on the selected route. Click a name to open the company. Locations are public and approximate.')}</div>
      {tip && <div className='pointer-events-none absolute bottom-3 left-3 w-[300px] rounded border border-desk-rule bg-desk-chip/95 px-2.5 py-1.5 text-[11px]'>
        <b>{tip.sym}</b> · {tip.site}
        <div className='text-ink-2'>{tip.chain}{tip.chg1m != null ? ` · 1m ${pc(tip.chg1m)}` : ''}</div>
        {tip.why.length ? tip.why.map((x, i) => <div key={i} className='text-ink-2'>· {x}</div>) : <div className='text-ink-3'>{t('no desk reading on this name now')}</div>}
        <div className='font-mono text-[10px] text-ink-3'>chain watch · policy list · market board{tip.date ? ` · ${tip.date}` : ''}</div>
      </div>}
    </div>
  )
}
