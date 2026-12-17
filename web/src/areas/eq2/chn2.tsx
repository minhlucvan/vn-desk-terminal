// EQ CHN, second set: what the desk already holds about a company's chain, beyond the signal card.
// - Position in the chain: the chain note (knowledge/chains/<Chain> chain.md) + the company's Business note.
// - Prices along the chain: the chain's world prices from the desk's macro cache, with the stock's price.
// - Margin history: the Financials note's ratio table (TTM by quarter) and the dated reading above it.
// - Peers on the chain: the other chain cards and their tree scores (invest chain watch --no-news).
// - Context: the chain's imbalances and lessons, the cases, and the policies touching the name or its chain.
// Everything is read and shown as given; nothing is computed here.
import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useBars, useSeries, useSource, useVault } from '@/data/api'
import { Frame, td, th } from '@/widgets/frame'
import { axis, C, EChart } from '@/widgets/charts'
import type { WidgetProps } from '@/screens/types'
import { cn } from '@/lib/utils'
import { gate, Md, NA, pick, sections, symOf, useNote } from './common'
import { t } from '@/lib/i18n'

const WATCH = 'invest chain watch --no-news'

type Card = { symbol: string; chain: string; held: boolean; channel: string; lag_quarters: string | number; fired: { signal: string }[] }
type Tree = { score: number | null; alert: boolean; scored_leaves: number; blind: string[] }
type Watch = { as_of: string; cards: Card[]; trees: Record<string, Tree> }

/** A placeholder section: only the template's italic prompt, or "_to research_". */
export function isPlaceholder(body: string | undefined) {
  if (!body) return true
  const t = body.replace(/^>\s*\[!summary\][^\n]*\n?/m, '').replace(/^>\s*/gm, '').trim()
  if (!t) return true
  const lines = t.split('\n').filter((l) => l.trim())
  return lines.every((l) => /^_[^_].*_$/.test(l.trim()) && !/^_\d{4}-\d{2}-\d{2}/.test(l.trim()))
}

const chainNote = (chain?: string) => (chain ? `chains/${chain.charAt(0).toUpperCase()}${chain.slice(1)} chain.md` : undefined)

function useCard(sym: string) {
  const q = useSource<Watch>('eq.chn.watch')
  const card = q.data?.cards.find((c) => c.symbol === sym)
  return { q, card, tree: q.data?.trees?.[sym] }
}

