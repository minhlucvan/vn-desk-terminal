// LIQ widgets (DESIGN_DASHBOARD_UI.md §4.4). Sources: server/sources/liq.yml, plus vault notes the desk writes.
// Numbers are shown as the source gives them. No order control anywhere.
import { Link } from '@tanstack/react-router'
import { EChart, axis, C } from '@/widgets/charts'
import { Frame, Kv, td, th } from '@/widgets/frame'
import { cn } from '@/lib/utils'
import { Chip, VaultPane, bn, big, cls, n, pc, sg, tone, useOr, type P } from '../mac/kit'
import { Rows } from '../mac/widgets'
import type { Corp, Credit, CreditMix, Flows, Fund, LiqMap, Structural } from '../mac/types'
import { t } from '@/lib/i18n'

const MAP = 'invest liquidity map'
const LAYERS = ['World', 'VN: SBV & FX', 'Banks', 'Brokers & margin', 'Market']
const ARROW: Record<string, string> = { in: '→ in', out: '← out', mixed: '↔ mixed' }
const arrowCls = (a?: string) => (a === 'in' ? 'text-up' : a === 'out' ? 'text-down' : 'text-sym')

function useMap() {
  return useOr<LiqMap>('liq.map', MAP)
}

// ---------- liq.chain: the five arrows and the choke point (compact)
export function LiqChain({ size }: P) {
  const { d, gate, src, meta } = useMap()
  if (!d) return <Frame title='Liquidity' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Liquidity' size={size} src={src} meta={meta} asOf={d.as_of}>
      <div className='px-3 py-2'>
        {LAYERS.map((l) => (
          <Kv key={l} k={l} v={ARROW[d.arrows[l]] ?? d.arrows[l]} className={arrowCls(d.arrows[l])} />
        ))}
        <div className='pt-1 text-[11.5px] text-ink-2'>Choke point: {d.choke.layer ?? 'none'} — {d.choke.reading}</div>
        <Link to='/$area/$fn' params={{ area: 'LIQ', fn: 'MAP' }} className='text-[11.5px] text-fn'>LIQ MAP</Link>
      </div>
    </Frame>
  )
}

