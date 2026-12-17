// CAL widgets (DESIGN_DASHBOARD_UI.md §4.2): the desk calendar (`invest calendar`), the policy register
// (`invest policy register|show|dates`), ETF baskets (`invest holders etf`) and the treasury ladder (`invest treasury list`).
// Display only: dates, stages, verdicts and values are shown as the desk gives them.
import { Link } from '@tanstack/react-router'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useVault, useVaultList, type Calendar } from '@/data/api'
import { Frame, Kv, td, th } from '@/widgets/frame'
import type { WidgetProps } from '@/screens/types'
import { millions, pct } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Chip, Empty, NotAvailable, Prose, Sym, groupBy, store, useOr, useStore } from '../news/shared'
import { t } from '@/lib/i18n'

type Row = Calendar['rows'][number] & { tag?: string; play?: string; recheck?: string; watch?: boolean }
type Cal = { from: string; to: string; rows: Row[] }
const EVENTS = 'invest calendar --days 120'
const useEvents = () => useOr<Cal>('cal.events', EVENTS)

function EventRows({ rows, size, empty, showKind }: { rows: Row[]; size: WidgetProps['size']; empty: string; showKind?: boolean }) {
  if (!rows.length) return <Empty>{empty}</Empty>
  return (
    <>
      {rows.slice(0, size === 'L' ? 200 : 6).map((r, i) => (
        <div key={i} className='flex gap-3 border-b border-desk-rule/60 px-3 py-1.5 last:border-0'>
          <span className='w-[74px] flex-none font-mono text-[11px] text-ink-2'>{r.date}</span>
          <span className='w-[44px] flex-none'>
            <Sym s={r.sym} held={r.held} fn='DEAL' />
          </span>
          <span className='min-w-0 flex-1'>
            <div className='truncate' title={r.event}>
              {r.event}
            </div>
            {size === 'L' && r.play && (
              <div className='truncate text-[10.5px] text-ink-3' title={r.play}>
                play: {r.play}
              </div>
            )}
          </span>
          {size === 'L' && showKind && <span className='flex-none text-[11px] text-ink-3'>{r.kind}</span>}
          {size === 'L' && !showKind && (
            <span className='w-[150px] flex-none truncate text-[10.5px] text-ink-3' title={r.source}>
              {r.source}
            </span>
          )}
        </div>
      ))}
    </>
  )
}

// ---- CAL WEEK
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const KIND_TONE: Record<string, string> = {
  earnings: 'text-fn',
  policy: 'text-down',
  macro: 'text-sym',
  game: 'text-sym',
  futures: 'text-up',
  deal: 'text-ink',
  holiday: 'text-ink-3',
}

