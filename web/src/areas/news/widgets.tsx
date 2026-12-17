// NEWS widgets (DESIGN_DASHBOARD_UI.md §4.2). The feed is journal/equity/disclosures.jsonl, read through
// `invest disclosures list|rank|show|registry`. Display only: the rank, score and priority come from the desk.
import { useMemo } from 'react'
import { Link } from '@tanstack/react-router'
import { type Book, type Deals } from '@/data/api'
import { Frame, Kv, td, th } from '@/widgets/frame'
import type { WidgetProps } from '@/screens/types'
import { pct } from '@/lib/format'
import { cn } from '@/lib/utils'
import {
  Chip,
  Empty,
  FeedLine,
  NotAvailable,
  Prose,
  Sym,
  groupBy,
  kindOf,
  selCompany,
  selItem,
  sevTone,
  store,
  useOr,
  useStore,
  type FeedItem,
  type Ranked,
  type Registry,
} from './shared'
import { t } from '@/lib/i18n'

const LIST = 'invest disclosures list --top 300'
const RANK = 'invest disclosures rank --top 200'

// ---- filter (shared by news.filter and news.feed)
type Filter = { kind: 'all' | 'filing' | 'news' | 'market'; type: string; source: string; q: string }
const filter = store<Filter>({ kind: 'all', type: '', source: '', q: '' })
const applyFilter = (rows: FeedItem[], f: Filter) => {
  const q = f.q.trim().toLowerCase()
  return rows.filter(
    (r) =>
      (f.kind === 'all' || kindOf(r) === f.kind) &&
      (!f.type || r.type === f.type) &&
      (!f.source || (r.sources ?? [r.source]).includes(f.source)) &&
      (!q || r.symbol.toLowerCase() === q || r.title.toLowerCase().includes(q)),
  )
}

