// EQ DES: Profile · Price, 1 year · Key figures · Peers · Who owns it · Flags · Desk view.
import { Link } from '@tanstack/react-router'
import { useBars, useVault } from '@/data/api'
import { PriceChart } from '@/widgets/charts'
import { Frame, Kv, Loading, td, th } from '@/widgets/frame'
import { cn } from '@/lib/utils'
import { bn, cleanMd, Md, NotAvailable, num, pc, sc, section, symOf, useOr, vnd, type Company, type P } from './lib'
import { t } from '@/lib/i18n'

type Opp = {
  symbol: string
  sector: string
  subsector: string
  close: number
  dims: Record<string, number>
  score: number
  good: string[]
  turning: string[]
  metrics: { metric: string; dim: string; label: string; value: number; xs_pct: number; own_pct: number | null; flag: string; turning: boolean }[]
  setup: { state: string; dd12?: number; excess63?: number; excess21?: number }
  setup_action: string | null
  tilt: string
  topdown: string[]
  implied_growth: number | null
  catalysts: string[]
  thesis: { id: string; playbook?: string; ev?: number; excess?: number; p_loss?: number; verdict?: string } | null
}

export function DesProfile({ size, params }: P) {
  const sym = symOf(params)
  const { d, gate, meta, src } = useOr<Company>('eq.des.company', 'invest company', { symbol: sym })
  const hub = useVault(`companies/${sym}/${sym}.md`)
  if (!d) return <Frame title={`Profile · ${sym}`} size={size} src={src}>{gate}</Frame>
  const f = d.fundamentals
  const view = hub.data?.match(/> \[!summary\][^\n]*\n((?:>[^\n]*\n?)+)/)?.[1]?.replace(/^> ?/gm, '')
  return (
    <Frame title={`Profile · ${sym}`} size={size} src={src} meta={meta} asOf={String(f.ratio_period ?? '')}>
      <div className={size === 'L' ? 'px-3 py-2' : ''}>
        <div className='text-[13px] font-semibold'>{d.name}</div>
        <div className='mb-1 text-ink-2'>
          {d.sector} · {String(f.subsector ?? '')} (ICB {String(f.icb4 ?? '')})
        </div>
        <Kv k='Last close' v={vnd(d.price)} />
        <Kv k='Shares' v={`${num(Number(f.shares) / 1e6, 0)}M`} />
        <Kv k='Foreign owned / room' v={`${pc(Number(f.foreign_pct), 1, false)} / ${pc(Number(f.foreign_room), 1, false)}`} />
        <Kv k='Broker target' v={`${vnd(Number(f.broker_target))} ${f.broker_rating ?? ''}`} />
        <Kv k='Last report' v={`${f.last_report ?? '–'} (${f.last_report_date ?? '–'})`} />
        {size === 'L' && view && (
          <div className='mt-2 border-t border-desk-rule pt-2'>
            <div className='text-[11px] text-ink-3'>The desk's view (dossier hub, hand-written)</div>
            <Md text={view} className='md leading-relaxed text-ink-2' />
          </div>
        )}
      </div>
    </Frame>
  )
}

export function DesPrice({ size, params }: P) {
  const sym = symOf(params)
  const b = useBars(sym, 260)
  const src = `/api/bars/${sym} (desk price cache)`
  return (
    <Frame title={`Price, 1 year · ${sym}`} size={size} src={src} meta={b.meta} asOf={b.data?.at(-1)?.time}>
      {b.isLoading ? (
        <Loading what={src} />
      ) : !b.data?.length ? (
        <NotAvailable why={`no cached bars for ${sym}`} />
      ) : (
        <div className={size === 'L' ? 'h-full min-h-[160px] p-1' : 'h-[160px]'}>
          <PriceChart bars={b.data.map((x) => ({ ...x, volume: x.volume ?? undefined }))} line />
        </div>
      )}
    </Frame>
  )
}