// ---------- Position in the chain
export function ChnPosition({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const { q, card } = useCard(sym)
  const ch = useVault(chainNote(card?.chain))
  const bz = useNote(sym, 'Business')
  const chs = ch.data ? sections(ch.data) : undefined
  const bzs = bz.data ? sections(bz.data) : undefined
  const summary = ch.data?.match(/>\s*\[!summary\][^\n]*\n((?:>.*\n?)+)/)?.[1]?.replace(/^>\s?/gm, '').trim()
  const parts = [
    chs && pick(chs, 'The chain'),
    bzs && pick(bzs, 'Business model'),
    bzs && pick(bzs, 'Advantages'),
    bzs && pick(bzs, 'Peers and competition'),
  ].filter((p): p is { heading: string; body: string } => !!p && !isPlaceholder(p.body))
  const g = gate(q, WATCH) ?? (ch.isLoading || bz.isLoading ? gate({ isLoading: true, error: null }, 'notes') : null)
  return (
    <Frame title='Position in the chain' size={size} src={`vault: ${card ? card.chain + ' chain, ' : ''}${sym} Business`}>
      {g ??
        (!summary && parts.length === 0 ? (
          <NA why={`no chain card or written Business note for ${sym}`} />
        ) : (
          <div className='text-[12px]'>
            {card && (
              <div className='flex flex-wrap gap-x-3 px-3 pt-2 text-[11px] text-ink-2'>
                <span>
                  chain <b className='text-ink'>{card.chain}</b>
                </span>
                <span>earnings channel {card.channel}</span>
                <span>lag {card.lag_quarters} q</span>
              </div>
            )}
            {summary && <Md text={summary} fn='CHN' />}
            {parts.map((p) => (
              <div key={p.heading}>
                <div className='px-3 pt-1 text-[10.5px] font-semibold tracking-wide text-ink-2 uppercase'>{p.heading}</div>
                <Md text={p.body} fn='CHN' />
              </div>
            ))}
          </div>
        ))}
    </Frame>
  )
}

// ---------- Prices along the chain
type S = { id: string; label: string; unit: string }
const CHAIN_SERIES: Record<string, S[]> = {
  steel: [
    { id: 'yahoo_HRC_F', label: 'HRC futures', unit: 'USD/short t' },
    { id: 'yahoo_TIO_F', label: 'Iron ore', unit: 'USD/t' },
  ],
  fertiliser: [{ id: 'WB_UREA', label: 'Urea (World Bank)', unit: 'USD/t' }],
  rice: [{ id: 'WB_RICE_THAI5', label: 'Thai rice 5% (World Bank)', unit: 'USD/t' }],
  seafood: [{ id: 'WB_SHRIMP', label: 'Shrimp (World Bank)', unit: 'USD/kg' }],
  'ports & shipping': [
    { id: 'yahoo_BDRY', label: 'Dry bulk ETF (BDRY)', unit: 'USD' },
    { id: 'SC_PCU483111483111', label: 'US deep-sea freight PPI', unit: 'index' },
  ],
  textiles: [{ id: 'yahoo_CT_F', label: 'Cotton futures', unit: 'USc/lb' }],
}
const RANGES = { '1y': 365, '3y': 1100, '10y': 3700 } as const

export function ChnPrices({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const { q, card } = useCard(sym)
  const [rng, setRng] = useState<keyof typeof RANGES>('3y')
  const list = card ? (CHAIN_SERIES[card.chain] ?? []) : []
  const a = useSeries(list[0]?.id, RANGES[rng])
  const b = useSeries(list[1]?.id, RANGES[rng])
  const px = useBars(sym, Math.round((RANGES[rng] * 250) / 365))
  const head = (
    <span className='flex gap-1'>
      {(Object.keys(RANGES) as (keyof typeof RANGES)[]).map((k) => (
        <button key={k} onClick={() => setRng(k)} className={cn('rounded px-1.5 text-[10.5px]', k === rng ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink')}>
          {k}
        </button>
      ))}
    </span>
  )
  const src = [...list.map((s) => `macro cache ${s.id}`), `price cache ${sym}`].join(', ')
  if (q.isLoading || a.isLoading) return <Frame title='Prices along the chain' size={size} src={src} head={head}>{gate({ isLoading: true, error: null }, src)}</Frame>
  if (!card || list.length === 0)
    return (
      <Frame title='Prices along the chain' size={size} src={src}>
        <NA why={card ? `no cached world price for the ${card.chain} chain` : `${sym} has no chain card`} />
      </Frame>
    )
  const ser = [
    ...[a, b].flatMap((s, i) =>
      s.data && list[i]
        ? [{ name: `${list[i].label} (${list[i].unit})`, type: 'line', showSymbol: false, yAxisIndex: i, lineStyle: { width: 1.5 }, color: C.series[i + 1], data: s.data.map((p) => [p.time, p.value]) }]
        : []
    ),
    ...(px.data ? [{ name: `${sym} (VND)`, type: 'line', showSymbol: false, yAxisIndex: list.length, lineStyle: { width: 1.5 }, color: C.fn, data: px.data.map((p) => [p.time, p.close]) }] : []),
  ]
  const yAxes = [...list.map((s, i) => ({ ...axis.y(), name: s.unit, nameTextStyle: { color: C.ink3, fontSize: 10 }, position: 'left', offset: i * 46 })), { ...axis.y(), position: 'right', splitLine: { show: false } }]
  const last = (s: typeof a) => s.data?.[s.data.length - 1]
  return (
    <Frame title='Prices along the chain' size={size} src={src} head={head} asOf={last(a)?.time}>
      <div className='flex h-full min-h-[220px] flex-col'>
        <div className='flex flex-wrap gap-x-4 px-3 pt-1.5 text-[11px] text-ink-2'>
          {[a, b].map((s, i) =>
            list[i] && last(s) ? (
              <span key={list[i].id}>
                {list[i].label} <b className='text-ink'>{last(s)!.value.toLocaleString('en-US', { maximumFractionDigits: 2 })}</b> {list[i].unit} · {last(s)!.time}
              </span>
            ) : null
          )}
        </div>
        <div className='min-h-0 flex-1'>
          <EChart
            option={{
              grid: { left: 20 + list.length * 46, right: 56, top: 26, bottom: 24 },
              legend: { top: 0, right: 8, textStyle: { color: C.ink2, fontSize: 10 }, itemHeight: 6 },
              tooltip: { trigger: 'axis' },
              xAxis: axis.x(),
              yAxis: yAxes,
              series: ser,
            }}
          />
        </div>
      </div>
    </Frame>
  )
}

// ---------- Margin history (the Financials note's tables)
function table(md: string, heading: string) {
  const i = md.indexOf(heading)
  if (i < 0) return undefined
  const rows = md
    .slice(i)
    .split('\n')
    .slice(1)
    .filter((l, k, arr) => l.startsWith('|') || (k < 3 && !l.trim()) || arr.slice(0, k).every((x) => !x.startsWith('|')))
  const lines = rows.filter((l) => l.startsWith('|'))
  if (lines.length < 3) return undefined
  const cells = (l: string) => l.split('|').slice(1, -1).map((c) => c.trim())
  return { head: cells(lines[0]), rows: lines.slice(2).map(cells) }
}

export function ChnMargin({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const fin = useNote(sym, 'Financials')
  const md = fin.data ?? ''
  const ratios = md ? table(md, '### Ratio history') : undefined
  const inc = md ? (table(md, '### Income statement — last 8 quarters') ?? table(md, '### Income statement')) : undefined
  const pickRow = (t: typeof ratios, name: string) => t?.rows.find((r) => r[0].toLowerCase().startsWith(name.toLowerCase()))
  const lines = ['Gross margin', 'EBIT margin', 'Net margin'].map((n) => pickRow(ratios, n)).filter(Boolean) as string[][]
  const reading = md.match(/_\d{4}-\d{2}-\d{2}\._[^\n]*margin[^\n]*/)?.[0]
  const src = `vault: ${sym} Financials`
  if (fin.isLoading) return <Frame title='Margin history' size={size} src={src}>{gate(fin, src)}</Frame>
  if (!ratios || lines.length === 0)
    return (
      <Frame title='Margin history' size={size} src={src}>
        <NA why={`no ratio table in ${sym} Financials`} />
      </Frame>
    )
  const quarters = ratios.head.slice(1)
  const val = (s: string) => (s && s !== '–' ? parseFloat(s.replace('%', '')) : null)
  return (
    <Frame title='Margin history' size={size} src={`${src} (TTM by quarter)`}>
      <div className='flex h-full min-h-[200px] flex-col'>
        <div className='h-[150px] flex-none'>
          <EChart
            option={{
              grid: { left: 36, right: 10, top: 22, bottom: 22 },
              legend: { top: 0, right: 4, textStyle: { color: C.ink2, fontSize: 10 }, itemHeight: 6 },
              tooltip: { trigger: 'axis', valueFormatter: (v: number) => `${v}%` },
              xAxis: axis.x(quarters),
              yAxis: axis.y((v) => `${v}%`),
              series: lines.map((r, i) => ({ name: r[0], type: i === 0 ? 'bar' : 'line', barWidth: 14, color: [C.fn, C.sym, C.up][i], data: r.slice(1).map(val) })),
            }}
          />
        </div>
        {inc && (
          <table className='w-full text-[11px]'>
            <thead>
              <tr>
                {inc.head.map((h) => (
                  <th key={h} className={th}>{t(h.replace('Line (VND bn)', 'VND bn'))}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {inc.rows
                .filter((r) => /^(Net Sales|Revenue|Gross Profit)/i.test(r[0]))
                .map((r) => (
                  <tr key={r[0]} className='border-t border-desk-rule/50'>
                    {r.map((c, i) => (
                      <td key={i} className={td}>{i === 0 ? c.replace(/`[^`]*`/g, '').trim() : c}</td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        )}
        {reading && <Md text={reading} fn='CHN' className='md px-3 py-1.5 text-[11.5px] leading-relaxed text-ink-2' />}
      </div>
    </Frame>
  )
}

// ---------- Peers on the chain
export function ChnPeers({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const { q, card } = useCard(sym)
  const peers = card ? q.data!.cards.filter((c) => c.chain === card.chain) : []
  return (
    <Frame title='Peers on the chain' size={size} src={WATCH} meta={q.meta} asOf={q.data?.as_of}>
      {gate(q, WATCH) ??
        (!card ? (
          <NA why={`${sym} has no chain card`} />
        ) : (
          <table className='w-full text-[11.5px]'>
            <thead>
              <tr>
                <th className={th}>{t('Name')}</th>
                <th className={th}>{t('Channel')}</th>
                <th className={th}>{t('Tree')}</th>
                <th className={th}>{t('Fired')}</th>
              </tr>
            </thead>
            <tbody>
              {peers.map((c) => {
                const t = q.data!.trees?.[c.symbol]
                return (
                  <tr key={c.symbol} className={cn('border-t border-desk-rule/50', c.symbol === sym && 'bg-desk-chip/60')}>
                    <td className={td}>
                      <Link to='/EQ/$fn/$sym' params={{ fn: 'CHN', sym: c.symbol }} className='font-semibold text-sym'>
                        {c.symbol}
                      </Link>
                      {c.held && <span className='ml-1 text-[10px] text-fn'>held</span>}
                    </td>
                    <td className={cn(td, 'text-ink-2')}>{c.channel}</td>
                    <td className={cn(td, t?.alert && 'text-sym')}>{t?.score == null ? '–' : (t.score > 0 ? '+' : '') + t.score.toFixed(2)}</td>
                    <td className={td}>{c.fired.length ? c.fired.map((f) => f.signal).join(', ') : '–'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ))}
    </Frame>
  )
}

// ---------- Context: imbalances, lessons, cases, policies
type Policy = {
  id: string
  title: string
  stage: string
  direction: string
  importance: number
  sectors_up?: string[]
  sectors_down?: string[]
  symbols_up?: string[]
  symbols_down?: string[]
  channel?: string
  next?: { date: string; event: string }
  verdict?: { claim?: string; p?: number } | null
}

export function ChnContext({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const { q, card } = useCard(sym)
  const ch = useVault(chainNote(card?.chain))
  const sc = useNote(sym, 'Supply chain')
  const pol = useSource<{ policies: Policy[] }>('cal.policies')
  const [tab, setTab] = useState<'imb' | 'pol' | 'case'>('imb')
  const chs = ch.data ? sections(ch.data) : undefined
  const imb = chs && pick(chs, 'Imbalances')
  const les = chs && pick(chs, 'Lessons')
  const cases = [...new Set([...(sc.data ?? '').matchAll(/\[\[(C-[^\]|]+)/g), ...(ch.data ?? '').matchAll(/\[\[(C-[^\]|]+)/g)].map((m) => m[1]))]
  const chainWord = card?.chain?.toLowerCase() ?? ''
  const touches = (p: Policy) =>
    [...(p.symbols_up ?? []), ...(p.symbols_down ?? [])].includes(sym) ||
    (!!chainWord && [...(p.sectors_up ?? []), ...(p.sectors_down ?? [])].some((s) => s.toLowerCase().includes(chainWord)))
  const pols = (pol.data?.policies ?? []).filter(touches).sort((a, b) => b.importance - a.importance)
  const tabs = (
    <span className='flex gap-1'>
      {(
        [
          ['imb', 'Imbalances'],
          ['pol', `Policies ${pols.length || ''}`],
          ['case', `Cases ${cases.length || ''}`],
        ] as const
      ).map(([k, l]) => (
        <button key={k} onClick={() => setTab(k)} className={cn('rounded px-1.5 text-[10.5px]', k === tab ? 'bg-desk-chip text-ink' : 'text-ink-3 hover:text-ink')}>
          {l}
        </button>
      ))}
    </span>
  )
  const src = tab === 'pol' ? 'invest policy register' : `vault: ${card?.chain ?? ''} chain, cases`
  return (
    <Frame title='Imbalances, policies and cases' size={size} src={src} head={tabs} meta={tab === 'pol' ? pol.meta : undefined}>
      {gate(q, WATCH) ??
        (tab === 'imb' ? (
          imb || les ? (
            <div>
              {imb && !isPlaceholder(imb.body) && <Md text={imb.body} fn='CHN' />}
              {les && !isPlaceholder(les.body) && (
                <>
                  <div className='px-3 pt-1 text-[10.5px] font-semibold tracking-wide text-ink-2 uppercase'>Lessons</div>
                  <Md text={les.body} fn='CHN' />
                </>
              )}
            </div>
          ) : (
            <NA why={card ? `the ${card.chain} chain note has no imbalances written` : `${sym} has no chain card`} />
          )
        ) : tab === 'pol' ? (
          gate(pol, 'invest policy register') ??
          (pols.length === 0 ? (
            <NA why={`no policy in the register names ${sym} or the ${card?.chain ?? ''} sector`} />
          ) : (
            <div className='flex flex-col'>
              {pols.map((p) => {
                const down = (p.symbols_down ?? []).includes(sym) || (p.sectors_down ?? []).some((s) => s.toLowerCase().includes(chainWord))
                return (
                  <div key={p.id} className='border-b border-desk-rule/50 px-3 py-1.5 text-[11.5px]'>
                    <div className='flex items-baseline gap-2'>
                      <span className={cn('text-[10.5px] font-semibold', down ? 'text-down' : 'text-up')}>{down ? 'against' : 'for'}</span>
                      <b>{p.title}</b>
                    </div>
                    <div className='text-ink-2'>
                      {p.stage} · importance {p.importance}
                      {p.next ? ` · next ${p.next.date}: ${p.next.event}` : ''}
                    </div>
                    {p.channel && <div className='text-ink-3'>{p.channel}</div>}
                    <Link to='/CAL/POL' className='text-[10.5px] text-fn'>
                      {p.id} in CAL POL
                    </Link>
                  </div>
                )
              })}
            </div>
          ))
        ) : cases.length === 0 ? (
          <NA why='no case linked from the chain or the supply-chain note' />
        ) : (
          <div className='flex flex-col'>
            {cases.map((c) => (
              <CaseRow key={c} id={c} />
            ))}
          </div>
        ))}
    </Frame>
  )
}

function CaseRow({ id }: { id: string }) {
  const n = useVault(`cases/${id}.md`)
  const callout = n.data?.match(/>\s*\[!summary\][^\n]*\n((?:>.*\n?)+)/)?.[1]?.replace(/^>\s?/gm, '').trim()
  const lead = n.data?.split(/\n#\s[^\n]*\n/)[1]?.split(/\n\s*\n/).find((p) => p.trim() && !p.startsWith('#'))?.trim()
  const sum = callout ?? lead
  const title = n.data?.match(/^# (.*)$/m)?.[1]
  return (
    <div className='border-b border-desk-rule/50 py-1'>
      <div className='px-3 text-[11.5px] font-semibold'>
        {title ?? id} <span className='font-mono text-[10px] text-ink-3'>{id}</span>
      </div>
      {n.isLoading ? <div className='px-3 text-ink-3'>…</div> : sum ? <Md text={sum} fn='CHN' className='md px-3 text-[11.5px] leading-relaxed text-ink-2' /> : <div className='px-3 text-ink-3'>no summary in the case note</div>}
    </div>
  )
}
