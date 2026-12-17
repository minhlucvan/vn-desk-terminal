// LIQ MAP: the money stack (world at the top, VN stocks at the bottom) and the asset-channel map beside it.
// Sources: `invest liquidity map`, `invest channels board|history`. Every number is the source's; the page only
// places and colours them. No order control.
import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { EChart, C } from '@/widgets/charts'
import { Frame } from '@/widgets/frame'
import { cn } from '@/lib/utils'
import { Chip, ScoreBar, pc, sg, useOr, type P } from '../mac/kit'
import type { ChannelHistory, ChannelRow, ChannelWhere, Channels, LiqMap, MapRow } from '../mac/types'
import { t } from '@/lib/i18n'

const MAP = 'invest liquidity map'
const CH = 'invest channels board'
const CHH = 'invest channels history'

// Top of the stack first: money starts in the world and reaches VN stocks last.
export const STACK = [
  { layer: 'World', label: 'World', sub: 'Fed, dollar, risk appetite' },
  { layer: 'VN: SBV & FX', label: 'SBV & FX', sub: 'policy rate, dong, inflation' },
  { layer: 'Banks', label: 'Banks', sub: 'deposits, loans, funding cost' },
  { layer: 'Brokers & margin', label: 'Brokers & margin', sub: 'margin lending' },
  { layer: 'Market', label: 'VN stocks', sub: 'traded value, foreign flow, breadth' },
] as const

/** Where a level sits in its own history (the source's percentile), in five bands. Colour says rare, not good or bad. */
export function regime(p: number | null | undefined): { key: string; label: string; tile: string; bar: string } {
  if (p == null) return { key: 'na', label: 'no history', tile: 'border-desk-rule bg-transparent', bar: 'bg-ink-3' }
  if (p <= 0.1) return { key: 'vlow', label: 'very low vs history', tile: 'border-[#4c8dff]/70 bg-[#4c8dff]/20', bar: 'bg-[#4c8dff]' }
  if (p <= 0.3) return { key: 'low', label: 'low vs history', tile: 'border-[#4c8dff]/35 bg-[#4c8dff]/8', bar: 'bg-[#4c8dff]/70' }
  if (p < 0.7) return { key: 'mid', label: 'normal range', tile: 'border-desk-rule bg-desk-chip/40', bar: 'bg-ink-3' }
  if (p < 0.9) return { key: 'high', label: 'high vs history', tile: 'border-[#e8a33d]/35 bg-[#e8a33d]/8', bar: 'bg-[#e8a33d]/70' }
  return { key: 'vhigh', label: 'very high vs history', tile: 'border-[#e8a33d]/70 bg-[#e8a33d]/20', bar: 'bg-[#e8a33d]' }
}

const FLOW: Record<string, { word: string; cls: string; line: string }> = {
  in: { word: 'money flows down', cls: 'text-up', line: 'bg-up' },
  out: { word: 'money drains', cls: 'text-down', line: 'bg-down' },
  mixed: { word: 'mixed', cls: 'text-sym', line: 'bg-sym' },
}
const ARROW: Record<string, string> = { in: 'in', out: 'out', mixed: 'mixed' }
const arrowCls = (a?: string) => (a === 'in' ? 'text-up' : a === 'out' ? 'text-down' : 'text-sym')
const num = (v: number | null | undefined, d = 2) => (v == null ? '–' : v.toLocaleString('en-US', { maximumFractionDigits: d }))

function Tile({ r }: { r: MapRow }) {
  const g = regime(r.pct)
  const chg = (v: number | null) => (r.kind === 'pct' ? pc(v, 1) : sg(v, 2))
  if (r.gap)
    return (
      <div className='min-w-0 rounded border border-dashed border-desk-rule px-1.5 py-1 text-ink-3' title={`${r.source} — no data`}>
        <div className='truncate text-[10.5px]'>{r.name}</div>
        <div className='text-[11.5px]'>no data</div>
      </div>
    )
  return (
    <div className={cn('min-w-0 rounded border px-1.5 py-1', g.tile)}
      title={`${r.name}\n${g.label}${r.pct != null ? ` (p${Math.round(r.pct * 100)})` : ''}\n${r.source}${r.note ? `\n${r.note}` : ''}\nas of ${r.as_of}`}>
      <div className='flex items-center gap-1 text-[10.5px] leading-tight text-ink-2'>
        <span className={r.dir > 0 ? 'text-up' : r.dir < 0 ? 'text-down' : 'text-ink-3'}>{r.dir > 0 ? '▲' : r.dir < 0 ? '▼' : '·'}</span>
        <span className='truncate'>{r.name}</span>
      </div>
      <div className='flex items-baseline gap-1.5 leading-tight'>
        <b className='truncate text-[12px]'>{num(r.value)} <span className='text-[10px] font-normal text-ink-3'>{r.unit}</span></b>
        <span className='ml-auto flex-none text-[10px] text-ink-3'>{r.span?.[0]} {chg(r.chg_1m)}</span>
      </div>
      <div className='mt-0.5 flex items-center gap-1'>
        <span className='relative h-[3px] flex-1 rounded bg-desk-rule'>
          {r.pct != null && <span className={cn('absolute top-[-2px] h-[7px] w-1 rounded', g.bar)} style={{ left: `calc(${r.pct * 100}% - 2px)` }} />}
        </span>
        <span className='w-6 flex-none text-right text-[9.5px] text-ink-3'>{r.pct == null ? '' : `p${Math.round(r.pct * 100)}`}</span>
      </div>
    </div>
  )
}

function Connector({ from, stuck }: { from?: string; stuck: boolean }) {
  const f = FLOW[from ?? 'mixed'] ?? FLOW.mixed
  return (
    <div className='flex h-6 items-center justify-center gap-2 text-[10.5px]'>
      <span className={cn('h-full w-[3px] rounded', stuck ? 'bg-desk-rule' : f.line, from === 'out' && 'opacity-60')} />
      <span className={stuck ? 'text-ink-3' : f.cls}>{stuck ? '▼ blocked above' : `▼ ${f.word}`}</span>
    </div>
  )
}

