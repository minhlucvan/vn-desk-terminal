// EQ DEAL: one deal from thesis to close. The thesis (`invest thesis show ID`), its life (`invest deals card ID`,
// read without --write), the price with the thesis levels, the dossier log and the fundamentals it was priced on.
// The thesis id comes from `invest deals watch` (active deals). PAPER ONLY: no order control here.
import { useMemo } from 'react'
import { useBars, useSource } from '@/data/api'
import { C, PriceChart, type Level, type Marker } from '@/widgets/charts'
import { Frame, Kv, td, th } from '@/widgets/frame'
import type { WidgetProps } from '@/screens/types'
import { pct, price, signClass } from '@/lib/format'
import { cn } from '@/lib/utils'
import { gate, Md, NA, num, pick, sections, symOf, useNote, useThesisId } from './common'
import { t as tr } from '@/lib/i18n'
import { DealLinks } from '@/areas/wl/deal'

type EvRow = { name: string; p: number; target: number; return: number; note?: string }
type Ev = {
  price: number
  ev_return: number
  excess_vs_cash: number
  p_loss: number
  downside: number
  upside: number
  reward_risk: number
  kelly: number
  verdict: string
  rows: EvRow[]
}
type At = {
  price: number
  ev: Ev
  market_implied?: Record<string, number | null>
  last_report?: string
  return_split?: Record<string, unknown>
}
export type Thesis = {
  id: string
  symbol: string
  status: string
  version: number
  tier?: string
  playbook?: string
  opened?: string
  written_at?: string
  review_by?: string
  horizon_years?: number
  narrative?: string
  crowd?: string
  variant?: string
  catalysts?: string[]
  catalyst_map?: { date: string; event: string; pillar?: string; basis?: string; confirms?: string; kills?: string; impact?: number; p?: number; playbook?: string }[]
  pillars?: { name: string; claim: string; kpi?: string; kill?: string; status?: string; status_note?: string }[]
  entry?: { zone?: [number, number]; plan?: string }
  exit?: { trim_at?: number; fair_value?: number; plan?: string }
  review_line?: number
  kill?: string[]
  drivers?: { name: string; low: number; high: number; unit?: string; source?: string }[]
  context?: { stamped?: string; [k: string]: unknown }
  amend_reason?: string
  at_open: At
  at_amend?: At
}

function useDeal(sym: string) {
  const { id, row, q } = useThesisId(sym)
  const t = useSource<Thesis>('eq.deal2.thesis', { id }, { enabled: !!id })
  return { id, row, watch: q, t, at: t.data ? (t.data.at_amend ?? t.data.at_open) : undefined }
}

function NoThesis({ sym }: { sym: string }) {
  return <div className='p-3 text-ink-2'>No active thesis for {sym}. No thesis, no buy.</div>
}

