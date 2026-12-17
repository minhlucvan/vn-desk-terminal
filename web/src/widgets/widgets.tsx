// The first widgets of the catalogue (DESIGN_DASHBOARD_UI.md §5). Each reads one invest source and
// renders at S, M or L. Numbers are shown as the source gives them (formatting only).
import { Link } from '@tanstack/react-router'
import { useSource, type Book, type Calendar, type Deals, type Gauge, type Rank } from '@/data/api'
import { millions, pct, price, signClass } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Failed, Frame, Kv, Loading, td, th, type Size } from './frame'
import { t } from '@/lib/i18n'

type P = { size: Size; params?: Record<string, string> }

function useOr<T>(name: string, cmd: string, params?: Record<string, string | undefined>) {
  const q = useSource<T>(name, params)
  const gate = q.isLoading ? <Loading what={cmd} /> : q.error ? <Failed what={cmd} error={q.error} /> : null
  return { d: q.data, gate, src: cmd, meta: q.meta }
}

// ---------- port.nav: account
export function PortNav({ size }: P) {
  const { d, gate, src, meta } = useOr<Book>('book', 'invest book')
  if (!d) return <Frame title='Account' size={size} src={src}>{gate}</Frame>
  if (size === 'S')
    return (
      <span className='rounded bg-desk-chip px-1.5 font-mono text-[11.5px]'>
        NAV {millions(d.nav)} <span className={signClass(d.return)}>{pct(d.return, 2)}</span>
      </span>
    )
  const cells: [string, string, string?][] = [
    ['NAV', millions(d.nav)],
    ['Return', pct(d.return, 2), signClass(d.return)],
    [d.benchmark, pct(d.benchmark_return, 2), signClass(d.benchmark_return)],
    ['In stocks', pct(d.exposure, 0, false)],
    ['Cash', millions(d.cash)],
    ['Unrealised', `${(d.unrealised / 1e3).toFixed(0)}k ₫`, signClass(d.unrealised)],
  ]
  return (
    <Frame title='Account' size={size} src={src} meta={meta} asOf={d.as_of}>
      <div className={cn('grid gap-3', size === 'L' ? 'grid-cols-6 p-3' : 'grid-cols-3')}>
        {cells.map(([k, v, c]) => (
          <div key={k}>
            <div className='text-[11px] text-ink-2'>{k}</div>
            <div className={cn('text-[18px] font-semibold', c)}>{v}</div>
          </div>
        ))}
      </div>
    </Frame>
  )
}