// ---------- liq.stack: the five layers as a stack, money flowing top down, the choke point marked
export function LiqStack({ size }: P) {
  const { d, gate, src, meta } = useOr<LiqMap>('liq.map', MAP)
  if (!d) return <Frame title='Money stack' size={size} src={src}>{gate}</Frame>
  const chokeAt = STACK.findIndex((s) => s.layer === d.choke.layer)
  return (
    <Frame title='Money stack' size={size} src={src} meta={meta} asOf={d.as_of}
      head={<Chip className={d.choke.layer ? 'text-down' : 'text-up'}>{d.choke.layer ? `stuck at ${d.choke.layer}` : 'no choke point'}</Chip>}>
      <div className='px-3 pt-2 text-[12px]'>
        <span className='text-ink-2'>Reading: </span>{d.choke.reading}
        {d.choke.upstream_in.length > 0 && <span className='text-ink-3'> (upstream in: {d.choke.upstream_in.join(', ')})</span>}
      </div>
      <div className='px-3 pb-2 pt-1'>
        {STACK.map((s, i) => {
          const a = d.arrows[s.layer]
          const rows = d.rows.filter((r) => r.layer === s.layer)
          const gaps = d.gaps[s.layer] ?? []
          const choke = i === chokeAt
          const below = chokeAt >= 0 && i > chokeAt
          return (
            <div key={s.layer}>
              {i > 0 && <Connector from={d.arrows[STACK[i - 1].layer]} stuck={chokeAt >= 0 && i - 1 >= chokeAt && d.arrows[STACK[i - 1].layer] !== 'in'} />}
              {/* inset grows down the stack: a funnel from the world to one market */}
              <section style={{ marginInline: `${i * 2.2}%` }}
                className={cn('rounded-md border bg-desk-bg/40', choke ? 'border-down shadow-[0_0_0_1px_rgba(239,83,80,0.35)]' : 'border-desk-rule', below && 'opacity-90',
                  i === STACK.length - 1 && 'border-fn/60')}>
                <header className='flex items-center gap-2 border-b border-desk-rule/70 px-2 py-1'>
                  <span className='w-4 text-center text-[10.5px] text-ink-3'>{i + 1}</span>
                  <b className='text-[12.5px]'>{s.label}</b>
                  <span className='hidden truncate text-[10.5px] text-ink-3 xl:inline'>{s.sub}</span>
                  {choke && <Chip className='font-semibold text-down'>STUCK HERE</Chip>}
                  <span className='ml-auto flex items-center gap-2'>
                    {gaps.length > 0 && <span className='text-[10.5px] text-ink-3' title={`Not measured:\n• ${gaps.join('\n• ')}`}>{gaps.length} not measured</span>}
                    <b className={cn('text-[11.5px]', arrowCls(a))}>{a === 'in' ? '↓ in' : a === 'out' ? '↑ out' : '↕ mixed'}</b>
                  </span>
                </header>
                <div className='grid gap-1.5 p-1.5' style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(132px, 1fr))' }}>
                  {rows.map((r) => <Tile key={r.name} r={r} />)}
                </div>
              </section>
            </div>
          )
        })}
      </div>
      <div className='flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-desk-rule px-3 py-1.5 text-[10.5px] text-ink-3'>
        <span>Tile colour = level vs its own history:</span>
        {[0.05, 0.2, 0.5, 0.8, 0.95].map((p) => {
          const g = regime(p)
          return <span key={g.key} className='flex items-center gap-1'><span className={cn('inline-block h-2.5 w-3.5 rounded border', g.tile)} />{g.label.replace(' vs history', '')}</span>
        })}
        <span>· <span className='text-up'>▲</span>/<span className='text-down'>▼</span> = the measure's push on money into stocks</span>
      </div>
      {d.flags.length > 0 && (
        <div className='border-t border-desk-rule px-3 py-1.5 text-[11.5px]'>
          {d.flags.map((f) => (
            <div key={f.text} className='py-0.5'>
              <Chip className={f.status === 'WATCH' ? 'text-sym' : 'text-ink-2'}>{f.status}</Chip> {f.text} <span className='text-[10.5px] text-ink-3'>({f.risk}; see {f.see})</span>
            </div>
          ))}
        </div>
      )}
    </Frame>
  )
}

// ---------- liq.channels: where a VN saver's money can go, and which channel pulls it
function chg(r: ChannelRow, v: number | null | undefined) {
  return r.kind === 'pct' ? (v == null ? '–' : `${v > 0 ? '+' : ''}${v.toFixed(1)}%`) : v == null ? '–' : `${v > 0 ? '+' : ''}${v.toFixed(2)}pt`
}
const chgCls = (v: number | null | undefined) => (v == null ? 'text-ink-3' : v > 0 ? 'text-up' : v < 0 ? 'text-down' : 'text-ink-2')

// The board's rows grouped the way a saver compares them; any row not named here lands in "Other".
const GROUPS: [string, (c: string) => boolean][] = [
  ['Stocks', (c) => c.startsWith('Stocks')],
  ['Safe: deposit and bonds', (c) => c.startsWith('Deposit') || c.startsWith('VN 10y')],
  ['Gold and the dollar', (c) => /gold|USD/i.test(c)],
]
const lvl = (r: ChannelRow) => (r.value == null ? '–' : r.value >= 1000 ? r.value.toLocaleString('en-US', { maximumFractionDigits: 0 }) : r.value.toFixed(2))

function ChgChip({ label, r, v }: { label: string; r: ChannelRow; v: number | null | undefined }) {
  return (
    <span className='flex flex-col items-end leading-tight'>
      <span className='text-[9.5px] text-ink-3'>{label}</span>
      <b className={cn('text-[12px]', chgCls(v))}>{chg(r, v)}</b>
    </span>
  )
}

function ChannelCard({ r, subs }: { r: ChannelRow; subs: ChannelRow[] }) {
  const g = regime(r.pct)
  return (
    <div className={cn('rounded border px-2.5 py-1.5', r.channel.startsWith('Stocks') ? 'border-fn/50 bg-fn/5' : 'border-desk-rule')} title={r.source}>
      <div className='flex items-start gap-3'>
        <div className='min-w-0 flex-1'>
          <div className='text-[12px] font-semibold leading-tight'>{r.channel}</div>
          {r.value == null
            ? <div className='text-[11px] text-ink-3'>changes only (no level)</div>
            : <div className='text-[18px] font-semibold leading-tight'>{lvl(r)} <span className='text-[11px] font-normal text-ink-3'>{r.unit}</span></div>}
        </div>
        <ChgChip label='3 months' r={r} v={r.chg_3m} />
        <ChgChip label='6 months' r={r} v={r.chg_6m} />
      </div>
      {r.pct != null && (
        <div className='mt-1 flex items-center gap-2' title={`${g.label}: p${Math.round(r.pct * 100)} of its history`}>
          <span className='relative h-1 flex-1 rounded bg-desk-rule'>
            <span className={cn('absolute top-[-2px] h-[8px] w-1 rounded', g.bar)} style={{ left: `calc(${r.pct * 100}% - 2px)` }} />
          </span>
          <span className='text-[10px] text-ink-3'>p{Math.round(r.pct * 100)} · {g.label}</span>
        </div>
      )}
      {r.extra && <div className='mt-0.5 text-[10.5px] leading-snug text-ink-2'>{r.extra}</div>}
      {subs.map((x) => (
        <div key={x.channel} className='mt-1 border-t border-desk-rule/60 pt-1 text-[10.5px] leading-snug' title={x.source}>
          <span className='text-ink-2'>{x.channel.trim()}: </span>
          <b>{x.value == null ? 'not readable' : `${lvl(x)}${x.unit ? ` ${x.unit}` : ''}`}</b>
          {x.pct != null && <span className='text-ink-3'> · p{Math.round(x.pct * 100)}</span>}
          {x.extra && <div className='text-ink-3'>{x.extra}</div>}
        </div>
      ))}
      <div className='mt-0.5 text-[9.5px] text-ink-3'>as of {r.as_of ?? '–'}</div>
    </div>
  )
}

