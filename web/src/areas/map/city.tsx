// Layer 3, the market city: each ICB sector is a district, each stock a building. Footprint and height follow the
// 20-session average traded value (invest screen universe), colour the return over the chosen window (market board or
// the universe's 3 months), glow today's traded value ÷ its 20-session average (where the crowd is looking). Click a
// building to draw its links (invest links graph: ownership groups and named relations); double-click opens the company.
// Local only: a gold beacon marks a holding and scaffolding an active deal (invest deals watch). Both are absent in the
// public demo, where the deals source is never served.
import { useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { DEMO } from '@/demo/demo'
import { useMarketBoard, useSource } from '@/data/api'
import { t, useLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { Headline, LayerFrame, TipCard, pc, type Tip } from './kit'

type Univ = Record<string, { sector: string; subsector?: string; close: number; adv20_value: number | null; ret_3m: number | null; pe?: number | null }>
type Deals = { date: string; rows: { symbol: string; held: boolean; status: string; playbook?: string }[] }
type Graph = Record<string, string[]>
type Win = '1d' | '1w' | '1m' | '3m'

type Rect = { x: number; y: number; w: number; h: number }
/** Squarified treemap (Bruls, Huizing, van Wijk): items with weights → rectangles in r. */
function squarify<T extends { w: number }>(items: T[], r: Rect): (T & { r: Rect })[] {
  const out: (T & { r: Rect })[] = []
  const total = items.reduce((s, i) => s + i.w, 0)
  if (!total) return out
  const scale = (r.w * r.h) / total
  const rest = items.map((i) => ({ ...i, a: i.w * scale })).sort((a, b) => b.a - a.a)
  let box = { ...r }
  while (rest.length) {
    const side = Math.min(box.w, box.h)
    const row: typeof rest = []
    let worst = Infinity
    while (rest.length) {
      const next = [...row, rest[0]]
      const s = next.reduce((q, i) => q + i.a, 0)
      const mx = Math.max(...next.map((i) => i.a)), mn = Math.min(...next.map((i) => i.a))
      const wr = Math.max((side * side * mx) / (s * s), (s * s) / (side * side * mn))
      if (wr > worst) break
      worst = wr
      row.push(rest.shift()!)
    }
    const s = row.reduce((q, i) => q + i.a, 0)
    const horiz = box.w >= box.h
    const thick = s / side
    let off = 0
    for (const i of row) {
      const len = i.a / thick
      const rr = horiz ? { x: box.x, y: box.y + off, w: thick, h: len } : { x: box.x + off, y: box.y, w: len, h: thick }
      off += len
      const { a: _a, ...orig } = i
      void _a
      out.push({ ...(orig as unknown as T), r: rr })
    }
    box = horiz ? { x: box.x + thick, y: box.y, w: box.w - thick, h: box.h } : { x: box.x, y: box.y + thick, w: box.w, h: box.h - thick }
  }
  return out
}

type Bld = { sym: string; sector: string; adv: number; ret: number | null; attn: number | null; r: Rect; h: number; held: boolean; deal?: string; c1d: number | null; c1m: number | null; c3m: number | null; date?: string }

function linksOf(sym: string, g?: Graph): string[] {
  if (!g) return []
  const out = new Set<string>(g[sym] ?? [])
  for (const [k, v] of Object.entries(g)) {
    if (k.startsWith('G:') && v.includes(sym)) v.forEach((s) => out.add(s))
    else if (v.includes(sym)) out.add(k)
  }
  out.delete(sym)
  return [...out].filter((s) => !s.startsWith('G:'))
}
const groupsOf = (sym: string, g?: Graph) => Object.entries(g ?? {}).filter(([k, v]) => k.startsWith('G:') && v.includes(sym)).map(([k]) => k.slice(2))

export function MarketCity() {
  useLang()
  const nav = useNavigate()
  const uni = useSource<Univ>('mkt.universe')
  const board = useMarketBoard()
  const deals = useSource<Deals>('deals', undefined, { enabled: !DEMO })
  const graph = useSource<Graph>('eq.rel.graph')
  const week = useSource<{ from: string; to: string; groups: { group: string; kind: string; share: number | null; ret: number; share_x?: number | null }[] }>('mkt.recap.week')
  const [win, setWin] = useState<Win>('1d')
  const [sel, setSel] = useState<string | null>(null)
  const [tip, setTip] = useState<Tip | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const scene = useRef<{ r: THREE.WebGLRenderer; s: THREE.Scene; c: THREE.PerspectiveCamera; o: OrbitControls; city: THREE.Group; links: THREE.Group; meshes: THREE.Mesh[] } | null>(null)

  const blds = useMemo<{ list: Bld[]; districts: { sector: string; r: Rect; adv: number }[] }>(() => {
    const u = uni.data
    if (!u) return { list: [], districts: [] }
    const bmap = new Map((board.data ?? []).map((b) => [b.symbol, b]))
    const dmap = new Map((deals.data?.rows ?? []).map((d) => [d.symbol, d]))
    const bySec = new Map<string, { sym: string; w: number }[]>()
    for (const [sym, v] of Object.entries(u)) {
      if (!v.adv20_value || v.adv20_value <= 0) continue
      const l = bySec.get(v.sector) ?? []
      l.push({ sym, w: v.adv20_value })
      bySec.set(v.sector, l)
    }
    const W = 100
    const secs = [...bySec.entries()].map(([sector, l]) => ({ sector, w: l.reduce((s, i) => s + i.w, 0), l }))
    const dist = squarify(secs, { x: -W / 2, y: -W / 2, w: W, h: W * 0.7 })
    const maxAdv = Math.max(...Object.values(u).map((v) => v.adv20_value ?? 0))
    const list: Bld[] = []
    for (const d of dist) {
      const pad = 0.9
      const inner = { x: d.r.x + pad, y: d.r.y + pad, w: Math.max(0.1, d.r.w - 2 * pad), h: Math.max(0.1, d.r.h - 2 * pad) }
      for (const b of squarify(d.l, inner)) {
        const v = u[b.sym]
        const m = bmap.get(b.sym)
        const ret = win === '1d' ? m?.chg_1d : win === '1w' ? m?.chg_1w : win === '1m' ? m?.chg_1m : v.ret_3m
        const dl = dmap.get(b.sym)
        list.push({
          sym: b.sym, sector: d.sector, adv: b.w, ret: ret ?? null,
          attn: m?.value_1d && b.w ? m.value_1d / b.w : null,
          r: b.r, h: 0.6 + 22 * Math.sqrt(b.w / maxAdv), held: !!dl?.held, deal: dl && !dl.held ? dl.status : undefined,
          c1d: m?.chg_1d ?? null, c1m: m?.chg_1m ?? null, c3m: v.ret_3m, date: m?.date,
        })
      }
    }
    return { list, districts: dist.map((d) => ({ sector: d.sector, r: d.r, adv: d.w })) }
  }, [uni.data, board.data, deals.data, win])

  // renderer, camera, controls once
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    r.setPixelRatio(Math.min(2, window.devicePixelRatio))
    el.appendChild(r.domElement)
    const s = new THREE.Scene()
    s.fog = new THREE.Fog(0x13161b, 140, 260)
    const c = new THREE.PerspectiveCamera(40, 1, 0.5, 600)
    c.position.set(-18, 64, 58)
    const o = new OrbitControls(c, r.domElement)
    o.enableDamping = true
    o.autoRotate = true
    o.autoRotateSpeed = 0.35
    o.addEventListener('start', () => { o.autoRotate = false })
    o.maxPolarAngle = Math.PI * 0.47
    o.target.set(0, 2, -15)
    s.add(new THREE.HemisphereLight(0xdfe8ff, 0x1a1d24, 0.9))
    const sun = new THREE.DirectionalLight(0xffffff, 1.1)
    sun.position.set(-60, 120, 40)
    s.add(sun)
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: 0x0f1218, roughness: 1 }))
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -0.05
    s.add(ground)
    const grid = new THREE.GridHelper(400, 100, 0x222a3a, 0x181d28)
    grid.position.y = -0.02
    s.add(grid)
    const rim = new THREE.DirectionalLight(0x4c8dff, 0.55)
    rim.position.set(80, 40, -90)
    s.add(rim)
    const city = new THREE.Group(), links = new THREE.Group()
    s.add(city, links)
    scene.current = { r, s, c, o, city, links, meshes: [] }
    const resize = () => { const w = el.clientWidth, h = el.clientHeight; r.setSize(w, h); c.aspect = w / Math.max(1, h); c.updateProjectionMatrix() }
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    resize()
    let raf = 0
    const loop = () => { o.update(); r.render(s, c); raf = requestAnimationFrame(loop) }
    loop()
    return () => { cancelAnimationFrame(raf); ro.disconnect(); o.dispose(); r.dispose(); el.removeChild(r.domElement); scene.current = null }
  }, [])

  // rebuild the city when the data or the window changes
  useEffect(() => {
    const sc = scene.current
    if (!sc) return
    disposeGroup(sc.city)
    sc.meshes = []
    for (const d of blds.districts) {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(d.r.w - 0.3, 0.12, d.r.h - 0.3), new THREE.MeshStandardMaterial({ color: 0x1b2130, roughness: 0.9 }))
      plate.position.set(d.r.x + d.r.w / 2, 0.06, d.r.y + d.r.h / 2)
      sc.city.add(plate)
      if (d.r.w > 6 && d.r.h > 4) {
        const lab = textSprite(d.sector.toUpperCase(), 0x9fb4ff)
        lab.position.set(d.r.x + d.r.w / 2, 0.9, d.r.y + d.r.h + 0.4)
        lab.scale.multiplyScalar(Math.max(0.6, Math.min(1.25, d.r.w / 20)));
        (lab.material as THREE.SpriteMaterial).opacity = 0.8;
        (lab.material as THREE.SpriteMaterial).depthTest = false
        lab.renderOrder = 5
        sc.city.add(lab)
      }
    }
    const geo = new THREE.BoxGeometry(1, 1, 1)
    geo.translate(0, 0.5, 0)
    const edge = new THREE.EdgesGeometry(geo)
    for (const b of blds.list) {
      const col = new THREE.Color(cityColor(b.ret, win === '1d' ? 0.035 : win === '1w' ? 0.07 : 0.15))
      const glow = b.attn == null ? 0 : Math.max(0, Math.min(1, (b.attn - 0.8) / 1.7))
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.22 + glow * 0.9, roughness: 0.42, metalness: 0.15 }))
      const fw = Math.max(0.25, b.r.w * 0.86), fd = Math.max(0.25, b.r.h * 0.86)
      m.scale.set(fw, b.h, fd)
      m.position.set(b.r.x + b.r.w / 2, 0.12, b.r.y + b.r.h / 2)
      m.userData = b
      sc.city.add(m)
      sc.meshes.push(m)
      const ol = new THREE.LineSegments(edge, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16 }))
      ol.scale.copy(m.scale)
      ol.position.copy(m.position)
      sc.city.add(ol)
      if (b.r.w > 2.2 && b.r.h > 1.6) {
        const lab = textSprite(b.sym, 0xe6e8ec)
        lab.position.set(m.position.x, b.h + 0.9, m.position.z)
        lab.scale.multiplyScalar(Math.max(0.6, Math.min(1.5, b.r.w / 5)))
        sc.city.add(lab)
      }
      if (b.held) {
        const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 10, 6), new THREE.MeshBasicMaterial({ color: 0xe8a33d, transparent: true, opacity: 0.8 }))
        beacon.position.set(m.position.x, b.h + 5.2, m.position.z)
        sc.city.add(beacon)
      }
      if (b.deal) {
        const sc2 = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(fw * 1.06, 3, fd * 1.06)), new THREE.LineBasicMaterial({ color: 0xe8a33d, transparent: true, opacity: 0.7 }))
        sc2.position.set(m.position.x, b.h + 1.6, m.position.z)
        sc.city.add(sc2)
      }
    }
  }, [blds, win])

  // link edges for the selected building
  useEffect(() => {
    const sc = scene.current
    if (!sc) return
    disposeGroup(sc.links)
    if (!sel) return
    const from = blds.list.find((b) => b.sym === sel)
    if (!from) return
    const pos = (b: Bld) => new THREE.Vector3(b.r.x + b.r.w / 2, b.h + 0.2, b.r.y + b.r.h / 2)
    const a = pos(from)
    for (const s of linksOf(sel, graph.data)) {
      const to = blds.list.find((b) => b.sym === s)
      if (!to) continue
      const z = pos(to)
      const mid = a.clone().lerp(z, 0.5)
      mid.y += 8 + a.distanceTo(z) * 0.25
      const curve = new THREE.QuadraticBezierCurve3(a, mid, z)
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(40)), new THREE.LineBasicMaterial({ color: 0x4c8dff, transparent: true, opacity: 0.9 }))
      sc.links.add(line)
    }
  }, [sel, blds, graph.data])

  // hover and click
  useEffect(() => {
    const el = ref.current
    const sc = scene.current
    if (!el || !sc) return
    const ray = new THREE.Raycaster()
    const hit = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const p = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1)
      ray.setFromCamera(p, sc.c)
      const h = ray.intersectObjects(sc.meshes, false)[0]
      return { b: h?.object.userData as Bld | undefined, x: e.clientX - rect.left, y: e.clientY - rect.top }
    }
    const move = (e: MouseEvent) => {
      const { b, x, y } = hit(e)
      el.style.cursor = b ? 'pointer' : 'grab'
      if (!b) return setTip(null)
      const ln = linksOf(b.sym, graph.data)
      const grp = groupsOf(b.sym, graph.data)
      setTip({
        x, y, title: `${b.sym} · ${b.sector}`, src: 'invest screen universe · market board · links graph', asOf: b.date,
        rows: [
          ['traded value, 20s avg', `${(b.adv / 1e9).toFixed(1)}bn VND`],
          ['today ÷ 20s average', b.attn == null ? '–' : `${b.attn.toFixed(2)}×`],
          ['1 day', pc(b.c1d)], ['1 month', pc(b.c1m)], ['3 months', pc(b.c3m)],
          ...(grp.length ? [['group', grp.join(', ')] as [string, string]] : []),
          ['links', ln.length ? `${ln.length}: ${ln.slice(0, 6).join(', ')}${ln.length > 6 ? ' …' : ''}` : 'none recorded'],
          ...(b.held ? [['book', 'held (local only)'] as [string, string]] : []),
          ...(b.deal ? [['deal', `${b.deal} (local only)`] as [string, string]] : []),
        ],
      })
    }
    const click = (e: MouseEvent) => { const { b } = hit(e); setSel(b ? b.sym : null) }
    const dbl = (e: MouseEvent) => { const { b } = hit(e); if (b) nav({ to: '/EQ/$fn/$sym', params: { fn: 'DES', sym: b.sym } }) }
    const leave = () => setTip(null)
    el.addEventListener('mousemove', move)
    el.addEventListener('click', click)
    el.addEventListener('dblclick', dbl)
    el.addEventListener('mouseleave', leave)
    return () => { el.removeEventListener('mousemove', move); el.removeEventListener('click', click); el.removeEventListener('dblclick', dbl); el.removeEventListener('mouseleave', leave) }
  }, [graph.data, nav])

  const wins: [Win, string][] = [['1d', '1 day'], ['1w', '1 week'], ['1m', '1 month'], ['3m', '3 months']]
  const right = (
    <>
      <span className='text-ink-3'>{t('colour')}</span>
      {wins.map(([w, lab]) => <button key={w} className={cn('rounded px-1.5', win === w ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink')} onClick={() => setWin(w)}>{t(lab)}</button>)}
    </>
  )
  const selL = sel ? linksOf(sel, graph.data) : []
  const secs = (week.data?.groups ?? []).filter((g) => g.kind === 'sector' && g.share != null).sort((a, b) => b.share! - a.share!)
  return (
    <LayerFrame at='CITY' right={right} asOf={board.data?.[0]?.date}
      src='invest screen universe (sector, 20-session value, 3m) · market board · invest links graph'
      foot={<span>{t('height and footprint: 20-session traded value · colour: return · glow: today ÷ 20-session value')}{DEMO ? '' : ` · ${t('gold beacon: held · scaffolding: active deal (local only)')}`}</span>}>
      <div className='grid h-full grid-cols-[minmax(0,1fr)_300px]'>
      <div className='flex min-h-0 flex-col'>
        <Headline q='Where is the money trading?' a={secs[0] ? <>{t(secs[0].group)} <span className='text-[12px] font-normal text-ink-2'>· {(secs[0].share! * 100).toFixed(0)}% {t('of this week’s traded value')}</span></> : '–'}
          sub={t('Each block is a stock: bigger and taller = more money traded; green up, red down; brighter = busier than usual today. Drag to turn, scroll to zoom.')}>
          <span className='flex items-center gap-1.5 text-[10.5px] text-ink-3'>−<i className='inline-block h-2 w-28 rounded-sm' style={{ background: 'linear-gradient(90deg,#ff4852,#4e586c,#18d6ba)' }} />+ {t(wins.find(([w]) => w === win)![1])}</span>
        </Headline>
        <div className='relative min-h-0 flex-1'>
      <div ref={ref} className='absolute inset-0' />
      <TipCard tip={tip} />
      {sel && <div className='absolute left-2 top-2 max-w-[300px] rounded border border-desk-rule bg-desk-chip/90 px-2 py-1 text-[11px]'>
        <b>{sel}</b> · {t('links')}: {selL.length ? selL.join(', ') : t('none recorded')}
        <div className='text-ink-3'>{t('double-click to open the company · click empty ground to clear')}</div>
      </div>}
      {uni.isLoading && <div className='absolute inset-0 grid place-items-center text-ink-3'>{t('loading')} invest screen universe …</div>}
        </div>
      </div>
      <aside className='flex min-h-0 flex-col gap-0.5 overflow-auto border-l border-desk-rule px-3 py-2 text-[11.5px]'>
        <b className='text-[12px]'>{t('Sectors this week')}</b>
        <div className='pb-1 text-[10.5px] text-ink-3'>{t('share of traded value · return · vs the 60 sessions before')}</div>
        {secs.map((g) => (
          <div key={g.group} className='border-t border-desk-rule/50 py-1'>
            <div className='flex items-baseline gap-2'>
              <span className='truncate text-ink'>{t(g.group)}</span>
              <span className='ml-auto tabular-nums' style={{ color: g.ret > 0 ? '#18d6ba' : '#ff4852' }}>{pc(g.ret)}</span>
            </div>
            <div className='flex items-center gap-2'>
              <span className='h-1.5 flex-1 overflow-hidden rounded-sm bg-desk-chip'><i className='block h-full rounded-sm' style={{ width: `${Math.min(100, (g.share! / (secs[0].share || 1)) * 100)}%`, background: g.ret > 0 ? '#18d6ba' : '#ff4852', opacity: 0.75 }} /></span>
              <span className='w-10 text-right tabular-nums text-ink-2'>{(g.share! * 100).toFixed(1)}%</span>
              <span className='w-9 text-right font-mono text-[10px] text-ink-3'>{g.share_x != null ? `${g.share_x.toFixed(1)}×` : ''}</span>
            </div>
          </div>
        ))}
        <div className='pt-1 font-mono text-[10px] text-ink-3'>invest recap week{week.data ? ` · ${week.data.from}..${week.data.to}` : ''}</div>
      </aside>
      </div>
    </LayerFrame>
  )
}

/** Return colour for a building: slate at zero, vivid teal up, vivid red down. */
function cityColor(v: number | null | undefined, r: number): string {
  if (v == null || Number.isNaN(v)) return '#4a5263'
  const x = Math.max(-1, Math.min(1, v / r)), k = Math.pow(Math.abs(x), 0.7)
  const a = [78, 88, 108], b = x >= 0 ? [24, 214, 186] : [255, 72, 82]
  const c = a.map((ai, i) => Math.round(ai + (b[i] - ai) * k))
  return `rgb(${c[0]},${c[1]},${c[2]})`
}

function disposeGroup(g: THREE.Group) {
  for (const o of [...g.children]) {
    g.remove(o)
    o.traverse((x) => {
      const m = x as THREE.Mesh
      if (m.geometry && !['BoxGeometry', 'EdgesGeometry'].includes(m.geometry.type)) m.geometry.dispose()
      const mat = m.material as THREE.Material | THREE.Material[] | undefined
      if (Array.isArray(mat)) mat.forEach((q) => q.dispose())
      else if (mat) { (mat as THREE.SpriteMaterial).map?.dispose(); mat.dispose() }
    })
  }
}

function textSprite(text: string, color: number) {
  const cv = document.createElement('canvas')
  const ctx = cv.getContext('2d')!
  const f = 48
  ctx.font = `600 ${f}px Inter, system-ui, sans-serif`
  const w = Math.ceil(ctx.measureText(text).width) + 16
  cv.width = w
  cv.height = f + 16
  ctx.font = `600 ${f}px Inter, system-ui, sans-serif`
  ctx.fillStyle = `#${color.toString(16).padStart(6, '0')}`
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 8, cv.height / 2)
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }))
  sp.scale.set((w / cv.height) * 1.6, 1.6, 1)
  return sp
}
