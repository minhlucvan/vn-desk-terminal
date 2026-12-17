// PORT widgets: the book, deals, risk, decisions, playbooks, treasury, futures, scorecard.
// Display only: every number is the invest command's own. No order control anywhere (PAPER ONLY, read-only).
import { Link } from '@tanstack/react-router'
import { useSource, type Book, type Rank } from '@/data/api'
import { millions, pct, price, signClass } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Frame, Kv, td, th } from '@/widgets/frame'
import type { WidgetProps as P } from '@/screens/types'
import { CapBar, Chip, NotAvailable, num, tone, useOr, useTabs, vnd } from './ui'
import type * as T from './types'
import { t as tr } from '@/lib/i18n'

const Sym = ({ s }: { s: string }) => (
  <Link to='/EQ/$fn/$sym' params={{ fn: 'DEAL', sym: s }} className='font-semibold text-sym'>
    {s}
  </Link>
)
const pad = (size: P['size']) => (size === 'L' ? 'p-3' : '')
const Empty = ({ children }: { children: React.ReactNode }) => <div className='p-3 text-ink-3'>{children}</div>

// ---------- port.mix: target mix (invest alloc show)
export function PortMix({ size }: P) {
  const { d, gate, src, meta } = useOr<T.Alloc>('port.alloc', 'invest alloc show')
  if (!d) return <Frame title='Target mix' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Target mix' size={size} src={src} meta={meta} asOf={`${d.month}, recorded ${d.recorded}`}>
      <div className={pad(size)}>
        <div className='grid grid-cols-3 gap-2 pb-2'>
          {[
            ['Stocks target', pct(d.posture_stocks, 0, false)],
            ['Cash target', pct(d.cash_target, 0, false)],
            ['Stocks now', pct(d.stocks_now, 1, false)],
          ].map(([k, v]) => (
            <div key={k}>
              <div className='text-[11px] text-ink-2'>{k}</div>
              <div className='text-[17px] font-semibold'>{v}</div>
            </div>
          ))}
        </div>
        <Kv k='Gross target' v={pct(d.gross_target, 0, false)} />
        <Kv k='Borrowing target' v={pct(d.borrow_target, 0, false)} />
        <Kv k='Hedge' v={d.hedge.on ? `on, ${pct(d.hedge.size, 0, false)} of NAV` : 'off'} className={d.hedge.on ? 'text-sym' : 'text-ink-2'} />
        <Kv k='Stocks, VND target' v={millions(d.gross_vnd_target)} />
        <Kv k='Dry powder' v={millions(d.dry_powder_vnd)} />
        {size === 'L' && (
          <>
            <div className='mt-2 mb-1 text-[11px] text-ink-3'>Posture layers (sum, clipped 20–95%)</div>
            <div className='flex flex-wrap gap-1'>
              {Object.entries(d.layers).map(([k, v]) => (
                <Chip key={k}>
                  {k} <span className={signClass(k === 'base' ? 0 : v)}>{pct(v, 0, k !== 'base')}</span>
                </Chip>
              ))}
            </div>
            <div className='mt-2 text-[11px] text-ink-3'>
              Crash ladder: {d.crash_ladder.status}; VNINDEX {pct(d.crash_ladder.vni_from_1y_high)} from its 1-year high. Trend up:{' '}
              {d.trend_up ? 'yes' : 'no'}.
            </div>
          </>
        )}
      </div>
    </Frame>
  )
}

// ---------- port.byvalue: deals by value (invest book)
export function PortByValue({ size }: P) {
  const { d, gate, src, meta } = useOr<Book>('book', 'invest book')
  if (!d) return <Frame title='Deals by value' size={size} src={src}>{gate}</Frame>
  const rows = [...d.positions].sort((a, b) => b.value - a.value)
  const top = rows[0]?.weight ?? 1
  return (
    <Frame title='Deals by value' size={size} src={src} meta={meta} asOf={d.as_of}>
      <div className={pad(size)}>
        {rows.map((p) => (
          <div key={p.symbol} className='grid grid-cols-[44px_1fr_70px_52px] items-center gap-2 py-[3px]'>
            <Sym s={p.symbol} />
            <CapBar value={p.weight} max={top} />
            <span className='text-right'>{millions(p.value)}</span>
            <span className='text-right text-ink-2'>{pct(p.weight, 1, false)}</span>
          </div>
        ))}
        <div className='mt-1 flex justify-between border-t border-desk-rule pt-1 text-ink-2'>
          <span>Cash</span>
          <span>{millions(d.cash)}</span>
        </div>
      </div>
    </Frame>
  )
}