export function LiqChannels({ size }: P) {
  const { d, gate, src, meta } = useOr<Channels>('liq.channels', CH)
  if (!d) return <Frame title='Channel map' size={size} src={src}>{gate}</Frame>
  const c = d.composite
  const race = d.momentum_6m
  const top = Math.max(1, ...race.map(([, v]) => Math.abs(v)))
  // sub-rows (indented by the board) belong to the main row above them
  const mains: { r: ChannelRow; subs: ChannelRow[] }[] = []
  for (const r of d.rows) {
    if (r.gap) continue
    if (r.channel.startsWith('  ') && mains.length) mains[mains.length - 1].subs.push(r)
    else mains.push({ r, subs: [] })
  }
  const gaps = d.rows.filter((r) => r.gap)
  const placed = new Set<string>()
  const groups = GROUPS.map(([name, test]) => {
    const items = mains.filter((m) => !placed.has(m.r.channel) && test(m.r.channel))
    items.forEach((m) => placed.add(m.r.channel))
    return [name, items] as const
  })
  const other = mains.filter((m) => !placed.has(m.r.channel))
  if (other.length) groups.push(['Other', other])
  const H = ({ children }: { children: ReactNode }) => <div className='pb-1 pt-2 text-[10.5px] font-semibold uppercase tracking-wide text-ink-3'>{children}</div>
  return (
    <Frame title='Channel map' size={size} src={src} meta={meta} asOf={d.as_of}
      head={c && <Chip className={c.state === 'tailwind' ? 'text-up' : c.state === 'headwind' ? 'text-down' : 'text-ink-2'}>pressure {sg(c.score)} {c.state}</Chip>}>
      <div className='px-3 pb-3'>
        {/* the headline: is stocks' pay attractive against the safe channels? */}
        <H>Stocks vs the safe channels</H>
        <div className='grid grid-cols-2 gap-2'>
          {Object.entries(d.spreads).map(([k, v]) => (
            <div key={k} className='rounded border border-desk-rule px-2 py-1.5' title={v ? `since ${v.since}, as of ${v.as_of}` : 'no data'}>
              <div className='text-[10.5px] text-ink-2'>{k}</div>
              <b className={cn('text-[17px]', v ? chgCls(v.value) : 'text-ink-3')}>{v ? `${sg(v.value)} pts` : 'no data'}</b>
              {v?.pct != null && (
                <>
                  <span className='relative mt-1 block h-1 rounded bg-desk-rule'>
                    <span className={cn('absolute top-[-2px] h-[8px] w-1 rounded', regime(v.pct).bar)} style={{ left: `calc(${v.pct * 100}% - 2px)` }} />
                  </span>
                  <div className='text-[10px] text-ink-3'>p{Math.round(v.pct * 100)} of its history since {v.since.slice(0, 4)}</div>
                </>
              )}
            </div>
          ))}
        </div>
        <div className='pt-1 text-[10.5px] text-ink-3'>Higher = stocks pay more than the safe channel.</div>

        {groups.filter(([, items]) => items.length).map(([name, items]) => (
          <div key={name}>
            <H>{name}</H>
            <div className='grid gap-1.5'>{items.map((m) => <ChannelCard key={m.r.channel} r={m.r} subs={m.subs} />)}</div>
          </div>
        ))}
        {gaps.length > 0 && (
          <div className='pt-2 text-[10.5px] text-ink-3'>
            Not measured: {gaps.map((g) => `${g.channel} (${g.extra})`).join('; ')}.
          </div>
        )}

        <H>6-month return, best first</H>
        {race.map(([k, v]) => (
          <div key={k} className='flex items-center gap-2 py-0.5 text-[11.5px]'>
            <span className={cn('w-36 flex-none truncate', k.startsWith('Stocks') ? 'text-fn' : 'text-ink-2')} title={k}>{k}</span>
            <span className='relative h-2 flex-1'>
              <span className='absolute left-1/2 top-0 h-2 w-px bg-ink-3' />
              <span className={cn('absolute top-0 h-2 rounded', v >= 0 ? 'bg-up' : 'bg-down')}
                style={v >= 0 ? { left: '50%', width: `${(v / top) * 50}%` } : { right: '50%', width: `${(-v / top) * 50}%` }} />
            </span>
            <b className={cn('w-12 text-right', chgCls(v))}>{v > 0 ? '+' : ''}{v.toFixed(1)}%</b>
          </div>
        ))}

        <H>Pressure on stocks (composite v1, + = tailwind){c ? ` · ${c.as_of}` : ''}</H>
        {c ? (
          <>
            <div className='flex items-center gap-2 text-[12px]'><ScoreBar v={c.score} m={2} /> <b>{sg(c.score)}</b> <span className='text-ink-2'>{c.state}</span></div>
            {Object.entries(c.parts).map(([k, p]) => (
              <div key={k} className='grid grid-cols-[1fr_auto_auto] items-center gap-2 py-0.5 text-[11px]'>
                <span className='text-ink-2'>{p.name}</span>
                <span className='text-right'>{p.raw == null ? <span className='text-ink-3'>no data</span> : `${sg(p.raw, 1)} ${p.unit}`}</span>
                <span className='flex items-center gap-1'><ScoreBar v={p.z} m={2} /><span className='w-9 text-ink-3'>{p.z == null ? '' : `z ${sg(p.z)}`}</span></span>
              </div>
            ))}
          </>
        ) : <div className='text-ink-3'>no composite</div>}
        <div className='pt-1 text-[11.5px]'>
          {d.flags.length === 0 ? <span className='text-ink-3'>Watch flags: none lit.</span> : d.flags.map((f) => (
            <div key={f.flag}><Chip className={f.side === 'tailwind' ? 'text-up' : 'text-down'}>{f.flag} {f.side}</Chip> {f.what}</div>
          ))}
          {d.stale.length > 0 && <div className='text-sym'>Stale: {d.stale.map((x) => `${x.series} (last ${x.last ?? 'never'})`).join(', ')}</div>}
        </div>
        <div className='pt-1 text-[10.5px] text-ink-3'>Monitoring and context: never an order or a posture rule.</div>
      </div>
    </Frame>
  )
}

// ---------- liq.chanhist: the competing yields over time, with the pressure composite
const HIST_LINES: [string, string, string][] = [
  ['ey', 'Stocks earnings yield', C.fn],
  ['dep', 'Deposit 12m', C.sym],
  ['vn10y', 'VN 10y', C.series[4]],
]

export function LiqChannelHistory({ size, params }: P) {
  const years = Number(params?.years ?? 6)
  const { d, gate, src, meta } = useOr<ChannelHistory>('liq.chanhist', `${CHH} --years ${years}`, { years })
  if (!d) return <Frame title='What each channel yields' size={size} src={src}>{gate}</Frame>
  const iso = Object.keys(d.vni ?? {})
  const months = iso.map((t) => t.slice(0, 7))
  const val = (k: string, t: string) => { const v = d[k]?.[t]; return typeof v === 'number' ? v : null }
  return (
    <Frame title='What each channel yields' size={size} src={src} meta={meta} asOf={months[months.length - 1]}>
      <div className='flex h-full flex-col overflow-hidden'>
        <div className='px-3 pt-1.5 text-[11px] text-ink-2'>Stocks pay their <b className='text-fn'>earnings yield</b>; the gap to the <b className='text-sym'>deposit</b> and the <b style={{ color: C.series[4] }}>VN 10y</b> is the reward for owning stocks. Below: the desk's pressure score (+ = tailwind for stocks).</div>
        <div className='min-h-0 flex-1'>
          <EChart option={{
            tooltip: { trigger: 'axis', valueFormatter: (v: number | null) => (v == null ? '–' : v.toFixed(2)) },
            axisPointer: { link: [{ xAxisIndex: 'all' }] },
            legend: { top: 0, textStyle: { color: C.ink2, fontSize: 11 }, itemWidth: 14, itemHeight: 8, data: HIST_LINES.map(([, n]) => n) },
            grid: [{ left: LEFT, right: RIGHT, top: 30, height: '50%' }, { left: LEFT, right: RIGHT, top: '70%', bottom: 28 }],
            xAxis: [monthAxis(months, 0, false), monthAxis(months, 1)],
            yAxis: [
              { type: 'value', gridIndex: 0, name: '% a year', nameTextStyle: { color: C.ink2, fontSize: 11, align: 'right' }, axisLabel: { color: C.ink2, fontSize: 10.5 }, splitLine: { lineStyle: { color: C.rule } } },
              { type: 'value', gridIndex: 1, name: 'pressure', min: -2, max: 2, interval: 1, nameTextStyle: { color: C.ink2, fontSize: 11, align: 'right' }, axisLabel: { color: C.ink2, fontSize: 10 }, splitLine: { lineStyle: { color: C.rule } } },
            ],
            series: [
              ...HIST_LINES.map(([k, name, color]) => ({ type: 'line', name, xAxisIndex: 0, yAxisIndex: 0, data: iso.map((t) => val(k, t)), showSymbol: false, connectNulls: true, lineStyle: { width: 2, color }, itemStyle: { color } })),
              { type: 'bar', name: 'Pressure', xAxisIndex: 1, yAxisIndex: 1, barCategoryGap: '15%',
                data: iso.map((t) => { const v = val('score', t); return { value: v, itemStyle: { color: v == null ? C.ink3 : v >= 0.5 ? C.up : v <= -0.5 ? C.down : C.ink3 } } }) },
            ],
          }} />
        </div>
      </div>
    </Frame>
  )
}

