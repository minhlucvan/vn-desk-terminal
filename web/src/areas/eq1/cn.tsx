// EQ CN: News and filings · Selected · What the desk logged.
// EQ FIL: Filings · Digest (latest statements) · Against the thesis · Awaited.
import { useVault } from '@/data/api'
import { Frame, Kv, Loading, td, th } from '@/widgets/frame'
import { cn } from '@/lib/utils'
import { isNews, Md, NotAvailable, num, section, symOf, useOr, useSelected, useThesis, VaultSection, type Filing, type P } from './lib'
import { t } from '@/lib/i18n'

const statusClass = (s?: string) => (s === 'open' ? 'text-sym' : s === 'dropped' ? 'text-ink-3' : 'text-ink-2')

function FeedTable({ rows, sym, compact }: { rows: Filing[]; sym: string; compact?: boolean }) {
  const [sel, setSel] = useSelected(`cn:${sym}`)
  // newest first by the item's own date; undated library files (0000-00-00) last
  const sorted = [...rows].sort((a, b) => b.date.localeCompare(a.date))
  return (
    <table className='w-full text-[11.5px]'>
      <thead>
        <tr>
          <th className={th}>{t('Date')}</th>
          <th className={cn(th, '!text-left')}>{t('Type')}</th>
          <th className={cn(th, '!text-left')}>{t('Title')}</th>
          {!compact && <th className={cn(th, '!text-left')}>{t('Source')}</th>}
          <th className={th}>{t('Status')}</th>
        </tr>
      </thead>
      <tbody>
        {sorted.map((f) => (
          <tr
            key={f.id}
            onClick={() => setSel(f.id)}
            className={cn('cursor-pointer border-t border-desk-rule/60 hover:bg-desk-chip/60', sel === f.id && 'bg-desk-chip')}
          >
            <td className={cn(td, 'whitespace-nowrap')}>{f.date}</td>
            <td className={cn(td, '!text-left whitespace-nowrap', isNews(f) ? 'text-ink-2' : 'text-fn')}>{f.type}</td>
            <td className={cn(td, '!text-left')}>{f.title}</td>
            {!compact && <td className={cn(td, '!text-left text-ink-3')}>{(f.sources ?? [f.source]).join('+')}</td>}
            <td className={cn(td, statusClass(f.status))}>{f.status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function CnFeed({ size, params }: P) {
  const sym = symOf(params)
  const { d, gate, meta, src } = useOr<Filing[]>('eq.fil.list', 'invest disclosures list', { symbol: sym })
  if (!d) return <Frame title={`News and filings · ${sym}`} size={size} src={src}>{gate}</Frame>
  return (
    <Frame title={`News and filings · ${sym}`} size={size} src={src} meta={meta} head={<span className='text-[11px] text-ink-3'>{d.length} items · click one</span>}>
      {d.length ? <FeedTable rows={d} sym={sym} /> : <NotAvailable why={`the disclosure feed has nothing on ${sym}`} />}
    </Frame>
  )
}

export function CnSelected({ size, params }: P) {
  const sym = symOf(params)
  const { d, gate, meta, src } = useOr<Filing[]>('eq.fil.list', 'invest disclosures list', { symbol: sym })
  const [sel] = useSelected(`cn:${sym}`)
  if (!d) return <Frame title='Selected' size={size} src={src}>{gate}</Frame>
  const f = d.find((x) => x.id === sel) ?? d[0]
  if (!f) return <Frame title='Selected' size={size} src={src}><NotAvailable why='nothing in the feed' /></Frame>
  const link = f.doc_url || f.url
  return (
    <Frame title='Selected' size={size} src={src} meta={meta} asOf={f.published ?? f.date}>
      <div className={size === 'L' ? 'px-3 py-2' : ''}>
        <div className='mb-1 text-[12.5px] font-semibold'>{f.title}</div>
        <Kv k='Id' v={<span className='font-mono'>{f.id}</span>} />
        <Kv k='Type / kind' v={`${f.type}${f.doc_kind ? ` · ${f.doc_kind}` : ''}${f.period ? ` · ${f.period}` : ''}`} />
        <Kv k='Source' v={(f.sources ?? [f.source]).join(' + ')} />
        <Kv k='Severity' v={num(f.severity, 2)} />
        {f.flags && f.flags.length > 0 && <Kv k='Flags' v={f.flags.join(', ')} className='text-down' />}
        <Kv k='Status' v={f.status ?? '–'} className={statusClass(f.status)} />
        {f.summary && <p className='mt-1 text-ink-2'>{f.summary}</p>}
        {f.note && (
          <div className='mt-1 border-t border-desk-rule pt-1'>
            <div className='text-[11px] text-ink-3'>Desk note{f.closed ? ` (${f.closed.slice(0, 10)})` : ''}</div>
            <p className='text-ink-2'>{f.note}</p>
          </div>
        )}
        {link && (
          <a href={link} target='_blank' rel='noreferrer noopener' className='mt-1 block truncate text-fn'>
            {link}
          </a>
        )}
      </div>
    </Frame>
  )
}

export function CnLog({ size, params }: P) {
  const sym = symOf(params)
  const path = `companies/${sym}/${sym} Log.md`
  const q = useVault(path)
  const src = `knowledge/${path}`
  const body = section(q.data, 'Log')
  // The note is newest-at-the-bottom; shown newest first.
  const lines = body?.split('\n').filter((l) => l.startsWith('- ')).reverse()
  return (
    <Frame title='What the desk logged' size={size} src={src} head={<span className='text-[11px] text-ink-3'>newest first</span>}>
      {q.isLoading ? <Loading what={src} /> : lines?.length ? <Md text={lines.join('\n')} /> : <NotAvailable why={`no ${sym} Log note in the vault`} />}
    </Frame>
  )
}

// ---------- FIL
export function FilList({ size, params }: P) {
  const sym = symOf(params)
  const { d, gate, meta, src } = useOr<Filing[]>('eq.fil.list', 'invest disclosures list', { symbol: sym })
  if (!d) return <Frame title={`Filings · ${sym}`} size={size} src={src}>{gate}</Frame>
  const rows = d.filter((f) => !isNews(f))
  return (
    <Frame title={`Filings · ${sym}`} size={size} src={src} meta={meta} head={<span className='text-[11px] text-ink-3'>{rows.length} filings (news on EQ CN)</span>}>
      {rows.length ? <FeedTable rows={rows} sym={sym} compact /> : <NotAvailable why={`no filings for ${sym} in the feed`} />}
    </Frame>
  )
}

export function FilDigest({ size, params }: P) {
  const sym = symOf(params)
  return <VaultSection title='Digest (latest statement)' size={size} sym={sym} page='Disclosures' heading={['Latest statement', 'Forensics']} />
}

export function FilAwaited({ size, params }: P) {
  const sym = symOf(params)
  return <VaultSection title='Awaited' size={size} sym={sym} page='Disclosures' heading={['Awaited', 'Open research actions']} />
}

export function FilThesis({ size, params }: P) {
  const sym = symOf(params)
  const r = useOr<Filing[]>('eq.fil.rank', 'invest disclosures rank', { symbol: sym })
  const t = useThesis(sym)
  const kill = t.d?.thesis.kill
  const kills = Array.isArray(kill) ? kill : kill ? [kill] : []
  return (
    <Frame title='Against the thesis' size={size} src={`${r.src}${t.id ? `, invest thesis eval ${t.id}` : ''}`} meta={r.meta}>
      <div className={size === 'L' ? 'px-3 py-2' : ''}>
        {t.id ? (
          kills.length > 0 && (
            <div className='mb-1'>
              <div className='text-[11px] text-ink-3'>Kill conditions ({t.id})</div>
              {kills.map((k) => (
                <div key={String(k)} className='text-ink-2'>• {typeof k === 'string' ? k : JSON.stringify(k)}</div>
              ))}
            </div>
          )
        ) : (
          !t.listLoading && <div className='mb-1 text-ink-3'>No active thesis on {sym}: filings are ranked by watch tier only.</div>
        )}
        <div className='text-[11px] text-ink-3'>Open items ranked by importance to the book</div>
        {r.gate}
        {r.d &&
          (r.d.length ? (
            r.d.map((f) => (
              <div key={f.id} className='border-t border-desk-rule/60 py-1'>
                <div>
                  <span className='rounded bg-desk-chip px-1 font-mono text-[10.5px]'>P{f.p}</span> <span className='text-ink-3'>{f.date}</span> {f.title}
                </div>
                <div className='text-[11px] text-ink-3'>
                  score {num(f.score, 1)} · {f.tier} · {f.why}
                </div>
              </div>
            ))
          ) : (
            <div className='text-ink-2'>no open item on {sym}</div>
          ))}
      </div>
    </Frame>
  )
}