// ---------- port.declog: decisions as graded (invest grade)
export function PortDecLog({ size, params }: P) {
  const { d, gate, src, meta } = useOr<T.Grade>('port.grade', 'invest grade')
  if (!d) return <Frame title='Decision journal' size={size} src={src}>{gate}</Frame>
  const only = params?.matured
  const rows = [...d.rows].filter((r) => (only === 'no' ? !r.matured : true)).reverse()
  const n = size === 'L' ? rows.length : 6
  return (
    <Frame
      title={only === 'no' ? 'Calls being graded' : 'Decision journal'}
      size={size}
      src={src}
      meta={meta}
      head={<span className='text-[11px] text-ink-3'>{d.n} decisions, {d.matured} matured</span>}
    >
      <table className='w-full'>
        <thead>
          <tr>
            <th className={th}>{tr('Date')}</th>
            <th className={th}>{tr('Name')}</th>
            <th className={th}>{tr('Action')}</th>
            <th className={th}>{tr('P(up)')}</th>
            <th className={th}>EV</th>
            <th className={th}>{tr('Since')}</th>
            {size === 'L' && <th className={th}>{tr('vs index')}</th>}
            {size === 'L' && <th className={th}>{tr('Days')}</th>}
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, n).map((r, i) => (
            <tr key={i} className='border-t border-desk-rule/60'>
              <td className={cn(td, 'font-mono text-[11px] whitespace-nowrap text-ink-2')}>{r.date}</td>
              <td className={td}>
                <Sym s={r.symbol} />
              </td>
              <td className={td}>{r.action}</td>
              <td className={td}>{r.p_up == null ? '–' : pct(r.p_up, 0, false)}</td>
              <td className={cn(td, r.ev != null && signClass(r.ev))}>{r.ev == null ? '–' : pct(r.ev)}</td>
              <td className={cn(td, signClass(r.ret))}>{pct(r.ret)}</td>
              {size === 'L' && <td className={cn(td, signClass(r.excess))}>{pct(r.excess)}</td>}
              {size === 'L' && <td className={td}>{r.days}{r.matured ? ' ✓' : ''}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

// ---------- port.budget: risk budget (invest risk budget)
export function PortBudget({ size, params }: P) {
  const compact = params?.compact === 'yes'
  const { d, gate, src, meta } = useOr<T.Budget>('port.budget', 'invest risk budget')
  if (!d) return <Frame title='Risk budget' size={size} src={src}>{gate}</Frame>
  const v = d.var
  return (
    <Frame title='Risk budget' size={size} src={src} meta={meta} asOf={d.band.month}>
      <div className={pad(size)}>
        {d.lines.map((l) => (
          <div key={l.check} className='border-b border-desk-rule/60 py-1.5 last:border-0'>
            <div className='flex gap-2'>
              <b className={cn('w-[52px] flex-none', tone(l.status))}>{l.status}</b>
              <span className='font-medium'>{l.check}</span>
            </div>
            {size === 'L' && !compact && <div className='pl-[60px] text-[11.5px] text-ink-2'>{l.value}</div>}
            {l.action && <div className='pl-[60px] text-[11.5px] text-sym'>→ {l.action}</div>}
          </div>
        ))}
        {size === 'L' && !compact && (
          <div className='mt-2 grid grid-cols-2 gap-x-4'>
            <Kv k='Net beta' v={pct(d.exposure.net_beta, 1)} />
            <Kv k='Band' v={`${pct(d.band.low, 0)} … ${pct(d.band.high, 0)}`} />
            <Kv k='VaR 99%, 1 day' v={v.var_99_pct == null ? '–' : `${pct(v.var_99_pct, 2, false)} NAV`} />
            <Kv k='ES 97.5%, 1 day' v={v.es_975_pct == null ? '–' : `${pct(v.es_975_pct, 2, false)} NAV`} />
            <Kv k='Worst replayed day' v={v.worst_day == null ? '–' : `${millions(v.worst_day)} (${v.worst_day_date})`} className='text-down' />
            <Kv k='Futures allowed' v={`${d.allowed_contracts ?? '–'} contract(s)`} />
          </div>
        )}
      </div>
    </Frame>
  )
}

// ---------- port.health: NAV health checks (invest health)
export function PortHealth({ size }: P) {
  const { d, gate, src, meta } = useOr<T.Health>('health', 'invest health')
  if (!d) return <Frame title='Health' size={size} src={src}>{gate}</Frame>
  const rows = size === 'L' ? d.checks : d.checks.filter((c) => c.status !== 'OK')
  return (
    <Frame title='Health' size={size} src={src} meta={meta} head={<b className={cn('text-[11.5px]', tone(d.status))}>{d.status}</b>}>
      <div className={size === 'L' ? 'py-1' : ''}>
        {rows.length === 0 && <Empty>All checks OK.</Empty>}
        {rows.map((c, i) => (
          <div key={i} className='flex gap-2 border-b border-desk-rule/60 px-3 py-1 last:border-0' title={c.note}>
            <b className={cn('w-[50px] flex-none text-[11.5px]', tone(c.status))}>{c.status}</b>
            <span className='min-w-0 flex-1'>
              {c.check}
              {size === 'L' && c.note && <span className='block truncate text-[11px] text-ink-3'>{c.note}</span>}
            </span>
            <span className='flex-none text-ink-2'>{typeof c.value === 'number' ? num(c.value, 3) : String(c.value ?? '')}</span>
          </div>
        ))}
      </div>
    </Frame>
  )
}

// ---------- port.advice: phase and prepared action (invest tails board)
export function PortAdvice({ size }: P) {
  const { d, gate, src, meta } = useOr<T.Tails>('port.tails', 'invest tails board')
  if (!d) return <Frame title='Advice at this state' size={size} src={src}>{gate}</Frame>
  const ph = d.phase
  const c = d.conditional_vn
  return (
    <Frame title='Advice at this state' size={size} src={src} meta={meta} asOf={d.as_of}>
      <div className={pad(size)}>
        <div className='text-[16px] font-semibold capitalize'>
          Phase: <span className={ph.phase === 'calm' ? 'text-up' : ph.phase === 'pause' || ph.phase === 'recovery' ? 'text-sym' : 'text-down'}>{ph.phase}</span>
        </div>
        <div className='mt-1 text-[12px]'>{ph.action}</div>
        <div className='mt-2 grid grid-cols-2 gap-x-4'>
          <Kv k='VNINDEX from its 12-month high' v={pct(ph.dd12)} className='text-down' />
          <Kv k='Off the low' v={pct(ph.off_low)} />
          <Kv k='Sessions since the low' v={ph.sessions_since_12m_low} />
          <Kv k='Volatility percentile' v={pct(ph.vol_pct, 0, false)} />
        </div>
        {c && (
          <div className='mt-2 text-[11.5px] text-ink-2'>
            Falls that got this deep in VN (n {c.n}): {pct(c.to20, 0, false)} reached −20%, {pct(c.to30, 0, false)} −30%, {pct(c.to40, 0, false)} −40%; median final{' '}
            {pct(c.median_final)}, p10 {pct(c.p10_final)}.
          </div>
        )}
        <div className='mt-2 text-[11px] text-ink-3'>
          The risk register's state → action table (posture, gross, hedge size, new buys) needs `invest risk board`, not wired: see the register pane.
        </div>
      </div>
    </Frame>
  )
}

// ---------- port.crash: crash families replayed on today's book (invest tails board)
export function PortCrash({ size }: P) {
  const { d, gate, src, meta } = useOr<T.Tails>('port.tails', 'invest tails board')
  if (!d) return <Frame title='Crash families on today’s book' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Crash families on today’s book' size={size} src={src} meta={meta} asOf={`study ${d.study_as_of}`}>
      <table className='w-full'>
        <thead>
          <tr>
            <th className={th}>{tr('Family')}</th>
            <th className={th}>{tr('n')}</th>
            <th className={th}>{tr('Index, median')}</th>
            <th className={th}>{tr('Book, median')}</th>
            <th className={th}>{tr('Book, worst')}</th>
            {size === 'L' && <th className={th}>{tr('Worst episode')}</th>}
          </tr>
        </thead>
        <tbody>
          {d.impact.map((f) => (
            <tr key={f.family} className='border-t border-desk-rule/60'>
              <td className={td}>{f.family.replace(/_/g, ' ')}</td>
              <td className={td}>{f.n}</td>
              <td className={cn(td, 'text-down')}>{pct(f.index_median)}</td>
              <td className={cn(td, 'text-down')} title={vnd(f.median.total_vnd)}>
                {pct(f.median.total_nav)} <span className='text-ink-3'>{millions(f.median.total_vnd)}</span>
              </td>
              <td className={cn(td, 'text-down')} title={vnd(f.worst.total_vnd)}>
                {pct(f.worst.total_nav)} <span className='text-ink-3'>{millions(f.worst.total_vnd)}</span>
              </td>
              {size === 'L' && (
                <td className={cn(td, 'font-mono text-[11px] text-ink-2')}>
                  {f.worst.peak} → {f.worst.trough} ({pct(f.worst.index)})
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

// ---------- port.register: not wired (fetches the web)
export function PortRegister({ size }: P) {
  return (
    <NotAvailable
      title='Risk register'
      size={size}
      src='invest risk board'
      why='`invest risk board` estimates ETF holdings with data.fetch_group (a Vietcap web request on every run), so the terminal does not call it. It needs a cached or offline read in the desk.'
    />
  )
}

// ---------- port.choice: the last priced choice set (invest choice show)
export function PortChoice({ size }: P) {
  const { d, gate, src, meta } = useOr<T.ChoiceSet>('port.choice', 'invest choice show')
  if (!d) return <Frame title='Priced choices' size={size} src={src}>{gate}</Frame>
  const n = size === 'L' ? 14 : 5
  const alts = [...d.alternatives].sort((a, b) => b.robust_vnd - a.robust_vnd)
  const keep = alts.filter((a, i) => i < n || a.id === d.chosen || a.id === d.best)
  return (
    <Frame
      title='Priced choices'
      size={size}
      src={src}
      meta={meta}
      asOf={`${d.id}, ${d.date}`}
      head={<span className='text-[11px] text-ink-3'>{d.alternatives.length} alternatives, ranked by robust CE gain</span>}
    >
      <table className='w-full'>
        <thead>
          <tr>
            <th className={th}>{tr('Id')}</th>
            <th className={cn(th, 'text-left')}>{tr('Alternative')}</th>
            <th className={th}>{tr('Robust')}</th>
            {size === 'L' && <th className={th}>{tr('Base')}</th>}
            {size === 'L' && <th className={th}>{tr('Stress')}</th>}
            <th className={th}>{tr('EV gain')}</th>
            <th className={th}>{tr('P(loss)')}</th>
            {size === 'L' && <th className={th}>{tr('Exposure')}</th>}
          </tr>
        </thead>
        <tbody>
          {keep.map((a) => (
            <tr key={a.id} className={cn('border-t border-desk-rule/60', !a.feasible && 'text-ink-3')}>
              <td className={td}>
                {a.id}
                {a.id === d.chosen && <Chip className='ml-1 text-fn'>chosen</Chip>}
                {a.id === d.best && <Chip className='ml-1 text-up'>model best</Chip>}
              </td>
              <td className={cn(td, 'max-w-[320px] truncate text-left')} title={a.feasible ? a.label : `${a.label} — refused: ${a.refusals.join('; ')}`}>
                {a.label}
                {!a.feasible && <span className='ml-1 text-down'>✗</span>}
              </td>
              <td className={cn(td, signClass(a.robust_vnd))}>{a.robust_vnd.toLocaleString('en-US')}</td>
              {size === 'L' && <td className={td}>{a.score_vnd.toLocaleString('en-US')}</td>}
              {size === 'L' && <td className={td}>{a.stress_score_vnd.toLocaleString('en-US')}</td>}
              <td className={cn(td, signClass(a.ev_gain_vnd))}>{a.ev_gain_vnd.toLocaleString('en-US')}</td>
              <td className={td}>{pct(a.metrics.p_loss, 0, false)}</td>
              {size === 'L' && <td className={td}>{pct(a.metrics.exposure, 0, false)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      {size === 'L' && (
        <div className='border-t border-desk-rule px-3 py-2 text-[11.5px] text-ink-2'>
          {d.override && <b className='text-sym'>Override (ex-ante cost {vnd(d.override_cost_vnd)} of CE). </b>}
          {d.why}
        </div>
      )}
    </Frame>
  )
}

// ---------- port.record: the choice record marked to market (invest choice review)
export function PortRecord({ size }: P) {
  const { d, gate, src, meta } = useOr<T.ChoiceReview>('port.choices', 'invest choice review')
  if (!d) return <Frame title='Record' size={size} src={src}>{gate}</Frame>
  if (!d.n) return <Frame title='Record' size={size} src={src} meta={meta}><Empty>No choice set has a mark yet.</Empty></Frame>
  return (
    <Frame title='Record' size={size} src={src} meta={meta} asOf={d.as_of}>
      <div className={pad(size)}>
        <Kv k='Choice sets marked' v={d.n} />
        <Kv k='Chose the model’s best' v={pct(d.chose_model_best!, 0, false)} />
        <Kv k='Chosen vs doing nothing' v={vnd(d.total_chosen_vs_nothing_vnd)} className={signClass(d.total_chosen_vs_nothing_vnd!)} />
        <Kv k='Regret (hindsight best − chosen)' v={vnd(d.total_regret_vnd)} />
        <Kv k='Overrides' v={d.overrides} />
        <Kv k='Override value' v={vnd(d.override_value_vnd)} className={signClass(d.override_value_vnd!)} />
        <Kv k='Predicted vs realised' v={`${vnd(d.predicted_vs_realised_vnd?.[0])} / ${vnd(d.predicted_vs_realised_vnd?.[1])}`} />
        <div className='mt-2 flex flex-wrap gap-1'>
          {Object.entries(d.quadrants ?? {}).map(([k, v]) => (
            <Chip key={k} className={k.includes('cost') || k.includes('bad') ? 'text-down' : 'text-up'}>
              {k}: {v}
            </Chip>
          ))}
        </div>
      </div>
    </Frame>
  )
}

// ---------- port.outcome: each recorded choice so far (invest choice review)
export function PortOutcome({ size }: P) {
  const { d, gate, src, meta } = useOr<T.ChoiceReview>('port.choices', 'invest choice review')
  if (!d) return <Frame title='Outcome so far' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Outcome so far' size={size} src={src} meta={meta} asOf={d.as_of}>
      <table className='w-full'>
        <thead>
          <tr>
            <th className={th}>{tr('Set')}</th>
            <th className={cn(th, 'text-left')}>{tr('Chosen')}</th>
            <th className={th}>{tr('vs nothing')}</th>
            <th className={th}>{tr('Model best')}</th>
            <th className={th}>{tr('Regret')}</th>
            {size === 'L' && <th className={th}>{tr('Quadrant')}</th>}
          </tr>
        </thead>
        <tbody>
          {[...d.rows].reverse().map((r) => (
            <tr key={r.id} className='border-t border-desk-rule/60' title={r.context}>
              <td className={cn(td, 'font-mono text-[11px] whitespace-nowrap text-ink-2')}>{r.id}</td>
              <td className={cn(td, 'max-w-[220px] truncate text-left')} title={r.chosen_label}>
                {r.chosen} {r.override && <span className='text-sym'>override</span>} <span className='text-ink-2'>{r.chosen_label}</span>
              </td>
              <td className={cn(td, signClass(r.chosen_vs_nothing_vnd))}>{r.chosen_vs_nothing_vnd.toLocaleString('en-US')}</td>
              <td className={td}>{r.model_best}</td>
              <td className={td}>{r.regret_vnd.toLocaleString('en-US')}</td>
              {size === 'L' && <td className={cn(td, r.quadrant.includes('cost') || r.quadrant.includes('bad') ? 'text-down' : 'text-up')}>{r.quadrant}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

// ---------- port.pbcaps: exposure against caps (invest playbook exposure)
export function PortPbCaps({ size, params }: P) {
  const title = params?.title ?? 'Exposure against caps'
  const { d, gate, src, meta } = useOr<T.PbExposure>('port.pbexposure', 'invest playbook exposure')
  if (!d) return <Frame title={title} size={size} src={src}>{gate}</Frame>
  const block = (title: string, rows: Record<string, { weight: number; cap: number }>) => (
    <div className='mb-2'>
      <div className='mb-1 text-[11px] text-ink-3'>{title}</div>
      {Object.entries(rows).map(([k, v]) => (
        <div key={k} className='grid grid-cols-[1fr_90px_96px] items-center gap-2 py-[3px]'>
          <span className='truncate'>{k}</span>
          <CapBar value={v.weight} cap={v.cap} max={0.6} />
          <span className='text-right text-ink-2'>
            {pct(v.weight, 1, false)} <span className='text-ink-3'>/ {pct(v.cap, 0, false)}</span>
          </span>
        </div>
      ))}
      {Object.keys(rows).length === 0 && <div className='text-ink-3'>none held</div>}
    </div>
  )
  return (
    <Frame title={title} size={size} src={src} meta={meta} head={<span className='text-[11px] whitespace-nowrap text-ink-3'>{tr('tick = cap')}</span>}>
      <div className={pad(size)}>
        {block('Playbooks', d.playbooks)}
        {block('Sleeves', d.sleeves)}
      </div>
    </Frame>
  )
}

// ---------- port.pbuse: playbooks in use (invest playbook board)
export function PortPbUse({ size, params }: P) {
  const { d, gate, src, meta } = useOr<T.PbBoard>('port.pbboard', 'invest playbook board')
  if (!d) return <Frame title='Playbooks in use' size={size} src={src}>{gate}</Frame>
  const all = params?.all === 'yes'
  const rows = Object.entries(d).filter(([k, v]) => k !== 'unassigned' && v && (all || (v.theses ?? 0) > 0))
  return (
    <Frame title={all ? 'Playbook scoreboard' : 'Playbooks in use'} size={size} src={src} meta={meta}>
      <table className='w-full'>
        <thead>
          <tr>
            <th className={th}>{tr('Playbook')}</th>
            <th className={th}>{tr('Status')}</th>
            <th className={th}>{tr('Theses')}</th>
            <th className={th}>{tr('Active')}</th>
            <th className={th}>{tr('Closed')}</th>
            {size === 'L' && <th className={th}>{tr('Hit')}</th>}
            {size === 'L' && <th className={th}>{tr('Verdict')}</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k} className='border-t border-desk-rule/60'>
              <td className={cn(td, 'max-w-[240px] truncate')} title={`${k}: ${v.name}`}>
                {v.name ?? k}
              </td>
              <td className={cn(td, tone(v.status))}>{v.status}</td>
              <td className={td}>{v.theses ?? 0}</td>
              <td className={td}>{v.active ?? 0}</td>
              <td className={td}>{v.closed ?? 0}</td>
              {size === 'L' && <td className={td}>{v.hit == null ? '–' : pct(v.hit, 0, false)}</td>}
              {size === 'L' && <td className={cn(td, 'max-w-[280px] truncate text-ink-2')} title={v.verdict}>{v.verdict}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

// ---------- port.catalogue: every playbook with its learning state (invest learn board)
export function PortCatalogue({ size }: P) {
  const { d, gate, src, meta } = useOr<T.Learn>('port.learn', 'invest learn board')
  const { tab, head } = useTabs(['all', 'stocks', 'futures', 'shadow'] as const)
  if (!d) return <Frame title='The catalogue' size={size} src={src}>{gate}</Frame>
  const rows = Object.values(d.playbooks)
    .filter((r) =>
      tab === 'all' ? true : tab === 'futures' ? r.playbook.startsWith('PB-fut') : tab === 'shadow' ? r.status === 'shadow' : !r.playbook.startsWith('PB-fut')
    )
    .sort((a, b) => b.n_eff - a.n_eff || a.playbook.localeCompare(b.playbook))
  return (
    <Frame title='The catalogue' size={size} src={src} meta={meta} asOf={`${d.as_of}, regime cell ${d.cell}`} head={size === 'L' ? head : undefined}>
      <table className='w-full'>
        <thead>
          <tr>
            <th className={th}>{tr('Playbook')}</th>
            <th className={th}>{tr('Status')}</th>
            <th className={th}>{tr('Sleeve')}</th>
            <th className={th}>{tr('n (eff)')}</th>
            <th className={th}>{tr('Edge m')}</th>
            <th className={th}>{tr('P(edge>0)')}</th>
            <th className={th}>{tr('Cap')}</th>
            <th className={th}>{tr('Gate g')}</th>
            {size === 'L' && <th className={th}>SPRT</th>}
            {size === 'L' && <th className={th}>{tr('Proposal')}</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.playbook} className='border-t border-desk-rule/60'>
              <td className={cn(td, 'max-w-[260px] truncate')} title={`${r.playbook}: ${r.name}`}>
                {r.name}
                {r.alarm && <Chip className='ml-1 text-down'>alarm</Chip>}
              </td>
              <td className={cn(td, tone(r.status))}>{r.status}</td>
              <td className={cn(td, 'text-ink-2')}>{r.sleeve}</td>
              <td className={td}>
                {r.n} ({num(r.n_eff, 1)})
              </td>
              <td className={cn(td, signClass(r.m))}>{pct(r.m, 2)}</td>
              <td className={td}>{num(r.p_pos)}</td>
              <td className={td}>
                {pct(r.effective_cap, 0, false)}
                {r.effective_cap !== r.cap && <span className='text-ink-3'> of {pct(r.cap, 0, false)}</span>}
              </td>
              <td className={td}>{num(r.g_gate)}</td>
              {size === 'L' && <td className={cn(td, 'text-ink-2')}>{r.sprt.state} Λ {num(r.sprt.L)}</td>}
              {size === 'L' && <td className={cn(td, 'text-sym')}>{r.proposal ? `${r.proposal.from} → ${r.proposal.to}` : ''}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

// ---------- port.money: where the money is (invest treasury plan)
export function PortMoney({ size }: P) {
  const { d, gate, src, meta } = useOr<T.Treasury>('port.treasury', 'invest treasury plan')
  if (!d) return <Frame title='Where the money is' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Where the money is' size={size} src={src} meta={meta} asOf={d.as_of}>
      <div className={pad(size)}>
        <div className='grid grid-cols-3 gap-2 pb-2'>
          {[
            ['NAV', millions(d.nav)],
            ['Broker cash, free', millions(d.free_cash)],
            ['Reserves', millions(d.reserves)],
          ].map(([k, v]) => (
            <div key={k}>
              <div className='text-[11px] text-ink-2'>{k}</div>
              <div className='text-[17px] font-semibold'>{v}</div>
            </div>
          ))}
        </div>
        <Kv k='Liquid (cash + liquid reserves)' v={millions(d.liquid)} />
        <Kv k='Idle above the dry powder' v={millions(d.idle)} />
        <Kv k='Interest a year on the advised ladder' v={vnd(d.interest_per_year)} />
        <Kv k='Ladder yield' v={pct(d.ladder_yield, 2, false)} />
        <Kv k='Net beta' v={`${pct(d.net_beta.net_beta, 1)} (band ${pct(d.net_beta.low, 0)} … ${pct(d.net_beta.high, 0)})`} />
      </div>
    </Frame>
  )
}

// ---------- port.ladder: reserves held and the advised ladder (invest treasury plan)
export function PortLadder({ size }: P) {
  const { d, gate, src, meta } = useOr<T.Treasury>('port.treasury', 'invest treasury plan')
  if (!d) return <Frame title='Deposit ladder' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Deposit ladder' size={size} src={src} meta={meta} asOf={d.as_of} head={!d.verified && <Chip className='text-sym'>terms unverified</Chip>}>
      <div className='px-3 pt-2 text-[11px] text-ink-3'>Booked reserves</div>
      <table className='w-full'>
        <thead>
          <tr>
            <th className={th}>#</th>
            <th className={th}>{tr('Tier')}</th>
            <th className={th}>{tr('Amount')}</th>
            <th className={th}>{tr('Rate')}</th>
            <th className={th}>{tr('Matures')}</th>
            <th className={th}>{tr('Value')}</th>
            <th className={th}>{tr('Break cost')}</th>
          </tr>
        </thead>
        <tbody>
          {d.reserves_rows.map((r) => (
            <tr key={r.id} className='border-t border-desk-rule/60'>
              <td className={td}>{r.id}</td>
              <td className={td}>{r.tier}</td>
              <td className={td}>{millions(r.amount)}</td>
              <td className={td}>{pct(r.rate, 2, false)}</td>
              <td className={cn(td, 'font-mono text-[11px]')}>{r.matures ?? 'liquid'}</td>
              <td className={td}>{vnd(r.value)}</td>
              <td className={td}>{vnd(r.break_cost)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className='px-3 pt-3 text-[11px] text-ink-3'>Advised now (the operator places real deposits)</div>
      {d.ladder.length === 0 && <div className='px-3 py-1 text-ink-2'>Nothing to ladder: no idle money above the dry powder at this posture.</div>}
      {d.ladder.map((r, i) => (
        <div key={i} className='flex justify-between border-t border-desk-rule/60 px-3 py-1'>
          <span>
            {r.tier} · {r.term_days} days
          </span>
          <span>
            {millions(r.amount)} <span className='text-ink-3'>at {pct(r.rate, 2, false)}</span>
          </span>
        </div>
      ))}
      {d.t0_suggest != null && d.t0_suggest.amount > 0 && (
        <div className='px-3 py-1 text-ink-2'>
          Park in the liquid tier: {millions(d.t0_suggest.amount)} at {pct(d.t0_suggest.rate, 2, false)} {d.t0_suggest.name ? `(${d.t0_suggest.name})` : ''}
        </div>
      )}
      {d.callback.length > 0 && (
        <div className='px-3 py-1 text-down'>
          Call back for the dry powder: {d.callback.map((c) => `#${c.id} ${c.tier} ${millions(c.value)} (break cost ${vnd(c.break_cost)})`).join('; ')}
        </div>
      )}
    </Frame>
  )
}

// ---------- port.drypowder: what the cash is held for (invest treasury plan)
export function PortDryPowder({ size }: P) {
  const { d, gate, src, meta } = useOr<T.Treasury>('port.treasury', 'invest treasury plan')
  if (!d) return <Frame title='Dry powder' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Dry powder' size={size} src={src} meta={meta} asOf={d.as_of}>
      <div className={pad(size)}>
        <Kv k='Pending buys' v={millions(d.pending_buys)} />
        <Kv k='Planned buys at this posture' v={millions(d.planned_buys)} />
        <Kv k='Buffer (15% of NAV)' v={millions(d.buffer)} />
        <Kv k='Opportunity add on a bottom' v={pct(d.opportunity_add, 0)} />
        <Kv k='Idle beyond that' v={millions(d.idle)} />
      </div>
    </Frame>
  )
}

// ---------- port.need: when the cash may be needed (invest treasury plan)
export function PortNeed({ size }: P) {
  const { d, gate, src, meta } = useOr<T.Treasury>('port.treasury', 'invest treasury plan')
  if (!d) return <Frame title='When the cash may be needed' size={size} src={src}>{gate}</Frame>
  const n = d.need
  const hs = ['1', '3', '6', '12'].filter((h) => n[h] != null)
  return (
    <Frame title='When the cash may be needed' size={size} src={src} meta={meta} asOf={d.as_of}>
      <div className={pad(size)}>
        <div className='mb-2 text-[11.5px] text-ink-2'>
          Largest posture rise within h months, q{Math.round(Number(n.q) * 100)}, posture band “{n.band}” (study since 2007).
        </div>
        {hs.map((h) => (
          <div key={h} className='grid grid-cols-[70px_1fr_52px] items-center gap-2 py-[3px]'>
            <span>{h} month{h === '1' ? '' : 's'}</span>
            <CapBar value={Number(n[h])} />
            <span className='text-right'>{pct(Number(n[h]), 0, false)}</span>
          </div>
        ))}
        <div className='mt-2 text-[11px] text-ink-3'>Longest term allowed now: {d.max_tenor_days} days.</div>
      </div>
    </Frame>
  )
}

// ---------- port.tsypolicy: treasury policy (invest treasury plan)
export function PortTsyPolicy({ size }: P) {
  const { d, gate, src, meta } = useOr<T.Treasury>('port.treasury', 'invest treasury plan')
  if (!d) return <Frame title='Policy' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Policy' size={size} src={src} meta={meta} asOf={d.month}>
      <div className={pad(size)}>
        <Kv k='Market state' v={d.state} className={d.state === 'attractive' ? 'text-up' : d.state === 'poor' ? 'text-down' : 'text-sym'} />
        <Kv k='Posture (stocks)' v={pct(d.posture, 0, false)} />
        <Kv k='Hurdle cash rate' v={pct(d.hurdle_cash_rate, 1, false)} />
        <Kv k='Terms verified' v={d.verified ? 'yes' : 'no'} className={d.verified ? 'text-up' : 'text-sym'} />
        <div className='mt-2 text-[11.5px] text-ink-2'>
          Attractive: keep it liquid. Neutral: 1-month. Poor: 1/2/3-month rungs. Money is laddered by when the posture rule may need it.
        </div>
        <div className='mt-1 text-[11.5px] text-ink-3'>{d.note}</div>
      </div>
    </Frame>
  )
}

// ---------- port.futacct: futures account (invest fut status)
export function PortFutAcct({ size }: P) {
  const { d, gate, src, meta } = useOr<T.FutStatus>('port.futstatus', 'invest fut status')
  if (!d) return <Frame title='Futures account' size={size} src={src}>{gate}</Frame>
  const f = d.futures
  return (
    <Frame title='Futures account' size={size} src={src} meta={meta}>
      <div className={pad(size)}>
        <div className='grid grid-cols-4 gap-2 pb-2'>
          {[
            ['VN30F1M', f.price.toFixed(1)],
            ['Net contracts', String(f.net)],
            ['Open P/L', vnd(f.unrealised)],
            ['Margin held', millions(f.margin)],
          ].map(([k, v]) => (
            <div key={k}>
              <div className='text-[11px] text-ink-2'>{k}</div>
              <div className='text-[17px] font-semibold'>{v}</div>
            </div>
          ))}
        </div>
        <Kv k='NAV (one account)' v={millions(d.nav)} />
        <Kv k='Cash' v={millions(d.cash)} />
        <Kv k='Free cash' v={millions(d.free_cash)} />
        <Kv k='Net notional' v={millions(f.net_notional)} />
        <Kv k='Pending futures orders' v={d.pending.length} />
        {Object.entries(f.books).map(([b, v]) => (
          <Kv key={b} k={b} v={JSON.stringify(v)} />
        ))}
      </div>
    </Frame>
  )
}

// ---------- port.futbooks: what each rule wants (invest fut plan)
export function PortFutBooks({ size, params }: P) {
  const { d, gate, src, meta } = useOr<T.FutPlan>('port.fut', 'invest fut plan')
  const why = params?.view === 'why'
  const title = why ? 'Why nothing is held' : 'Books and what each rule wants'
  if (!d) return <Frame title={title} size={size} src={src}>{gate}</Frame>
  const rows = Object.entries(d.books).filter(([, b]) => !['shadow', 'retired'].includes(b.status))
  if (why)
    return (
      <Frame title={title} size={size} src={src} meta={meta} asOf={d.as_of}>
        <div className='py-1'>
          {rows.map(([k, b]) => (
            <div key={k} className='border-b border-desk-rule/60 px-3 py-1.5 last:border-0'>
              <div className='flex gap-2'>
                <b>{b.rule}</b>
                <span className='text-ink-2'>holds {b.holding}, rule wants {b.rule_target >= 0 ? '+' : ''}{b.rule_target}</span>
              </div>
              <div className='text-[11.5px] text-ink-2'>{b.note ?? b.signal?.why ?? '—'}</div>
            </div>
          ))}
        </div>
      </Frame>
    )
  return (
    <Frame
      title={title}
      size={size}
      src={src}
      meta={meta}
      asOf={d.as_of}
      head={<span className='text-[11px] text-ink-3'>price {d.price} · net {d.net}</span>}
    >
      <table className='w-full'>
        <thead>
          <tr>
            <th className={th}>{tr('Book')}</th>
            <th className={th}>{tr('Status')}</th>
            <th className={th}>{tr('Holds')}</th>
            <th className={th}>{tr('Rule wants')}</th>
            <th className={th}>{tr('Sized target')}</th>
            <th className={th}>{tr('Rule says')}</th>
            {size === 'L' && <th className={th}>{tr('Signal')}</th>}
            {size === 'L' && <th className={th}>{tr('Next')}</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map(([k, b]) => (
            <tr key={k} className='border-t border-desk-rule/60'>
              <td className={cn(td, 'max-w-[260px] truncate')} title={`${k}: ${b.name}`}>
                {b.name}
              </td>
              <td className={cn(td, tone(b.status))}>{b.status}</td>
              <td className={td}>{b.holding}{b.queued ? ` (+${b.queued} queued)` : ''}</td>
              <td className={cn(td, signClass(b.rule_target))}>{b.rule_target}</td>
              <td className={td}>{b.target}</td>
              <td className={cn(td, 'whitespace-nowrap text-ink-2')}>{b.order ? `${b.order.side} ${b.order.qty} at the ${b.order.at}` : 'nothing to do'}</td>
              {size === 'L' && <td className={cn(td, 'max-w-[260px] truncate text-left text-ink-2')} title={b.signal?.why}>{b.signal?.why}</td>}
              {size === 'L' && <td className={cn(td, 'font-mono text-[11px] text-ink-2')}>{b.signal?.next ?? ''}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

// ---------- port.futshadow: shadow futures books (invest playbook list)
export function PortFutShadow({ size }: P) {
  const { d, gate, src, meta } = useOr<T.PbList>('port.pblist', 'invest playbook list')
  if (!d) return <Frame title='Shadow books' size={size} src={src}>{gate}</Frame>
  const rows = Object.values(d).filter((p) => p.id.startsWith('PB-fut') && !['core', 'proven', 'trial'].includes(p.status))
  return (
    <Frame title='Shadow books' size={size} src={src} meta={meta}>
      <div className='py-1'>
        {rows.length === 0 && <Empty>No shadow futures book.</Empty>}
        {rows.map((p) => (
          <div key={p.id} className='border-b border-desk-rule/60 px-3 py-1.5 last:border-0'>
            <div className='flex gap-2'>
              <b className='min-w-0 flex-1 truncate'>{p.name}</b>
              <span className={tone(p.status)}>{p.status}</span>
            </div>
            {size === 'L' && <div className='line-clamp-2 text-[11.5px] text-ink-2'>{p.edge}</div>}
          </div>
        ))}
      </div>
    </Frame>
  )
}

// ---------- port.bench: against the benchmarks (invest grade)
export function PortBench({ size }: P) {
  const { d, gate, src, meta } = useOr<T.Grade>('port.grade', 'invest grade')
  if (!d) return <Frame title='Against the benchmarks' size={size} src={src}>{gate}</Frame>
  const b = d.benchmarks
  if (typeof b === 'string') return <Frame title='Against the benchmarks' size={size} src={src} meta={meta}><Empty>{b}</Empty></Frame>
  const sc = d.scorecard
  const rows: [string, number | undefined, number | undefined][] = [
    ['Desk', b.desk.ret, b.desk.max_dd],
    ['B1 index fund (VNINDEX − 0.65%/yr)', b.B1.ret, b.B1.max_dd],
    ['B2 60% index + 40% deposits', b.B2.ret, b.B2.max_dd],
    ['Model book (mechanical)', sc.model?.ret, sc.model?.max_dd],
    ['VNINDEX', sc.bench?.ret, undefined],
  ]
  return (
    <Frame title='Against the benchmarks' size={size} src={src} meta={meta} asOf={`${b.from} to ${b.to}, ${b.days} sessions`}>
      <table className='w-full'>
        <thead>
          <tr>
            <th className={th}>{tr('Book')}</th>
            <th className={th}>{tr('Return')}</th>
            <th className={th}>{tr('Max drawdown')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([k, r, dd]) => (
            <tr key={k} className='border-t border-desk-rule/60'>
              <td className={cn(td, k === 'Desk' && 'font-semibold')}>{k}</td>
              <td className={cn(td, r != null && signClass(r))}>{r == null ? '–' : pct(r, 2)}</td>
              <td className={cn(td, 'text-down')}>{dd == null ? '–' : pct(dd, 1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className={cn('grid grid-cols-2 gap-x-4', pad(size))}>
        <Kv k='Excess vs B1' v={pct(b.excess_vs_B1, 2)} className={signClass(b.excess_vs_B1)} />
        <Kv k='Excess vs B2' v={pct(b.excess_vs_B2, 2)} className={signClass(b.excess_vs_B2)} />
      </div>
      {size === 'L' && <div className='px-3 pb-2 text-[11.5px] text-ink-2'>{d.benchmarks_text?.[0]}</div>}
    </Frame>
  )
}

// ---------- port.milestones: end-2027 and end-2028 (invest grade)
export function PortMilestones({ size }: P) {
  const { d, gate, src, meta } = useOr<T.Grade>('port.grade', 'invest grade')
  if (!d) return <Frame title='Milestones' size={size} src={src}>{gate}</Frame>
  if (typeof d.benchmarks === 'string') return <Frame title='Milestones' size={size} src={src} meta={meta}><Empty>{d.benchmarks}</Empty></Frame>
  const m = d.benchmarks.milestones
  const ok = (x: boolean | undefined) => (x ? <span className='text-up'>pass</span> : <span className='text-down'>not yet</span>)
  return (
    <Frame title='Milestones' size={size} src={src} meta={meta}>
      <div className={pad(size)}>
        <div className='mb-1 flex gap-2'>
          <b>End 2027</b>
          <span className={tone(m.end_2027.status.replace('running, ', ''))}>{m.end_2027.status}</span>
        </div>
        <div className='mb-1 text-[11px] text-ink-3'>{m.end_2027.basis}, n {m.end_2027.n}</div>
        <Kv k='Calibration gap < 5 pp' v={<>{num(m.end_2027.calibration_gap * 100, 1)} pp · {ok(m.end_2027.calibration_ok)}</>} />
        <Kv k='Brier < 0.25' v={<>{num(m.end_2027.brier, 3)} · {ok(m.end_2027.brier_ok)}</>} />
        <Kv k='Drawdown inside the halt' v={<>{pct(m.end_2027.max_dd, 1)} · {ok(m.end_2027.dd_ok)}</>} />
        <div className='mt-3 mb-1 flex gap-2'>
          <b>End 2028</b>
          <span className={tone(m.end_2028.status.replace('running, ', ''))}>{m.end_2028.status}</span>
        </div>
        <Kv k='Return after costs ≥ B2' v={<>{pct(m.end_2028.ret_vs_B2, 2)} · {ok(m.end_2028.ret_ok)}</>} />
        <Kv k='Smaller drawdown than B1' v={<>{pct(m.end_2028.dd_vs_B1, 1)} · {ok(m.end_2028.dd_ok)}</>} />
        <div className='mt-2 text-[11px] text-ink-3'>Missed → the desk shrinks to an index fund + treasury (the operator decides).</div>
      </div>
    </Frame>
  )
}

// ---------- port.calib: calibration of the graded calls (invest grade)
export function PortCalib({ size }: P) {
  const { d, gate, src, meta } = useOr<T.Grade>('port.grade', 'invest grade')
  if (!d) return <Frame title='Calibration' size={size} src={src}>{gate}</Frame>
  const a = d.all_marked
  return (
    <Frame title='Calibration' size={size} src={src} meta={meta} asOf={`all ${a.n} decisions marked to date`}>
      <div className={pad(size)}>
        <Kv k='Brier score' v={num(a.brier, 3)} className={a.brier < a.brier_coinflip ? 'text-up' : 'text-down'} />
        <Kv k='Coin flip' v={num(a.brier_coinflip, 3)} />
        <Kv k='Mean P(up) said' v={pct(a.mean_p_up, 0, false)} />
        <Kv k='Hit rate' v={pct(a.hit_rate, 0, false)} />
        <Kv k='Long calls: mean EV said' v={pct(a.long_mean_ev, 1)} />
        <Kv k='Long calls: mean realised' v={pct(a.long_mean_realised, 1)} className={signClass(a.long_mean_realised)} />
        <Kv k='Optimism (EV − realised)' v={pct(a.long_bias, 1)} className={a.long_bias > 0 ? 'text-down' : 'text-up'} />
        <Kv k='After exits, vs index' v={pct(a.exits_mean_after_excess, 1)} className={signClass(a.exits_mean_after_excess)} />
        <div className='mt-2 text-[11px] text-ink-3'>
          The choice model’s credibility (`invest learn cred`) is not wired: that command can rewrite the calls log when a call matures.
        </div>
      </div>
    </Frame>
  )
}

// ---------- port.dealrows: deal watch with flags (invest deals watch)
export function PortDeals({ size }: P) {
  const { d, gate, src, meta } = useOr<{ date: string; rows: T.DealRow[] }>('deals', 'invest deals watch')
  if (!d) return <Frame title='Deals' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Deals' size={size} src={src} meta={meta} asOf={d.date} head={<span className='text-[11px] text-ink-3'>held first; REVIEW = re-price now</span>}>
      <table className='w-full'>
        <thead>
          <tr>
            <th className={th}>{tr('Name')}</th>
            <th className={th}>{tr('Status')}</th>
            <th className={th}>{tr('Held')}</th>
            <th className={th}>{tr('Price')}</th>
            <th className={th}>{tr('Re-priced')}</th>
            <th className={th}>{tr('At')}</th>
            {size === 'L' && <th className={th}>{tr('Playbook')}</th>}
            {size === 'L' && <th className={th}>{tr('Flags')}</th>}
          </tr>
        </thead>
        <tbody>
          {d.rows.map((r) => (
            <tr key={r.thesis} className='border-t border-desk-rule/60 align-top'>
              <td className={td} title={r.thesis}>
                <Sym s={r.symbol} />
              </td>
              <td className={cn(td, tone(r.status))}>{r.status}</td>
              <td className={td}>{r.held ? 'held' : 'bid'}</td>
              <td className={td}>{price(r.price)}</td>
              <td className={cn(td, 'font-mono text-[11px] text-ink-2')}>{r.reviewed}</td>
              <td className={td}>{r.review_price ? price(r.review_price) : '–'}</td>
              {size === 'L' && <td className={cn(td, 'text-ink-2')}>{r.playbook}</td>}
              {size === 'L' && (
                <td className={cn(td, 'max-w-[360px] text-left text-[11.5px]')}>
                  {r.review.map((x, i) => (
                    <div key={i} className='text-down'>! {x}</div>
                  ))}
                  {r.watch.map((x, i) => (
                    <div key={i} className='text-ink-2'>· {x}</div>
                  ))}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

// ---------- port.context: the context each deal was priced under (invest deals watch)
export function PortContext({ size }: P) {
  const { d, gate, src, meta } = useOr<{ date: string; rows: T.DealRow[] }>('deals', 'invest deals watch')
  if (!d) return <Frame title='Priced under' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Priced under (context stamp)' size={size} src={src} meta={meta} asOf={d.date}>
      <table className='w-full'>
        <thead>
          <tr>
            <th className={th}>{tr('Name')}</th>
            <th className={th}>{tr('Stamped')}</th>
            <th className={th}>{tr('Regime VN / US')}</th>
            <th className={th}>{tr('House')}</th>
            <th className={th}>{tr('Posture')}</th>
            <th className={th}>{tr('Sector tilt')}</th>
            <th className={th}>{tr('VNINDEX')}</th>
            <th className={th}>{tr('Playbook')}</th>
            {size === 'L' && <th className={th}>{tr('Role')}</th>}
          </tr>
        </thead>
        <tbody>
          {d.rows.map((r) => {
            const c = r.context
            return (
              <tr key={r.thesis} className='border-t border-desk-rule/60'>
                <td className={td}>
                  <Sym s={r.symbol} />
                </td>
                {c ? (
                  <>
                    <td className={cn(td, 'font-mono text-[11px] text-ink-2')}>{c.stamped}</td>
                    <td className={td}>
                      {c.regime?.vn} / {c.regime?.us}
                    </td>
                    <td className={td}>{c.house_bucket}</td>
                    <td className={td}>{c.posture_stocks == null ? '–' : pct(c.posture_stocks, 0, false)}</td>
                    <td className={td} title={c.sector}>{c.sector_tilt}</td>
                    <td className={td}>{c.vnindex_trend}</td>
                    <td className={cn(td, tone(c.playbook_status))}>{c.playbook_status}</td>
                    {size === 'L' && <td className={cn(td, 'text-ink-2')}>{(c.roles ?? []).join(', ')}</td>}
                  </>
                ) : (
                  <td className={cn(td, 'text-ink-3')} colSpan={8}>
                    no stamp
                  </td>
                )}
              </tr>
            )
          })}
        </tbody>
      </table>
    </Frame>
  )
}

// ---------- port.rules: the deal watch rules (docs/DECISION_MODEL.md §3b)
export function PortRules({ size }: P) {
  const rules = [
    ['Context drift', 'the plan regime, house bucket, posture, sector tilt, VNINDEX trend, playbook status or role changed since the stamp'],
    ['Price move', '±15% from the price at the last re-price'],
    ['Age', 'a re-price older than 31 days, or a new monthly plan'],
    ['Drivers', 'a named driver outside its range'],
    ['Crash', 'a stock-specific crash or an incident'],
    ['Milestones', 'a dated milestone due unmarked or missed → re-price now'],
    ['Pace', 'from half the horizon: under half the planned progress → re-underwrite or free the money'],
    ['Then', 'a held REVIEW becomes a P1 research re-price (invest thesis amend); ops decides through the choice set'],
    ['No blind stops', 'review lines and kill conditions force a written decision, never an automatic sale'],
  ]
  return (
    <Frame title='Rules' size={size} src='docs/DECISION_MODEL.md §3b'>
      <div className={pad(size)}>
        {rules.map(([k, v]) => (
          <div key={k} className='py-[3px]'>
            <b className='text-fn'>{k}</b> <span className='text-ink-2'>{v}</span>
          </div>
        ))}
      </div>
    </Frame>
  )
}

// ---------- port.fair: price against the zone and EV (invest rank + invest thesis list)
export function PortFair({ size }: P) {
  const r = useOr<{ ranking: (Rank['ranking'][number] & { alerts?: string[] })[] }>('rank', 'invest rank')
  const t = useSource<T.ThesisRow[]>('res.theses')
  if (!r.d) return <Frame title='Fair value check' size={size} src={r.src}>{r.gate}</Frame>
  const th_ = new Map((t.data ?? []).map((x) => [x.id, x]))
  return (
    <Frame title='Fair value check' size={size} src='invest rank, invest thesis list' meta={r.meta}>
      <table className='w-full'>
        <thead>
          <tr>
            <th className={th}>{tr('Name')}</th>
            <th className={th}>{tr('Price')}</th>
            <th className={th}>{tr('Entry zone')}</th>
            <th className={th}>{tr('Review line')}</th>
            <th className={th}>EV</th>
            <th className={th}>{tr('Over cash')}</th>
            <th className={th}>{tr('Bear')}</th>
            <th className={th}>{tr('Zone')}</th>
          </tr>
        </thead>
        <tbody>
          {r.d.ranking.map((x) => {
            const z = th_.get(x.thesis)
            return (
              <tr key={x.thesis} className='border-t border-desk-rule/60' title={(x.alerts ?? []).join('\n')}>
                <td className={td}>
                  <Sym s={x.symbol} />
                  {x.held && <span className='ml-1 text-sym'>●</span>}
                </td>
                <td className={td}>{price(x.price)}</td>
                <td className={cn(td, 'text-ink-2')}>{z?.entry ? `${price(z.entry[0])}–${price(z.entry[1])}` : '–'}</td>
                <td className={cn(td, 'text-ink-2')}>{z?.review_line ? price(z.review_line) : '–'}</td>
                <td className={cn(td, signClass(x.ev))}>{pct(x.ev)}</td>
                <td className={cn(td, signClass(x.excess_vs_cash))}>{pct(x.excess_vs_cash)}</td>
                <td className={cn(td, 'text-down')}>{pct(-x.bear_risk, 0)}</td>
                <td className={cn(td, x.in_entry_zone ? 'text-up' : 'text-ink-3')}>{x.in_entry_zone ? 'in' : 'wait'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </Frame>
  )
}

// ---------- port.deviation: not wired
export function PortDeviations({ size }: P) {
  return (
    <NotAvailable
      title='Deviations'
      size={size}
      src='journal'
      why='no read-only invest command lists futures deviations from the frozen rules yet; they are journaled with each order reason (`invest fut fills` is not wired).'
    />
  )
}