// ---------- liq.chancol: the channel map and its history as one column that scrolls, never overlapping
export function LiqChannelColumn({ size, params }: P) {
  return (
    <div className='flex h-full min-h-0 flex-col gap-2 overflow-y-auto pr-0.5'>
      <div className='grid flex-none'><LiqChannels size={size} /></div>
      <div className='grid h-80 flex-none'><LiqChannelHistory size={size} params={params} /></div>
      <Link to='/$area/$fn' params={{ area: 'LIQ', fn: 'CHAN' }} className='flex-none pb-1 text-center text-[11.5px] text-fn'>Open LIQ CHAN: the full channel page →</Link>
    </div>
  )
}

// ---------- liq.chanspread: stocks' pull over deposits through time, against VNINDEX
export function LiqChannelSpread({ size, params }: P) {
  const years = Number(params?.years ?? 10)
  const { d, gate, src, meta } = useOr<ChannelHistory>('liq.chanhist', `${CHH} --years ${years}`, { years })
  if (!d) return <Frame title='Stocks vs deposits over time' size={size} src={src}>{gate}</Frame>
  const ser = (k: string) => Object.entries(d[k] ?? {}).map(([t, v]) => [t.slice(0, 10), typeof v === 'number' ? v : null])
  const ts = Object.keys(d.vni ?? {})
  return (
    <Frame title='Stocks vs deposits over time' size={size} src={src} meta={meta} asOf={ts.length ? ts[ts.length - 1].slice(0, 10) : undefined}>
      <div className='flex h-full min-h-48 flex-col overflow-hidden'>
        <div className='min-h-0 flex-1'>
          <EChart option={{
            grid: { left: LEFT, right: RIGHT, top: 30, bottom: 26 },
            legend: { top: 2, textStyle: { color: C.ink2, fontSize: 10.5 }, itemWidth: 12, itemHeight: 6 },
            tooltip: { trigger: 'axis', valueFormatter: (v: number | null) => (v == null ? '–' : v.toFixed(2)) },
            xAxis: { type: 'time', axisLabel: { color: C.ink3, fontSize: 10 }, axisLine: { lineStyle: { color: C.rule } } },
            yAxis: [
              { type: 'value', name: 'pts', nameTextStyle: { color: C.ink3, fontSize: 10 }, axisLabel: { color: C.ink3, fontSize: 10 }, splitLine: { lineStyle: { color: C.rule } } },
              { type: 'value', name: 'VNINDEX', scale: true, nameTextStyle: { color: C.ink3, fontSize: 10 }, axisLabel: { color: C.ink3, fontSize: 10 }, splitLine: { show: false } },
            ],
            series: [
              { type: 'line', name: 'Earnings yield − deposit', data: ser('ey_dep'), showSymbol: false, connectNulls: true, areaStyle: { opacity: 0.12 }, lineStyle: { width: 1.6, color: C.fn }, itemStyle: { color: C.fn } },
              { type: 'line', name: 'VNINDEX', yAxisIndex: 1, data: ser('vni'), showSymbol: false, lineStyle: { width: 1.2, color: C.ink2 }, itemStyle: { color: C.ink2 } },
            ],
          }} />
        </div>
        <div className='px-3 pb-2 text-[10.5px] text-ink-3'>Higher = stocks pay more than a 12-month deposit. The spread starts in 2018 (point-in-time P/E).</div>
      </div>
    </Frame>
  )
}

// ---------- liq.gold: SJC gold, its premium over world gold, and the dollar
export function LiqGoldFx({ size, params }: P) {
  const years = Number(params?.years ?? 10)
  const { d, gate, src, meta } = useOr<ChannelHistory>('liq.chanhist', `${CHH} --years ${years}`, { years })
  if (!d) return <Frame title='Gold and the dollar' size={size} src={src}>{gate}</Frame>
  const ser = (k: string) => Object.entries(d[k] ?? {}).map(([t, v]) => [t.slice(0, 10), typeof v === 'number' ? v : null])
  return (
    <Frame title='Gold and the dollar' size={size} src={src} meta={meta}>
      <div className='h-full min-h-48 overflow-hidden'>
        <EChart option={{
          grid: { left: LEFT, right: RIGHT, top: 30, bottom: 26 },
          legend: { top: 2, textStyle: { color: C.ink2, fontSize: 10.5 }, itemWidth: 12, itemHeight: 6 },
          tooltip: { trigger: 'axis' },
          xAxis: { type: 'time', axisLabel: { color: C.ink3, fontSize: 10 }, axisLine: { lineStyle: { color: C.rule } } },
          yAxis: [
            { type: 'value', name: 'premium', nameTextStyle: { color: C.ink3, fontSize: 10 }, axisLabel: { color: C.ink3, fontSize: 10, formatter: (v: number) => `${(v * 100).toFixed(0)}%` }, splitLine: { lineStyle: { color: C.rule } } },
            { type: 'value', name: 'USD/VND', scale: true, nameTextStyle: { color: C.ink3, fontSize: 10 }, axisLabel: { color: C.ink3, fontSize: 10 }, splitLine: { show: false } },
          ],
          series: [
            { type: 'bar', name: 'SJC premium over world gold', data: ser('sjc_prem'), barMaxWidth: 6, itemStyle: { color: C.sym, opacity: 0.7 },
              tooltip: { valueFormatter: (v: number | null) => (v == null ? '–' : `${(v * 100).toFixed(1)}%`) } },
            { type: 'line', name: 'USD/VND', yAxisIndex: 1, data: ser('usdvnd'), showSymbol: false, lineStyle: { width: 1.4, color: C.up }, itemStyle: { color: C.up },
              tooltip: { valueFormatter: (v: number | null) => (v == null ? '–' : v.toLocaleString('en-US', { maximumFractionDigits: 0 })) } },
          ],
        }} />
      </div>
    </Frame>
  )
}

// ---------- liq.a5: the savings-flow rule (channels PROTOCOL A5): trigger → confirmation → state
const A5_STATE: Record<string, { cls: string; say: string }> = {
  'flow on': { cls: 'border-up text-up', say: 'Rates have left their peak and traded value is up on a year ago: savings money is moving in.' },
  armed: { cls: 'border-sym text-sym', say: 'Deposit rates have turned down; the market has not confirmed with traded value yet.' },
  'liquidity only': { cls: 'border-fn text-fn', say: 'Traded value is up on a year ago without a deposit-rate trigger behind it.' },
  off: { cls: 'border-desk-rule text-ink-2', say: 'No trigger and no confirmation.' },
  unreadable: { cls: 'border-desk-rule text-ink-3', say: 'The trigger cannot be read: no deposit-rate series from one product and source covers the last 12 months.' },
}