/** The month grid: the dated rows of `invest calendar` placed on their day (layout only). */
export function CalMonth({ size, params }: WidgetProps) {
  const { d, gate, meta, src } = useEvents()
  const ym = useStore(month)
  if (!d) return <Frame title='Month' size={size} src={src}>{gate}</Frame>
  const base = ym ?? d.from.slice(0, 7)
  const [y, m] = base.split('-').map(Number)
  const first = new Date(Date.UTC(y, m - 1, 1))
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const lead = (first.getUTCDay() + 6) % 7
  const byDay = groupBy(
    d.rows.filter((r) => !r.undated && r.date.startsWith(base)),
    (r) => r.date,
  )
  const map = Object.fromEntries(byDay)
  const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  const shift = (k: number) => {
    const t = new Date(Date.UTC(y, m - 1 + k, 1))
    month.set(t.toISOString().slice(0, 7))
  }
  const per = size === 'L' ? Number(params?.per ?? 3) : 1
  return (
    <Frame
      title='Month'
      size={size}
      src={src}
      meta={meta}
      head={
        <span className='flex items-center gap-1 text-[11px]'>
          <button className='px-1 text-fn' onClick={() => shift(-1)}>
            ‹
          </button>
          <b>{base}</b>
          <button className='px-1 text-fn' onClick={() => shift(1)}>
            ›
          </button>
        </span>
      }
    >
      <div className='grid grid-cols-7 gap-px p-1 text-[10.5px]'>
        {DOW.map((x) => (
          <div key={x} className='px-1 text-ink-3'>
            {x}
          </div>
        ))}
        {cells.map((n, i) => {
          if (!n) return <div key={i} />
          const key = `${base}-${String(n).padStart(2, '0')}`
          const rows = map[key] ?? []
          const today = key === d.from
          return (
            <div key={i} className={cn('min-h-[52px] rounded border border-desk-rule/50 p-1', today && 'border-fn')}>
              <div className={cn('text-[10px]', today ? 'text-fn' : 'text-ink-3')}>{n}</div>
              {rows.slice(0, per).map((r, j) => (
                <div key={j} className={cn('truncate leading-tight', KIND_TONE[r.kind] ?? 'text-ink-2')} title={`${r.sym} · ${r.event}`}>
                  {r.sym !== 'market' ? `${r.sym} ` : ''}
                  {r.event}
                </div>
              ))}
              {rows.length > per && <div className='text-ink-3'>+{rows.length - per}</div>}
            </div>
          )
        })}
      </div>
      <div className='flex flex-wrap gap-2 px-2 pb-2 text-[10.5px]'>
        {Object.entries(KIND_TONE).map(([k, c]) => (
          <span key={k} className={c}>
            ■ {k}
          </span>
        ))}
      </div>
    </Frame>
  )
}
const month = store<string | undefined>(undefined)

type Dated = { date: string; kind: string; tag: string; event: string; symbols?: string[]; event_type?: string; importance?: number; risk?: string }

export function CalTracker({ size }: WidgetProps) {
  const { d, gate, meta, src } = useOr<Dated[]>('cal.policy_dates', 'invest policy dates --days 120')
  if (!d) return <Frame title='Policy tracker' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Policy tracker' size={size} src={src} meta={meta} head={<Chip>{d.length} dated milestones</Chip>}>
      {d.length === 0 && <Empty>No dated policy milestones in the window.</Empty>}
      {d.map((r, i) => (
        <div key={i} className='border-b border-desk-rule/60 px-3 py-1.5 last:border-0'>
          <div className='flex items-center gap-2'>
            <span className='font-mono text-[11px] text-ink-2'>{r.date}</span>
            <Link to='/$area/$fn' params={{ area: 'CAL', fn: 'POL' }} onClick={() => selPolicy.set(r.tag)} className='font-mono text-[11px] text-fn'>
              {r.tag}
            </Link>
            {r.importance !== undefined && <Chip>imp {r.importance}</Chip>}
            {r.risk && <Chip tone='down'>{r.risk}</Chip>}
          </div>
          <div className='truncate text-[11.5px]' title={r.event}>
            {r.event}
          </div>
          {size === 'L' && r.symbols && r.symbols.length > 0 && (
            <div className='flex flex-wrap gap-1 pt-0.5'>
              {r.symbols.map((s) => (
                <Sym key={s} s={s} />
              ))}
            </div>
          )}
        </div>
      ))}
    </Frame>
  )
}

// ---- CAL POL
type Verdict = { date: string; impact: string; on: string; p: number; horizon: string; priced: number; claim: string; check_by?: string }
type Policy = {
  id: string
  title: string
  domain: string
  origin: string
  instrument: string
  importance: number
  direction: string
  stage: string
  date: string
  sectors_up: string[]
  sectors_down: string[]
  symbols_up: string[]
  symbols_down: string[]
  channel: string
  source: string
  note: string
  risk?: string
  next?: { date: string; event: string } | null
  stages: { stage: string; date: string; source: string; note: string }[]
  verdicts: Verdict[]
  grades: { date: string; outcome: string; note: string }[]
  notes?: { date: string; note: string; source?: string }[]
}
type Shift = { domain: string; net_now: number; n_now: number; net_prev: number; n_prev: number; read: string; policies: string[] }
type Reg = { policies: Policy[]; shift: Shift[] }
const REG = 'invest policy register --months 6'
export const selPolicy = store<string | undefined>(undefined)
const dirTone = (d: string) => (d === 'support' ? 'up' : d === 'restrict' ? 'down' : undefined)