export function DesFigures({ size, params }: P) {
  const sym = symOf(params)
  const { d, gate, meta, src } = useOr<Company>('eq.des.company', 'invest company', { symbol: sym })
  if (!d) return <Frame title='Key figures' size={size} src={src}>{gate}</Frame>
  const f = d.fundamentals as Record<string, number>
  const b = d.balance as Record<string, number>
  const rows: [string, string, string?][] = [
    ['PE (5y median)', `${num(f.pe, 1)} (${num(f.pe_median_5y, 1)})`],
    ['PE percentile, 5y', pc(f.pe_pctile_5y, 0, false)],
    ['PB (5y median)', `${num(f.pb, 2)} (${num(f.pb_median_5y, 2)})`],
    ['EV / EBITDA', num(f.evToEbitda, 1)],
    ['ROE / ROA', `${pc(f.roe, 1, false)} / ${pc(f.roa, 1, false)}`],
    ['Net margin', pc(f.afterTaxProfitMargin, 1, false)],
    ['Profit growth TTM / last Q', `${pc(f.np_growth_ttm)} / ${pc(f.np_growth_q)}`, sc(f.np_growth_ttm)],
    ['Revenue growth TTM', pc(f.rev_growth_ttm), sc(f.rev_growth_ttm)],
    ['Dividend yield (est.)', pc(d.events.dividend_yield_est, 1, false)],
    ['Net debt / equity', num(b.net_debt_to_equity, 2)],
    ['FCF yield', pc(b.fcf_yield)],
    ['Traded / day (20d)', bn(d.price_features.adv20_value)],
  ]
  return (
    <Frame title='Key figures' size={size} src={src} meta={meta} asOf={String(d.fundamentals.ratio_period ?? '')}>
      <div className={size === 'L' ? 'px-3 py-2' : ''}>
        {rows.map(([k, v, c]) => (
          <Kv key={k} k={k} v={v} className={c} />
        ))}
      </div>
    </Frame>
  )
}

type Screen = Record<string, { sector: string; subsector: string; close: number; pe: number; pe_pctile_5y: number; roe: number; np_growth_ttm: number; ret_3m: number; adv20_value: number; score: number }>