function Step({ n, title, rule, value, lit, unread }: { n: string; title: string; rule: string; value: string; lit: boolean; unread: boolean }) {
  return (
    <div className={cn('min-w-0 flex-1 rounded border px-2 py-1.5', unread ? 'border-dashed border-desk-rule' : lit ? 'border-up/60 bg-up/8' : 'border-desk-rule')}>
      <div className='flex items-center gap-1 text-[10.5px] text-ink-3'><span>{n}</span><span className='truncate'>{title}</span></div>
      <b className={cn('text-[13px]', unread ? 'text-ink-3' : lit ? 'text-up' : 'text-ink')}>{value}</b>
      <div className='text-[10px] leading-tight text-ink-3'>{rule}</div>
    </div>
  )
}

const A5_COLOR: Record<string, string> = { 'flow on': C.up, armed: C.sym, 'liquidity only': C.fn, off: C.ink3, unreadable: '#3a3f4a' }

/** A5 through time: traded value y/y (the confirmation) as bars coloured by the month's state, the two triggers as lines. */
function A5History({ years }: { years: number }) {
  const { d, gate } = useOr<ChannelHistory>('liq.chanhist', `${CHH} --years ${years}`, { years })
  if (!d) return <div className='text-[11px]'>{gate}</div>
  if (!d.a5) return <div className='p-2 text-[11px] text-ink-3'>This desk version's history has no A5 columns.</div>
  const ser = (k: string) => Object.entries(d[k] ?? {}).map(([t, v]) => [t.slice(0, 10), typeof v === 'number' ? v : null])
  const state = d.a5
  return (
    <EChart option={{
      grid: { left: 40, right: 44, top: 26, bottom: 22 },
      legend: { top: 0, textStyle: { color: C.ink2, fontSize: 10 }, itemWidth: 10, itemHeight: 6 },
      tooltip: {
        trigger: 'axis',
        formatter: (ps: { axisValueLabel: string; seriesName: string; value: [string, number | null] }[]) => {
          const t = ps[0]?.value?.[0]
          const iso = Object.keys(state).find((k) => k.startsWith(t ?? '~'))
          return [`${ps[0]?.axisValueLabel?.slice(0, 7)} · <b>${iso ? state[iso] ?? '–' : '–'}</b>`,
            ...ps.map((p) => `${p.seriesName}: ${p.value[1] == null ? '–' : (p.value[1] as number).toFixed(1)}`)].join('<br/>')
        },
      },
      xAxis: { type: 'time', axisLabel: { color: C.ink3, fontSize: 10 }, axisLine: { lineStyle: { color: C.rule } } },
      yAxis: [
        { type: 'value', name: 'value y/y %', nameTextStyle: { color: C.ink3, fontSize: 10 }, axisLabel: { color: C.ink3, fontSize: 10 }, splitLine: { lineStyle: { color: C.rule } } },
        { type: 'value', name: 'bp', nameTextStyle: { color: C.ink3, fontSize: 10 }, axisLabel: { color: C.ink3, fontSize: 10 }, splitLine: { show: false } },
      ],
      series: [
        { type: 'bar', name: 'Confirm: traded value y/y', barMaxWidth: 6,
          data: ser('liq_yoy').map(([t, v]) => {
            const iso = Object.keys(state).find((k) => k.startsWith(t as string))
            return { value: [t, v], itemStyle: { color: A5_COLOR[(iso && (state[iso] as string)) || 'off'] ?? C.ink3 } }
          }) },
        { type: 'line', name: 'T1: bp off 12m peak', yAxisIndex: 1, data: ser('off_peak'), showSymbol: false, connectNulls: false, lineStyle: { width: 1.4, color: C.sym }, itemStyle: { color: C.sym },
          markLine: { symbol: 'none', silent: true, data: [{ yAxis: 75 }], lineStyle: { color: C.sym, type: 'dashed', opacity: 0.6 }, label: { color: C.sym, fontSize: 9, formatter: '75' } } },
        { type: 'line', name: 'T2: 12m gap bp', yAxisIndex: 1, data: ser('rollover'), showSymbol: false, connectNulls: false, lineStyle: { width: 1.4, color: C.series[4] }, itemStyle: { color: C.series[4] },
          markLine: { symbol: 'none', silent: true, data: [{ yAxis: -100 }], lineStyle: { color: C.series[4], type: 'dashed', opacity: 0.6 }, label: { color: C.series[4], fontSize: 9, formatter: '−100' } } },
      ],
    }} />
  )
}

export function LiqSavingsFlow({ size, params }: P) {
  const { d, gate, src, meta } = useOr<Channels>('liq.channels', CH)
  const hist = params?.history ? Number(params.history) : 0
  if (!d) return <Frame title='Savings flow (A5)' size={size} src={src}>{gate}</Frame>
  const a = d.a5
  if (!a) return <Frame title='Savings flow (A5)' size={size} src={src} meta={meta}><div className='p-3 text-ink-3'>The board has no A5 reading.</div></Frame>
  const st = A5_STATE[a.state] ?? A5_STATE.off
  const t1 = a.t1_bp != null && a.t1_bp >= 75
  const t2 = a.t2_bp != null && a.t2_bp <= -100
  return (
    <Frame title='Savings flow (A5)' size={size} src={src} meta={meta} asOf={a.month}
      head={<Chip className={cn('border font-semibold', st.cls)}>{a.state}</Chip>}>
      <div className='px-3 pt-2 text-[12px]'>{st.say}</div>
      <div className='flex flex-wrap items-stretch gap-1.5 px-3 py-2'>
        <Step n='1a' title='Trigger: rate off its 12m peak' rule='≥ 75 bp below the trailing 12-month peak' value={a.t1_bp == null ? 'not readable' : `${a.t1_bp} bp`} lit={t1} unread={a.t1_bp == null} />
        <span className='self-center text-[10.5px] text-ink-3'>or</span>
        <Step n='1b' title='Trigger: rate vs a year ago' rule='12-month gap ≤ −100 bp' value={a.t2_bp == null ? 'not readable' : `${sg(a.t2_bp, 0)} bp`} lit={t2} unread={a.t2_bp == null} />
        <span className='self-center text-ink-3'>→</span>
        <Step n='2' title='Confirm: traded value y/y' rule='last 3 months vs the same 3 a year ago > 0' value={a.c_pct == null ? 'not readable' : `${sg(a.c_pct, 1)}%`} lit={a.c_pct != null && a.c_pct > 0} unread={a.c_pct == null} />
      </div>
      <div className='px-3 pb-2 text-[10.5px] leading-snug text-ink-3'>
        Ends when the rate turns up again or traded value falls below a year ago. Rule fixed in research/equity/channels/PROTOCOL.md (A5, 2026-12-16);
        the history behind it was seen first (exploratory), so the forward test H3 decides. Flag F7 lights when the state turns “flow on”. Context, never an order.
      </div>
      {hist > 0 && (
        <div className='border-t border-desk-rule px-1 pt-1'>
          <div className='flex flex-wrap gap-x-3 px-2 text-[10px] text-ink-3'>
            <span>Bar colour = the month's state:</span>
            {Object.entries(A5_COLOR).map(([k, c]) => <span key={k} className='flex items-center gap-1'><span className='inline-block h-2 w-2 rounded-sm' style={{ background: c }} />{k}</span>)}
          </div>
          <div className='h-56'><A5History years={hist} /></div>
        </div>
      )}
    </Frame>
  )
}