export function CalRegister({ size }: WidgetProps) {
  const { d, gate, meta, src } = useOr<Reg>('cal.policies', REG)
  const sel = useStore(selPolicy)
  if (!d) return <Frame title='Policy register' size={size} src={src}>{gate}</Frame>
  const rows = [...d.policies].sort((a, b) => b.importance - a.importance || b.date.localeCompare(a.date))
  return (
    <Frame title='Policy register' size={size} src={src} meta={meta} head={<Chip>{rows.length} policies</Chip>}>
      <table className='w-full table-fixed'>
        <thead>
          <tr>
            <th className={cn(th, 'w-[100px]')}>{t('Id')}</th>
            <th className={cn(th, '!text-left')}>{t('Policy')}</th>
            {size === 'L' && <th className={cn(th, 'w-[110px] !text-left')}>{t('Domain')}</th>}
            <th className={cn(th, 'w-[88px] !text-left')}>{t('Stage')}</th>
            <th className={cn(th, 'w-[64px] !text-left')}>{t('Direction')}</th>
            <th className={cn(th, 'w-[36px]')}>{t('Imp')}</th>
            {size === 'L' && <th className={cn(th, 'w-[84px]')}>{t('Next')}</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr
              key={p.id}
              onClick={() => selPolicy.set(p.id)}
              className={cn('cursor-pointer border-t border-desk-rule/60 hover:bg-desk-chip/50', sel === p.id && 'bg-desk-chip')}
            >
              <td className={cn(td, 'font-mono text-[10.5px] text-fn')}>{p.id}</td>
              <td className={cn(td, '!text-left')}>
                <div className='truncate' title={p.title}>
                  {p.title}
                </div>
              </td>
              {size === 'L' && <td className={cn(td, '!text-left text-[11px] text-ink-2')}>{p.domain}</td>}
              <td className={cn(td, '!text-left text-[11px]')}>{p.stage}</td>
              <td className={cn(td, '!text-left')}>
                <Chip tone={dirTone(p.direction)}>{p.direction}</Chip>
              </td>
              <td className={td}>{p.importance}</td>
              {size === 'L' && <td className={cn(td, 'font-mono text-[10.5px] text-ink-2')}>{p.next?.date ?? '–'}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

export function CalShift({ size }: WidgetProps) {
  const { d, gate, meta, src } = useOr<Reg>('cal.policies', REG)
  if (!d) return <Frame title='Direction of policy' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Direction of policy' size={size} src={src} meta={meta} head={<span className='text-[11px] text-ink-3'>last 6 months vs the 6 before</span>}>
      {d.shift.length === 0 && <Empty>No policies went live in the windows.</Empty>}
      <table className='w-full'>
        {d.shift.length > 0 && (
          <thead>
            <tr>
              <th className={th}>{t('Domain')}</th>
              <th className={th}>{t('Now')}</th>
              <th className={th}>{t('Before')}</th>
              <th className={th}>{t('Read')}</th>
            </tr>
          </thead>
        )}
        <tbody>
          {d.shift.map((s) => (
            <tr key={s.domain} className='border-t border-desk-rule/60'>
              <td className={td}>{s.domain}</td>
              <td className={cn(td, s.net_now > 0 ? 'text-up' : s.net_now < 0 ? 'text-down' : '')}>
                {s.net_now > 0 ? '+' : ''}
                {s.net_now} <span className='text-ink-3'>({s.n_now})</span>
              </td>
              <td className={td}>
                {s.net_prev > 0 ? '+' : ''}
                {s.net_prev} <span className='text-ink-3'>({s.n_prev})</span>
              </td>
              <td className={cn(td, s.read.includes('supportive') ? 'text-up' : s.read.includes('restrictive') ? 'text-down' : 'text-ink-2')}>{s.read}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {size === 'L' && (
        <div className='px-3 py-2 text-[11px] text-ink-3'>
          Net = importance-weighted direction of the policies that went live in each window (support +, restrict −); the count in brackets.
        </div>
      )}
    </Frame>
  )
}

export function CalPolicy({ size, params }: WidgetProps) {
  const picked = useStore(selPolicy)
  const reg = useOr<Reg>('cal.policies', REG)
  const id = params?.id ?? picked ?? reg.d?.policies.slice().sort((a, b) => b.importance - a.importance)[0]?.id
  const cmd = `invest policy show ${id ?? 'ID'}`
  const { d, gate, meta } = useOr<Policy>('cal.policy', cmd, { id }, { enabled: !!id })
  if (!id) return <Frame title='Selected' size={size} src={cmd}>{reg.gate ?? <Empty>Pick a policy.</Empty>}</Frame>
  if (!d) return <Frame title='Selected' size={size} src={cmd}>{gate}</Frame>
  const v = d.verdicts[d.verdicts.length - 1]
  return (
    <Frame title={`Selected · ${d.id}`} size={size} src={cmd} meta={meta} asOf={d.date}>
      <div className='space-y-2 p-3 text-[12px]'>
        <div className='text-[13px] leading-snug font-semibold'>{d.title}</div>
        <div className='flex flex-wrap gap-1'>
          <Chip tone={dirTone(d.direction)}>{d.direction}</Chip>
          <Chip>{d.stage}</Chip>
          <Chip>{d.domain}</Chip>
          <Chip>
            {d.origin} · {d.instrument}
          </Chip>
          <Chip>importance {d.importance}</Chip>
          {d.risk && <Chip tone='down'>{d.risk}</Chip>}
        </div>
        {d.next && <Kv k={`Next ${d.next.date}`} v={<span className='font-normal'>{d.next.event}</span>} />}
        <div className='grid grid-cols-2 gap-2'>
          <div>
            <div className='text-[11px] text-up'>Helps</div>
            <div className='text-[11.5px]'>{d.sectors_up.join(', ') || '–'}</div>
            <div className='flex flex-wrap gap-1'>
              {d.symbols_up.map((s) => (
                <Sym key={s} s={s} />
              ))}
            </div>
          </div>
          <div>
            <div className='text-[11px] text-down'>Hurts</div>
            <div className='text-[11.5px]'>{d.sectors_down.join(', ') || '–'}</div>
            <div className='flex flex-wrap gap-1'>
              {d.symbols_down.map((s) => (
                <Sym key={s} s={s} />
              ))}
            </div>
          </div>
        </div>
        {d.channel && (
          <p className='text-ink-2'>
            <b className='text-ink'>Channel.</b> {d.channel}
          </p>
        )}
        {v ? (
          <div className='rounded border border-desk-rule p-2'>
            <div className='mb-1 flex flex-wrap gap-2 text-[11px]'>
              <b>Desk verdict {v.date}</b>
              <span>impact {v.impact}</span>
              <span>p {pct(v.p, 0, false)}</span>
              <span>priced {pct(v.priced, 0, false)}</span>
              <span>{v.horizon} sessions</span>
              {v.check_by && <span>check by {v.check_by}</span>}
            </div>
            <div className='text-[11px] text-ink-3'>on {v.on}</div>
            <p className='mt-1 text-[11.5px] leading-relaxed text-ink-2'>{v.claim}</p>
          </div>
        ) : (
          <div className='text-[11px] text-ink-3'>No desk verdict yet.</div>
        )}
        {size === 'L' && (
          <div>
            <div className='mb-1 text-[11px] font-semibold text-ink-3 uppercase'>Stages</div>
            {d.stages.map((s, i) => (
              <div key={i} className='border-t border-desk-rule/60 py-1 text-[11.5px]'>
                <span className='font-mono text-[11px] text-ink-2'>{s.date}</span> <b>{s.stage}</b>
                {s.note && <div className='text-ink-2'>{s.note}</div>}
                <div className='truncate text-[10.5px] text-ink-3' title={s.source}>
                  {s.source}
                </div>
              </div>
            ))}
            {d.grades.length > 0 && (
              <div className='pt-1 text-[11.5px]'>
                Graded: {d.grades.map((g) => `${g.date} ${g.outcome}`).join(' · ')}
              </div>
            )}
          </div>
        )}
      </div>
    </Frame>
  )
}

// ---- CAL EARN
export function CalSeason({ size }: WidgetProps) {
  const { d, gate, meta, src } = useEvents()
  if (!d) return <Frame title='Results season' size={size} src={src}>{gate}</Frame>
  const rows = d.rows.filter((r) => r.kind === 'earnings' && !r.undated && r.sym !== 'market')
  return (
    <Frame title='Results season' size={size} src={src} meta={meta} asOf={`${d.from} to ${d.to}`} head={<Chip>{rows.length} expected reports</Chip>}>
      <EventRows rows={rows} size={size} empty='No expected reports in the window.' />
    </Frame>
  )
}

export function CalMyReports({ size }: WidgetProps) {
  const { d, gate, meta, src } = useEvents()
  if (!d) return <Frame title='My holdings report' size={size} src={src}>{gate}</Frame>
  const rows = d.rows.filter((r) => r.held && (r.kind === 'earnings' || /report|results|BCTC/i.test(r.event)))
  const dated = rows.filter((r) => !r.undated)
  const undated = rows.filter((r) => r.undated)
  return (
    <Frame title='My holdings report' size={size} src={src} meta={meta}>
      <EventRows rows={dated} size={size} empty='No dated reports for holdings.' showKind />
      {size === 'L' && undated.length > 0 && (
        <>
          <div className='px-3 pt-2 text-[11px] font-semibold text-ink-3 uppercase'>From the theses (undated)</div>
          {undated.map((r, i) => (
            <div key={i} className='flex gap-3 border-b border-desk-rule/60 px-3 py-1.5 last:border-0'>
              <span className='w-[44px] flex-none'>
                <Sym s={r.sym} held fn='DEAL' />
              </span>
              <span className='min-w-0 flex-1 truncate text-ink-2' title={r.event}>
                {r.event.replace(/^catalyst \(undated, from the thesis\): /, '')}
              </span>
            </div>
          ))}
        </>
      )}
    </Frame>
  )
}

export function CalDeadlines({ size }: WidgetProps) {
  const { d, gate, meta, src } = useEvents()
  if (!d) return <Frame title='Legal deadlines' size={size} src={src}>{gate}</Frame>
  const rows = d.rows.filter((r) => r.kind === 'earnings' && r.sym === 'market')
  return (
    <Frame title='Legal deadlines' size={size} src={src} meta={meta}>
      <EventRows rows={rows} size={size} empty='No filing deadlines in the window.' />
    </Frame>
  )
}

export function CalAboutDates({ size }: WidgetProps) {
  return (
    <Frame title='About the dates' size={size} src='desk/equity/analytics.py events() · catalysts.py'>
      <Prose>
        <p>
          <b>Expected report dates are estimates.</b> For each name the desk takes the median lag between the quarter's end and the
          publication of its last eight reports (the "median lag" on each row) and adds it to the next quarter's end. A company can file
          earlier or later.
        </p>
        <p>
          <b>Legal deadlines</b> (Circular 96/2020): standalone quarterly reports within 20 days of the quarter end, consolidated within
          45 days; Q4 is followed by the audited annual report within 90 days.
        </p>
        <p>
          The filings watch awaits each holding's and thesis name's next BCTC (NEWS MY); when it lands it becomes a P1 research task.
        </p>
      </Prose>
    </Frame>
  )
}

// ---- CAL IDX
const IDX = /index|review|rebalanc|ETF|FTSE|MSCI|MarketVector|STOXX|VN30|VNDiamond|VNFIN|VN100/i

export function CalIndexDates({ size }: WidgetProps) {
  const { d, gate, meta, src } = useEvents()
  if (!d) return <Frame title='Index reviews and passive-flow dates' size={size} src={src}>{gate}</Frame>
  const rows = d.rows.filter((r) => !r.undated && (r.kind === 'game' || ((r.kind === 'macro' || r.sym === 'market') && IDX.test(r.event))))
  return (
    <Frame title='Index reviews and passive-flow dates' size={size} src={src} meta={meta} asOf={`${d.from} to ${d.to}`}>
      <EventRows rows={rows} size={size} empty='No index dates in the window.' />
    </Frame>
  )
}

/** ETF baskets from the vault (knowledge/holders/_Holders.md, written by `invest holders vault`): `invest holders etf`
 * fetches the VN30 list from the web, so it is not a source. Shows the note's "ETFs" section as written. */
const ETF_NOTE = '_Holders.md'
const etfSection = (md: string) => {
  const start = md.search(/^##\s+ETFs/m)
  if (start < 0) return undefined
  const rest = md.slice(start)
  const end = rest.slice(3).search(/^##\s/m)
  return end < 0 ? rest : rest.slice(0, end + 3)
}

export function CalEtf({ size }: WidgetProps) {
  const list = useVaultList('holders')
  const has = list.data?.includes(ETF_NOTE)
  const note = useVault(has ? `holders/${ETF_NOTE}` : undefined)
  const src = `knowledge/holders/${ETF_NOTE}`
  const sec = note.data ? etfSection(note.data) : undefined
  const asOf = note.data?.match(/Updated (\d{4}-\d{2}-\d{2})/)?.[1]
  const missing = (list.isSuccess && !has) || list.isError || (note.isSuccess && !sec)
  return (
    <Frame title='Money tracking each index' size={size} src={src} asOf={asOf} head={<span className='text-[11px] text-ink-3'>estimated: AUM × index weight</span>}>
      {missing ? (
        <NotAvailable why='the ETF estimate fetches the VN30 list from the web.' />
      ) : !sec ? (
        <Empty>Loading {src}…</Empty>
      ) : (
        <div className='p-3 text-[11.5px] [&_a]:text-fn [&_h2]:mb-2 [&_h2]:font-semibold [&_p]:mb-2 [&_p]:text-ink-2 [&_table]:w-full [&_td]:border-t [&_td]:border-desk-rule/60 [&_td]:px-1.5 [&_td]:py-1 [&_th]:px-1.5 [&_th]:py-1 [&_th]:text-left [&_th]:font-medium [&_th]:text-ink-2'>
          <Markdown remarkPlugins={[remarkGfm]}>{sec.replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, '$1')}</Markdown>
        </div>
      )}
    </Frame>
  )
}

export function CalIdxWhy({ size }: WidgetProps) {
  return (
    <Frame title='Why it matters' size={size} src='docs/HOLDERS.md · invest dealhist games'>
      <Prose>
        <p>
          Passive funds must trade on the effective date, whatever the price. On a review the names added get bought and the names removed
          get sold, at the close before the effective day, in size against the name's traded value.
        </p>
        <p>
          The desk's history (<code className='font-mono'>invest dealhist games</code>): the price moves before the change is public and
          fades after it. The index-effect reversal is a trial playbook; the ETF-review and foreign-wave plays are shadow (no buys).
        </p>
        <p>The baskets are estimates (AUM × index weight) unless marked measured or sourced; treat the VND figures as orders of size.</p>
      </Prose>
    </Frame>
  )
}

// ---- CAL EXP
type Treasury = { value: number; liquid: number; rows: { id: number; tier: string; amount: number; rate: number; matures: string | null; value: number; break_cost: number }[] }

export function CalExpiries({ size }: WidgetProps) {
  const ev = useEvents()
  const tr = useOr<Treasury>('cal.treasury', 'invest treasury list')
  const src = `${EVENTS} · invest treasury list`
  if (!ev.d) return <Frame title='Expiries and maturities' size={size} src={src}>{ev.gate}</Frame>
  const rows = ev.d.rows.filter((r) => r.kind === 'futures' || r.kind === 'holiday')
  return (
    <Frame title='Expiries and maturities' size={size} src={src} meta={ev.meta}>
      <div className='px-3 pt-2 text-[11px] font-semibold text-ink-3 uppercase'>VN30F expiries and market holidays</div>
      <EventRows rows={rows} size={size} empty='None in the window.' />
      <div className='px-3 pt-2 text-[11px] font-semibold text-ink-3 uppercase'>Treasury reserves</div>
      {tr.gate}
      {tr.d && tr.d.rows.length === 0 && <Empty>No open reserves.</Empty>}
      {tr.d && tr.d.rows.length > 0 && (
        <table className='w-full'>
          <thead>
            <tr>
              <th className={th}>{t('Matures')}</th>
              <th className={th}>{t('Tier')}</th>
              <th className={th}>{t('Amount')}</th>
              <th className={th}>{t('Rate')}</th>
              <th className={th}>{t('Value')}</th>
              <th className={th}>{t('Break cost')}</th>
            </tr>
          </thead>
          <tbody>
            {[...tr.d.rows]
              .sort((a, b) => (a.matures ?? '9999').localeCompare(b.matures ?? '9999'))
              .map((r) => (
                <tr key={r.id} className='border-t border-desk-rule/60'>
                  <td className={cn(td, 'font-mono text-[11px]')}>{r.matures ?? 'liquid'}</td>
                  <td className={td}>{r.tier}</td>
                  <td className={td}>{millions(r.amount)}</td>
                  <td className={td}>{pct(r.rate, 2, false)}</td>
                  <td className={td}>{millions(r.value, 2)}</td>
                  <td className={td}>{r.break_cost ? `${(r.break_cost / 1e3).toFixed(0)}k ₫` : '–'}</td>
                </tr>
              ))}
          </tbody>
        </table>
      )}
    </Frame>
  )
}

export function CalReprice({ size }: WidgetProps) {
  const { d, gate, meta, src } = useEvents()
  if (!d) return <Frame title='Monthly re-price due' size={size} src={src}>{gate}</Frame>
  const rows = d.rows.filter((r) => r.kind === 'deal' && /re-price/i.test(r.event))
  return (
    <Frame title='Monthly re-price due' size={size} src={src} meta={meta}>
      <EventRows rows={rows} size={size} empty='No re-price due in the window.' />
    </Frame>
  )
}

export function CalReviews({ size }: WidgetProps) {
  const { d, gate, meta, src } = useEvents()
  if (!d) return <Frame title='Thesis review dates' size={size} src={src}>{gate}</Frame>
  const rows = d.rows.filter((r) => r.kind === 'deal' && !/re-price/i.test(r.event))
  return (
    <Frame title='Thesis review dates' size={size} src={src} meta={meta}>
      <EventRows rows={rows} size={size} empty='No thesis reviews in the window.' />
    </Frame>
  )
}

export function CalFutPlan({ size }: WidgetProps) {
  return (
    <Frame title='Futures books: what each rule wants' size={size} src='invest fut plan'>
      <NotAvailable
        why={
          <>
            <code className='font-mono'>invest fut plan</code> marks the books with <code className='font-mono'>futures.daily(live=True)</code>,
            which fetches DNSE 1-minute bars from the web, so it is not a read-only source. Expiries above come from the session calendar.
          </>
        }
      />
    </Frame>
  )
}
