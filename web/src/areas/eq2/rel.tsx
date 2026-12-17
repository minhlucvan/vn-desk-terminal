// EQ REL: the stock relationship map (`invest links show|cascade|graph`): ownership, groups, shared people
// and holders, chains; and how linked names have moved when this stock takes news.
import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useSource } from '@/data/api'
import { C, EChart } from '@/widgets/charts'
import { Frame, td, th } from '@/widgets/frame'
import type { WidgetProps } from '@/screens/types'
import { cn } from '@/lib/utils'
import { gate, Md, NA, num, sections, symOf, useNote } from './common'
import { t as tr } from '@/lib/i18n'

type Edge = { a: string; b: string; type: string; pct?: number; via?: string; detail?: string; source?: string; as_of?: string; status?: string }
type Show = { edges: Edge[]; same_subsector: string[] }
type Graph = Record<string, string[]>
type Direct = {
  symbol: string
  link: string
  d0_n: number
  d0_beta: number | null
  d0_t: number | null
  d0_hit: number | null
  d1_5_mean: number | null
  d1_5_t: number | null
  d1_20_mean: number | null
  d1_20_t: number | null
}
type Implied = { symbol: string; via: string; link: string; beta_via: number; beta_2: number; implied_beta: number; n2: number }
type Cascade = { symbol: string; events: number; event_source: string; direction: string | number; years: number; direct: Direct[]; implied: Implied[] }

const nm = (s: string) => (s.startsWith('G:') ? s.slice(2) : s)
const TYPE_COLOR: Record<string, string> = { owns: C.fn, group: C.sym, insider: '#a78bfa', holder: '#22d3ee', chain: C.up, subsector: C.ink3 }
const edgeLabel = (e: Edge) => `${e.type}${e.pct ? ` ${(e.pct * 100).toFixed(1)}%` : ''}`

type Tab = '1 hop' | 'Cascade' | 'Whole graph'