export function DealChart({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const bars = useBars(sym, 260)
  const { t, id } = useDeal(sym)
  const card = useSource<{ card: string }>('eq.deal2.card', { id }, { enabled: !!id })
  const d = t.data
  const levels = useMemo<Level[]>(() => {
    if (!d) return []
    const out: Level[] = []
    if (d.entry?.zone) {
      out.push({ price: d.entry.zone[0], label: 'zone low', color: C.fn })
      out.push({ price: d.entry.zone[1], label: 'zone high', color: C.fn })
    }
    if (d.exit?.trim_at) out.push({ price: d.exit.trim_at, label: 'trim', color: C.up })
    if (d.exit?.fair_value) out.push({ price: d.exit.fair_value, label: 'fair value', color: C.up, dashed: false })
    if (d.review_line) out.push({ price: d.review_line, label: 'review line', color: C.down, dashed: false })
    return out
  }, [d])
  const markers = useMemo<Marker[]>(() => {
    const fills = (card.data?.card ?? '').split('\n').filter((l) => /^\| \d{4}-\d{2}-\d{2} \| (buy|sell) /.test(l))
    return fills.map((l) => {
      const [, day, side, qty, px] = l.split('|').map((x) => x.trim())
      return { time: day, label: `${side} ${qty} @ ${px}`, color: side === 'buy' ? C.up : C.down, position: side === 'buy' ? 'below' : 'above', shape: side === 'buy' ? 'arrowUp' : 'arrowDown' } as Marker
    })
  }, [card.data])
  const g = gate(bars, `${sym} daily bars`)
  return (
    <Frame title={`${sym} · price and thesis levels`} size={size} src={`daily bars, ${id ? `invest thesis show ${id}` : 'no thesis'}`} meta={bars.meta}>
      {g ?? (bars.data?.length ? <PriceChart bars={bars.data.map((b) => ({ ...b, volume: b.volume ?? undefined }))} levels={levels} markers={markers} /> : <NA why={`no price cache for ${sym}`} />)}
    </Frame>
  )
}

export function DealThesis({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const { id, row, watch, t, at } = useDeal(sym)
  const g = gate(watch, 'invest deals watch') ?? (id ? gate(t, `invest thesis show ${id}`) : null)
  const d = t.data
  const src = id ? `invest thesis show ${id}` : 'invest deals watch'
  if (g || !id || !d || !at)
    return (
      <Frame title='Thesis' size={size} src={src} meta={t.meta}>
        {g ?? <NoThesis sym={sym} />}
        <div className='mt-2 text-[11px]'><DealLinks sym={sym} /></div>
      </Frame>
    )
  const ev = at.ev
  if (size === 'M')
    return (
      <Frame title={`Thesis · ${sym}`} size={size} src={src} meta={t.meta}>
        <Kv k='EV (1y)' v={pct(ev.ev_return)} className={signClass(ev.ev_return)} />
        <Kv k='Over cash' v={pct(ev.excess_vs_cash)} className={signClass(ev.excess_vs_cash)} />
        <Kv k='Probability of a loss' v={pct(ev.p_loss, 0, false)} />
        <Kv k='Entry zone' v={d.entry?.zone ? `${price(d.entry.zone[0])}–${price(d.entry.zone[1])}` : '–'} />
        <Kv k='Review line' v={d.review_line ? price(d.review_line) : '–'} />
      </Frame>
    )
  return (
    <Frame
      title={`Thesis ${d.id}`}
      size={size}
      src={src}
      meta={t.meta}
      asOf={`v${d.version} · ${String(d.written_at ?? '').slice(0, 10)}`}
      head={
        <span className='flex gap-1 text-[11px]'>
          <span className='rounded bg-desk-chip px-1.5'>{d.status}</span>
          {row && <span className='rounded bg-desk-chip px-1.5'>watch {row.status}</span>}
          {d.playbook && <span className='rounded bg-desk-chip px-1.5 text-fn'>{d.playbook}</span>}
          <DealLinks sym={sym} />
        </span>
      }
    >
      <div className='px-3 py-2 text-[12px]'>
        <div className='grid grid-cols-2 gap-x-6'>
          <div>
            <Kv k='EV (1y)' v={pct(ev.ev_return)} className={signClass(ev.ev_return)} />
            <Kv k='Over cash' v={pct(ev.excess_vs_cash)} className={signClass(ev.excess_vs_cash)} />
            <Kv k='Probability of a loss' v={pct(ev.p_loss, 0, false)} />
            <Kv k='Worst / best scenario' v={`${pct(ev.downside, 0)} / ${pct(ev.upside, 0)}`} />
            <Kv k='Reward / risk' v={num(ev.reward_risk, 2)} />
          </div>
          <div>
            <Kv k='Priced at' v={price(at.price)} />
            <Kv k='Entry zone' v={d.entry?.zone ? `${price(d.entry.zone[0])}–${price(d.entry.zone[1])}` : '–'} />
            <Kv k='Trim / fair value' v={`${d.exit?.trim_at ? price(d.exit.trim_at) : '–'} / ${d.exit?.fair_value ? price(d.exit.fair_value) : '–'}`} />
            <Kv k='Review line' v={d.review_line ? price(d.review_line) : '–'} className='text-down' />
            <Kv k='Review by' v={d.review_by ?? '–'} />
          </div>
        </div>
        <div className='mt-1 text-[11.5px] text-sym'>{ev.verdict}</div>
        <table className='mt-2 w-full text-[11.5px]'>
          <thead>
            <tr className='border-b border-desk-rule'>
              <th className={th}>{tr('scenario')}</th>
              <th className={th}>{tr('p')}</th>
              <th className={th}>{tr('target')}</th>
              <th className={th}>{tr('return')}</th>
              <th className={cn(th, 'text-left')}>{tr('why')}</th>
            </tr>
          </thead>
          <tbody>
            {ev.rows.map((r) => (
              <tr key={r.name} className='border-b border-desk-rule/50 align-top'>
                <td className={td}>{r.name}</td>
                <td className={td}>{pct(r.p, 0, false)}</td>
                <td className={td}>{price(r.target)}</td>
                <td className={cn(td, signClass(r.return))}>{pct(r.return, 0)}</td>
                <td className={cn(td, 'text-left text-[11px] text-ink-2')}>{r.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Block title='Narrative' text={d.narrative} />
        <Block title='The crowd' text={d.crowd} />
        <Block title='Variant view' text={d.variant} />
        {d.pillars?.length ? (
          <div className='mt-2'>
            <div className='text-[11px] font-semibold text-ink-2'>Pillars</div>
            {d.pillars.map((p) => (
              <div key={p.name} className='py-0.5 text-[11.5px]'>
                <b>{p.name}</b>{' '}
                <span className={p.status === 'broken' ? 'text-down' : p.status === 'at_risk' ? 'text-sym' : 'text-up'}>{p.status ?? ''}</span> — {p.claim}
                {p.kill && <span className='text-ink-3'> · kill: {p.kill}</span>}
              </div>
            ))}
          </div>
        ) : null}
        {d.kill?.length ? (
          <div className='mt-2'>
            <div className='text-[11px] font-semibold text-ink-2'>Kill conditions (force a written decision, not a sale)</div>
            <ul className='list-disc pl-4 text-[11.5px]'>
              {d.kill.map((k) => (
                <li key={k}>{k}</li>
              ))}
            </ul>
          </div>
        ) : null}
        <Block title='Entry plan' text={d.entry?.plan} />
        <Block title='Exit plan' text={d.exit?.plan} />
        <Block title={`Last re-price (v${d.version})`} text={d.amend_reason} />
      </div>
    </Frame>
  )
}

function Block({ title, text }: { title: string; text?: string }) {
  if (!text) return null
  return (
    <div className='mt-2'>
      <div className='text-[11px] font-semibold text-ink-2'>{title}</div>
      <div className='text-[11.5px] leading-relaxed'>{text}</div>
    </div>
  )
}

export function DealCatalysts({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const { id, watch, t } = useDeal(sym)
  const g = gate(watch, 'invest deals watch') ?? (id ? gate(t, `invest thesis show ${id}`) : null)
  const d = t.data
  return (
    <Frame title='Catalysts' size={size} src={id ? `invest thesis show ${id}` : 'invest deals watch'} meta={t.meta}>
      {g ??
        (!id || !d ? (
          <NoThesis sym={sym} />
        ) : d.catalyst_map?.length ? (
          <table className='w-full text-[11.5px]'>
            <thead>
              <tr className='border-b border-desk-rule'>
                <th className={th}>{tr('date')}</th>
                <th className={th}>{tr('event')}</th>
                <th className={th}>{tr('pillar')}</th>
                <th className={th}>{tr('p')}</th>
                <th className={th}>{tr('move')}</th>
                <th className={cn(th, 'text-left')}>{tr('confirms / kills')}</th>
              </tr>
            </thead>
            <tbody>
              {d.catalyst_map.map((c) => (
                <tr key={c.date + c.event} className='border-b border-desk-rule/50 align-top' title={c.basis}>
                  <td className={cn(td, 'font-mono')}>{c.date}</td>
                  <td className={td}>{c.event}</td>
                  <td className={cn(td, 'text-ink-2')}>{c.pillar ?? '–'}</td>
                  <td className={td}>{c.p !== undefined ? pct(c.p, 0, false) : '–'}</td>
                  <td className={td}>{c.impact !== undefined ? pct(c.impact, 0) : '–'}</td>
                  <td className={cn(td, 'text-left text-[11px]')}>
                    <span className='text-up'>{c.confirms}</span>
                    {c.kills && <span className='text-down'> / {c.kills}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : d.catalysts?.length ? (
          <ul className='list-disc px-3 py-2 pl-7 text-[12px]'>
            {d.catalysts.map((c) => (
              <li key={c} className='py-0.5'>
                {c}
              </li>
            ))}
          </ul>
        ) : (
          <NA why={`thesis ${id} lists no catalysts`} />
        ))}
    </Frame>
  )
}

export function DealDossier({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const { id, watch } = useDeal(sym)
  const card = useSource<{ card: string }>('eq.deal2.card', { id }, { enabled: !!id })
  const g = gate(watch, 'invest deals watch') ?? (id ? gate(card, `invest deals card ${id}`) : null)
  return (
    <Frame title='Deal card' size={size} src={id ? `invest deals card ${id}` : 'invest deals watch'} meta={card.meta}>
      {g ?? (!id || !card.data ? <NoThesis sym={sym} /> : <Md text={card.data.card.replace(/^# .*\n/, '').replace(/^Narrative: .*\n/m, '')} fn='DEAL' />)}
    </Frame>
  )
}

export function DealLog({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const q = useNote(sym, 'Log')
  const g = gate(q, `${sym} Log`)
  const lines = q.data ? (pick(sections(q.data), 'Log')?.body ?? '').split('\n').filter((l) => l.startsWith('- ')) : []
  return (
    <Frame title='Notes and log' size={size} src={`vault: ${sym} Log`} head={<span className='text-[11px] text-ink-3'>newest first</span>}>
      {q.error ? <NA why={`no Log page in the ${sym} dossier`} /> : g ?? (lines.length ? <Md text={[...lines].reverse().join('\n')} fn='DEAL' /> : <NA why='the log is empty' />)}
    </Frame>
  )
}

const IMPLIED: [string, string, 'pct' | 'x' | 'vnd' | 'raw'][] = [
  ['eps_ttm', 'EPS, trailing 12 months', 'vnd'],
  ['pe_now', 'P/E now', 'x'],
  ['exit_pe_5y_median', 'Exit P/E (5-year median)', 'x'],
  ['implied_eps_cagr_3y', 'EPS growth the price implies (3y/yr)', 'pct'],
  ['trailing_np_growth', 'Trailing profit growth', 'pct'],
  ['broker_target', 'Broker target', 'vnd'],
]

export function DealFundamentals({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const { id, at } = useDeal(sym)
  const fin = useNote(sym, 'Financials')
  const mi = at?.market_implied
  const reading = fin.data ? pick(sections(fin.data), 'Reading the accounts') : undefined
  const fmt = (v: number | null | undefined, k: string) =>
    v === null || v === undefined ? '–' : k === 'pct' ? pct(v) : k === 'x' ? `${v.toFixed(1)}x` : k === 'vnd' ? v.toLocaleString('en-US', { maximumFractionDigits: 0 }) : num(v)
  return (
    <Frame title='Fundamentals' size={size} src={`${id ? `invest thesis show ${id}` : ''}${id ? ', ' : ''}vault: ${sym} Financials`} asOf={at?.last_report ? `last report ${at.last_report}` : undefined}>
      {mi ? (
        <div className='px-3 py-2 text-[12px]'>
          <div className='pb-1 text-[11px] text-ink-2'>What the price implies (at the last re-price)</div>
          {IMPLIED.filter(([k]) => k in mi).map(([k, label, f]) => (
            <Kv key={k} k={label} v={fmt(mi[k], f)} className={f === 'pct' ? signClass(mi[k] ?? 0) : undefined} />
          ))}
        </div>
      ) : (
        !id && <div className='px-3 pt-2 text-[11.5px] text-ink-3'>No thesis: no priced-in reading.</div>
      )}
      {fin.isLoading ? gate(fin, `${sym} Financials`) : reading?.body ? <Md text={'**Reading the accounts**\n\n' + reading.body} fn='DEAL' /> : <NA why={`no reading in the ${sym} Financials page`} />}
    </Frame>
  )
}