// ---------- port.book: positions
export function PortBook({ size }: P) {
  const { d, gate, src, meta } = useOr<Book>('book', 'invest book')
  if (!d) return <Frame title='Book' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Book' size={size} src={src} meta={meta} asOf={d.as_of}>
      <table className='w-full'>
        <thead>
          <tr>
            <th className={th}>{t('Name')}</th>
            {size === 'L' && <th className={th}>{t('Qty')}</th>}
            {size === 'L' && <th className={th}>{t('Cost')}</th>}
            <th className={th}>{t('Last')}</th>
            <th className={th}>P/L</th>
            <th className={th}>{t('Weight')}</th>
            {size === 'L' && <th className={th}>{t('Review line')}</th>}
          </tr>
        </thead>
        <tbody>
          {d.positions.map((p) => (
            <tr key={p.symbol} className='border-t border-desk-rule/60'>
              <td className={td}>
                <Link to='/EQ/$fn/$sym' params={{ fn: 'DEAL', sym: p.symbol }} className='font-semibold text-sym'>
                  {p.symbol}
                </Link>
              </td>
              {size === 'L' && <td className={td}>{p.qty}</td>}
              {size === 'L' && <td className={td}>{price(p.avg_cost)}</td>}
              <td className={td} title={p.price_src}>{price(p.price)}</td>
              <td className={cn(td, signClass(p.unrealised_pct))}>{pct(p.unrealised_pct, 2)}</td>
              <td className={td}>{pct(p.weight, 1, false)}</td>
              {size === 'L' && <td className={td}>{price(p.review_line)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

// ---------- res.ev: theses ranked
export function ResEv({ size, params }: P) {
  const { d, gate, src, meta } = useOr<Rank>('rank', 'invest rank')
  if (!d) return <Frame title='EV by thesis' size={size} src={src}>{gate}</Frame>
  const n = Number(params?.n ?? (size === 'L' ? 20 : 6))
  const rows = [...d.ranking].sort((a, b) => b.ev - a.ev).slice(0, n)
  return (
    <Frame title='EV by thesis' size={size} src={src} meta={meta} head={<span className='text-[11px] text-ink-3'>sorted by EV</span>}>
      <table className='w-full'>
        <thead>
          <tr>
            <th className={th}>{t('Deal')}</th>
            <th className={th}>EV</th>
            <th className={th}>{t('Over cash')}</th>
            <th className={th}>{t('P(loss)')}</th>
            {size === 'L' && <th className={th}>{t('EV per risk')}</th>}
            {size === 'L' && <th className={th}>{t('In zone')}</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.symbol} className='border-t border-desk-rule/60'>
              <td className={td}>
                <Link to='/EQ/$fn/$sym' params={{ fn: 'DEAL', sym: r.symbol }} className='font-semibold'>
                  {r.symbol}
                </Link>
                {r.held && <span className='ml-1 text-sym'>●</span>}
              </td>
              <td className={cn(td, signClass(r.ev))}>{pct(r.ev)}</td>
              <td className={cn(td, signClass(r.excess_vs_cash))}>{pct(r.excess_vs_cash)}</td>
              <td className={td}>{pct(r.p_loss, 0, false)}</td>
              {size === 'L' && <td className={td}>{r.ev_per_risk.toFixed(2)}</td>}
              {size === 'L' && <td className={td}>{r.in_entry_zone ? 'yes' : 'no'}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

// ---------- eq.deal: one deal card
export function EqDeal({ size, params }: P) {
  const sym = params?.symbol ?? 'FPT'
  const r = useOr<Rank>('rank', 'invest rank')
  const w = useSource<Deals>('deals')
  if (!r.d) return <Frame title={`Deal · ${sym}`} size={size} src={r.src}>{r.gate}</Frame>
  const row = r.d.ranking.find((x) => x.symbol === sym)
  const watch = w.data?.rows.find((x) => x.symbol === sym)
  if (!row)
    return (
      <Frame title={`Deal · ${sym}`} size={size} src={r.src}>
        <div className='p-3 text-ink-2'>No active thesis for {sym}. No thesis, no buy.</div>
      </Frame>
    )
  if (size === 'S')
    return (
      <span className='rounded bg-desk-chip px-1.5 font-mono text-[11.5px]'>
        <b className='text-sym'>{sym}</b> EV <span className={signClass(row.ev)}>{pct(row.ev)}</span> ·{' '}
        {row.in_entry_zone ? 'in zone' : 'out of zone'}
      </span>
    )
  return (
    <Frame
      title={`Deal · ${sym}`}
      size={size}
      src={`${r.src}, invest deals watch`}
      asOf={watch ? `re-priced ${watch.reviewed}` : undefined}
      head={watch && <span className='rounded bg-desk-chip px-1.5 text-[11px]'>{watch.status}</span>}
    >
      <div className={size === 'L' ? 'p-3' : ''}>
        <Kv k='Expected value' v={pct(row.ev)} className={signClass(row.ev)} />
        <Kv k='Over cash' v={pct(row.excess_vs_cash)} className={signClass(row.excess_vs_cash)} />
        <Kv k='Probability of a loss' v={pct(row.p_loss, 0, false)} />
        <Kv k='Bear-case loss' v={pct(-row.bear_risk, 0)} className='text-down' />
        <Kv k='Price' v={price(row.price)} />
        <Kv k='In the entry zone' v={row.in_entry_zone ? 'yes' : 'no'} />
        {size === 'L' && (
          <>
            <Kv k='Thesis' v={row.thesis} />
            <Kv k='Playbook' v={watch?.playbook ?? '–'} />
            <Kv k='Held' v={row.held ? 'yes' : 'no'} />
          </>
        )}
      </div>
    </Frame>
  )
}

// ---------- risk.gauge: market mode
export function RiskGauge({ size }: P) {
  const { d, gate, src, meta } = useOr<Gauge>('gauge', 'invest risk gauge')
  if (!d) return <Frame title='Risk mode' size={size} src={src}>{gate}</Frame>
  const tone = d.mode === 'normal' ? 'text-up' : d.mode === 'edge' ? 'text-sym' : 'text-down'
  if (size === 'S')
    return (
      <span className='rounded bg-desk-chip px-1.5 font-mono text-[11.5px]'>
        mode <b className={tone}>{d.mode}</b>
      </span>
    )
  const t = d.tails[d.mode]?.['60']
  return (
    <Frame title='Risk mode' size={size} src={src} meta={meta} asOf={d.as_of}>
      <div className={size === 'L' ? 'p-3' : ''}>
        <div className={cn('text-[18px] font-semibold capitalize', tone)}>
          {d.mode} <span className='text-[12px] font-normal text-ink-2'>({d.side} side)</span>
        </div>
        <div className='mt-2 grid grid-cols-2 gap-x-4'>
          {Object.entries(d.levels).map(([k, v]) => (
            <Kv key={k} k={k} v={v} className={v === 'normal' ? 'text-ink-2' : v === 'edge' ? 'text-sym' : 'text-down'} />
          ))}
        </div>
        {t && (
          <div className='mt-2 text-[11.5px] text-ink-2'>
            VNINDEX next 60 sessions in this mode since 2007: p10 {pct(t.p10)}, median {pct(t.median)}, p90 {pct(t.p90)}.
          </div>
        )}
      </div>
    </Frame>
  )
}

// ---------- cal.agenda: dated events ahead
export function CalAgenda({ size, params }: P) {
  const { d, gate, src, meta } = useOr<Calendar>('calendar', 'invest calendar --days 30')
  if (!d) return <Frame title='Coming up' size={size} src={src}>{gate}</Frame>
  const sym = params?.symbol
  const rows = d.rows.filter((r) => !r.undated && (!sym || r.sym === sym)).slice(0, size === 'L' ? 40 : 6)
  return (
    <Frame title='Coming up' size={size} src={src} meta={meta} asOf={`${d.from} to ${d.to}`}>
      <div className={size === 'L' ? 'py-1' : ''}>
        {rows.length === 0 && <div className='p-3 text-ink-2'>No dated events.</div>}
        {rows.map((r, i) => (
          <div key={i} className='flex gap-3 border-b border-desk-rule/60 px-3 py-1.5 last:border-0'>
            <span className='w-[74px] flex-none font-mono text-[11px] text-ink-2'>{r.date}</span>
            <b className={cn('w-[44px] flex-none', r.held && 'text-sym')}>{r.sym || '–'}</b>
            <span className='min-w-0 flex-1 truncate' title={r.event}>
              {r.event}
            </span>
            {size === 'L' && <span className='flex-none text-[11px] text-ink-3'>{r.kind}</span>}
          </div>
        ))}
      </div>
    </Frame>
  )
}