// ---------- liq.map: five layers with arrows
export function LiqMapW({ size, params }: P) {
  const { d, gate, src, meta } = useMap()
  if (!d) return <Frame title='Money map' size={size} src={src}>{gate}</Frame>
  const only = params?.layer
  if (size !== 'L' || only) {
    const l = only ?? d.choke.layer ?? 'Market'
    return (
      <Frame title={`Money map: ${l}`} size={size} src={src} meta={meta} asOf={d.as_of}>
        <div className={cn('pb-1 text-[11.5px]', arrowCls(d.arrows[l]))}>{ARROW[d.arrows[l]]}</div>
        <Rows rows={d.rows.filter((r) => r.layer === l)} />
        <div className='pt-1 text-[11px] text-ink-3'>{d.choke.reading}</div>
      </Frame>
    )
  }
  return (
    <Frame title='Money map' size={size} src={src} meta={meta} asOf={d.as_of}
      head={<Chip className='text-sym'>choke: {d.choke.layer ?? 'none'}</Chip>}>
      <div className='flex items-center gap-1 px-3 pt-2 text-[11.5px]'>
        {LAYERS.map((l, i) => (
          <span key={l} className='flex items-center gap-1'>
            {i > 0 && <span className='text-ink-3'>›</span>}
            <span className={cn('rounded border px-1.5 py-[1px]', l === d.choke.layer ? 'border-sym' : 'border-desk-rule')}>
              {l} <b className={arrowCls(d.arrows[l])}>{ARROW[d.arrows[l]]}</b>
            </span>
          </span>
        ))}
        <span className='ml-2 text-ink-2'>{d.choke.reading}</span>
      </div>
      <div className='grid grid-cols-5 gap-2 p-2'>
        {LAYERS.map((l) => (
          <div key={l} className='min-w-0 rounded border border-desk-rule'>
            <div className='flex items-center justify-between border-b border-desk-rule px-2 py-1'>
              <b className='truncate text-[11.5px]'>{l}</b>
              <span className={cn('text-[11px]', arrowCls(d.arrows[l]))}>{ARROW[d.arrows[l]]}</span>
            </div>
            {d.rows.filter((r) => r.layer === l).map((r) => (
              <div key={r.name} className='border-b border-desk-rule/50 px-2 py-1' title={`${r.source}${r.note ? ' — ' + r.note : ''}`}>
                <div className='truncate text-[11px] text-ink-2'>
                  <span className={r.dir > 0 ? 'text-up' : r.dir < 0 ? 'text-down' : 'text-ink-3'}>{r.dir > 0 ? '▲' : r.dir < 0 ? '▼' : '·'}</span> {r.name}
                </div>
                <div className='flex justify-between text-[11.5px]'>
                  <b>{r.gap ? 'no data' : `${r.value == null ? '–' : r.value.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${r.unit}`}</b>
                  <span className='text-ink-3'>{r.span?.[0]} {r.kind === 'pct' ? pc(r.chg_1m) : sg(r.chg_1m)}</span>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Frame>
  )
}

// ---------- liq.measures: one layer's measures
export function LiqMeasures({ size, params }: P) {
  const { d, gate, src, meta } = useMap()
  const l = params?.layer ?? 'World'
  if (!d) return <Frame title={`Measures: ${l}`} size={size} src={src}>{gate}</Frame>
  return (
    <Frame title={`Measures: ${l}`} size={size} src={`invest liquidity show ${l}`} meta={meta} asOf={d.as_of}
      head={<span className={cn('text-[11.5px]', arrowCls(d.arrows[l]))}>{ARROW[d.arrows[l]]}</span>}>
      <Rows rows={d.rows.filter((r) => r.layer === l)} notes={size === 'L'} />
    </Frame>
  )
}

// ---------- liq.reading: flags + the layer's notes + the vault's "how to read"
export function LiqReading({ size, params }: P) {
  const { d, gate, src, meta } = useMap()
  const l = params?.layer
  if (!d) return <Frame title='Reading' size={size} src={src}>{gate}</Frame>
  const flags = d.flags
  return (
    <Frame title={l ? `Reading: ${l}` : 'Reading'} size={size} src={src} meta={meta} asOf={d.as_of}>
      <div className='px-3 py-2'>
        <div className='pb-1'>{d.choke.reading}{d.choke.upstream_in.length ? ` (upstream in: ${d.choke.upstream_in.join(', ')})` : ''}.</div>
        {flags.map((f) => (
          <div key={f.text} className='border-t border-desk-rule/60 py-1'>
            <Chip className={f.status === 'WATCH' ? 'text-sym' : tone(f.status)}>{f.status}</Chip> <span className='text-ink-3'>{f.kind} · {f.risk}</span>
            <div>{f.text}</div>
            <div className='text-[11px] text-ink-3'>see {f.see}</div>
          </div>
        ))}
        {l && d.rows.filter((r) => r.layer === l && r.note).map((r) => (
          <div key={r.name} className='border-t border-desk-rule/60 py-1 text-[11.5px]'><b>{r.name}:</b> <span className='text-ink-2'>{r.note}</span></div>
        ))}
      </div>
    </Frame>
  )
}

export function LiqHowToRead({ size }: P) {
  return <VaultPane title='How to read the map' size={size} path='macro/Liquidity map.md' heading='How to read it' />
}

// ---------- liq.gaps: what the desk cannot see (listed, never guessed)
export function LiqGaps({ size, params }: P) {
  const { d, gate, src, meta } = useMap()
  const s = useOr<Structural>('liq.structural', 'invest risk structural')
  const l = params?.layer ?? 'World'
  if (!d) return <Frame title='Not measured' size={size} src={src}>{gate}</Frame>
  const extra = l === 'Brokers & margin' || l === 'Banks' ? s.d?.gaps ?? [] : []
  return (
    <Frame title={`Not measured: ${l}`} size={size} src={`${src} · invest risk structural`} meta={meta} asOf={d.as_of}>
      <ul className='list-disc px-3 py-2 pl-7 text-[12px]'>
        {(d.gaps[l] ?? []).map((g) => <li key={g}>{g}</li>)}
        {extra.map((g) => <li key={g} className='text-ink-2'>{g}</li>)}
        {d.rows.filter((r) => r.layer === l && r.gap).map((r) => <li key={r.name}>{r.name}: no data</li>)}
      </ul>
      <div className='px-3 pb-2 text-[11px] text-ink-3'>Gaps are data the desk does not have yet; downloads go through the operator outbox.</div>
    </Frame>
  )
}

// ---------- liq.gauges: structural gauges of one group (the layer's gauges)
export function LiqGauges({ size, params }: P) {
  const { d, gate, src, meta } = useOr<Structural>('liq.structural', 'invest risk structural')
  const groups = (params?.group ?? 'external').split(',')
  if (!d) return <Frame title='Gauges' size={size} src={src}>{gate}</Frame>
  const gs = d.gauges.filter((g) => groups.includes(g.group))
  return (
    <Frame title={`Structural gauges: ${groups.join(', ')}`} size={size} src={src} meta={meta} asOf={d.as_of}>
      <table className='w-full'>
        <thead><tr><th className={th}>{t('Gauge')}</th><th className={th}>{t('Value')}</th><th className={th}>{t('Worst-side pctl')}</th><th className={th}>{t('Level')}</th><th className={th}>{t('Verdict')}</th></tr></thead>
        <tbody>
          {gs.map((g) => (
            <tr key={g.id} className='border-t border-desk-rule/60' title={g.name}>
              <td className={cn(td, 'whitespace-normal')}>{g.name}<div className='text-[10.5px] text-ink-3'>{g.register} · {g.as_of}</div></td>
              <td className={td}>{n(g.value, 3)}</td>
              <td className={td}>p{(g.worst_pct * 100).toFixed(0)}</td>
              <td className={cn(td, g.level >= 2 ? 'font-semibold text-down' : g.level === 1 ? 'text-sym' : 'text-ink-3')}>{g.level >= 2 ? 'RED' : g.level === 1 ? 'lit' : 'dark'}</td>
              <td className={cn(td, g.impact.verdict === 'risk' ? 'text-down' : g.impact.verdict === 'washout' ? 'text-up' : 'text-ink-2')}>{g.impact.verdict}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {size === 'L' && gs.map((g) => g.impact.worst_quintile && g.impact.rest && (
        <div key={g.id} className='px-3 pt-1 text-[11px] text-ink-3'>
          {g.id}: worst quintile 12m mean {pc(g.impact.worst_quintile.mean)} (P(fall 20%) {pc(g.impact.worst_quintile.p_fall20, 0, false)}) vs rest {pc(g.impact.rest.mean)} ({pc(g.impact.rest.p_fall20, 0, false)})
        </div>
      ))}
      <div className='px-3 py-2 text-[11px] text-ink-3'>Advisory WATCH lines; the gates and config stay the only binding limits.</div>
    </Frame>
  )
}

// ---------- BANK
const BUCKET_LABEL: Record<string, string> = { real_estate: 'real estate', households: 'households' }

export function LiqLoans({ size }: P) {
  const { d, gate, src, meta } = useOr<CreditMix>('liq.creditmix', 'invest creditmix show')
  if (!d) return <Frame title='Where the loans go' size={size} src={src}>{gate}</Frame>
  const p = d.pooled
  const b = Object.entries(p.buckets).sort((a, z) => z[1].share - a[1].share)
  return (
    <Frame title='Where the loans go' size={size} src={src} meta={meta} asOf={p.periods.join(', ')}>
      <div className='h-[55%] min-h-40'>
        <EChart option={{
          grid: { left: 90, right: 40, top: 8, bottom: 8 },
          xAxis: { type: 'value', show: false },
          yAxis: { type: 'category', inverse: true, data: b.map(([k]) => BUCKET_LABEL[k] ?? k), axisLabel: { color: C.ink2, fontSize: 10.5 }, axisLine: { show: false }, axisTick: { show: false } },
          tooltip: { trigger: 'axis', valueFormatter: (v: number) => `${(v * 100).toFixed(1)}%` },
          series: [{ type: 'bar', data: b.map(([k, v]) => ({ value: v.share, itemStyle: { color: k === 'real_estate' ? C.sym : C.fn } })), label: { show: true, position: 'right', color: C.ink2, fontSize: 10, formatter: (x: { value: number }) => `${(x.value * 100).toFixed(1)}%` } }],
        }} />
      </div>
      <table className='w-full'>
        <thead><tr><th className={th}>{t('Pooled')}</th><th className={th}>{t('Share')}</th><th className={th}>YTD</th></tr></thead>
        <tbody>
          <tr className='border-t border-desk-rule/60'><td className={td}>Asset credit (real estate + finance)</td><td className={td}>{pc(p.asset_share, 1, false)}</td><td className={cn(td, cls(p.asset_ytd))}>{pc(p.asset_ytd)}</td></tr>
          <tr className='border-t border-desk-rule/60'><td className={td}>Productive credit</td><td className={td}>{pc(p.productive_share, 1, false)}</td><td className={cn(td, cls(p.productive_ytd))}>{pc(p.productive_ytd)}</td></tr>
          <tr className='border-t border-desk-rule/60'><td className={td}>Total loans</td><td className={td}></td><td className={cn(td, cls(p.total_ytd))}>{pc(p.total_ytd)}</td></tr>
        </tbody>
      </table>
      <div className='px-3 py-2 text-[11px] text-ink-3'>
        Pooled from {p.banks.join(', ')}{p.coarse.length ? ` (coarse notes: ${p.coarse.join(', ')})` : ''} — the BCTC "loans by industry" note. Context only until H1–H3 are graded.
      </div>
    </Frame>
  )
}

export function LiqReBank({ size }: P) {
  const { d, gate, src, meta } = useOr<CreditMix>('liq.creditmix', 'invest creditmix show')
  if (!d) return <Frame title='Real-estate lending by bank' size={size} src={src}>{gate}</Frame>
  const rows = Object.values(d.banks).sort((a, z) => (z.buckets.real_estate?.share ?? -1) - (a.buckets.real_estate?.share ?? -1))
  return (
    <Frame title='Real-estate lending by bank' size={size} src={src} meta={meta}>
      <table className='w-full'>
        <thead><tr><th className={th}>{t('Bank')}</th><th className={th}>{t('Period')}</th><th className={th}>{t('Real estate share')}</th><th className={th}>{t('RE YTD')}</th><th className={th}>{t('Asset share')}</th><th className={th}>{t('Loans YTD')}</th></tr></thead>
        <tbody>
          {rows.map((b) => (
            <tr key={b.symbol} className='border-t border-desk-rule/60' title={b.title}>
              <td className={td}><Link to='/EQ/$fn/$sym' params={{ fn: 'DES', sym: b.symbol }} className='font-semibold text-sym'>{b.symbol}</Link>{!b.consolidated && <span className='text-[10px] text-ink-3'> parent</span>}</td>
              <td className={cn(td, 'text-ink-3')}>{b.period}</td>
              <td className={td}>{b.buckets.real_estate ? pc(b.buckets.real_estate.share, 1, false) : <span className='text-ink-3'>not split</span>}</td>
              <td className={cn(td, cls(b.buckets.real_estate?.ytd))}>{pc(b.buckets.real_estate?.ytd)}</td>
              <td className={td}>{pc(b.asset_share, 1, false)}</td>
              <td className={cn(td, cls(b.total_ytd))}>{pc(b.total_ytd)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className='px-3 py-2 text-[11px] text-ink-3'>A bank whose note has no real-estate line shows "not split" (mortgages may sit in households).</div>
    </Frame>
  )
}

export function LiqDebtQuality({ size }: P) {
  const { d, gate, src, meta } = useOr<Corp>('liq.corp', 'invest creditmix corp')
  const g = useOr<Credit>('liq.credit', 'invest credit show')
  if (!d) return <Frame title='Borrowers: debt quality' size={size} src={src}>{gate}</Frame>
  const q = d.quality
  const s = d.summary
  const h = d.quality_history
  return (
    <Frame title='Borrowers: debt quality' size={size} src={`${src} · invest credit show`} meta={meta} asOf={q.period}>
      <div className='grid grid-cols-2 gap-x-6 px-3 py-2'>
        <div>
          <Kv k={`Listed debt (${s.n} cos)`} v={`${s.total_bn.toLocaleString('en-US')}bn`} />
          <Kv k='Debt y/y' v={pc(s.total_yoy)} className={cls(s.total_yoy)} />
          <Kv k='Real-estate share / y/y' v={`${pc(s.re_share, 1, false)} / ${pc(s.re_yoy)}`} />
          <Kv k='Productive y/y · tilt' v={`${pc(s.productive_yoy)} · ${pc(s.tilt)}`} />
        </div>
        <div>
          {(['good', 'watch', 'bad', 'na'] as const).map((k) => (
            <Kv key={k} k={`${k === 'na' ? 'n/a' : k} debt`} v={pc(q.share[k], 1, false)} className={k === 'bad' ? 'text-down' : k === 'good' ? 'text-up' : ''} />
          ))}
        </div>
      </div>
      {g.d && (
        <div className='px-3 pb-1 text-[11.5px]'>
          Credit gap {g.d.quarter}: <b className={cls(-g.d.gap)}>{sg(g.d.gap)} pts</b> (loans {g.d.loans_yoy}% − nominal GDP {g.d.nominal_gdp}%), p{(g.d.pctile * 100).toFixed(0)}, 4q {sg(g.d.chg_4q)}
        </div>
      )}
      <div className='h-28'>
        <EChart option={{
          grid: { left: 36, right: 10, top: 18, bottom: 20 },
          legend: { top: 0, right: 8, textStyle: { color: C.ink2, fontSize: 10 }, itemWidth: 10, itemHeight: 6 },
          xAxis: axis.x(h.map((x) => x.period)),
          yAxis: axis.y((v: number) => `${(v * 100).toFixed(0)}%`),
          tooltip: { trigger: 'axis' },
          series: [
            { name: 'bad', type: 'line', data: h.map((x) => x.bad_share), color: C.down, showSymbol: false },
            { name: 'good', type: 'line', data: h.map((x) => x.good_share), color: C.up, showSymbol: false },
          ],
        }} />
      </div>
      {size === 'L' && (
        <table className='w-full'>
          <thead><tr><th className={th}>{t('Largest bad debts')}</th><th className={th}>{t('Sector')}</th><th className={th}>{t('Debt')}</th><th className={th}>{t('Cover')}</th><th className={th}>CFO</th></tr></thead>
          <tbody>
            {q.largest_bad.slice(0, 8).map((r) => (
              <tr key={r.sym} className='border-t border-desk-rule/60'>
                <td className={td}><Link to='/EQ/$fn/$sym' params={{ fn: 'DES', sym: r.sym }} className='font-semibold text-sym'>{r.sym}</Link></td>
                <td className={cn(td, 'text-ink-2')}>{r.sector}</td>
                <td className={td}>{r.debt_bn.toLocaleString('en-US')}bn</td>
                <td className={td}>{n(r.cover)}</td>
                <td className={cn(td, cls(r.cfo_bn))}>{bn(r.cfo_bn)}bn</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className='px-3 py-2 text-[11px] text-ink-3'>Good: interest cover ≥ 3 and operating cash flow &gt; 0; bad: cover &lt; 1, or cash burn with debt +10% y/y. A risk measure (H5 forward only).</div>
    </Frame>
  )
}

// ---------- FLOW
export function LiqFlowChart({ size }: P) {
  const { d, gate, src, meta } = useOr<Flows>('liq.flows', 'invest data flows --days 60', { days: 60 })
  if (!d) return <Frame title='Foreign net flow' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Foreign net flow, daily' size={size} src={src} meta={meta} asOf={`${d.as_of}, ${d.names} names`}
      head={<span className='text-[11.5px]'>5d <b className={cls(d.f_net_5d_bn)}>{bn(d.f_net_5d_bn)}bn</b> · 20d <b className={cls(d.f_net_20d_bn)}>{bn(d.f_net_20d_bn)}bn</b></span>}>
      <div className='h-full min-h-40'>
        <EChart option={{
          grid: { left: 52, right: 10, top: 10, bottom: 24 },
          xAxis: axis.x(d.days.map((x) => x.date.slice(5))),
          yAxis: axis.y((v: number) => `${v.toLocaleString('en-US')}`),
          tooltip: { trigger: 'axis', valueFormatter: (v: number) => `${v?.toLocaleString('en-US')}bn` },
          series: [
            { name: 'foreign net', type: 'bar', data: d.days.map((x) => ({ value: x.f_net_bn, itemStyle: { color: (x.f_net_bn ?? 0) >= 0 ? C.up : C.down } })) },
            { name: 'of which put-through', type: 'line', data: d.days.map((x) => x.f_net_deal_bn), color: C.sym, showSymbol: false, lineStyle: { width: 1 } },
          ],
        }} />
      </div>
    </Frame>
  )
}

export function LiqFlowDays({ size }: P) {
  const { d, gate, src, meta } = useOr<Flows>('liq.flows', 'invest data flows --days 60', { days: 60 })
  if (!d) return <Frame title='By day' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='By day (bn VND)' size={size} src={src} meta={meta} asOf={d.as_of}>
      <table className='w-full'>
        <thead><tr><th className={th}>{t('Date')}</th><th className={th}>{t('Foreign net')}</th><th className={th}>{t('Put-through net')}</th><th className={th}>{t('Put-through value')}</th><th className={th}>{t('Total value')}</th></tr></thead>
        <tbody>
          {[...d.days].reverse().map((x) => (
            <tr key={x.date} className='border-t border-desk-rule/60'>
              <td className={td}>{x.date}</td>
              <td className={cn(td, cls(x.f_net_bn))}>{bn(x.f_net_bn, 1)}</td>
              <td className={cn(td, cls(x.f_net_deal_bn))}>{bn(x.f_net_deal_bn, 1)}</td>
              <td className={td}>{x.deal_value_bn?.toLocaleString('en-US') ?? '–'}</td>
              <td className={td}>{x.value_bn?.toLocaleString('en-US') ?? '–'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

function SymList({ rows, title }: { rows?: { symbol: string; bn: number }[]; title: string }) {
  return (
    <div className='min-w-0 flex-1'>
      <div className='px-3 pt-2 text-[11px] text-ink-3'>{title}</div>
      <table className='w-full'>
        <tbody>
          {(rows ?? []).map((r) => (
            <tr key={r.symbol} className='border-t border-desk-rule/60'>
              <td className={td}><Link to='/EQ/$fn/$sym' params={{ fn: 'DES', sym: r.symbol }} className='font-semibold text-sym'>{r.symbol}</Link></td>
              <td className={cn(td, cls(r.bn))}>{bn(r.bn, 1)}bn</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function LiqTopFlow({ size }: P) {
  const { d, gate, src, meta } = useOr<Flows>('liq.flows', 'invest data flows --days 60', { days: 60 })
  if (!d) return <Frame title='Most bought / sold' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Most bought / sold by foreigners' size={size} src={src} meta={meta} asOf={`session ${d.as_of}`}>
      <div className='flex'>
        <SymList title='bought' rows={d.top_foreign_buy} />
        <SymList title='sold' rows={d.top_foreign_sell} />
      </div>
      <div className='px-3 py-2 text-[11px] text-ink-3'>Last session only. The 20-session ranking per name is not available yet: the source sums names per day, not per name over a window.</div>
    </Frame>
  )
}

export function LiqBlocks({ size }: P) {
  const { d, gate, src, meta } = useOr<Flows>('liq.flows', 'invest data flows --days 60', { days: 60 })
  if (!d) return <Frame title='Largest block trades' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Largest block trades' size={size} src={src} meta={meta} asOf={`session ${d.as_of}`}>
      <SymList title='put-through value' rows={d.top_put_through} />
      <div className='px-3 py-2 text-[11px] text-ink-3'>Deals off the order book (put-through), last session.</div>
    </Frame>
  )
}

export function LiqMeant({ size }: P) {
  return <VaultPane title='What it has meant' size={size} path='holders/_Holders.md' heading='Study' note='The research study of foreign selling waves (written by the holders framework).' />
}

// ---------- FUND
export function LiqFunds({ size }: P) {
  const { d, gate, src, meta } = useOr<Fund[]>('liq.funds', 'invest holders funds')
  if (!d) return <Frame title='Largest holders of the market' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Largest holders of the market' size={size} src={src} meta={meta}>
      <table className='w-full'>
        <thead><tr><th className={th}>{t('Manager')}</th><th className={th}>{t('Kind')}</th><th className={th}>{t('Origin')}</th><th className={th}>{t('Names')}</th><th className={th}>{t('Value (VND)')}</th><th className={th}>{t('Latest')}</th></tr></thead>
        <tbody>
          {d.slice(0, size === 'L' ? 60 : 8).map((f) => (
            <tr key={f.manager + f.kind} className='border-t border-desk-rule/60'>
              <td className={td}>{f.manager}</td>
              <td className={cn(td, 'text-ink-2')}>{f.kind}</td>
              <td className={cn(td, 'text-ink-3')}>{f.origin}</td>
              <td className={td}>{f.names}</td>
              <td className={td}>{big(f.value)}</td>
              <td className={cn(td, 'text-ink-3')}>{f.latest}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className='px-3 py-2 text-[11px] text-ink-3'>Disclosed top holders, not stale, grouped by manager.</div>
    </Frame>
  )
}

export function LiqEtfs({ size }: P) {
  return <VaultPane title='ETFs (estimated baskets)' size={size} path='holders/_Holders.md' heading='ETFs'
    note='From the vault note the research loop writes; live `invest holders etf` is not used (it calls the web for the VN30 list).' />
}

export function LiqStress({ size }: P) {
  return <VaultPane title='ETF and fund cash-out' size={size} path='holders/_Holders.md' heading='Stress'
    note='Market-wide, from the vault note. The cash-out on our own book needs `invest holders stress`, which calls the web: not available yet.' />
}

// ---------- liq.fxstage: foreign flow stage: how strong the outflow is, whether it is slowing, how VN absorbs it
type FxFlow = {
  as_of: string; names: number | null; stage: string; stage_path: string[]
  pace: Record<'20s' | '60s' | '120s' | '250s', number | null>
  intensity_pct: number | null; depth_250s_bn: number | null; depth_pct: number | null
  deal_20s_bn: number; deal_60s_bn: number; wave: { age: number; depth_bn: number } | null
  impact_pct_per_tn: number | null; impact_pctile: number | null; absorb_pct: number | null; liq_20_120: number | null
  by_year_bn: Record<string, number>
  stress: { name: string; value: number; unit: string; as_of: string }[]
  money: { series: string; value: number; as_of: string; yoy_pct: number | null; unit: string }[]
  read: string
}
const stageCls = (s?: string) => (!s ? 'text-ink-3' : s.startsWith('outflow') ? (/(slowing|turning)/.test(s) ? 'text-sym' : 'text-down') : s.startsWith('inflow') ? 'text-up' : 'text-ink-2')
const pctile = (x: number | null | undefined) => (x == null ? '–' : `p${Math.round(x * 100)}`)

export function LiqForeignStage({ size }: P) {
  const { d, gate, src, meta } = useOr<FxFlow>('liq.fxflow', 'invest liquidity foreign')
  if (!d) return <Frame title='Foreign flow stage' size={size} src={src}>{gate}</Frame>
  const years = Object.keys(d.by_year_bn)
  const paces: [string, number | null][] = [['20s', d.pace['20s']], ['60s', d.pace['60s']], ['120s', d.pace['120s']], ['250s', d.pace['250s']]]
  return (
    <Frame title='Foreign flow stage' size={size} src={src} meta={meta} asOf={`${d.as_of}, ${d.names ?? '–'} names, matched net`}
      head={<span className={cn('text-[12px] font-semibold uppercase', stageCls(d.stage))}>{d.stage}</span>}>
      <div className='flex h-full flex-col gap-1 px-3 py-2 text-[12px]'>
        <div className='text-[11px] text-ink-3'>
          path (−60s → now): {d.stage_path.map((s, i) => <span key={i}>{i ? ' → ' : ''}<span className={stageCls(s)}>{s}</span></span>)}
        </div>
        <table className='w-full'>
          <thead><tr>{paces.map(([k]) => <th key={k} className={th}>pace {k}</th>)}</tr></thead>
          <tbody><tr>{paces.map(([k, v]) => <td key={k} className={cn(td, cls(v))}>{bn(v, 0)}<span className='text-ink-3'> bn/s</span></td>)}</tr></tbody>
        </table>
        <Kv k='Intensity (60s net ÷ value)' v={sg(d.intensity_pct)+'%'} className={cls(d.intensity_pct)} />
        <Kv k='Depth, 250 sessions' v={`${bn(d.depth_250s_bn)}bn · ${pctile(d.depth_pct)} of 2019+`} className={cls(d.depth_250s_bn)} />
        <Kv k='Selling wave' v={d.wave ? `${d.wave.age} sessions, ${bn(d.wave.depth_bn)}bn` : 'none'} />
        <Kv k='Price impact per 1tn sold' v={`${sg(d.impact_pct_per_tn)}% · ${pctile(d.impact_pctile)} (low = absorbing)`} />
        <Kv k='Domestic absorption (20s)' v={`${sg(d.absorb_pct)}% of value · traded value 20s/120s ${n(d.liq_20_120)}`} />
        <Kv k='Put-through deals' v={`20s ${bn(d.deal_20s_bn)}bn · 60s ${bn(d.deal_60s_bn)}bn (not in the stage)`} className={cls(d.deal_20s_bn)} />
        {d.stress.map((s) => <Kv key={s.name} k={s.name} v={`${sg(s.value)}${s.unit} (${s.as_of})`} />)}
        <div className='min-h-24 flex-1'>
          <EChart option={{
            grid: { left: 52, right: 8, top: 8, bottom: 20 },
            xAxis: axis.x(years),
            yAxis: axis.y((v: number) => `${(v / 1000).toFixed(0)}tn`),
            tooltip: { trigger: 'axis', valueFormatter: (v: number) => `${v?.toLocaleString('en-US')}bn` },
            series: [{ name: 'foreign matched net by year', type: 'bar', data: years.map((y) => ({ value: d.by_year_bn[y], itemStyle: { color: d.by_year_bn[y] >= 0 ? C.up : C.down } })) }],
          }} />
        </div>
        {d.money.length > 0 && (
          <table className='w-full'>
            <thead><tr><th className={th}>{t('Money / external')}</th><th className={th}>{t('Last')}</th><th className={th}>{t('y/y')}</th><th className={th}>{t('As of')}</th></tr></thead>
            <tbody>{d.money.map((m) => (
              <tr key={m.series} className='border-t border-desk-rule/60'>
                <td className={td}>{m.series}</td><td className={td}>{m.value.toLocaleString('en-US', { maximumFractionDigits: 2 })} {m.unit}</td>
                <td className={cn(td, cls(m.yoy_pct))}>{m.yoy_pct == null ? '–' : `${sg(m.yoy_pct, 1)}%`}</td><td className={td}>{m.as_of}</td>
              </tr>))}</tbody>
          </table>
        )}
        <div className='border-t border-desk-rule/60 pt-1 text-[11.5px] text-ink-2'>{d.read}</div>
        <div className='text-[10.5px] text-ink-3'>Description, not a timing signal: in 2019-26 an accelerating outflow was not followed by weaker VNINDEX (research/equity/fxflow).</div>
      </div>
    </Frame>
  )
}

// ---------- liq.system: the giant balance sheet: money into and out of the whole VN system (stocks are downstream)
type SheetRow = { key: string; label: string; side: string; tn: number | null; chg12m_tn: number | null; contrib_pts: number | null }
type SysLiq = {
  as_of: string; state?: string; state_path?: { q: string; state: string }[]
  bop?: { quarters: string[]; lines: Record<string, (number | null)[]>; sum4: Record<string, number> }
  ext4_usd_bn?: number; ext4_vnd_tn?: number | null; ext4_pct?: number | null; ext4_prev_usd_bn?: number | null; bop_as_of?: string
  loans_yoy?: number; loans_chg2q?: number | null; loans_as_of?: string; deposits_yoy?: number
  monthly?: { reserves?: { last_usd_bn: number; chg_3m_usd_bn: number; chg_12m_usd_bn: number; as_of: string }
    trade?: { last_usd_bn: number; sum_3m_usd_bn: number; sum_12m_usd_bn: number; sum_12m_year_ago_usd_bn: number; as_of: string } }
  balance?: { official_as_of: string; sbv: SheetRow[]; survey: SheetRow[]; source: string
    estimate: { from: string; sbv_nfa?: { as_of: string; tn: number; chg_since_tn: number }; credit?: { as_of: string; tn: number; yoy: number; via: string }; m2?: { as_of: string; tn: number; yoy: number; via: string } } }
  points?: { date: string; series: string; value: number; unit: string }[]
  chain?: { stuck: string; inputs: Record<string, number | null>; links: { key: string; label: string; state: string; as_of: string | null }[] }
  read: string
}
const linkCls = (s: string) => (s === 'flowing' || s === 'above 200d' ? 'text-up' : s === 'stuck' || s === 'below 200d' ? 'text-down' : s === 'leaking' ? 'text-sym' : 'text-ink-3')
const LINKVAL: Record<string, (m: Record<string, number | null>) => string> = {
  external: (m) => `4Q ${sg(m.ext4_usd_bn, 1)}bn · res 3m ${sg(m.reserves_3m_usd_bn, 1)} · USD/VND 3m ${sg(m.usdvnd_3m_pct, 1)}%`,
  sbv: (m) => `SBV index ${sg(m.sbv_index)}`,
  credit: (m) => `loans ${sg(m.loans_yoy, 1)}% · ${sg(m.loans_chg2q, 1)} pts/2Q`,
  deposits: (m) => `deposits ${sg(m.deposits_yoy, 1)}%`,
  channel: (m) => `value 60s ${sg(m.value_60s_yoy_pct, 0)}% y/y · ${sg(m.value_ratio_pct, 0)}% vs its 250d avg`,
  price: (m) => `${sg(m.vni_vs_200d_pct, 1)}% vs 200d`,
}

function MoneyChain({ c }: { c: NonNullable<SysLiq['chain']> }) {
  return (
    <div className='border-b border-desk-rule/60 pb-1'>
      <div className='text-[11.5px]'>Money chain: stops at <b className='text-down uppercase'>{c.stuck}</b></div>
      <div className='flex flex-wrap items-stretch gap-1 pt-1'>
        {c.links.map((l, i) => (
          <div key={l.key} className='flex items-center gap-1'>
            {i > 0 && <span className='text-ink-3'>→</span>}
            <div className={cn('rounded border px-1.5 py-0.5 text-[11px]', l.key === c.stuck ? 'border-down' : 'border-desk-rule/60')} title={l.as_of ?? ''}>
              <div className='text-ink-2'>{l.label}</div>
              <div><b className={linkCls(l.state)}>{l.state}</b> <span className='text-ink-3'>{LINKVAL[l.key]?.(c.inputs)}</span></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
const TIDE: Record<string, string> = {
  flood: 'money coming in from abroad and credit speeding up',
  'outside in': 'money coming in from abroad, credit slowing',
  'credit-made': 'money leaving abroad, credit speeding up (the SBV and banks make the VND)',
  drain: 'money leaving abroad and credit slowing',
}
const tideCls = (s?: string) => (s === 'flood' ? 'text-up' : s === 'drain' ? 'text-down' : 'text-sym')
const BOPLAB: [string, string][] = [['current_account', 'Current acct'], ['goods', '· goods'], ['fdi_net', 'FDI net'], ['portfolio_net', 'Portfolio'],
  ['other_net', 'Other inv.'], ['errors', 'Errors & om.'], ['reserves', '= Reserves']]

function Sheet({ rows, pts }: { rows: SheetRow[]; pts?: boolean }) {
  return (
    <table className='w-full'>
      <thead><tr><th className={th}></th><th className={th}>{t('tn VND')}</th><th className={th}>{t('12m chg')}</th>{pts && <th className={th}>{t('M2 pts')}</th>}</tr></thead>
      <tbody>{rows.map((r) => (
        <tr key={r.key} className={cn('border-t border-desk-rule/60', r.side === 'M' && r.key === 'm2' && 'font-semibold')}>
          <td className={td}><span className='text-ink-3'>{r.side === 'A' ? 'A ' : r.side === 'L' ? 'L ' : ''}</span>{r.label}</td>
          <td className={td}>{r.tn?.toLocaleString('en-US') ?? '–'}</td>
          <td className={cn(td, cls(r.chg12m_tn))}>{bn(r.chg12m_tn)}</td>
          {pts && <td className={cn(td, cls(r.contrib_pts))}>{r.contrib_pts == null ? '' : sg(r.contrib_pts, 1)}</td>}
        </tr>))}</tbody>
    </table>
  )
}

export function LiqSystem({ size }: P) {
  const { d, gate, src, meta } = useOr<SysLiq>('liq.system', 'invest liquidity system')
  if (!d) return <Frame title='System liquidity' size={size} src={src}>{gate}</Frame>
  const q = d.bop?.quarters ?? []
  const mo = d.monthly ?? {}
  const e = d.balance?.estimate
  return (
    <Frame title='System liquidity: the balance sheet' size={size} src={src} meta={meta} asOf={`BOP ${d.bop_as_of ?? '–'} · IFS ${d.balance?.official_as_of ?? '–'}`}
      head={<span className={cn('text-[12px] font-semibold uppercase', tideCls(d.state))}>{d.state ?? 'unknown'}</span>}>
      <div className='grid h-full grid-cols-2 gap-x-4 overflow-auto px-3 py-2 text-[12px]'>
        {d.chain && <div className='col-span-2'><MoneyChain c={d.chain} /></div>}
        <div className='flex flex-col gap-1'>
          <div className='text-[11.5px]'><b className={tideCls(d.state)}>{d.state}</b>: {TIDE[d.state ?? ''] ?? '–'}</div>
          <div className='text-[11px] text-ink-3'>{(d.state_path ?? []).map((s, i) => <span key={s.q}>{i ? ' → ' : ''}{s.q} <span className={tideCls(s.state)}>{s.state}</span></span>)}</div>
          <div className='pt-1 font-semibold'>External door: balance of payments (USD bn)</div>
          <table className='w-full whitespace-nowrap text-[11px]'>
            <thead><tr><th className={th}></th>{q.map((x) => <th key={x} className={th}>{x.slice(2)}</th>)}<th className={th}>4Q</th></tr></thead>
            <tbody>{BOPLAB.map(([k, lab]) => (
              <tr key={k} className={cn('border-t border-desk-rule/60', k === 'reserves' && 'font-semibold')}>
                <td className={td}>{lab}</td>
                {(d.bop?.lines[k] ?? []).map((v, i) => <td key={i} className={cn(td, cls(v))}>{sg(v, 1)}</td>)}
                <td className={cn(td, cls(d.bop?.sum4[k]))}>{sg(d.bop?.sum4[k], 1)}</td>
              </tr>))}</tbody>
          </table>
          <Kv k='4Q reserve flow' v={`${sg(d.ext4_usd_bn, 1)}bn USD ≈ ${bn(d.ext4_vnd_tn)}tn VND · p${Math.round((d.ext4_pct ?? 0) * 100)} since 1996 · a year earlier ${sg(d.ext4_prev_usd_bn, 1)}bn`} className={cls(d.ext4_usd_bn)} />
          {mo.reserves && <Kv k={`Reserves ex gold (${mo.reserves.as_of})`} v={`${mo.reserves.last_usd_bn}bn · 3m ${sg(mo.reserves.chg_3m_usd_bn, 1)} · 12m ${sg(mo.reserves.chg_12m_usd_bn, 1)}`} className={cls(mo.reserves.chg_3m_usd_bn)} />}
          {mo.trade && <Kv k={`Trade balance (${mo.trade.as_of})`} v={`3m ${sg(mo.trade.sum_3m_usd_bn, 1)} · 12m ${sg(mo.trade.sum_12m_usd_bn, 1)} (year before ${sg(mo.trade.sum_12m_year_ago_usd_bn, 1)})`} className={cls(mo.trade.sum_12m_usd_bn)} />}
          <div className='pt-1 font-semibold'>Domestic door: bank credit</div>
          <Kv k={`Listed banks' loans (${d.loans_as_of ?? '–'})`} v={`${sg(d.loans_yoy, 1)}% y/y · ${sg(d.loans_chg2q, 1)} pts over 2Q`} className={cls(d.loans_chg2q)} />
          <Kv k="Listed banks' deposits" v={`${sg(d.deposits_yoy, 1)}% y/y`} />
          {(d.points ?? []).length > 0 && <>
            <div className='pt-1 font-semibold'>SBV and interbank <span className='font-normal text-ink-3'>(press points, not a series)</span></div>
            {d.points!.map((p, i) => <Kv key={i} k={`${p.date} ${p.series.replaceAll('_', ' ')}`} v={`${p.value.toLocaleString('en-US')} ${p.unit}`} />)}
          </>}
        </div>
        <div className='flex flex-col gap-1'>
          {d.balance && <>
            <div className='font-semibold'>SBV balance sheet <span className='font-normal text-ink-3'>(IFS, {d.balance.official_as_of})</span></div>
            <Sheet rows={d.balance.sbv} />
            <div className='pt-1 font-semibold'>Whole system: M2 = NFA + credit + state − capital + other</div>
            <Sheet rows={d.balance.survey} pts />
            {e && <div className='border-t border-desk-rule/60 pt-1 text-[11.5px]'>
              <div className='text-ink-3'>Carried forward from {e.from} (an estimate, not data):</div>
              {e.sbv_nfa && <Kv k={`SBV net foreign assets (${e.sbv_nfa.as_of})`} v={`≈ ${e.sbv_nfa.tn.toLocaleString('en-US')}tn · ${bn(e.sbv_nfa.chg_since_tn)} since ${e.from}`} />}
              {e.credit && <Kv k={`Credit to the economy (${e.credit.as_of})`} v={`≈ ${e.credit.tn.toLocaleString('en-US')}tn · ${e.credit.via} ${sg(e.credit.yoy, 1)}%`} />}
              {e.m2 && <Kv k={`M2 (${e.m2.as_of})`} v={`≈ ${e.m2.tn.toLocaleString('en-US')}tn · ${e.m2.via} ${sg(e.m2.yoy, 1)}%`} />}
              <div className='text-[10.5px] text-ink-3'>Listed banks include fast-growing private banks, so carried levels likely run above the system's.</div>
            </div>}
          </>}
          <div className='border-t border-desk-rule/60 pt-1 text-[11.5px] text-ink-2'>{d.read}</div>
          <div className='text-[10.5px] text-ink-3'>Context, not a timing signal: since 2000 the 4Q reserve flow and M2 acceleration did not sort VNINDEX consistently (research/equity/sysliq).</div>
        </div>
      </div>
    </Frame>
  )
}
