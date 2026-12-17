// MAC widgets (DESIGN_DASHBOARD_UI.md §4.4). Each reads one read-only source (server/sources/mac.yml) or a
// vault note, and shows the numbers as given. No order control anywhere.
import { Link } from '@tanstack/react-router'
import { EChart, axis, C } from '@/widgets/charts'
import { Frame, Kv, td, th } from '@/widgets/frame'
import { cn } from '@/lib/utils'
import { Chip, ScoreBar, VaultPane, cls, n, pc, sg, tone, useOr, type P } from './kit'
import type { Alloc, LiqMap, NextMove, Plan, Policy, Regime, Sbv, World } from './types'
import { t as tr } from '@/lib/i18n'

const PLAN = 'invest monthly show'
const POL = 'invest policy board'
const label = (k: string) => k.replace(/_/g, ' ')
const planNote = (p?: Plan) => (p ? `macro/Monthly plan ${p.month}.md` : undefined)

// ---------- mac.house: six legs and the bias by horizon (from the recorded plan)
export function MacHouse({ size }: P) {
  const { d, gate, src, meta } = useOr<Plan>('mac.plan', PLAN)
  if (!d) return <Frame title='House view' size={size} src={src}>{gate}</Frame>
  const h = d.house
  return (
    <Frame title='House view' size={size} src={src} meta={meta} asOf={`plan ${d.month}, ${d.as_of}`}
      head={<Chip className={tone(h.bias?.tactical)}>tactical {h.bias?.tactical}</Chip>}>
      <table className='w-full'>
        <thead><tr><th className={th}>{tr('Leg')}</th><th className={th}>{tr('Score −2…+2')}</th><th className={th}></th></tr></thead>
        <tbody>
          {Object.entries(h.legs ?? {}).map(([k, v]) => (
            <tr key={k} className='border-t border-desk-rule/60'>
              <td className={td}>{k}</td>
              <td className={cn(td, cls(v))}>{sg(v, 0)}</td>
              <td className={td}><ScoreBar v={v} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className='flex flex-wrap gap-2 px-3 py-2 text-[11.5px]'>
        {Object.entries(h.bias ?? {}).map(([k, v]) => (
          <span key={k}>{k}: <b className={tone(v)}>{v}</b></span>
        ))}
      </div>
      {size === 'L' && (
        <div className='px-3 pb-2 text-[11.5px] text-ink-2'>
          Posture {pc(d.posture.stocks, 0, false)} stocks · score {sg(d.score)} ({d.bucket}) ·{' '}
          <Link to='/$area/$fn' params={{ area: 'MAC', fn: 'HOUSE' }} className='text-fn'>MAC HOUSE</Link>
        </div>
      )}
    </Frame>
  )
}

// ---------- mac.legs: the six legs in full (plan + the leg table from the plan note)
export function MacLegs({ size }: P) {
  const { d } = useOr<Plan>('mac.plan', PLAN)
  return <VaultPane title='Six legs' size={size} path={planNote(d)} heading='House view' />
}

export function MacScenarios({ size }: P) {
  const { d } = useOr<Plan>('mac.plan', PLAN)
  return <VaultPane title='Scenarios, next 3 months' size={size} path={planNote(d)} heading='Scenarios' />
}

export function MacSectorMap({ size }: P) {
  const { d } = useOr<Plan>('mac.plan', PLAN)
  return <VaultPane title='Sector map' size={size} path={planNote(d)} heading='Sector map' />
}

// ---------- mac.target: target in stocks (allocation record)
export function MacTarget({ size }: P) {
  const { d, gate, src, meta } = useOr<Alloc>('mac.alloc', 'invest alloc show')
  if (!d) return <Frame title='Target in stocks' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Target in stocks' size={size} src={src} meta={meta} asOf={`${d.month}, recorded ${d.recorded}`}>
      <div className='grid grid-cols-4 gap-3 p-3'>
        {[
          ['Stocks target', pc(d.posture_stocks, 0, false)],
          ['Stocks now', pc(d.stocks_now, 1, false)],
          ['Cash target', pc(d.cash_target, 0, false)],
          ['Hedge', d.hedge.on ? pc(d.hedge.size, 0, false) : 'off'],
        ].map(([k, v]) => (
          <div key={k}><div className='text-[11px] text-ink-2'>{k}</div><div className='text-[18px] font-semibold'>{v}</div></div>
        ))}
      </div>
      <div className='grid grid-cols-2 gap-x-6 px-3 pb-2'>
        <div>
          <div className='pb-1 text-[11px] text-ink-3'>Posture by layer</div>
          {Object.entries(d.layers).map(([k, v]) => <Kv key={k} k={k} v={sg(v * 100, 0) + ' pts'} className={cls(v)} />)}
        </div>
        <div>
          <Kv k='Gross target' v={pc(d.gross_target, 0, false)} />
          <Kv k='Borrow target' v={pc(d.borrow_target, 0, false)} />
          <Kv k='Allowed gross' v={`${n(d.allowed_gross, 2)}×`} />
          <Kv k='Stocks target (VND)' v={`${(d.gross_vnd_target / 1e6).toFixed(1)}M`} />
          <Kv k='Dry powder (VND)' v={`${(d.dry_powder_vnd / 1e6).toFixed(1)}M`} />
          <Kv k='Trend up' v={d.trend_up ? 'yes' : 'no'} className={d.trend_up ? 'text-up' : 'text-down'} />
        </div>
      </div>
      <div className='px-3 pb-2 text-[11px] text-ink-3'>
        Crash ladder {d.crash_ladder.status}: VNINDEX {pc(d.crash_ladder.vni_from_1y_high)} from its 1-year high; tiers {d.crash_ladder.tiers.join(', ')}.
        Hedge rule: {d.hedge.rule}.
      </div>
    </Frame>
  )
}

// ---------- mac.read: the desk's newest market read (vault, hand-written by research)
export function MacRead({ size }: P) {
  return <VaultPane title='Market read' size={size} path='macro/Market state.md' heading="The desk's read" first />
}

// ---------- mac.themes: headline themes this month
export function MacThemes({ size }: P) {
  const { d, gate, src, meta } = useOr<Plan>('mac.plan', PLAN)
  if (!d) return <Frame title='News themes' size={size} src={src}>{gate}</Frame>
  const h = d.headlines
  const rows = Object.entries(h.share ?? {}).filter(([, v]) => v > 0)
  return (
    <Frame title='News themes' size={size} src={src} meta={meta} asOf={`${h.month}: ${h.headlines} headlines, ${h.days} day(s)`}>
      <div className='px-3 py-2'>
        {rows.map(([k, v]) => (
          <div key={k} className='flex items-center gap-2 py-[3px]'>
            <span className='w-32 truncate text-ink-2'>{label(k)}</span>
            <span className='h-2 flex-1 rounded bg-desk-chip'><span className='block h-2 rounded bg-fn' style={{ width: `${Math.min(100, v * 400)}%` }} /></span>
            <span className='w-12 text-right'>{pc(v, 1, false)}</span>
          </div>
        ))}
        {!rows.length && <div className='text-ink-3'>No headline themes logged this month.</div>}
        <div className='pt-1 text-[11px] text-ink-3'>Share of the month's headlines by theme (forward log).</div>
      </div>
    </Frame>
  )
}

// ---------- mac.worldsum: the trade clock in one card
export function MacWorldSum({ size }: P) {
  const { d, gate, src, meta } = useOr<World>('mac.world', 'invest world board')
  if (!d) return <Frame title='World' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='World' size={size} src={src} meta={meta}>
      <div className='px-3 py-2'>
        <div className='text-[15px] font-semibold'>{d.quadrant}</div>
        <div className='text-[11px] text-ink-3'>trade clock, {d.months_in_quadrant} months</div>
        <Kv k='China side score' v={sg(d.china_score)} className={cls(d.china_score)} />
        <Kv k='US side score' v={sg(d.us_score)} className={cls(d.us_score)} />
        <div className='pt-1 text-[11.5px] text-ink-2'>Baskets that led here: {d.baskets_led.map(([k, v]) => `${k} ${pc(v)}`).join(', ')}</div>
        <div className='text-[11.5px] text-ink-2'>Lagged: {d.baskets_lagged.map(([k, v]) => `${k} ${pc(v)}`).join(', ')}</div>
        <Link to='/$area/$fn' params={{ area: 'MAC', fn: 'TRADE' }} className='text-[11.5px] text-fn'>MAC TRADE</Link>
      </div>
    </Frame>
  )
}

// ---------- mac.policysum: the policy game in one card
export function MacPolicySum({ size }: P) {
  const { d, gate, src, meta } = useOr<Policy>('mac.policy', POL)
  if (!d) return <Frame title='Policy' size={size} src={src}>{gate}</Frame>
  const stuck = d.chain.find((c) => c.status.startsWith('STUCK'))
  return (
    <Frame title='Policy' size={size} src={src} meta={meta} asOf={d.as_of}>
      <div className='px-3 py-2'>
        <div className='text-[15px] font-semibold'>{d.regime}</div>
        <div className='text-[11px] text-ink-3'>binding regime, {d.months_in_regime} month(s)</div>
        <div className='py-1 text-[11.5px] text-ink-2'>{d.playbook}</div>
        <Kv k='P(SBV eases, 6m)' v={pc(d.odds.p_ease_6m, 0, false)} />
        <Kv k='P(SBV tightens, 6m)' v={pc(d.odds.p_tighten_6m, 0, false)} />
        <Kv k='Refi rate' v={`${d.state.refi}%`} />
        {stuck && <div className='pt-1 text-[11.5px] text-down'>Chain stuck at: {stuck.link}</div>}
        <Link to='/$area/$fn' params={{ area: 'MAC', fn: 'SBV' }} className='text-[11.5px] text-fn'>MAC SBV</Link>
      </div>
    </Frame>
  )
}

// ---------- mac.regime: regime today
export function MacRegime({ size }: P) {
  const { d, gate, src, meta } = useOr<Regime>('mac.regime', 'invest regimes now')
  if (!d) return <Frame title='Regime today' size={size} src={src}>{gate}</Frame>
  const h = d.history_in_this_regime
  return (
    <Frame title='Regime today' size={size} src={src} meta={meta} asOf={d.month}>
      <div className='px-3 py-2'>
        <div className='text-[15px] font-semibold'>{d.combo}</div>
        <Kv k='VN (SBV)' v={d.vn} className={tone(d.vn)} />
        <Kv k='US (T-bill)' v={`${d.us}, curve ${d.us_curve}`} />
        <Kv k='VNINDEX trend' v={d.trend} className={d.trend === 'up' ? 'text-up' : d.trend === 'down' ? 'text-down' : ''} />
        <Kv k='FX' v={d.fx} />
        <Kv k={`VNINDEX in past '${d.combo}' months (${h.months})`} v={`${pc(h.vnindex_pm, 2)}/month`} className={cls(h.vnindex_pm)} />
        <div className='pt-1 text-[11px] text-ink-3'>No sector rotation by regime clears the bar: context only.</div>
      </div>
    </Frame>
  )
}

export function MacRegSectors({ size }: P) {
  const { d, gate, src, meta } = useOr<Regime>('mac.regime', 'invest regimes now')
  if (!d) return <Frame title='Sectors in this regime' size={size} src={src}>{gate}</Frame>
  const s = Object.entries(d.history_in_this_regime.sectors)
  return (
    <Frame title='Sectors in this regime' size={size} src={src} meta={meta} asOf={`${d.combo}, ${d.history_in_this_regime.months} months`}>
      <table className='w-full'>
        <thead><tr><th className={th}>{tr('Sector')}</th><th className={th}>{tr('Excess / month')}</th><th className={th}>{tr('NW t')}</th><th className={th}>{tr('Hit')}</th><th className={th}>{tr('n')}</th></tr></thead>
        <tbody>
          {s.map(([k, v]) => (
            <tr key={k} className='border-t border-desk-rule/60'>
              <td className={td}>{k}</td>
              <td className={cn(td, cls(v.excess_pm))}>{pc(v.excess_pm, 2)}</td>
              <td className={cn(td, Math.abs(v.nw_t) >= 2 ? 'font-semibold' : 'text-ink-2')}>{n(v.nw_t)}</td>
              <td className={td}>{pc(v.hit, 0, false)}</td>
              <td className={cn(td, 'text-ink-3')}>{v.n}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

export function MacRegHistory({ size }: P) {
  return <VaultPane title='This regime in history' size={size} path='macro/Regime history.md' />
}

function OddsTable({ m, vni }: { m: NextMove; vni?: boolean }) {
  return (
    <table className='w-full'>
      <thead>
        <tr><th className={th}>{tr('Horizon')}</th><th className={th}>{tr('Ease')}</th><th className={th}>{tr('Hold')}</th><th className={th}>{tr('Tighten')}</th><th className={th}>{tr('Base ease')}</th><th className={th}>{tr('Months / ep.')}</th>{vni && <th className={th}>{tr('VNINDEX after')}</th>}</tr>
      </thead>
      <tbody>
        {(['3m', '6m', '12m'] as const).map((h) => {
          const x = m[h]
          if (!x) return null
          return (
            <tr key={h} className='border-t border-desk-rule/60'>
              <td className={td}>{h}</td>
              <td className={cn(td, 'text-up')}>{pc(x.regime.ease, 0, false)}</td>
              <td className={td}>{pc(x.regime.hold, 0, false)}</td>
              <td className={cn(td, 'text-down')}>{pc(x.regime.tighten, 0, false)}</td>
              <td className={cn(td, 'text-ink-3')}>{pc(x.all.ease, 0, false)}</td>
              <td className={cn(td, 'text-ink-3')}>{x.regime.months} / {x.regime.episodes}</td>
              {vni && <td className={cn(td, cls(x.vni))}>{pc(x.vni)} ({pc(x.vni_up, 0, false)} up)</td>}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

// ---------- mac.next: SBV and Fed next move (base rates given the regime)
export function MacNext({ size }: P) {
  const { d, gate, src, meta } = useOr<Policy>('mac.policy', POL)
  if (!d) return <Frame title='SBV / Fed next move' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='SBV / Fed next move' size={size} src={src} meta={meta} asOf={d.as_of}>
      <div className='px-3 pt-2 text-[11.5px] font-semibold'>SBV, given regime “{d.sbv_next.regime}”</div>
      <OddsTable m={d.sbv_next} />
      <div className='px-3 pt-3 text-[11.5px] font-semibold'>Fed, given US regime “{d.fed_next.regime}” (13-week T-bill {d.fed_next.irx}%)</div>
      <OddsTable m={d.fed_next} vni />
      <div className='px-3 py-2 text-[11px] text-ink-3'>{d.sbv_next.basis}. {d.fed_next.basis}.</div>
    </Frame>
  )
}

// ---------- mac.fed: Fed next move only (MAC WORLD)
export function MacFed({ size }: P) {
  const { d, gate, src, meta } = useOr<Policy>('mac.policy', POL)
  if (!d) return <Frame title='Fed next move' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Fed next move' size={size} src={src} meta={meta} asOf={d.fed_next.as_of}>
      <div className='px-3 pt-2 text-[11.5px]'>US regime <b>{d.fed_next.regime}</b>, 13-week T-bill {d.fed_next.irx}%</div>
      <OddsTable m={d.fed_next} vni />
      <div className='px-3 py-2 text-[11px] text-ink-3'>{d.fed_next.basis}. Base ease = all months.</div>
    </Frame>
  )
}

// ---------- mac.objectives: the published objectives and where the economy is
export function MacObjectives({ size }: P) {
  const { d, gate, src, meta } = useOr<Policy>('mac.policy', POL)
  if (!d) return <Frame title='Objectives' size={size} src={src}>{gate}</Frame>
  const t = d.targets.this_year as Record<string, number | null | boolean>
  const y = d.targets.this_year.ytd ?? {}
  const s = d.state
  return (
    <Frame title='Objectives' size={size} src={src} meta={meta} asOf={String(y.as_of ?? d.as_of)}>
      <table className='w-full'>
        <thead><tr><th className={th}>{tr('Objective')}</th><th className={th}>{tr('Target')}</th><th className={th}>{tr('Now')}</th></tr></thead>
        <tbody>
          <tr className='border-t border-desk-rule/60'><td className={td}>GDP growth</td><td className={td}>{t.gdp_target as number}%</td><td className={td}>{s.gdp_yoy}% (last quarter)</td></tr>
          <tr className='border-t border-desk-rule/60'><td className={td}>CPI cap</td><td className={td}>{t.cpi_cap as number}%</td><td className={td}>{s.cpi_yoy}% y/y · year avg {y.cpi_avg_11m ?? '–'}%</td></tr>
          <tr className='border-t border-desk-rule/60'><td className={td}>Credit growth</td><td className={td}>{t.credit_target as number}%</td><td className={td}>{y.credit_end_nov ?? '–'}% (end Nov)</td></tr>
          <tr className='border-t border-desk-rule/60'><td className={td}>Dong (USD/VND)</td><td className={td}>defend</td><td className={td}>{pc(s.fx_3m as number)} 3m · {pc(s.fx_12m as number)} 12m</td></tr>
        </tbody>
      </table>
      <div className='px-3 py-2 text-[11.5px] text-ink-2'>
        Refi {s.refi}% (last change {s.refi_last_change}) · real rate {s.real_rate}% · next year: GDP {d.targets.next_year.gdp_target ?? '–'}%, CPI cap{' '}
        {d.targets.next_year.cpi_cap ?? '–'}%, credit {d.targets.next_year.credit_target ?? 'not set'}
        {size === 'L' && (
          <div className='pt-1 text-ink-3'>
            YTD: public investment {sg(y.public_investment_yoy as number, 1)}%, retail {sg(y.retail_yoy as number, 1)}%, industrial output {sg(y.iip_yoy as number, 1)}% ({y.as_of})
          </div>
        )}
      </div>
    </Frame>
  )
}

// ---------- mac.binding: binding regime and the SBV odds
export function MacBinding({ size }: P) {
  const { d, gate, src, meta } = useOr<Policy>('mac.policy', POL)
  if (!d) return <Frame title='Binding regime' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Binding regime' size={size} src={src} meta={meta} asOf={d.as_of}>
      <div className='px-3 py-2'>
        <div className='text-[15px] font-semibold'>{d.regime} <span className='text-[11px] font-normal text-ink-3'>{d.months_in_regime} month(s)</span></div>
        <div className='py-1 text-[11.5px] text-ink-2'>{d.playbook}</div>
        <Kv k='P(rate cut, 6m) vs base' v={`${pc(d.odds.p_cut_6m, 0, false)} vs ${pc(d.odds.base_cut, 0, false)}`} />
        <Kv k='P(any easing, 6m) vs base' v={`${pc(d.odds.p_ease_6m, 0, false)} vs ${pc(d.odds.base_ease, 0, false)}`} />
        <Kv k='P(tightening, 6m) vs base' v={`${pc(d.odds.p_tighten_6m, 0, false)} vs ${pc(d.odds.base_tighten, 0, false)}`} />
        <div className='pt-1 text-[11px] text-ink-3'>{d.odds.months} months, {d.odds.episodes} episodes in this regime.</div>
        {Object.entries(d.market ?? {}).map(([h, m]) => (
          <Kv key={h} k={`VNINDEX ${h} in this regime (all)`} v={`${pc(m.regime)} (${pc(m.all)}), ${pc(m.up, 0, false)} up`} className={cls(m.regime)} />
        ))}
      </div>
    </Frame>
  )
}

// ---------- mac.sbvidx: SBV conditions index v1
export function MacSbvIndex({ size }: P) {
  const { d, gate, src, meta } = useOr<Sbv>('mac.sbv', 'invest sbv show')
  if (!d) return <Frame title='Conditions index' size={size} src={src}>{gate}</Frame>
  const x = d.now
  const s = Object.entries(x.series)
  return (
    <Frame title='SBV conditions index v1' size={size} src={src} meta={meta} asOf={x.as_of}
      head={<Chip className={tone(x.state)}>{x.state}</Chip>}>
      <div className='flex gap-4 px-3 pt-2 text-[11.5px]'>
        <span>index <b className={cls(x.index)}>{sg(x.index)}</b></span>
        <span>3m <b className={cls(x.chg_3m)}>{sg(x.chg_3m)}</b></span>
        <span>p{(x.pct * 100).toFixed(0)}</span>
        <span className='text-ink-3'>last turn {x.last_turn.state} {x.last_turn.month}</span>
      </div>
      <div className='h-32'>
        <EChart option={{
          grid: { left: 36, right: 10, top: 10, bottom: 20 },
          xAxis: axis.x(s.map(([k]) => k.slice(0, 7))),
          yAxis: axis.y(),
          tooltip: { trigger: 'axis' },
          series: [{ type: 'bar', data: s.map(([, v]) => ({ value: v, itemStyle: { color: v >= 0 ? C.up : C.down } })) }],
        }} />
      </div>
      <table className='w-full'>
        <thead><tr><th className={th}>{tr('Component')}</th><th className={th}>{tr('Raw')}</th><th className={th}>{tr('z (+ easier)')}</th></tr></thead>
        <tbody>
          {Object.entries(x.components).map(([k, v]) => (
            <tr key={k} className='border-t border-desk-rule/60'>
              <td className={td}>{label(k)}</td><td className={td}>{n(v.raw)}</td><td className={cn(td, cls(v.z))}>{sg(v.z)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className='px-3 py-2 text-[11px] text-ink-3'>Exploratory, pre-registered forward (research/equity/sbv_index/PROTOCOL.md): a WATCH line, not a signal.</div>
    </Frame>
  )
}

// ---------- mac.lines: lines that change the regime
export function MacLines({ size }: P) {
  const { d, gate, src, meta } = useOr<Policy>('mac.policy', POL)
  if (!d) return <Frame title='Lines that change the regime' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Lines that change the regime' size={size} src={src} meta={meta} asOf={d.as_of}>
      <table className='w-full'>
        <thead><tr><th className={th}>{tr('Line')}</th><th className={th}>{tr('Now')}</th><th className={th}>{tr('If crossed')}</th><th className={th}>{tr('P(ease 6m)')}</th><th className={th}>{tr('VNINDEX 6m')}</th></tr></thead>
        <tbody>
          {d.watch.map((w) => (
            <tr key={w.line} className={cn('border-t border-desk-rule/60', w.breached && 'bg-down/10')}>
              <td className={td}>{w.line}{w.breached && <b className='text-down'> · BREACHED</b>}</td>
              <td className={td}>{w.now}</td>
              <td className={cn(td, 'max-w-[280px] whitespace-normal text-left text-ink-2')}>{w.if_crossed}</td>
              <td className={td}>{pc(w.odds.p_ease_6m, 0, false)}</td>
              <td className={cn(td, cls(w.odds.vni_6m))}>{pc(w.odds.vni_6m)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

// ---------- mac.chain: the growth-push chain
export function MacChain({ size }: P) {
  const { d, gate, src, meta } = useOr<Policy>('mac.policy', POL)
  if (!d) return <Frame title='Growth-push chain' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Growth-push chain' size={size} src={src} meta={meta} asOf={d.as_of}>
      <table className='w-full'>
        <thead><tr><th className={th}>{tr('Link')}</th><th className={th}>{tr('Now')}</th><th className={th}>{tr('Status')}</th></tr></thead>
        <tbody>
          {d.chain.map((c) => (
            <tr key={c.link} className='border-t border-desk-rule/60' title={`${c.indicator} — ${c.forces}`}>
              <td className={td}>{c.link}</td>
              <td className={cn(td, 'whitespace-normal text-ink-2')}>{c.now}</td>
              <td className={cn(td, c.status.startsWith('STUCK') ? 'font-semibold text-down' : 'text-ink-2')}>{c.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

// ---------- mac.moves: recent SBV / government actions
export function MacMoves({ size }: P) {
  const { d, gate, src, meta } = useOr<Policy>('mac.policy', POL)
  if (!d) return <Frame title='Recent moves' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Recent moves' size={size} src={src} meta={meta} asOf={d.as_of}>
      <div className='px-3 py-1'>
        {[...d.recent_actions].reverse().map((a) => (
          <div key={a.date + a.name} className='border-b border-desk-rule/60 py-1.5'>
            <div className='flex gap-2 text-[11px] text-ink-3'>
              <span>{a.date}</span><span>{a.tool}</span>
              <span className={a.dir > 0 ? 'text-up' : a.dir < 0 ? 'text-down' : ''}>{a.dir > 0 ? 'easing' : a.dir < 0 ? 'tightening' : 'neutral'}</span>
              {!a.verified && <span className='text-sym'>unverified</span>}
            </div>
            <div>{a.name}</div>
            <div className='text-[11px] text-ink-2'>trigger: {a.trigger}</div>
          </div>
        ))}
        {!d.recent_actions.length && <div className='py-2 text-ink-3'>No recent actions logged.</div>}
      </div>
    </Frame>
  )
}

// ---------- FX
function useMapRows(names: string[]) {
  const q = useOr<LiqMap>('liq.map', 'invest liquidity map')
  return { ...q, rows: q.d?.rows.filter((r) => names.includes(r.name)) ?? [] }
}

export function MacDong({ size }: P) {
  const m = useMapRows(['USD/VND'])
  const p = useOr<Policy>('mac.policy', POL)
  const r = m.rows[0]
  return (
    <Frame title='The dong' size={size} src='invest liquidity map · invest policy board' meta={m.meta} asOf={r?.as_of}>
      {m.gate ?? p.gate}
      {r && (
        <div className='px-3 py-2'>
          <div className='text-[20px] font-semibold'>{r.value?.toLocaleString('en-US')} <span className='text-[11px] font-normal text-ink-3'>USD/VND</span></div>
          <Kv k='1 month' v={pc(r.chg_1m, 2)} className={cls(-(r.chg_1m ?? 0))} />
          <Kv k='3 months' v={pc(r.chg_3m, 2)} className={cls(-(r.chg_3m ?? 0))} />
          {p.d && <Kv k='12 months' v={pc(p.d.state.fx_12m as number, 2)} className={cls(-(p.d.state.fx_12m as number))} />}
          <Kv k='Percentile of history' v={r.pct == null ? '–' : `p${(r.pct * 100).toFixed(0)}`} />
          <div className='pt-1 text-[11px] text-ink-3'>{r.note} Source: {r.source}. A rising number is a weaker dong.</div>
        </div>
      )}
    </Frame>
  )
}

export function MacFxLine({ size }: P) {
  const { d, gate, src, meta } = useOr<Policy>('mac.policy', POL)
  if (!d) return <Frame title='FX-defence line' size={size} src={src}>{gate}</Frame>
  const w = d.watch.find((x) => x.line.startsWith('USDVND'))
  return (
    <Frame title='FX-defence line' size={size} src={src} meta={meta} asOf={d.as_of}>
      {w ? (
        <div className='px-3 py-2'>
          <div className='font-semibold'>{w.line}</div>
          <Kv k='Now (3m / 12m)' v={w.now} />
          <Kv k='Distance to the line' v={pc(w.distance, 2)} className={w.breached ? 'text-down' : 'text-up'} />
          <Kv k='Status' v={w.breached ? 'BREACHED' : 'not crossed'} className={w.breached ? 'text-down' : 'text-up'} />
          <div className='py-1 text-[11.5px] text-ink-2'>If crossed: {w.if_crossed}</div>
          <div className='pt-1 text-[11px] text-ink-3'>Past months past the line ({w.odds.months} months, {w.odds.episodes} episodes):</div>
          <Kv k='P(SBV eases / tightens, 6m)' v={`${pc(w.odds.p_ease_6m, 0, false)} / ${pc(w.odds.p_tighten_6m, 0, false)}`} />
          <Kv k='VNINDEX 3m / 6m / 12m' v={`${pc(w.odds.vni_3m)} / ${pc(w.odds.vni_6m)} / ${pc(w.odds.vni_12m)}`} />
        </div>
      ) : <div className='p-3 text-ink-3'>No FX line on the board.</div>}
    </Frame>
  )
}

export function MacDollar({ size }: P) {
  const m = useMapRows(['Dollar index (DXY)', 'US 3-month rate (Fed path)', 'US 10-year yield', 'VIX (fear)'])
  return (
    <Frame title='Dollar and rates' size={size} src='invest liquidity map' meta={m.meta} asOf={m.d?.as_of}>
      {m.gate}
      {m.rows.length > 0 && <Rows rows={m.rows} />}
    </Frame>
  )
}

/** Measure rows of the liquidity map, as given (kind pct → changes are fractions; level → units). */
export function Rows({ rows, notes }: { rows: LiqMap['rows']; notes?: boolean }) {
  const chg = (r: LiqMap['rows'][number], v: number | null) => (r.kind === 'pct' ? pc(v, 1) : sg(v, 2))
  return (
    <table className='w-full'>
      <thead><tr><th className={th}>{tr('Measure')}</th><th className={th}>{tr('Value')}</th><th className={th}>Δ</th><th className={th}>Δ</th><th className={th}>{tr('Pctl')}</th><th className={th}>{tr('As of')}</th></tr></thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.name} className='border-t border-desk-rule/60' title={`${r.source}${r.note ? ' — ' + r.note : ''}`}>
            <td className={td}>
              <span className={r.dir > 0 ? 'text-up' : r.dir < 0 ? 'text-down' : 'text-ink-3'}>{r.dir > 0 ? '▲ ' : r.dir < 0 ? '▼ ' : '· '}</span>
              {r.name}
              {notes && r.note && <div className='text-[10.5px] text-ink-3'>{r.note}</div>}
            </td>
            <td className={td}>{r.gap ? <span className='text-ink-3'>no data</span> : `${r.value == null ? '–' : r.value.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${r.unit}`}</td>
            <td className={td}><span className='text-ink-3'>{r.span?.[0]} </span>{chg(r, r.chg_1m)}</td>
            <td className={td}>{r.span?.[1] ? <><span className='text-ink-3'>{r.span[1]} </span>{chg(r, r.chg_3m)}</> : ''}</td>
            <td className={td}>{r.pct == null ? '–' : `p${(r.pct * 100).toFixed(0)}`}</td>
            <td className={cn(td, 'text-ink-3')}>{r.as_of}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function MacYuan({ size }: P) {
  const { d, gate, src, meta } = useOr<Policy>('mac.policy', POL)
  if (!d) return <Frame title='The yuan link' size={size} src={src}>{gate}</Frame>
  const c = d.china
  return (
    <Frame title='The yuan link' size={size} src={src} meta={meta} asOf={d.as_of}>
      <div className='px-3 py-2'>
        <Kv k='USD/CNY 3 months' v={pc(c.cny_3m, 2)} />
        <Kv k={`Dong's 3m beta on the yuan (since 2020, ${c.months} months)`} v={`${n(c.beta_3m_since_2020)} (corr ${n(c.corr)})`} />
        <Kv k='Yuan 3m move that trips FX defence' v={pc(c.yuan_3m_to_fx_defence, 2)} />
        <Kv k='PBOC eased in the past 3 months' v={c.pboc_ease_past_3m ? `yes (${c.last_pboc_ease})` : 'no'} />
        <Kv k='SBV ease / tighten, 6m after a PBOC ease' v={`${pc(c.sbv_ease_6m_after_pboc_ease.ease, 0, false)} / ${pc(c.sbv_ease_6m_after_pboc_ease.tighten, 0, false)} (${c.sbv_ease_6m_after_pboc_ease.episodes} ep.)`} />
        <Kv k='… otherwise' v={`${pc(c.sbv_ease_6m_otherwise.ease, 0, false)} / ${pc(c.sbv_ease_6m_otherwise.tighten, 0, false)} (${c.sbv_ease_6m_otherwise.episodes} ep.)`} />
        <div className='pt-1 text-[11px] text-ink-3'>{c.basis}</div>
      </div>
    </Frame>
  )
}

export function MacFxRead({ size }: P) {
  return <VaultPane title='Reading' size={size} path='macro/China channel.md' heading='Channels into VN' />
}

// ---------- WORLD
export function MacExternal({ size }: P) {
  const { d, gate, src, meta } = useOr<Plan>('mac.plan', PLAN)
  if (!d) return <Frame title='External leg' size={size} src={src}>{gate}</Frame>
  const leg = d.house.legs?.External
  return (
    <Frame title='External leg' size={size} src={src} meta={meta} asOf={`plan ${d.month}`}>
      <div className='px-3 py-2'>
        <div className='flex items-center gap-3'>
          <span className={cn('text-[20px] font-semibold', cls(leg))}>{sg(leg, 0)}</span>
          <ScoreBar v={leg} />
          <span className='text-ink-3'>cyclical leg, −2…+2</span>
        </div>
        {['US & dollar', 'World demand'].map((g) => (
          <Kv key={g} k={`Matrix group: ${g} (signed z)`} v={sg(d.groups[g])} className={cls(d.groups[g])} />
        ))}
        <Kv k='Trade clock' v={d.trade.quadrant} />
        <div className='pt-1 text-[11.5px]'><span className='text-ink-2'>Risk flags on: </span>{d.signals.active.filter((a) => a.startsWith('risk')).map((a) => a.replace('risk: ', '')).join('; ') || 'none'}</div>
        <div className='text-[11.5px]'><span className='text-ink-2'>Headwinds: </span>{d.headwinds.join(', ')}</div>
        <div className='text-[11.5px]'><span className='text-ink-2'>Supportive: </span>{d.supportive.join(', ')}</div>
      </div>
    </Frame>
  )
}

export function MacWorldRead({ size }: P) {
  return <VaultPane title='Reading' size={size} path='macro/SBV framework.md' heading='3. World macro transmission' />
}

export function MacWorldPrices({ size }: P) {
  const { d, gate, meta } = useOr<LiqMap>('liq.map', 'invest liquidity map')
  return (
    <Frame title='World prices' size={size} src='invest liquidity map' meta={meta} asOf={d?.as_of}>
      {gate}
      {d && <Rows rows={d.rows.filter((r) => r.layer === 'World')} notes={size === 'L'} />}
      <div className='px-3 py-2 text-[11px] text-ink-3'>Commodity and equity price panels (oil, copper, gold, SPX, HSI): not available yet as a source; they live in the matrix study.</div>
    </Frame>
  )
}

// ---------- TRADE
export function MacClock({ size }: P) {
  const { d, gate, src, meta } = useOr<World>('mac.world', 'invest world board')
  if (!d) return <Frame title='Trade clock' size={size} src={src}>{gate}</Frame>
  const quads = ['China up, US down', 'both up', 'both down', 'China down, US up']
  const h = d.quadrant_history
  return (
    <Frame title='Trade clock' size={size} src={src} meta={meta}>
      <div className='grid grid-cols-2 gap-1 p-3'>
        {quads.map((q) => (
          <div key={q} className={cn('rounded border px-2 py-3 text-center text-[11.5px]', q === d.quadrant ? 'border-fn bg-fn/10 font-semibold text-ink' : 'border-desk-rule text-ink-3')}>{q}</div>
        ))}
      </div>
      <div className='px-3'>
        <Kv k='Months in this quadrant' v={d.months_in_quadrant} />
        <Kv k='China side score / US side score' v={`${sg(d.china_score)} / ${sg(d.us_score)}`} />
        <div className='pt-1 text-[11px] text-ink-3'>VNINDEX after past months here ({h.months} months, {h.episodes} episodes):</div>
        {(['3m', '6m', '12m'] as const).map((k) => (
          <Kv key={k} k={k} v={`${pc(h[k])}${h[`${k}_up`] != null ? `, ${pc(h[`${k}_up`], 0, false)} up` : ''} (t ${n(h[`${k}_t`])})`} className={cls(h[k])} />
        ))}
      </div>
    </Frame>
  )
}

export function MacIndicators({ size }: P) {
  const { d, gate, src, meta } = useOr<World>('mac.world', 'invest world board')
  if (!d) return <Frame title='Indicators' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Indicators' size={size} src={src} meta={meta} asOf={d.factors[0]?.as_of}>
      <table className='w-full'>
        <thead><tr><th className={th}>{tr('Side')}</th><th className={th}>{tr('Indicator')}</th><th className={th}>{tr('Value')}</th><th className={th}>{tr('z')}</th><th className={th}>{tr('Reads')}</th></tr></thead>
        <tbody>
          {d.factors.map((f) => (
            <tr key={f.factor} className='border-t border-desk-rule/60'>
              <td className={cn(td, 'text-ink-3')}>{f.side}</td>
              <td className={cn(td, 'whitespace-normal')}>{f.what}</td>
              <td className={td}>{n(f.value, 3)}</td>
              <td className={cn(td, cls(f.z))}>{sg(f.z)}</td>
              <td className={cn(td, tone(f.reads))}>{f.reads}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

export function MacBaskets({ size }: P) {
  const { d, gate, src, meta } = useOr<World>('mac.world', 'invest world board')
  if (!d) return <Frame title='Baskets by quadrant' size={size} src={src}>{gate}</Frame>
  const qs = ['both up', 'China up, US down', 'China down, US up', 'both down']
  return (
    <Frame title='Baskets by quadrant' size={size} src={src} meta={meta}>
      <table className='w-full'>
        <thead><tr><th className={th}>{tr('Basket (3m vs VNINDEX)')}</th>{qs.map((q) => <th key={q} className={cn(th, q === d.quadrant && 'text-fn')}>{q}</th>)}</tr></thead>
        <tbody>
          {Object.entries(d.baskets_all_quadrants).map(([b, v]) => (
            <tr key={b} className='border-t border-desk-rule/60'>
              <td className={td}>{b}</td>
              {qs.map((q) => <td key={q} className={cn(td, cls(v[q]), q === d.quadrant && 'bg-fn/10 font-semibold')}>{pc(v[q])}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <div className='px-3 py-2 text-[11px] text-ink-3'>Sectors here: led {d.sectors_led.map(([k, v]) => `${k} ${pc(v)}`).join(', ')}; lagged {d.sectors_lagged.map(([k, v]) => `${k} ${pc(v)}`).join(', ')} (context, many comparisons).</div>
    </Frame>
  )
}

export function MacChina({ size }: P) {
  const { d, gate, src, meta } = useOr<World>('mac.world', 'invest world board')
  if (!d) return <Frame title='China watch' size={size} src={src}>{gate}</Frame>
  const c = d.china_watch
  const cf = d.factors.filter((f) => f.side === 'China')
  return (
    <Frame title='China watch' size={size} src={src} meta={meta} asOf={c?.as_of}>
      <div className='px-3 py-2'>
        {c ? (
          <>
            <Kv k="China's imports y/y" v={`${pc(c.cn_imports_yoy)} (${c.tercile} tercile)`} />
            <div className='py-1 text-[11.5px] text-ink-2'>{c.seafood}</div>
            <div className='text-[11px] text-ink-3'>{c.basis}</div>
          </>
        ) : <div className='text-ink-3'>No China watch line.</div>}
        <div className='pt-2 text-[11.5px]'>
          {cf.map((f) => <span key={f.factor} className='mr-3'>{label(f.factor)} <b className={tone(f.reads)}>{f.reads}</b></span>)}
        </div>
      </div>
    </Frame>
  )
}