export function DesPeers({ size, params }: P) {
  const sym = symOf(params)
  const co = useOr<Company>('eq.des.company', 'invest company', { symbol: sym })
  // invest screen --sector matches a substring of the sector name; the first word is enough and fits the param type.
  const sector = co.d?.sector?.split(/[\s&,]+/)[0]
  const { d, gate, meta, src } = useOr<Screen>('eq.val.peers', 'invest screen --sector', { sector }, !!sector)
  const title = `Peers · ${co.d?.sector ?? ''}`
  if (!sector) return <Frame title='Peers' size={size} src='invest screen --sector'>{co.gate ?? <NotAvailable why='no sector in the fundamentals cache' />}</Frame>
  if (!d) return <Frame title={title} size={size} src={src}>{gate}</Frame>
  const rows = Object.entries(d)
  return (
    <Frame title={title} size={size} src={src} meta={meta}>
      <table className='w-full text-[11.5px]'>
        <thead>
          <tr>
            <th className={th}>{t('Name')}</th>
            <th className={th}>{t('Sub')}</th>
            <th className={th}>{t('Last')}</th>
            <th className={th}>PE</th>
            <th className={th}>{t('PE pct 5y')}</th>
            <th className={th}>ROE</th>
            <th className={th}>{t('Profit g.')}</th>
            <th className={th}>{t('3m')}</th>
            <th className={th}>{t('Score')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([s, r]) => (
            <tr key={s} className={cn('border-t border-desk-rule/60', s === sym && 'bg-desk-chip')}>
              <td className={td}>
                <Link to='/EQ/$fn/$sym' params={{ fn: 'DES', sym: s }} className='font-semibold text-sym'>{s}</Link>
              </td>
              <td className={cn(td, 'max-w-[110px] truncate text-ink-2')}>{r.subsector}</td>
              <td className={td}>{vnd(r.close)}</td>
              <td className={td}>{num(r.pe, 1)}</td>
              <td className={td}>{pc(r.pe_pctile_5y, 0, false)}</td>
              <td className={td}>{pc(r.roe, 0, false)}</td>
              <td className={cn(td, sc(r.np_growth_ttm))}>{pc(r.np_growth_ttm, 0)}</td>
              <td className={cn(td, sc(r.ret_3m))}>{pc(r.ret_3m, 0)}</td>
              <td className={td}>{num(r.score, 2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className='px-3 py-1 text-[10.5px] text-ink-3'>Core universe, ranked by the desk's factor score.</div>
    </Frame>
  )
}

export function DesOwners({ size, params }: P) {
  const sym = symOf(params)
  const path = `companies/${sym}/${sym} Holders.md`
  const q = useVault(path)
  const src = `knowledge/${path}`
  const body = q.data ? cleanMd(q.data).replace(/^# .*\n/, '') : undefined
  return (
    <Frame title='Who owns it' size={size} src={src}>
      {q.isLoading ? (
        <Loading what={src} />
      ) : body ? (
        <Md text={body} />
      ) : (
        <NotAvailable why={`no ${sym} Holders note (the live command, invest holders who, fetches the web, so it is not a source here); see EQ OWN`} />
      )}
    </Frame>
  )
}

export function DesFlags({ size, params }: P) {
  const sym = symOf(params)
  const co = useOr<Company>('eq.des.company', 'invest company', { symbol: sym })
  const op = useOr<Opp>('eq.des.opp', 'invest stock --opps', { symbol: sym })
  const flags = (co.d?.balance.flags as string[] | undefined) ?? []
  const o = op.d
  return (
    <Frame title='Flags' size={size} src={`${co.src}, ${op.src}`} meta={op.meta ?? co.meta}>
      <div className={size === 'L' ? 'px-3 py-2' : ''}>
        <div className='mb-1 text-[11px] text-ink-3'>Balance sheet ({String(co.d?.balance.period ?? '…')})</div>
        {co.gate}
        {co.d && (flags.length ? flags.map((x) => <div key={x} className='text-down'>▲ {x}</div>) : <div className='text-ink-2'>no balance-sheet flag</div>)}
        <div className='mt-2 mb-1 text-[11px] text-ink-3'>Opportunity card (slow, ~45 s on a cold cache)</div>
        {op.gate}
        {o && (
          <>
            {o.metrics
              .filter((m) => m.flag)
              .map((m) => (
                <div key={m.metric} className={m.flag === 'GOOD' ? 'text-up' : m.flag === 'BAD' ? 'text-down' : 'text-ink'}>
                  {m.flag} {m.label} {num(m.value, 2)} <span className='text-ink-3'>vs peers {num(m.xs_pct, 2)} · own {m.own_pct == null ? '–' : num(m.own_pct, 2)}</span>
                </div>
              ))}
            {o.turning.length > 0 && <div className='text-up'>turning: {o.turning.join(', ')}</div>}
            <div className='mt-1'>
              setup <b>{o.setup.state}</b>
              {o.setup.dd12 != null && <span className='text-ink-2'> · from 12m high {pc(o.setup.dd12)} · 63s excess {pc(o.setup.excess63)}</span>}
            </div>
            {o.setup_action && <div className='text-ink-2'>{o.setup_action}</div>}
            {o.topdown.map((t) => (
              <div key={t} className={t.includes('UNDERWEIGHT') || t.includes('moving') ? 'text-sym' : 'text-ink-2'}>• {t}</div>
            ))}
          </>
        )}
      </div>
    </Frame>
  )
}

export function DesView({ size, params }: P) {
  const sym = symOf(params)
  const op = useOr<Opp>('eq.des.opp', 'invest stock --opps', { symbol: sym })
  const hub = useVault(`companies/${sym}/${sym}.md`)
  const verdict = section(hub.data, 'Verdict')
  const o = op.d
  return (
    <Frame title='Desk view' size={size} src={op.src} meta={op.meta}>
      <div className={size === 'L' ? 'px-3 py-2' : ''}>
        {op.gate}
        {o && (
          <>
            <Kv k='Opportunity score' v={num(o.score, 2)} />
            <div className='my-1 grid grid-cols-2 gap-x-3 text-[11.5px]'>
              {Object.entries(o.dims).map(([k, v]) => (
                <div key={k} className='flex justify-between'>
                  <span className='text-ink-2'>{k}</span>
                  <b>{num(v, 2)}</b>
                </div>
              ))}
            </div>
            <Kv k='Sector tilt this month' v={o.tilt} className={o.tilt === 'overweight' ? 'text-up' : o.tilt === 'underweight' ? 'text-down' : ''} />
            <Kv k='Price implies profit growth' v={`${pc(o.implied_growth)}/yr, 3y`} className={sc(o.implied_growth)} />
            {o.thesis ? (
              <div className='mt-1 border-t border-desk-rule pt-1'>
                <Link to='/EQ/$fn/$sym' params={{ fn: 'DEAL', sym }} className='font-mono text-fn'>{o.thesis.id}</Link>{' '}
                <span className='text-ink-2'>({o.thesis.playbook})</span>
                <Kv k='EV / over cash' v={`${pc(o.thesis.ev)} / ${pc(o.thesis.excess)}`} className={sc(o.thesis.excess)} />
                <Kv k='P(loss)' v={pc(o.thesis.p_loss, 0, false)} />
                {o.thesis.verdict && <div className='text-[11.5px] text-ink-2'>{o.thesis.verdict}</div>}
              </div>
            ) : (
              <div className='mt-1 text-ink-2'>No thesis: no thesis, no buy.</div>
            )}
            {o.catalysts.length > 0 && (
              <div className='mt-1 border-t border-desk-rule pt-1 text-[11.5px]'>
                <div className='text-[11px] text-ink-3'>Catalysts, 45 days</div>
                {o.catalysts.map((c) => (
                  <div key={c} className='text-ink-2'>• {c}</div>
                ))}
              </div>
            )}
          </>
        )}
        {size === 'L' && verdict && (
          <div className='mt-1 border-t border-desk-rule pt-1'>
            <div className='text-[11px] text-ink-3'>Verdict (dossier hub)</div>
            <Md text={verdict} className='md leading-relaxed text-ink-2' />
          </div>
        )}
      </div>
    </Frame>
  )
}