function Seg<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className='flex flex-wrap gap-1'>
      {options.map(([v, label]) => (
        <button
          key={v || 'all'}
          onClick={() => onChange(v)}
          className={cn('rounded px-1.5 py-[1px] text-[11px]', value === v ? 'bg-desk-chip text-fn' : 'text-ink-2 hover:text-ink')}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

export function NewsFilter({ size }: WidgetProps) {
  const { d, gate, meta, src } = useOr<FeedItem[]>('news.list', LIST)
  const f = useStore(filter)
  const set = (p: Partial<Filter>) => filter.set({ ...f, ...p })
  if (!d) return <Frame title='Filter' size={size} src={src}>{gate}</Frame>
  const types = groupBy(d, (r) => r.type).map(([t, rs]) => [t, rs.length] as const)
  const sources = groupBy(d.flatMap((r) => r.sources ?? [r.source]), (s) => s).map(([s, rs]) => [s, rs.length] as const)
  const shown = applyFilter(d, f).length
  return (
    <Frame title='Filter' size={size} src={src} meta={meta}>
      <div className='space-y-3 p-3 text-[12px]'>
        <input
          value={f.q}
          onChange={(e) => set({ q: e.target.value })}
          placeholder='symbol or words in the title'
          className='w-full rounded border border-desk-rule bg-transparent px-2 py-1 text-[12px] outline-none focus:border-fn'
        />
        <div>
          <div className='mb-1 text-[11px] text-ink-3'>Kind</div>
          <Seg
            value={f.kind}
            onChange={(kind) => set({ kind })}
            options={[['all', 'All'], ['filing', 'Filings'], ['news', 'Company news'], ['market', 'Market and macro']]}
          />
        </div>
        <div>
          <div className='mb-1 text-[11px] text-ink-3'>Type (open items)</div>
          <Seg value={f.type} onChange={(type) => set({ type })} options={[['', 'any'], ...types.map(([t, n]) => [t, `${t} ${n}`] as [string, string])]} />
        </div>
        <div>
          <div className='mb-1 text-[11px] text-ink-3'>Source</div>
          <Seg value={f.source} onChange={(source) => set({ source })} options={[['', 'any'], ...sources.map(([s, n]) => [s, `${s} ${n}`] as [string, string])]} />
        </div>
        <div className='text-[11px] text-ink-3'>
          {shown} of {d.length} open items shown.{' '}
          <button className='text-fn' onClick={() => filter.set({ kind: 'all', type: '', source: '', q: '' })}>
            clear
          </button>
        </div>
      </div>
    </Frame>
  )
}

export function NewsFeed({ size }: WidgetProps) {
  const { d, gate, meta, src } = useOr<FeedItem[]>('news.list', LIST)
  const f = useStore(filter)
  const sel = useStore(selItem)
  if (!d) return <Frame title='Feed' size={size} src={src}>{gate}</Frame>
  const rows = applyFilter(d, f).slice(0, size === 'L' ? 300 : 8)
  return (
    <Frame title='Feed' size={size} src={src} meta={meta} head={<Chip>{rows.length} open</Chip>}>
      {rows.length === 0 && <Empty>No open items match.</Empty>}
      {rows.map((r) => (
        <FeedLine
          key={r.id}
          it={r}
          active={r.id === sel}
          onPick={() => selItem.set(r.id)}
          extra={size === 'L' && <span className='flex-none text-[10.5px] text-ink-3'>{(r.sources ?? [r.source]).join('+')}</span>}
        />
      ))}
    </Frame>
  )
}

/** The selected item (or params.id). */
export function NewsItem({ size, params }: WidgetProps) {
  const picked = useStore(selItem)
  const id = params?.id ?? picked
  const { d, gate, meta } = useOr<FeedItem>('news.item', `invest disclosures show ${id ?? 'ID'}`, { id }, { enabled: !!id })
  const src = `invest disclosures show ${id ?? 'ID'}`
  if (!id)
    return (
      <Frame title='Selected' size={size} src={src}>
        <Empty>Pick an item in the feed.</Empty>
      </Frame>
    )
  if (!d) return <Frame title='Selected' size={size} src={src}>{gate}</Frame>
  const link = d.doc_url || d.url
  return (
    <Frame title='Selected' size={size} src={src} meta={meta} asOf={d.date}>
      <div className='space-y-2 p-3 text-[12px]'>
        <div className='text-[13px] leading-snug font-semibold'>{d.title}</div>
        <div className='flex flex-wrap gap-1'>
          <Sym s={d.symbol} />
          <Chip tone={sevTone(d.severity)}>
            {d.type} · sev {d.severity.toFixed(2)}
          </Chip>
          {(d.flags ?? []).map((x) => (
            <Chip key={x} tone='down'>
              {x}
            </Chip>
          ))}
          {d.topic && <Chip tone='fn'>{d.topic}</Chip>}
          <Chip>{d.status ?? 'open'}</Chip>
        </div>
        {d.summary && <p className='leading-relaxed text-ink-2'>{d.summary}</p>}
        <div>
          <Kv k='Id' v={<span className='font-mono text-[11px]'>{d.id}</span>} />
          <Kv k='Date' v={`${d.date}${d.dated_by ? ` (${d.dated_by})` : ''}`} />
          <Kv k='Sources' v={(d.sources ?? [d.source]).join(', ')} />
          {d.doc_kind && <Kv k='Document' v={d.doc_kind} />}
          {d.period && <Kv k='Period' v={d.period} />}
          {d.via && <Kv k='Routed via' v={d.via} />}
          {d.symbols && d.symbols.length > 0 && <Kv k='Names in it' v={d.symbols.join(' ')} />}
          {d.note && <Kv k='Desk note' v={d.note} />}
        </div>
        {link && (
          <a href={link} target='_blank' rel='noreferrer' className='block truncate text-fn hover:underline' title={link}>
            Open the source ↗
          </a>
        )}
        {d.symbol !== 'MKT' && (
          <div className='text-[11px] text-ink-3'>
            Company:{' '}
            <Link to='/EQ/$fn/$sym' params={{ fn: 'CN', sym: d.symbol }} className='text-fn'>
              {d.symbol} CN
            </Link>{' '}
            ·{' '}
            <Link to='/EQ/$fn/$sym' params={{ fn: 'FIL', sym: d.symbol }} className='text-fn'>
              {d.symbol} FIL
            </Link>
          </div>
        )}
      </div>
    </Frame>
  )
}

/** Market and macro headlines grouped by the feed's topic tag (the desk's topic_of). */
export function NewsTopics({ size }: WidgetProps) {
  const { d, gate, meta, src } = useOr<FeedItem[]>('news.list', LIST)
  if (!d) return <Frame title='What the headlines are about' size={size} src={src}>{gate}</Frame>
  const mkt = d.filter((r) => r.symbol === 'MKT')
  const groups = groupBy(mkt, (r) => r.topic || 'untagged').sort((a, b) => b[1].length - a[1].length)
  return (
    <Frame title='What the headlines are about' size={size} src={src} meta={meta} head={<Chip>{mkt.length} open market items</Chip>}>
      {groups.length === 0 && <Empty>No open market headlines.</Empty>}
      {groups.map(([topic, rows]) => (
        <div key={topic} className='border-b border-desk-rule/60 px-3 py-2 last:border-0'>
          <div className='mb-1 flex items-center gap-2'>
            <b className='text-fn'>{topic}</b>
            <span className='text-[11px] text-ink-3'>{rows.length} headlines</span>
          </div>
          {rows.slice(0, size === 'L' ? 3 : 1).map((r) => (
            <div key={r.id} className='flex cursor-pointer gap-2 truncate text-[11.5px] text-ink-2 hover:text-ink' onClick={() => selItem.set(r.id)} title={r.title}>
              <span className='font-mono text-[10.5px] text-ink-3'>{r.date.slice(5)}</span>
              <span className='truncate'>{r.title}</span>
            </div>
          ))}
        </div>
      ))}
    </Frame>
  )
}

/** Market and macro headlines (the feed's MKT rows). */
export function NewsMacro({ size }: WidgetProps) {
  const { d, gate, meta, src } = useOr<FeedItem[]>('news.list', LIST)
  const sel = useStore(selItem)
  if (!d) return <Frame title='Market and macro headlines' size={size} src={src}>{gate}</Frame>
  const rows = d.filter((r) => r.symbol === 'MKT')
  return (
    <Frame title='Market and macro headlines' size={size} src={src} meta={meta} head={<Chip>{rows.length}</Chip>}>
      {rows.length === 0 && <Empty>No open market headlines.</Empty>}
      {rows.slice(0, size === 'L' ? 200 : 8).map((r) => (
        <FeedLine
          key={r.id}
          it={r}
          active={r.id === sel}
          onPick={() => selItem.set(r.id)}
          extra={r.topic && <Chip tone='fn'>{r.topic}</Chip>}
        />
      ))}
    </Frame>
  )
}

// ---- NEWS MY
type Health = { status: string; checks: { check: string; status: string; value: unknown; note: string }[] }

function useMine() {
  const b = useOr<Book>('book', 'invest book')
  const w = useOr<Deals>('deals', 'invest deals watch')
  const syms = useMemo(() => {
    const m = new Map<string, { held: boolean; weight?: number; thesis?: string; status?: string; review?: string[] }>()
    for (const p of b.d?.positions ?? []) m.set(p.symbol, { held: true, weight: p.weight })
    for (const r of w.d?.rows ?? []) m.set(r.symbol, { ...(m.get(r.symbol) ?? { held: r.held }), thesis: r.thesis, status: r.status, review: r.review })
    return m
  }, [b.d, w.d])
  return { b, w, syms }
}

export function NewsMyNames({ size }: WidgetProps) {
  const { b, w, syms } = useMine()
  const r = useOr<Ranked[]>('news.rank', RANK)
  const src = 'invest book · invest deals watch · invest disclosures rank'
  if (!b.d || !w.d) return <Frame title='My names' size={size} src={src}>{b.gate ?? w.gate}</Frame>
  const items = groupBy(r.d ?? [], (x) => x.symbol)
  const n = Object.fromEntries(items.map(([s, rs]) => [s, rs]))
  const rows = [...syms.entries()].sort((a, b2) => Number(b2[1].held) - Number(a[1].held) || a[0].localeCompare(b2[0]))
  return (
    <Frame title='My names' size={size} src={src} meta={w.meta} asOf={b.d.as_of}>
      <table className='w-full'>
        <thead>
          <tr>
            <th className={th}>{t('Name')}</th>
            <th className={th}>{t('Weight')}</th>
            <th className={th}>{t('Deal')}</th>
            <th className={th}>{t('Items 14d')}</th>
            <th className={th}>{t('Top')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([s, x]) => {
            const its = n[s] ?? []
            const top = its.reduce((m, i) => (i.p < m ? i.p : m), 9)
            return (
              <tr key={s} className='border-t border-desk-rule/60'>
                <td className={td}>
                  <Sym s={s} held={x.held} />
                  {x.held && <span className='ml-1 text-[10px] text-ink-3'>held</span>}
                </td>
                <td className={td}>{x.weight !== undefined ? pct(x.weight, 1, false) : '–'}</td>
                <td className={cn(td, 'text-[11px]', x.status === 'REVIEW' ? 'text-down' : 'text-ink-2')}>{x.status ?? '–'}</td>
                <td className={td}>{its.length || '–'}</td>
                <td className={td}>{its.length ? <Chip tone={top === 1 ? 'down' : top === 2 ? 'sym' : undefined}>P{top}</Chip> : '–'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </Frame>
  )
}

const fmtVal = (v: unknown): string =>
  v === null || v === undefined
    ? ''
    : Array.isArray(v)
      ? v.length
        ? v.map((x) => (typeof x === 'object' ? JSON.stringify(x) : String(x))).join('; ')
        : 'none'
      : typeof v === 'object'
        ? JSON.stringify(v)
        : String(v)

export function NewsAlerts({ size }: WidgetProps) {
  const { d, gate, meta, src } = useOr<Health>('health', 'invest health')
  if (!d) return <Frame title='Alerts on my book' size={size} src={src}>{gate}</Frame>
  const rank = (s: string) => (s === 'OK' ? 2 : s === 'WATCH' ? 1 : 0)
  const rows = [...d.checks].sort((a, b) => rank(a.status) - rank(b.status))
  return (
    <Frame title='Alerts on my book' size={size} src={src} meta={meta} head={<Chip tone={d.status === 'OK' ? 'up' : 'down'}>{d.status}</Chip>}>
      {rows.map((c, i) => (
        <div key={i} className='border-b border-desk-rule/60 px-3 py-[5px] last:border-0'>
          <div className='flex items-center gap-2'>
            <span className={cn('w-[52px] flex-none text-[11px] font-semibold', c.status === 'OK' ? 'text-up' : 'text-down')}>{c.status}</span>
            <span className='min-w-0 flex-1 truncate'>{c.check}</span>
          </div>
          {c.status !== 'OK' && (
            <div className='pl-[60px] text-[11px] text-ink-2'>
              {fmtVal(c.value)}
              {c.note && <span className='text-ink-3'> · {c.note}</span>}
            </div>
          )}
        </div>
      ))}
    </Frame>
  )
}

export function NewsMyFeed({ size }: WidgetProps) {
  const { syms } = useMine()
  const { d, gate, meta, src } = useOr<Ranked[]>('news.rank', RANK)
  const sel = useStore(selItem)
  if (!d) return <Frame title='News and filings on my names' size={size} src={src}>{gate}</Frame>
  const rows = d.filter((r) => r.held || syms.has(r.symbol))
  return (
    <Frame title='News and filings on my names' size={size} src={src} meta={meta} head={<Chip>{rows.length} in 14 days</Chip>}>
      {rows.length === 0 && <Empty>No open items on holdings or deals in the last 14 days.</Empty>}
      {rows.map((r) => (
        <FeedLine
          key={r.id}
          it={r}
          active={r.id === sel}
          onPick={() => selItem.set(r.id)}
          extra={<Chip tone={r.p === 1 ? 'down' : r.p === 2 ? 'sym' : undefined}>P{r.p}</Chip>}
        />
      ))}
    </Frame>
  )
}

export function NewsAwaited({ size }: WidgetProps) {
  const { d, gate, meta, src } = useOr<Registry>('news.registry', 'invest disclosures registry')
  if (!d) return <Frame title='What the desk is waiting for' size={size} src={src}>{gate}</Frame>
  const auto = d.auto.filter((r) => r.awaiting.length && (r.tiers.includes('held') || r.tiers.includes('thesis')))
  return (
    <Frame title='What the desk is waiting for' size={size} src={src} meta={meta}>
      <div className='px-3 pt-2 text-[11px] font-semibold text-ink-3 uppercase'>Holdings and theses</div>
      {auto.map((r) => (
        <div key={r.symbol} className='border-b border-desk-rule/60 px-3 py-1.5 last:border-0'>
          <div className='flex items-center gap-2'>
            <Sym s={r.symbol} held={r.tiers.includes('held')} fn='FIL' />
            <span className='text-[10.5px] text-ink-3'>{r.tiers.join(', ')}</span>
          </div>
          {r.awaiting.slice(0, size === 'L' ? 6 : 2).map((a, i) => (
            <div key={i} className='truncate pl-3 text-[11.5px] text-ink-2' title={a}>
              {a}
            </div>
          ))}
        </div>
      ))}
      <div className='px-3 pt-2 text-[11px] font-semibold text-ink-3 uppercase'>Awaited filings (curated)</div>
      {d.curated.map((c) => (
        <div key={c.id} className='border-b border-desk-rule/60 px-3 py-1.5 last:border-0'>
          <div className='flex items-center gap-2'>
            <Sym s={c.symbol} fn='FIL' />
            <Chip>{(c.types ?? []).join(',')} {c.period}</Chip>
            <span className='ml-auto text-[10.5px] text-ink-3'>until {c.until}</span>
          </div>
          {c.task && (
            <div className='truncate pl-3 text-[11.5px] text-ink-2' title={c.task}>
              {c.task}
            </div>
          )}
        </div>
      ))}
    </Frame>
  )
}

// ---- NEWS CO
export function NewsCompanies({ size }: WidgetProps) {
  const { d, gate, meta, src } = useOr<FeedItem[]>('news.list', LIST)
  const sel = useStore(selCompany)
  if (!d) return <Frame title='Companies in the feed' size={size} src={src}>{gate}</Frame>
  const groups = groupBy(
    d.filter((r) => r.symbol !== 'MKT'),
    (r) => r.symbol,
  ).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
  return (
    <Frame title='Companies in the feed' size={size} src={src} meta={meta} head={<Chip>{groups.length} names</Chip>}>
      {groups.map(([s, rows]) => (
        <div
          key={s}
          onClick={() => selCompany.set(s)}
          className={cn('flex cursor-pointer items-center gap-2 border-b border-desk-rule/60 px-3 py-[5px] hover:bg-desk-chip/50', sel === s && 'bg-desk-chip')}
        >
          <b className='w-[40px] text-sym'>{s}</b>
          <span className='w-[28px] text-right'>{rows.length}</span>
          <span className='min-w-0 flex-1 truncate text-[11px] text-ink-3'>
            {groupBy(rows, (r) => r.type)
              .map(([t, rs]) => `${t} ${rs.length}`)
              .join(' · ')}
          </span>
          <span className='font-mono text-[10.5px] text-ink-3'>{rows[0].date.slice(5)}</span>
        </div>
      ))}
    </Frame>
  )
}

export function NewsCompany({ size, params }: WidgetProps) {
  const picked = useStore(selCompany)
  const sym = params?.symbol ?? picked
  const cmd = `invest disclosures list --sym ${sym ?? 'SYM'}`
  const { d, gate, meta } = useOr<FeedItem[]>('news.list', cmd, { symbol: sym, top: 100 }, { enabled: !!sym })
  const sel = useStore(selItem)
  if (!sym)
    return (
      <Frame title='News and documents' size={size} src={cmd}>
        <Empty>Pick a company on the left.</Empty>
      </Frame>
    )
  if (!d) return <Frame title={`${sym}: news and documents`} size={size} src={cmd}>{gate}</Frame>
  return (
    <Frame
      title={`${sym}: news and documents`}
      size={size}
      src={cmd}
      meta={meta}
      head={
        <Link to='/EQ/$fn/$sym' params={{ fn: 'DES', sym }} className='text-[11px] text-fn'>
          open {sym} →
        </Link>
      }
    >
      {d.length === 0 && <Empty>No open items.</Empty>}
      {d.map((r) => (
        <FeedLine
          key={r.id}
          it={r}
          active={r.id === sel}
          onPick={() => selItem.set(r.id)}
          extra={r.doc_kind && <span className='flex-none text-[10.5px] text-ink-3'>{r.doc_kind}</span>}
        />
      ))}
    </Frame>
  )
}

// ---- NEWS FIL
export function NewsRank({ size }: WidgetProps) {
  const { d, gate, meta, src } = useOr<Ranked[]>('news.rank', RANK)
  const sel = useStore(selItem)
  if (!d) return <Frame title='Filings ranked by importance to the book' size={size} src={src}>{gate}</Frame>
  const rows = d.filter((r) => r.symbol !== 'MKT')
  return (
    <Frame title='Filings ranked by importance to the book' size={size} src={src} meta={meta} head={<Chip>{rows.length} in 14 days</Chip>}>
      <table className='w-full table-fixed'>
        <thead>
          <tr>
            <th className={cn(th, 'w-[42px]')}>P</th>
            <th className={cn(th, 'w-[50px]')}>{t('Score')}</th>
            <th className={cn(th, 'w-[46px] !text-left')}>{t('Name')}</th>
            <th className={cn(th, 'w-[70px] !text-left')}>{t('Tier')}</th>
            <th className={cn(th, 'w-[64px] !text-left')}>{t('Type')}</th>
            <th className={cn(th, '!text-left')}>{t('Title · why')}</th>
            <th className={cn(th, 'w-[50px]')}>{t('Date')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, size === 'L' ? 200 : 8).map((r) => (
            <tr key={r.id} onClick={() => selItem.set(r.id)} className={cn('cursor-pointer border-t border-desk-rule/60 align-top hover:bg-desk-chip/50', sel === r.id && 'bg-desk-chip')}>
              <td className={td}>
                <Chip tone={r.p === 1 ? 'down' : r.p === 2 ? 'sym' : undefined}>P{r.p}</Chip>
              </td>
              <td className={cn(td, 'font-mono')}>{r.score.toFixed(2)}</td>
              <td className={cn(td, '!text-left')}>
                <Sym s={r.symbol} held={r.held} fn='FIL' />
              </td>
              <td className={cn(td, '!text-left text-[11px] text-ink-2')}>{r.tier}</td>
              <td className={cn(td, '!text-left')}>
                <Chip tone={sevTone(r.severity)}>{r.type}</Chip>
              </td>
              <td className={cn(td, '!text-left')}>
                <div className='truncate' title={r.title}>
                  {r.title}
                </div>
                <div className='truncate text-[10.5px] text-ink-3' title={r.why}>
                  {r.why}
                </div>
              </td>
              <td className={cn(td, 'font-mono text-[10.5px] text-ink-3')}>{r.date.slice(5)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  )
}

export function NewsByType({ size }: WidgetProps) {
  const { d, gate, meta, src } = useOr<FeedItem[]>('news.list', LIST)
  if (!d) return <Frame title='Feed by type' size={size} src={src}>{gate}</Frame>
  const groups = groupBy(
    d.filter((r) => r.symbol !== 'MKT'),
    (r) => r.type,
  ).sort((a, b) => b[1][0].severity - a[1][0].severity || b[1].length - a[1].length)
  return (
    <Frame title='Feed by type' size={size} src={src} meta={meta}>
      {groups.map(([t, rows]) => (
        <details key={t} className='border-b border-desk-rule/60 last:border-0'>
          <summary className='flex cursor-pointer items-center gap-2 px-3 py-[5px] hover:bg-desk-chip/50'>
            <Chip tone={sevTone(rows[0].severity)}>{t}</Chip>
            <span className='text-[11px] text-ink-3'>sev {rows[0].severity.toFixed(2)}</span>
            <span className='ml-auto'>{rows.length}</span>
          </summary>
          {rows.slice(0, 40).map((r) => (
            <FeedLine key={r.id} it={r} onPick={() => selItem.set(r.id)} />
          ))}
        </details>
      ))}
    </Frame>
  )
}

export function NewsHowRank({ size }: WidgetProps) {
  return (
    <Frame title='How the rank works' size={size} src='desk/equity/disclosures.py score()'>
      <Prose>
        <p>
          Each open item of the last 14 days (market headlines: 7) gets a <b>score</b> = the tier of the name (held, thesis, pipeline,
          watchlist, chain, universe) + 3 × the type's severity (audit opinion, BCTC, dilution, insider selling …) + the stake (its
          weight in NAV and the deal's EV) + freshness (fades over about 5 days) + 2.5 if the watch registry awaits it.
        </p>
        <p>
          <b>P1</b>: an awaited filing, or a material item (severity ≥ 0.4) on a holding. <b>P2</b>: a watched name with severity ≥ 0.3,
          or a market shock headline. <b>P3</b>: the rest (the universe scan).
        </p>
        <p>
          P1 and the top P2s become research tasks on <code className='font-mono'>invest agenda --loop research</code>; research digests
          them and re-prices the deal or closes the item with a note. The terminal only shows the rank: it never digests or closes.
        </p>
      </Prose>
    </Frame>
  )
}

// ---- NEWS THEME
export function NewsStories({ size }: WidgetProps) {
  return (
    <Frame title='Market stories: does the money believe them?' size={size} src='invest flowstory market'>
      <NotAvailable
        why={
          <>
            <code className='font-mono'>invest flowstory market</code> computes the belief board without writing, but prints text only (no{' '}
            <code className='font-mono'>--json</code> output), so the terminal cannot read it. It needs a JSON branch in the desk CLI. The
            stories themselves are in <code className='font-mono'>research/equity/flowstory/market_stories.yml</code>.
          </>
        }
      />
    </Frame>
  )
}

export function NewsHowRead({ size }: WidgetProps) {
  return (
    <Frame title='How to read' size={size} src='docs/METHODOLOGY.md pillar 3'>
      <Prose>
        <p>
          <b>Headlines</b> are the feed's market and macro rows, tagged by topic (commodity, rates-fx, market, policy, world, property,
          macro). A topic that keeps coming back is a story the crowd is being told.
        </p>
        <p>
          <b>Market stories</b>: the market's story goes looking for stocks to believe in. For each candidate story the desk reads its
          basket's share of traded value against the year before, the excess return and how many names the crowd found: not believed,
          starting, believed, crowded.
        </p>
        <p>
          Starting or believed is a research task (tell the vehicles' stories). The stage alone has no measured edge: a trigger to
          research, never a buy signal.
        </p>
      </Prose>
    </Frame>
  )
}