// ---------- liq.race: where the money was paid best, month by month
const RACE_ROWS: [string, string, string][] = [
  ['r6_stocks', 'Stocks (VNINDEX)', '#4c8dff'],
  ['r6_sjc', 'SJC gold', '#e8a33d'],
  ['r6_usd', 'USD', '#22d3ee'],
  ['r6_bond', 'VN 10y bond', '#a78bfa'],
  ['r6_deposit', 'Deposit 12m', '#f472b6'],
]
// One x axis style for every month chart on the page, so the years line up from chart to chart.
const monthAxis = (months: string[], grid = 0, labels = true) => ({
  type: 'category', data: months, gridIndex: grid,
  axisLabel: { show: labels, color: C.ink2, fontSize: 11, interval: (i: number) => months[i].endsWith('-01'), formatter: (v: string) => v.slice(0, 4) },
  axisTick: { show: false }, axisLine: { lineStyle: { color: C.rule } },
  splitLine: { show: true, interval: (i: number) => months[i].endsWith('-01'), lineStyle: { color: '#2c313b' } },
})
const LEFT = 116
const RIGHT = 56

export function LiqChannelRace({ size, params }: P) {
  const years = Number(params?.years ?? 10)
  const { d, gate, src, meta } = useOr<ChannelHistory>('liq.chanhist', `${CHH} --years ${years}`, { years })
  if (!d) return <Frame title='Where the money was paid best' size={size} src={src}>{gate}</Frame>
  if (!d.r6_stocks) return <Frame title='Where the money was paid best' size={size} src={src} meta={meta}><div className='p-3 text-ink-3'>This desk version's history has no channel race (r6_* columns).</div></Frame>
  const iso = Object.keys(d.r6_stocks)
  const months = iso.map((t) => t.slice(0, 7))
  const val = (k: string, t: string) => { const v = d[k]?.[t]; return typeof v === 'number' ? v : null }
  // display scale per row: full colour at the row's usual big move (85th percentile of its size), so one extreme
  // month does not dim the rest and a channel that only moves 2-3% still shows its ups and downs
  const scale = RACE_ROWS.map(([k]) => {
    const a = iso.map((t) => val(k, t)).filter((v): v is number => v != null).map(Math.abs).sort((x, y) => x - y)
    const m = Math.max(0.5, a.length ? a[Math.floor(0.85 * (a.length - 1))] : 1)
    return m >= 10 ? Math.ceil(m / 5) * 5 : Math.ceil(m)
  })
  const leaderOf = (x: number) => RACE_ROWS.find(([, n]) => n === d.r6_leader?.[iso[x]])
  const lastLeader = leaderOf(iso.length - 1)
  return (
    <Frame title='Where the money was paid best' size={size} src={src} meta={meta} asOf={months[months.length - 1]}
      head={lastLeader ? <Chip className='whitespace-nowrap text-ink'>best now: <b style={{ color: lastLeader[2] }}>{lastLeader[1]}</b></Chip> : undefined}>
      <div className='flex h-full flex-col overflow-hidden'>
        <div className='flex flex-wrap items-center gap-x-3 gap-y-0.5 px-3 pt-1.5 text-[11px] text-ink-2'>
          <span>Each cell: what the channel paid over the past 6 months. <b>Each row has its own colour scale</b> (full colour at that channel's usual big move, shown under its name), so read brightness along a row; compare rows with the Best strip or by hovering. Deposit and bond always pay a little, so their rows stay green.</span>
          <span className='flex items-center gap-1'><span className='inline-block h-2.5 w-3 rounded-sm bg-[#c2413f]' />loss</span>
          <span className='flex items-center gap-1'><span className='inline-block h-2.5 w-3 rounded-sm bg-[#262b35]' />about 0</span>
          <span className='flex items-center gap-1'><span className='inline-block h-2.5 w-3 rounded-sm bg-[#26a69a]' />gain</span>
          <span className='text-ink-3'>Top strip: the month's best channel, in its colour.</span>
        </div>
        <div className='min-h-0 flex-1'>
          <EChart option={{
            tooltip: {
              formatter: (p: { seriesIndex: number; value: [number, number, number | null] | [number] }) => {
                const x = p.value[0]
                const lead = leaderOf(x)
                if (p.seriesIndex === 0) return `${months[x]}<br/>best: <b>${lead?.[1] ?? '–'}</b> ${lead ? `${sg(val(lead[0], iso[x]), 1)}%` : ''}`
                const [, y, v] = p.value as [number, number, number | null]
                return `${months[x]} · ${RACE_ROWS[y][1]}<br/><b>${v == null ? 'no data' : `${sg(v, 1)}%`}</b> over 6 months<br/>best that month: ${lead?.[1] ?? '–'}`
              },
            },
            axisPointer: { link: [{ xAxisIndex: 'all' }] },
            grid: [
              { left: LEFT, right: RIGHT, top: 6, height: 14 },
              { left: LEFT, right: RIGHT, top: 26, bottom: 30 },
            ],
            xAxis: [monthAxis(months, 0, false), monthAxis(months, 1)],
            yAxis: [
              { type: 'category', gridIndex: 0, data: ['Best'], axisLabel: { color: C.ink, fontSize: 11, fontWeight: 'bold' }, axisLine: { show: false }, axisTick: { show: false } },
              { type: 'category', gridIndex: 1, data: RACE_ROWS.map(([, n]) => n), inverse: true, axisLine: { show: false }, axisTick: { show: false },
                axisLabel: { fontSize: 11, formatter: (n: string, i: number) => `{n|${n}}\n{s|scale ±${scale[i]}%}`, rich: { n: { color: C.ink2, fontSize: 11 }, s: { color: C.ink3, fontSize: 9.5 } } } },
            ],
            visualMap: RACE_ROWS.map((_, y) => ({ show: false, type: 'continuous', seriesIndex: y + 1, min: -scale[y], max: scale[y], inRange: { color: ['#c2413f', '#5a2a2d', '#262b35', '#1d4d47', '#26a69a'] } })),
            series: [
              {
                type: 'custom', xAxisIndex: 0, yAxisIndex: 0, data: iso.map((_, x) => [x]),
                renderItem: (_p: unknown, api: { coord: (v: [number, number]) => [number, number]; size: (v: [number, number]) => [number, number]; value: (i: number) => number }) => {
                  const x = api.value(0)
                  const lead = leaderOf(x)
                  const [cx, cy] = api.coord([x, 0])
                  const [w, h] = api.size([1, 1])
                  return { type: 'rect', shape: { x: cx - w / 2, y: cy - h / 2, width: Math.max(1, w - 1), height: h }, style: { fill: lead ? lead[2] : '#20242c' } }
                },
              },
              ...RACE_ROWS.map(([k], y) => ({
                type: 'heatmap', xAxisIndex: 1, yAxisIndex: 1, data: iso.map((t, x) => [x, y, val(k, t)]),
                itemStyle: { borderColor: C.bg, borderWidth: 1 }, emphasis: { itemStyle: { borderColor: C.ink, borderWidth: 1 } },
              })),
            ],
          }} />
        </div>
        <div className='flex flex-wrap gap-x-3 border-t border-desk-rule/60 px-3 py-1.5 text-[10.5px] text-ink-2'>
          {RACE_ROWS.map(([, n, c]) => <span key={n} className='flex items-center gap-1'><span className='inline-block h-2.5 w-3 rounded-sm' style={{ background: c }} />{n}</span>)}
          <span className='text-ink-3'>· black = no data (deposit quotes are sparse after 2023)</span>
        </div>
      </div>
    </Frame>
  )
}

// ---------- liq.chanleft: LIQ CHAN's left column, every chart at a readable height, scrolling
export function LiqChannelCharts({ size }: P) {
  const p10 = { years: '10' }
  return (
    <div className='flex h-full min-h-0 flex-col gap-2 overflow-y-auto pr-0.5'>
      <div className='grid h-[380px] flex-none'><LiqWhere size={size} /></div>
      <div className='grid h-[400px] flex-none'><LiqChannelRace size={size} params={p10} /></div>
      <div className='grid h-[330px] flex-none'><LiqFlowHeat size={size} params={p10} /></div>
      <div className='grid h-[400px] flex-none'><LiqMoneyMoved size={size} params={p10} /></div>
      <div className='grid flex-none'><LiqSavingsFlow size={size} /></div>
      <div className='grid h-[380px] flex-none'><LiqChannelHistory size={size} params={p10} /></div>
      <div className='grid h-72 flex-none'><LiqChannelSpread size={size} params={p10} /></div>
      <div className='grid h-72 flex-none'><LiqGoldFx size={size} params={p10} /></div>
    </div>
  )
}

// ---------- liq.moved: did money actually move? Price and the deposit rate above, traded value y/y below
export function LiqMoneyMoved({ size, params }: P) {
  const years = Number(params?.years ?? 10)
  const { d, gate, src, meta } = useOr<ChannelHistory>('liq.chanhist', `${CHH} --years ${years}`, { years })
  const title = 'Did money move? Price, the deposit rate, traded value'
  if (!d) return <Frame title={title} size={size} src={src}>{gate}</Frame>
  const iso = Object.keys(d.vni ?? {})
  const months = iso.map((t) => t.slice(0, 7))
  const val = (k: string, t: string) => { const v = d[k]?.[t]; return typeof v === 'number' ? v : null }
  const lastV = [...iso].reverse().find((t) => val('liq_yoy', t) != null)
  const nameStyle = (color: string, align: 'left' | 'right') => ({ color, fontSize: 11, fontWeight: 'bold' as const, align })
  return (
    <Frame title={title} size={size} src={src} meta={meta} asOf={months[months.length - 1]}
      head={lastV ? <Chip className={(val('liq_yoy', lastV) ?? 0) > 0 ? 'text-up' : 'text-down'}>traded value {sg(val('liq_yoy', lastV), 1)}% y/y ({lastV.slice(0, 7)})</Chip> : undefined}>
      <div className='flex h-full flex-col overflow-hidden'>
        <div className='px-3 pt-1.5 text-[11px] text-ink-2'>
          Look for: the <b className='text-sym'>deposit rate</b> turns down → the <b className='text-up'>traded value</b> bars turn green → <b className='text-fn'>VNINDEX</b> rises.
        </div>
        <div className='min-h-0 flex-1'>
          <EChart option={{
            tooltip: { trigger: 'axis', valueFormatter: (v: number | null) => (v == null ? '–' : v.toLocaleString('en-US', { maximumFractionDigits: 1 })) },
            axisPointer: { link: [{ xAxisIndex: 'all' }] },
            grid: [
              { left: LEFT, right: RIGHT, top: 34, height: '42%' },
              { left: LEFT, right: RIGHT, top: '62%', bottom: 24 },
            ],
            xAxis: [monthAxis(months, 0, false), monthAxis(months, 1)],
            yAxis: [
              { type: 'value', gridIndex: 0, name: 'VNINDEX', scale: true, nameTextStyle: nameStyle(C.fn, 'right'), axisLabel: { color: C.fn, fontSize: 10.5 }, splitLine: { lineStyle: { color: C.rule } } },
              { type: 'value', gridIndex: 0, name: 'deposit 12m %', scale: true, nameTextStyle: nameStyle(C.sym, 'left'), axisLabel: { color: C.sym, fontSize: 10.5 }, splitLine: { show: false } },
              { type: 'value', gridIndex: 1, name: 'traded value vs a year ago, %', nameTextStyle: nameStyle(C.ink2, 'left'), axisLabel: { color: C.ink2, fontSize: 10.5 }, splitLine: { lineStyle: { color: C.rule } } },
            ],
            series: [
              { type: 'line', name: 'VNINDEX', xAxisIndex: 0, yAxisIndex: 0, data: iso.map((t) => val('vni', t)), showSymbol: false, lineStyle: { width: 2, color: C.fn }, itemStyle: { color: C.fn }, areaStyle: { color: C.fn, opacity: 0.06 } },
              { type: 'line', name: 'Deposit 12m', xAxisIndex: 0, yAxisIndex: 1, step: 'end', data: iso.map((t) => val('dep', t)), showSymbol: false, connectNulls: false, lineStyle: { width: 1.6, color: C.sym }, itemStyle: { color: C.sym } },
              { type: 'bar', name: 'Traded value y/y', xAxisIndex: 1, yAxisIndex: 2, barCategoryGap: '15%',
                data: iso.map((t) => { const v = val('liq_yoy', t); return { value: v, itemStyle: { color: v == null ? C.ink3 : v > 0 ? C.up : C.down, opacity: 0.85 } } }),
                markLine: { symbol: 'none', silent: true, data: [{ yAxis: 0 }], lineStyle: { color: C.ink2 }, label: { show: false } } },
            ],
          }} />
        </div>
        <div className='px-3 pb-1.5 text-[10.5px] text-ink-3'>Deposit line: steps where the desk's quotes change; gaps where there is no quote. Bars: HOSE traded value, last 3 months vs the same 3 a year earlier.</div>
      </div>
    </Frame>
  )
}

// ---------- liq.flowheat: where the money is flowing, each channel against its own history, and how they line up
const FLOW_ROWS: [string, string, string][] = [
  ['stocks', 'Stocks', 'HOSE traded value, 3m vs a year ago'],
  ['deposits', 'Deposits', "listed banks' customer deposits y/y (quarterly, public ~2 months later)"],
  ['gold', 'Gold', 'SJC premium over world gold (demand read from price)'],
  ['usd', 'USD', 'USD/VND 3-month change (pressure on the dong)'],
]

export function LiqFlowHeat({ size, params }: P) {
  const years = Number(params?.years ?? 10)
  const h = useOr<ChannelHistory>('liq.chanhist', `${CHH} --years ${years}`, { years })
  const b = useOr<Channels>('liq.channels', CH)
  const d = h.d
  const title = 'Where the money is flowing (vs its own history)'
  if (!d) return <Frame title={title} size={size} src={h.src}>{h.gate}</Frame>
  if (!d.fp_stocks) return <Frame title={title} size={size} src={h.src} meta={h.meta}><div className='p-3 text-ink-3'>This desk version's history has no flow columns (fl_*, fp_*).</div></Frame>
  const iso = Object.keys(d.fp_stocks)
  const months = iso.map((t) => t.slice(0, 7))
  const val = (k: string, t: string) => { const v = d[k]?.[t]; return typeof v === 'number' ? v : null }
  const heat: [number, number, number | null][] = []
  FLOW_ROWS.forEach(([k], y) => iso.forEach((t, x) => heat.push([x, y, val(`fp_${k}`, t)])))
  const lags = b.d?.flow_lags ?? []
  const lagText = (l: NonNullable<Channels['flow_lags']>[number]) => {
    if (l.best_lag == null || l.corr == null) return 'not enough data'
    if (Math.abs(l.corr) < 0.2) return 'no clear link'
    const edge = Math.abs(l.best_lag) >= 12 ? ' (at the window edge: treat as no clear lag)' : ''
    const when = l.best_lag === 0 ? 'same month as' : l.best_lag > 0 ? `${l.best_lag} month${l.best_lag > 1 ? 's' : ''} before` : `${-l.best_lag} month${l.best_lag < -1 ? 's' : ''} after`
    return `moves ${when} stock turnover, ${l.corr > 0 ? 'same direction' : 'opposite direction'}${edge}`
  }
  return (
    <Frame title={title} size={size} src={`${h.src} · ${CH}`} meta={h.meta} asOf={months[months.length - 1]}>
      <div className='flex h-full flex-col overflow-hidden'>
        <div className='flex flex-wrap items-center gap-x-3 px-3 pt-1.5 text-[11px] text-ink-2'>
          <span>Each cell: where that month's flow sits in the channel's own past (percentile, no look-ahead).</span>
          <span className='flex items-center gap-1'><span className='inline-block h-2.5 w-3 rounded-sm bg-[#1a2230]' />low for it</span>
          <span className='flex items-center gap-1'><span className='inline-block h-2.5 w-3 rounded-sm bg-[#2f6f8f]' />normal</span>
          <span className='flex items-center gap-1'><span className='inline-block h-2.5 w-3 rounded-sm bg-[#7fe0d0]' />unusually strong inflow</span>
        </div>
        <div className='min-h-0 flex-1'>
          <EChart option={{
            tooltip: {
              formatter: (p: { value: [number, number, number | null] }) => {
                const [x, y, v] = p.value
                const [k, n, what] = FLOW_ROWS[y]
                const raw = val(`fl_${k}`, iso[x])
                return `${months[x]} · <b>${n}</b><br/>${what}: ${raw == null ? '–' : `${sg(raw, 1)}%`}<br/>${v == null ? 'not enough history' : `p${Math.round(v * 100)} of its own history`}`
              },
            },
            grid: { left: LEFT, right: RIGHT, top: 6, bottom: 26 },
            xAxis: monthAxis(months),
            yAxis: { type: 'category', data: FLOW_ROWS.map(([, n]) => n), inverse: true, axisLabel: { color: C.ink2, fontSize: 11 }, axisLine: { show: false }, axisTick: { show: false } },
            visualMap: { show: false, min: 0, max: 1, seriesIndex: 0, inRange: { color: ['#1a2230', '#22465c', '#2f6f8f', '#4fa9b8', '#7fe0d0'] } },
            series: [{ type: 'heatmap', data: heat, itemStyle: { borderColor: C.bg, borderWidth: 1 }, emphasis: { itemStyle: { borderColor: C.ink, borderWidth: 1 } } }],
          }} />
        </div>
        <div className='border-t border-desk-rule/60 px-3 py-1.5 text-[11px]'>
          <div className='pb-0.5 font-semibold text-ink-2'>Lead or lag vs stock turnover <span className='font-normal text-ink-3'>(rank correlation, best of −12…+12 months; exploratory, in-sample)</span></div>
          {b.gate && !b.d ? b.gate : lags.map((l) => (
            <div key={l.channel} className='grid grid-cols-[80px_1fr_auto] gap-2 py-0.5'>
              <b>{FLOW_ROWS.find(([k]) => k === l.channel)?.[1] ?? l.channel}</b>
              <span className='text-ink-2'>{lagText(l)}</span>
              <span className='text-ink-3'>{l.corr == null ? '' : `corr ${sg(l.corr)} · same month ${l.corr_same_month == null ? '–' : sg(l.corr_same_month)} · n ${l.n}`}</span>
            </div>
          ))}
          <div className='pt-0.5 text-[10px] text-ink-3'>Gold and USD are demand read from prices; corporate bonds and property have no series. A lead here is something to test, never a signal.</div>
        </div>
      </div>
    </Frame>
  )
}

// ---------- liq.where: the plain answer: where the money is going now, each channel's flow vs its own history
const pctCell = (v: number | null) => {
  if (v == null) return <span className='text-ink-3'>–</span>
  const c = v >= 0.6 ? 'text-up' : v <= 0.4 ? 'text-down' : 'text-ink-2'
  return <span className={cn('tabular-nums', c)}>{Math.round(v * 100)}</span>
}
const dirCls = (d: string) => (d.startsWith('rising') ? 'text-up' : d.startsWith('falling') ? 'text-down' : 'text-ink-2')
const dirArrow = (d: string) => (d === 'rising fast' ? '⇈' : d === 'rising' ? '↑' : d === 'falling fast' ? '⇊' : d === 'falling' ? '↓' : d === 'steady' ? '→' : '')

export function LiqWhere({ size }: P) {
  const { d, gate, src, meta } = useOr<ChannelWhere>('liq.where', 'invest channels where')
  const title = 'Where the money is going now'
  if (!d) return <Frame title={title} size={size} src={src}>{gate}</Frame>
  return (
    <Frame title={title} size={size} src={src} meta={meta} asOf={d.month ?? undefined}>
      <div className='flex h-full flex-col gap-2 overflow-hidden p-3 text-[12px]'>
        <div className='rounded border border-desk-rule/60 bg-fn/10 px-3 py-2 text-[13px] text-ink'>{d.answer}</div>
        <table className='w-full'>
          <thead className='text-[11px] text-ink-3'>
            <tr className='border-b border-desk-rule/60'>
              <th className='py-1 text-left font-normal'>{t('Channel')}</th>
              <th className='text-right font-normal'>{t('Flow now')}</th>
              <th className='text-right font-normal'>{t('3m ago')}</th>
              <th className='pl-3 text-left font-normal'>{t('Direction')}</th>
              <th className='text-right font-normal'>{t('Raw')}</th>
              <th className='pl-4 text-left font-normal'>{t('Measured by')}</th>
              <th className='pl-3 text-right font-normal' title='attractiveness: what it offers and paid, vs its own history'>{t('Why: attractive')}</th>
            </tr>
          </thead>
          <tbody>
            {d.rows.map((r) => (
              <tr key={r.channel} className='border-b border-desk-rule/30'>
                <td className='py-1.5 font-semibold text-ink'>{r.name}</td>
                <td className='text-right text-[14px] font-semibold'>{pctCell(r.flow)}</td>
                <td className='text-right'>{pctCell(r.flow_3m_ago)}</td>
                <td className={cn('pl-3', dirCls(r.direction))}>{dirArrow(r.direction)} {r.direction}</td>
                <td className='text-right tabular-nums text-ink-2'>{r.flow_raw == null ? '' : `${r.flow_raw > 0 ? '+' : ''}${r.flow_raw.toFixed(1)}%`}</td>
                <td className='pl-4 text-[11px] text-ink-3'>{r.flow_basis}{r.flow_as_of ? ` · ${r.flow_as_of}` : ''}</td>
                <td className='pl-3 text-right' title={`value ${r.value ?? '–'} (${r.value_basis ?? 'none'}), pull ${r.pull ?? '–'} (${r.pull_basis})`}>{pctCell(r.attract)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className='text-[11px] text-ink-2'>Flow = the channel's money proxy as a percentile of <b>its own history</b> (0 = the least money ever, 100 = the most). Direction = change over the last 3 months. Foreign money leaving VN is on the Money stack (foreign net).</div>
        <div className='text-[11px] text-ink-3'>{d.gaps.join(' · ')}</div>
      </div>
    </Frame>
  )
}