export function RelMap({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const [tab, setTab] = useState<Tab>('1 hop')
  const nav = useNavigate()
  const show = useSource<Show>('eq.rel.show', { symbol: sym })
  const casc = useSource<Cascade>('eq.rel.cascade', { symbol: sym }, { enabled: tab === 'Cascade' })
  const whole = useSource<Graph>('eq.rel.graph', undefined, { enabled: tab === 'Whole graph' })
  const onClick = useCallback(
    (p: unknown) => {
      const n = (p as { dataType?: string; data?: { id?: string } }).data?.id
      if ((p as { dataType?: string }).dataType === 'node' && n && /^[A-Z0-9]{3}$/.test(n) && n !== sym) nav({ to: '/EQ/$fn/$sym', params: { fn: 'REL', sym: n } })
    },
    [nav, sym]
  )

  const option = useMemo(() => {
    const base = (nodes: object[], links: object[], cats: string[], force = { repulsion: 220, edgeLength: [60, 140] }) => ({
      tooltip: { formatter: (x: { data: { tip?: string; name?: string } }) => x.data.tip ?? x.data.name ?? '' },
      legend: { data: cats, bottom: 0, textStyle: { color: C.ink2, fontSize: 10 }, itemWidth: 10, itemHeight: 8 },
      series: [
        {
          type: 'graph',
          layout: 'force',
          roam: true,
          draggable: true,
          force,
          categories: cats.map((c) => ({ name: c, itemStyle: { color: TYPE_COLOR[c] ?? C.ink2 } })),
          label: { show: true, color: C.ink, fontSize: 10.5, position: 'right' },
          edgeLabel: { show: false },
          lineStyle: { color: C.ink3, opacity: 0.7, curveness: 0.05 },
          emphasis: { focus: 'adjacency', edgeLabel: { show: true, color: C.ink2, fontSize: 10, formatter: (x: { data: { label?: string } }) => x.data.label ?? '' } },
          data: nodes,
          links,
        },
      ],
    })
    if (tab === '1 hop') {
      const d = show.data
      if (!d) return null
      const nodes = new Map<string, object>()
      nodes.set(sym, { id: sym, name: sym, symbolSize: 26, category: 'self', itemStyle: { color: C.sym }, label: { fontWeight: 'bold' } })
      const links: object[] = []
      for (const e of d.edges) {
        const o = e.a === sym ? e.b : e.a
        if (!nodes.has(o)) nodes.set(o, { id: o, name: nm(o), symbolSize: o.startsWith('G:') ? 18 : 14, category: e.type, symbol: o.startsWith('G:') ? 'rect' : 'circle' })
        links.push({
          source: e.a,
          target: e.b,
          label: edgeLabel(e),
          lineStyle: { color: TYPE_COLOR[e.type] ?? C.ink3, width: e.pct ? 1 + Math.min(4, e.pct * 10) : 1.2 },
          tip: `${nm(e.a)} → ${nm(e.b)}: ${edgeLabel(e)}${e.via ? ` · via ${e.via}` : ''}${e.as_of ? ` · ${e.as_of}` : ''} (${e.status ?? ''})`,
        })
      }
      for (const s of d.same_subsector.slice(0, 20)) {
        if (nodes.has(s)) continue
        nodes.set(s, { id: s, name: s, symbolSize: 8, category: 'subsector' })
        links.push({ source: sym, target: s, lineStyle: { color: C.ink3, type: 'dashed', opacity: 0.4 }, label: 'same subsector' })
      }
      const cats = ['self', ...Array.from(new Set(d.edges.map((e) => e.type))), ...(d.same_subsector.length ? ['subsector'] : [])]
      return base([...nodes.values()], links, cats)
    }
    if (tab === 'Cascade') {
      const d = casc.data
      if (!d) return null
      const nodes = new Map<string, object>()
      nodes.set(sym, { id: sym, name: sym, symbolSize: 26, category: 'self', itemStyle: { color: C.sym } })
      const links: object[] = []
      for (const r of d.direct) {
        const b = r.d0_beta ?? 0
        nodes.set(r.symbol, {
          id: r.symbol,
          name: r.symbol,
          symbolSize: 8 + Math.min(18, Math.abs(b) * 30),
          category: 'direct',
          itemStyle: { color: b >= 0 ? C.up : C.down },
          tip: `${r.symbol} (${r.link}): day-0 beta ${num(r.d0_beta)} (t ${num(r.d0_t, 1)}, hit ${num(r.d0_hit, 2)}, n ${r.d0_n})`,
        })
        links.push({ source: sym, target: r.symbol, label: `β ${num(r.d0_beta)}`, lineStyle: { color: b >= 0 ? C.up : C.down, width: 1 + Math.min(4, Math.abs(b) * 8) } })
      }
      for (const r of d.implied.slice(0, 15)) {
        if (!nodes.has(r.symbol))
          nodes.set(r.symbol, { id: r.symbol, name: r.symbol, symbolSize: 7, category: 'second hop', tip: `${r.symbol} via ${r.via} (${r.link}): implied beta ${num(r.implied_beta, 4)}` })
        links.push({ source: r.via, target: r.symbol, label: `implied ${num(r.implied_beta, 4)}`, lineStyle: { color: C.ink3, type: 'dashed' } })
      }
      return base([...nodes.values()], links, ['self', 'direct', 'second hop'])
    }
    const g = whole.data
    if (!g) return null
    const near = new Set<string>([sym])
    for (const [p, ms] of Object.entries(g)) if (p === sym || ms.includes(sym)) [p, ...ms].forEach((x) => near.add(x))
    const nodes = new Map<string, object>()
    const links: object[] = []
    for (const [p, ms] of Object.entries(g)) {
      const isG = p.startsWith('G:')
      if (!nodes.has(p)) nodes.set(p, { id: p, name: nm(p), symbol: isG ? 'rect' : 'circle', symbolSize: 6 + Math.min(14, ms.length * 1.5), category: isG ? 'group' : 'owns' })
      for (const m of ms) {
        if (!nodes.has(m)) nodes.set(m, { id: m, name: m, symbolSize: 6, category: 'member' })
        links.push({ source: p, target: m, label: isG ? 'group' : 'owns ≥ 20%' })
      }
    }
    const list = [...nodes.values()].map((n) => {
      const id = (n as { id: string }).id
      if (id === sym) return { ...n, category: 'self', symbolSize: 20, itemStyle: { color: C.sym }, label: { show: true, fontWeight: 'bold' } }
      return { ...n, label: { show: near.has(id) || (n as { category: string }).category === 'group' }, itemStyle: near.has(id) ? undefined : { opacity: 0.55 } }
    })
    return base(list, links, ['self', 'group', 'owns', 'member'], { repulsion: 60, edgeLength: [20, 50] })
  }, [tab, show.data, casc.data, whole.data, sym])

  const active = tab === '1 hop' ? show : tab === 'Cascade' ? casc : whole
  const cmd = tab === '1 hop' ? `invest links show ${sym}` : tab === 'Cascade' ? `invest links cascade ${sym}` : 'invest links graph'
  const g = gate(active, cmd)
  return (
    <Frame
      title='Relationship map'
      size={size}
      src={cmd}
      meta={active.meta}
      head={
        <div className='flex gap-1'>
          {(['1 hop', 'Cascade', 'Whole graph'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn('rounded px-1.5 text-[11px]', t === tab ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink-2')}
            >
              {t}
            </button>
          ))}
        </div>
      }
    >
      {g ??
        (option ? (
          <div className='flex h-full min-h-[260px] flex-col'>
            <div className='min-h-0 flex-1'>
              <EChart option={option} onClick={onClick} />
            </div>
            <div className='px-3 pb-1 text-[10.5px] text-ink-3'>
              {tab === '1 hop' && 'Direct links from the graph; dashed = same subsector. Click a ticker to open its map.'}
              {tab === 'Cascade' &&
                `Node size and colour = day-0 event beta (green moves with ${sym}, red against); dashed = implied second hop. A cascade is a hypothesis, not a trade.`}
              {tab === 'Whole graph' && `Listed members per group and listed parents (owns ≥ 20%); ${sym}'s neighbourhood labelled.`}
            </div>
          </div>
        ) : (
          <NA why='no graph data' />
        ))}
    </Frame>
  )
}

export function RelLinks({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const q = useSource<Show>('eq.rel.show', { symbol: sym })
  const g = gate(q, `invest links show ${sym}`)
  const d = q.data
  return (
    <Frame title='Links' size={size} src={`invest links show ${sym}`} meta={q.meta}>
      {g ??
        (d && d.edges.length ? (
          <>
            <table className='w-full text-[11.5px]'>
              <thead className='sticky top-0 bg-desk-panel'>
                <tr className='border-b border-desk-rule'>
                  <th className={th}>{tr('link')}</th>
                  <th className={th}>{tr('with')}</th>
                  <th className={th}>%</th>
                  <th className={th}>{tr('via')}</th>
                  <th className={th}>{tr('as of')}</th>
                  <th className={th}>{tr('status')}</th>
                </tr>
              </thead>
              <tbody>
                {d.edges.map((e, i) => {
                  const o = e.a === sym ? e.b : e.a
                  const dir = e.type === 'owns' ? (e.a === sym ? 'owns' : 'owned by') : e.type
                  return (
                    <tr key={i} className='border-b border-desk-rule/50' title={[e.detail, e.source].filter(Boolean).join(' · ')}>
                      <td className={td}>{dir}</td>
                      <td className={cn(td, o.startsWith('G:') ? 'text-ink' : 'text-sym')}>{nm(o)}</td>
                      <td className={td}>{e.pct ? `${(e.pct * 100).toFixed(1)}%` : '–'}</td>
                      <td className={cn(td, 'max-w-[180px] truncate text-ink-2')}>{e.via ?? '–'}</td>
                      <td className={cn(td, 'text-ink-2')}>{e.as_of || '–'}</td>
                      <td className={cn(td, 'text-ink-3')}>{e.status ?? '–'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {d.same_subsector.length > 0 && <div className='px-3 py-2 text-[11.5px] text-ink-2'>Same subsector: {d.same_subsector.join(', ')}</div>}
          </>
        ) : (
          <NA why={`no links for ${sym} in the graph`} />
        ))}
    </Frame>
  )
}

export function RelCascade({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const q = useSource<Cascade>('eq.rel.cascade', { symbol: sym })
  const d = q.data
  const g = gate(q, `invest links cascade ${sym}`)
  const t = (v: number | null) => (v !== null && Math.abs(v) >= 2 ? 'text-ink' : 'text-ink-3')
  return (
    <Frame title={`When ${sym} takes news`} size={size} src={`invest links cascade ${sym}`} meta={q.meta}>
      {g ??
        (d && d.direct.length ? (
          <>
            <div className='px-3 py-1.5 text-[11px] text-ink-2'>
              {d.events} events ({d.event_source}), {d.years}y. beta = the linked name's market-adjusted move per 1 of {sym}'s.
            </div>
            <table className='w-full text-[11.5px]'>
              <thead className='sticky top-0 bg-desk-panel'>
                <tr className='border-b border-desk-rule'>
                  <th className={th}>{tr('name')}</th>
                  <th className={th}>{tr('link')}</th>
                  <th className={th}>{tr('n')}</th>
                  <th className={th}>{tr('day-0 β')}</th>
                  <th className={th}>{tr('t')}</th>
                  <th className={th}>{tr('hit')}</th>
                  <th className={th}>{tr('d1–5')}</th>
                  <th className={th}>{tr('t')}</th>
                  <th className={th}>{tr('d1–20')}</th>
                  <th className={th}>{tr('t')}</th>
                </tr>
              </thead>
              <tbody>
                {d.direct.map((r) => (
                  <tr key={r.symbol} className='border-b border-desk-rule/50'>
                    <td className={cn(td, 'text-sym')}>{r.symbol}</td>
                    <td className={cn(td, 'max-w-[140px] truncate text-ink-2')}>{r.link}</td>
                    <td className={td}>{r.d0_n}</td>
                    <td className={cn(td, 'font-mono')}>{num(r.d0_beta)}</td>
                    <td className={cn(td, t(r.d0_t))}>{num(r.d0_t, 1)}</td>
                    <td className={td}>{num(r.d0_hit, 2)}</td>
                    <td className={cn(td, 'font-mono')}>{num(r.d1_5_mean)}</td>
                    <td className={cn(td, t(r.d1_5_t))}>{num(r.d1_5_t, 1)}</td>
                    <td className={cn(td, 'font-mono')}>{num(r.d1_20_mean)}</td>
                    <td className={cn(td, t(r.d1_20_t))}>{num(r.d1_20_t, 1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className='px-3 py-1.5 text-[10.5px] text-ink-3'>
              t is per pair, before any multiple-testing haircut; |t| ≥ 2 in white. {d.implied.length} implied second-hop names on the map's Cascade tab. A cascade is a
              hypothesis, not a trade.
            </div>
          </>
        ) : (
          <NA why={`no linked names with prices for ${sym}`} />
        ))}
    </Frame>
  )
}

export function RelReading({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const q = useNote(sym, 'Links')
  const g = gate(q, `${sym} Links`)
  const hand = q.data ? sections(q.data)['Notes (hand)']?.trim() : undefined
  const casc = q.data ? sections(q.data, 3)['Cascade: who moves when this stock takes news']?.trim() : undefined
  return (
    <Frame title='Reading' size={size} src={`vault: ${sym} Links`}>
      {q.error ? (
        <NA why={`no Links page in the ${sym} dossier`} />
      ) : (
        g ?? (
          <>
            {hand ? <Md text={hand} fn='REL' /> : <div className='px-3 pt-2 text-[11.5px] text-ink-3'>No hand-written reading on the {sym} Links page yet.</div>}
            {casc && <Md text={'**Cascade, as last written to the vault**\n\n' + casc.split('\n## ')[0]} fn='REL' />}
          </>
        )
      )}
    </Frame>
  )
}
