// RES widgets: pipeline, theses, playbooks, the knowledge base (studies, hypotheses, facts, lessons), cases, inbox.
// Read-only: the outbox is shown without any control (approve, deny and answer are the operator's, in a terminal).
import { useState } from 'react'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { daysSince, PipeDetail, STAGES, STAGE_LABEL, STAGE_TONE, stageSince } from './pipeitem'
import { useSource, useVaultList, type Agenda } from '@/data/api'
import { pct, price } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Frame, Loading, Failed, td, th } from '@/widgets/frame'
import type { WidgetProps as P } from '@/screens/types'
import { Chip, tone, useOr, useTabs, VaultNote, vaultRel } from '@/areas/port/ui'
import type * as T from '@/areas/port/types'
import { t } from '@/lib/i18n'

const Syms = ({ s }: { s: string[] }) => (
  <>
    {s.map((x) => (
      <Link key={x} to='/EQ/$fn/$sym' params={{ fn: 'DES', sym: x }} className='mr-1 text-[11px] font-semibold text-sym'>
        {x}
      </Link>
    ))}
  </>
)
const Empty = ({ children }: { children: React.ReactNode }) => <div className='p-3 text-ink-3'>{children}</div>

// ---------- res.pipe: one column per stage (invest pipeline board). A card opens in a modal (?item=ID, so the link
// can be shared); the modal's "full page" goes to /RES/PIPE/ID.
export function ResPipe({ size, params }: P) {
  const { d, gate, src, meta } = useOr<T.Pipeline>('res.pipeline', 'invest pipeline board')
  const nav = useNavigate()
  const search = useSearch({ strict: false }) as { item?: string }
  const [filter, setFilter] = useState('')
  const [ended, setEnded] = useState(params?.with === 'closed')
  const openId = search.item
  const setOpen = (id: string | undefined) => nav({ to: '.', search: (p: Record<string, unknown>) => ({ ...p, item: id }) } as never)
  if (!d) return <Frame title='Pipeline' size={size} src={src}>{gate}</Frame>
  const stages: string[] = ended ? [...STAGES, 'closed', 'dropped'] : [...STAGES]
  const f = filter.trim().toLowerCase()
  const match = (it: T.PipeItem) =>
    !f || [it.id, it.title, it.source, ...it.symbols, ...it.history.map((h) => h[2])].join(' ').toLowerCase().includes(f)
  const openItem = openId ? Object.values(d).flat().find((x) => x.id === openId) : undefined
  return (
    <Frame
      title='Pipeline'
      size={size}
      src={src}
      meta={meta}
      head={
        <span className='flex items-center gap-2 text-[11px] text-ink-3'>
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder='filter: ticker, word, source'
            className='h-[22px] w-[170px] rounded border border-desk-rule bg-desk-bg px-1.5 text-[11px] text-ink outline-none focus:border-fn'
          />
          <label className='flex cursor-pointer items-center gap-1'>
            <input type='checkbox' checked={ended} onChange={(e) => setEnded(e.target.checked)} />
            closed {d.closed?.length ?? 0} · dropped {d.dropped?.length ?? 0}
          </label>
        </span>
      }
    >
      <div className='grid h-full min-h-0 gap-2 overflow-x-auto p-2' style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(170px, 1fr))` }}>
        {stages.map((st) => {
          const items = (d[st] ?? []).filter(match)
          return (
            <div key={st} className='flex min-h-0 flex-col rounded bg-desk-bg/40'>
              <div className='flex items-center border-b border-desk-rule px-2 py-1'>
                <b className={cn('text-[12px]', STAGE_TONE[st])}>{STAGE_LABEL[st]}</b>
                <span className='ml-auto text-[11px] text-ink-3'>
                  {f ? `${items.length}/` : ''}
                  {d[st]?.length ?? 0}
                </span>
              </div>
              <div className='min-h-0 flex-1 overflow-auto p-1'>
                {items.map((it) => (
                  <PipeCard key={it.id} it={it} active={it.id === openId} onOpen={() => setOpen(it.id)} />
                ))}
              </div>
            </div>
          )
        })}
      </div>
      <Dialog open={!!openId} onOpenChange={(o) => o || setOpen(undefined)}>
        <DialogContent showCloseButton={false} className='flex h-[86vh] max-w-[1100px] flex-col gap-0 border-desk-rule bg-desk-panel p-0 sm:max-w-[1100px]'>
          <DialogTitle className='sr-only'>{openItem?.title ?? openId}</DialogTitle>
          <DialogDescription className='sr-only'>Pipeline item</DialogDescription>
          <div className='flex items-center gap-2 border-b border-desk-rule px-4 py-1.5 text-[11px]'>
            <span className='text-ink-3'>Pipeline item</span>
            <span className='ml-auto' />
            {openId && (
              <Link to='/RES/PIPE/$id' params={{ id: openId }} className='rounded border border-desk-rule px-2 py-0.5 text-fn hover:border-fn'>
                ⤢ Full page
              </Link>
            )}
            <button onClick={() => setOpen(undefined)} className='rounded border border-desk-rule px-2 py-0.5 text-ink-2 hover:text-ink'>
              Esc
            </button>
          </div>
          <div className='min-h-0 flex-1'>
            {openItem ? <PipeDetail item={openItem} /> : <div className='p-4 text-ink-3'>No pipeline item {openId}.</div>}
          </div>
        </DialogContent>
      </Dialog>
    </Frame>
  )
}

function PipeCard({ it, active, onOpen }: { it: T.PipeItem; active: boolean; onOpen: () => void }) {
  const last = [...it.history].reverse().find((h) => h[2])
  const inStage = daysSince(stageSince(it))
  return (
    <button
      onClick={onOpen}
      className={cn(
        'mb-1.5 block w-full rounded border bg-desk-panel px-2 py-1.5 text-left shadow-sm transition-colors hover:border-fn',
        active ? 'border-fn' : 'border-desk-rule'
      )}
    >
      <div className='flex items-center gap-1 font-mono text-[10px] text-ink-3'>
        <span className='truncate' title={`${it.id}, opened ${it.opened}`}>
          {it.id}
        </span>
        <span className={cn('ml-auto flex-none', inStage > 14 && 'text-sym')} title='days in this stage'>
          {inStage}d
        </span>
      </div>
      <div className='mt-0.5 line-clamp-3 text-[11.5px] leading-[1.35]'>{it.title}</div>
      {last && <div className='mt-1 line-clamp-2 text-[10.5px] leading-[1.35] text-ink-3'>{last[2]}</div>}
      <div className='mt-1 flex flex-wrap items-center gap-x-1'>
        {it.symbols.map((x) => (
          <b key={x} className='text-[11px] text-sym'>
            {x}
          </b>
        ))}
        <span className='text-[10.5px] text-ink-3'>{it.source}</span>
        {it.ev_entry != null && <span className='ml-auto text-[10.5px] text-up'>EV {pct(it.ev_entry)}</span>}
      </div>
    </button>
  )
}

// ---------- res.funnel: the funnel review (invest pipeline review)
export function ResFunnel({ size }: P) {
  const { d, gate, src, meta } = useOr<T.PipeReview>('res.pipereview', 'invest pipeline review')
  if (!d) return <Frame title='Idea pipeline' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Idea pipeline' size={size} src={src} meta={meta} head={<span className='text-[11px] text-ink-3'>{d.items} items, {d.open} open</span>}>
      <table className='w-full'>
        <thead>
          <tr>
            <th className={th}>{t('Stage')}</th>
            <th className={th}>{t('Reached')}</th>
            <th className={th}>{t('→ next')}</th>
            <th className={th}>{t('Conversion')}</th>
          </tr>
        </thead>
        <tbody>
          {d.funnel.map((f) => (
            <tr key={f.from} className='border-t border-desk-rule/60'>
              <td className={td}>
                {STAGE_LABEL[f.from] ?? f.from} → {STAGE_LABEL[f.to] ?? f.to}
              </td>
              <td className={td}>{f.n_from}</td>
              <td className={td}>{f.n_to}</td>
              <td className={td}>{pct(f.conversion, 0, false)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {size === 'L' && (
        <>
          <div className='px-3 pt-3 text-[11px] text-ink-3'>By source</div>
          <table className='w-full'>
            <thead>
              <tr>
                <th className={th}>{t('Source')}</th>
                <th className={th}>{t('Items')}</th>
                <th className={th}>{t('Deals')}</th>
                <th className={th}>{t('Bought')}</th>
                <th className={th}>{t('Dropped')}</th>
                <th className={th}>{t('Deal rate')}</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(d.by_source).map(([k, v]) => (
                <tr key={k} className='border-t border-desk-rule/60'>
                  <td className={td}>{k}</td>
                  <td className={td}>{v.items}</td>
                  <td className={td}>{v.deals}</td>
                  <td className={td}>{v.executed}</td>
                  <td className={td}>{v.dropped}</td>
                  <td className={td}>{pct(v.deal_rate, 0, false)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className='px-3 pt-3 text-[11px] text-ink-3'>Why ideas were dropped</div>
          <div className='px-3 pb-2'>
            {d.drop_reasons.slice(0, 12).map(([r, n], i) => (
              <div key={i} className='flex gap-2 py-[2px] text-[11.5px]'>
                <span className='min-w-0 flex-1 truncate text-ink-2' title={r}>
                  {r}
                </span>
                <span>{n}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </Frame>
  )
}

// ---------- res.theses: the thesis library summary (invest thesis list)
export function ResTheses({ size }: P) {
  const { d, gate, src, meta } = useOr<T.ThesisRow[]>('res.theses', 'invest thesis list')
  if (!d) return <Frame title='Summary' size={size} src={src}>{gate}</Frame>
  return (
    <Frame title='Summary' size={size} src={src} meta={meta} head={<span className='text-[11px] text-ink-3'>{d.length} theses</span>}>
      <table className='w-full'>
        <thead>
          <tr>
            <th className={th}>{t('Thesis')}</th>
            <th className={th}>{t('Status')}</th>
            <th className={th}>{t('Tier')}</th>
            <th className={th}>{t('Entry zone')}</th>
            <th className={th}>{t('Review line')}</th>
            <th className={th}>{t('Review by')}</th>
          </tr>
        </thead>
        <tbody>
          {d.map((t) => {
            const sym = t.id.split('-').pop() ?? ''
            return (
              <tr key={t.id} className='border-t border-desk-rule/60'>
                <td className={td}>
                  <Link to='/EQ/$fn/$sym' params={{ fn: 'DEAL', sym }} className='font-mono text-[11.5px] text-fn'>
                    {t.id}
                  </Link>
                </td>
                <td className={cn(td, tone(t.status === 'active' ? 'ok' : t.status))}>{t.status}</td>
                <td className={cn(td, 'text-ink-2')}>{t.tier}</td>
                <td className={td}>{t.entry ? `${price(t.entry[0])}–${price(t.entry[1])}` : '–'}</td>
                <td className={td}>{t.review_line ? price(t.review_line) : '–'}</td>
                <td className={cn(td, 'font-mono text-[11px] text-ink-2')}>{t.review_by}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </Frame>
  )
}

// ---------- res.thsabout: what a thesis is (CLAUDE.md, docs/EQUITY_METHOD.md)
export function ResThsAbout({ size }: P) {
  const rows = [
    ['No thesis, no buy', 'every buy goes through the gate with an active thesis: EV beats cash + hurdle, price in the entry zone, worst-scenario loss ≤ 2.5% of NAV.'],
    ['Scenarios', 'bull / base / bear / crash with odds anchored on the base rate (odds_basis); a thesis left on the default odds cannot buy.'],
    ['Variant and pillars', 'what the crowd misses, and 2–4 pillars, each with a claim, a KPI and a kill line.'],
    ['Review line', 'forces a written decision, never an automatic sale (no blind stop-loss).'],
    ['Playbook', 'every thesis names its deal type; the playbook status sets the tier and the cap.'],
    ['Graded', 'EV and P(up) are recorded with every decision and graded later.'],
  ]
  return (
    <Frame title='What a thesis is' size={size} src='CLAUDE.md, docs/EQUITY_METHOD.md'>
      <div className={size === 'L' ? 'p-3' : ''}>
        {rows.map(([k, v]) => (
          <div key={k} className='py-[3px]'>
            <b className='text-fn'>{k}</b> <span className='text-ink-2'>{v}</span>
          </div>
        ))}
      </div>
    </Frame>
  )
}

const KIND_TITLE: Record<string, string> = { study: 'Studies', hypothesis: 'Hypotheses', fact: 'Facts', lesson: 'Lessons', insight: 'Insights', review: 'Reviews', event: 'Events', playbook: 'Playbook notes' }

// ---------- res.kb: a knowledge-base list with its reader (invest kb list KIND)
export function ResKb({ size, params }: P) {
  const kind = params?.kind ?? 'study'
  const { d, gate, src, meta } = useOr<T.KbRow[]>('res.kb', `invest kb list ${kind}`, { kind })
  const [sel, setSel] = useState<string | undefined>()
  const [status, setStatus] = useState<string>('all')
  const [q, setQ] = useState('')
  const title = KIND_TITLE[kind] ?? kind
  if (!d) return <Frame title={title} size={size} src={src}>{gate}</Frame>
  const statuses = ['all', ...Array.from(new Set(d.map((r) => r.status)))]
  const rows = d.filter((r) => (status === 'all' || r.status === status) && (!q || `${r.title} ${r.id} ${r.symbols.join(' ')}`.toLowerCase().includes(q.toLowerCase())))
  const n = size === 'L' ? rows.length : 6
  const list = (
    <div>
      {rows.slice(0, n).map((r) => (
        <button
          key={r.id}
          onClick={() => setSel(r.path)}
          className={cn('block w-full border-b border-desk-rule/60 px-3 py-1 text-left hover:bg-desk-chip/40', (sel ?? rows[0]?.path) === r.path && size === 'L' && params?.reader !== 'no' && 'bg-desk-chip/60')}
        >
          <div className='flex gap-2 text-[11px]'>
            <span className='font-mono text-ink-3'>{r.date}</span>
            <span className={tone(r.status)}>{r.status}</span>
            {r.area && <span className='text-ink-3'>{r.area}</span>}
            {r.recheck && <span className='ml-auto text-ink-3'>recheck {r.recheck}</span>}
          </div>
          <div className='line-clamp-2 text-[12px]'>{r.title}</div>
          {r.symbols.length > 0 && (
            <div className='text-[11px] text-sym'>{r.symbols.slice(0, 8).join(' ')}</div>
          )}
        </button>
      ))}
      {rows.length === 0 && <Empty>No notes.</Empty>}
    </div>
  )
  if (size !== 'L' || params?.reader === 'no')
    return (
      <Frame title={title} size={size} src={src} meta={meta} head={<span className='text-[11px] text-ink-3'>{d.length}</span>}>
        {list}
      </Frame>
    )
  return (
    <Frame
      title={title}
      size={size}
      src={src}
      meta={meta}
      head={
        <span className='flex items-center gap-1'>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className='rounded bg-desk-chip px-1 text-[11px] text-ink'>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder='filter'
            className='w-[120px] rounded bg-desk-chip px-1.5 text-[11px] text-ink placeholder:text-ink-3'
          />
          <span className='text-[11px] text-ink-3'>{rows.length}</span>
        </span>
      }
    >
      <div className='grid h-full min-h-0 grid-cols-[minmax(260px,2fr)_3fr]'>
        <div className='min-h-0 overflow-auto border-r border-desk-rule'>{list}</div>
        <div className='min-h-0 overflow-auto'>
          <VaultNote path={vaultRel(sel ?? rows[0]?.path)} />
        </div>
      </div>
    </Frame>
  )
}

// ---------- res.kbcounts: counts by status and by area / source (invest kb list KIND)
export function ResKbCounts({ size, params }: P) {
  const kind = params?.kind ?? 'study'
  const { d, gate, src, meta } = useOr<T.KbRow[]>('res.kb', `invest kb list ${kind}`, { kind })
  if (!d) return <Frame title='Counts' size={size} src={src}>{gate}</Frame>
  const tally = (f: (r: T.KbRow) => string) =>
    Object.entries(d.reduce<Record<string, number>>((a, r) => ((a[f(r) || '–'] = (a[f(r) || '–'] ?? 0) + 1), a), {})).sort((a, b) => b[1] - a[1])
  const by = kind === 'fact' ? 'area' : 'source'
  const block = (label: string, rows: [string, number][]) => (
    <div className='mb-2'>
      <div className='mb-1 text-[11px] text-ink-3'>{label}</div>
      {rows.slice(0, 12).map(([k, v]) => (
        <div key={k} className='flex gap-2 py-[2px]'>
          <span className={cn('min-w-0 flex-1 truncate', label === 'By status' && tone(k))} title={k}>
            {k}
          </span>
          <b>{v}</b>
        </div>
      ))}
    </div>
  )
  return (
    <Frame title='Counts' size={size} src={src} meta={meta} head={<span className='text-[11px] text-ink-3'>{d.length} notes</span>}>
      <div className='grid grid-cols-2 gap-4 p-3'>
        {block('By status', tally((r) => r.status))}
        {block(`By ${by === 'area' ? 'area' : 'basis (source)'}`, tally((r) => (by === 'area' ? r.area ?? '' : (r.source || '').split(/[;(,]/)[0].trim().slice(0, 40))))}
      </div>
    </Frame>
  )
}

// ---------- res.kbnext: the next to recheck (facts) or the live ones (studies, hypotheses)
export function ResKbNext({ size, params }: P) {
  const kind = params?.kind ?? 'study'
  const { d, gate, src, meta } = useOr<T.KbRow[]>('res.kb', `invest kb list ${kind}`, { kind })
  const title = kind === 'fact' ? 'Next to recheck' : kind === 'hypothesis' ? 'Being tested' : 'Running'
  if (!d) return <Frame title={title} size={size} src={src}>{gate}</Frame>
  const rows =
    kind === 'fact'
      ? d.filter((r) => r.recheck).sort((a, b) => String(a.recheck).localeCompare(String(b.recheck)))
      : d.filter((r) => ['running', 'testing', 'hypothesis', 'open', 'proposed'].includes(r.status))
  return (
    <Frame title={title} size={size} src={src} meta={meta}>
      <div>
        {rows.length === 0 && <Empty>Nothing.</Empty>}
        {rows.slice(0, 40).map((r) => (
          <div key={r.id} className='border-b border-desk-rule/60 px-3 py-1'>
            <div className='flex gap-2 text-[11px]'>
              <span className='font-mono text-ink-3'>{kind === 'fact' ? r.recheck : r.date}</span>
              <span className={tone(r.status)}>{r.status}</span>
            </div>
            <div className='line-clamp-2 text-[11.5px]' title={r.title}>
              {r.title}
            </div>
          </div>
        ))}
      </div>
    </Frame>
  )
}

// ---------- res.kbrule: what each kind is and its statuses
const KB_RULE: Record<string, [string, string][]> = {
  study: [
    ['A study', 'a question answered on data: method, result, verdict, what it changes, caveats.'],
    ['Statuses', 'running → done | superseded.'],
    ['Verdict', 'pre-registered where it can change money; exploratory results are context, never a buy signal.'],
  ],
  hypothesis: [
    ['A hypothesis', 'evidence → hypothesis with a kill line, pre-registered before the test.'],
    ['Statuses', 'hypothesis → testing → confirmed | rejected.'],
    ['Adoption', 'a backtest prior shrunk toward zero, then a sequential test on forward events (SPRT α 0.10 / β 0.20).'],
  ],
  fact: [
    ['A fact', 'one claim per note with its number, evidence and a recheck date.'],
    ['Statuses', 'measured · sourced · lore · stale · wrong.'],
    ['Recheck', 'a fact past its recheck date is stale until verified again.'],
  ],
  lesson: [
    ['A lesson', 'a mistake or a finding, the change made, and how we will know it worked.'],
    ['Statuses', 'proposed → adopted | reverted.'],
  ],
}
export function ResKbRule({ size, params }: P) {
  const kind = params?.kind ?? 'study'
  return (
    <Frame title='The rule' size={size} src='desk/equity/kb.py TYPES'>
      <div className='p-3'>
        {(KB_RULE[kind] ?? []).map(([k, v]) => (
          <div key={k} className='py-[3px]'>
            <b className='text-fn'>{k}</b> <span className='text-ink-2'>{v}</span>
          </div>
        ))}
      </div>
    </Frame>
  )
}

// ---------- res.vault: a vault folder with its reader (knowledge/cases, knowledge/playbooks)
export function ResVault({ size, params }: P) {
  const folder = params?.folder ?? 'cases'
  const index = params?.index ?? (folder === 'cases' ? '_Cases.md' : '_Playbooks.md')
  const q = useVaultList(folder)
  const [sel, setSel] = useState<string>(index)
  const [f, setF] = useState('')
  const title = folder === 'cases' ? 'Cases' : folder === 'playbooks' ? 'Vault' : folder
  const src = `knowledge/${folder}/`
  if (q.isLoading) return <Frame title={title} size={size} src={src}><Loading what={src} /></Frame>
  if (q.error || !q.data) return <Frame title={title} size={size} src={src}><Failed what={src} error={q.error} /></Frame>
  const files = q.data.filter((x) => x !== index && (!f || x.toLowerCase().includes(f.toLowerCase())))
  const list = (
    <div>
      <button onClick={() => setSel(index)} className={cn('block w-full border-b border-desk-rule px-3 py-1 text-left text-fn', sel === index && 'bg-desk-chip/60')}>
        Index ({index.replace('.md', '')})
      </button>
      {files.map((x) => (
        <button
          key={x}
          onClick={() => setSel(x)}
          className={cn('block w-full truncate border-b border-desk-rule/60 px-3 py-1 text-left text-[11.5px] hover:bg-desk-chip/40', sel === x && 'bg-desk-chip/60')}
          title={x}
        >
          {x.replace('.md', '')}
        </button>
      ))}
    </div>
  )
  if (size !== 'L') return <Frame title={title} size={size} src={src}>{list}</Frame>
  return (
    <Frame
      title={title}
      size={size}
      src={src}
      head={
        <input value={f} onChange={(e) => setF(e.target.value)} placeholder='filter' className='w-[110px] rounded bg-desk-chip px-1.5 text-[11px] text-ink placeholder:text-ink-3' />
      }
    >
      <div className='grid h-full min-h-0 grid-cols-[minmax(200px,1fr)_3fr]'>
        <div className='min-h-0 overflow-auto border-r border-desk-rule'>{list}</div>
        <div className='min-h-0 overflow-auto'>
          <VaultNote path={`${folder}/${sel}`} />
        </div>
      </div>
    </Frame>
  )
}

// ---------- res.items: open items (tabs: Inbox · Agenda · Human channel)
export function ResItems({ size }: P) {
  const { tab, head } = useTabs(['Inbox', 'Agenda', 'Human channel'] as const)
  const inbox = useSource<T.InboxItem[]>('res.inbox')
  const agenda = useSource<Agenda>('agenda', { loop: 'research' }, { enabled: tab === 'Agenda' })
  const human = useSource<{ notes: T.HumanNote[] }>('res.human', undefined, { enabled: tab === 'Human channel' })
  const cur = tab === 'Inbox' ? inbox : tab === 'Agenda' ? agenda : human
  const src = tab === 'Inbox' ? 'invest inbox list' : tab === 'Agenda' ? 'invest agenda --loop research' : 'invest human list'
  let body: React.ReactNode
  if (cur.isLoading) body = <Loading what={src} />
  else if (cur.error) body = <Failed what={src} error={cur.error} />
  else if (tab === 'Inbox')
    body = (inbox.data ?? []).length ? (
      (inbox.data ?? []).map((r) => (
        <div key={r.id} className='border-b border-desk-rule/60 px-3 py-1.5'>
          <div className='flex gap-2 text-[11px]'>
            <span className='font-mono text-ink-3'>{r.id}</span>
            <Chip>{r.kind}</Chip>
            <span className='text-ink-3'>{r.source}</span>
            <span className='ml-auto font-mono text-ink-3'>{r.ts.slice(0, 10)}</span>
          </div>
          <div className={cn('text-[12px]', size === 'L' ? 'line-clamp-4' : 'line-clamp-2')} title={r.text}>
            <Syms s={r.symbols} />
            {r.text}
          </div>
        </div>
      ))
    ) : (
      <Empty>Inbox empty.</Empty>
    )
  else if (tab === 'Agenda')
    body = (agenda.data?.tasks ?? []).map((t, i) => (
      <div key={i} className='border-b border-desk-rule/60 px-3 py-1.5'>
        <div className='flex gap-2'>
          <b className={cn('w-[22px] flex-none', t.p <= 1 ? 'text-down' : t.p === 2 ? 'text-sym' : 'text-ink-2')}>P{t.p}</b>
          <span className='text-[11px] text-ink-3'>{t.kind}</span>
        </div>
        <div className='text-[12px]'>{t.what}</div>
        {size === 'L' && <div className='line-clamp-2 text-[11px] text-ink-2' title={t.why}>{t.why}</div>}
      </div>
    ))
  else
    body = (human.data?.notes ?? []).length ? (
      (human.data?.notes ?? []).map((n) => (
        <div key={n.id} className='border-b border-desk-rule/60 px-3 py-1.5'>
          <div className='flex gap-2 text-[11px]'>
            <span className='font-mono text-ink-3'>{n.id}</span>
            {n.source && <Chip>{String(n.source)}</Chip>}
            {n.p != null && <span>p {pct(Number(n.p), 0, false)}</span>}
            {n.check_by && <span className='ml-auto text-ink-3'>check by {String(n.check_by)}</span>}
          </div>
          <div className='text-[12px]'>{String(n.claim ?? '')}</div>
        </div>
      ))
    ) : (
      <Empty>No human notes yet. Field requests go to the operator through the outbox (kind field); notes in are the operator’s own (invest human add).</Empty>
    )
  return (
    <Frame title='Open items' size={size} src={src} meta={cur.meta} head={head}>
      <div>{body}</div>
    </Frame>
  )
}

// ---------- res.bykind: inbox by kind and source, agenda by priority
export function ResByKind({ size }: P) {
  const inbox = useSource<T.InboxItem[]>('res.inbox')
  const agenda = useSource<Agenda>('agenda', { loop: 'research' })
  const tally = (xs: string[]) => Object.entries(xs.reduce<Record<string, number>>((a, k) => ((a[k] = (a[k] ?? 0) + 1), a), {})).sort()
  const col = (label: string, rows: [string, number][] | null) => (
    <div>
      <div className='mb-1 text-[11px] text-ink-3'>{label}</div>
      {rows == null ? (
        <div className='text-ink-3'>loading…</div>
      ) : (
        rows.map(([k, v]) => (
          <div key={k} className='flex py-[2px]'>
            <span className='flex-1'>{k}</span>
            <b>{v}</b>
          </div>
        ))
      )}
    </div>
  )
  return (
    <Frame title='By kind' size={size} src='invest inbox list, invest agenda --loop research' meta={inbox.meta}>
      <div className='grid grid-cols-3 gap-4 p-3'>
        {col('Inbox by kind', inbox.data ? tally(inbox.data.map((r) => r.kind)) : null)}
        {col('Inbox by source', inbox.data ? tally(inbox.data.map((r) => r.source)) : null)}
        {col('Agenda by priority', agenda.data ? tally(agenda.data.tasks.map((t) => `P${t.p}`)) : null)}
      </div>
    </Frame>
  )
}

// ---------- res.outbox: requests to the operator, read-only (invest outbox list [--all])
export function ResOutbox({ size }: P) {
  const { tab, head } = useTabs(['Waiting', 'All'] as const)
  const name = tab === 'All' ? 'res.outboxall' : 'res.outbox'
  const src = tab === 'All' ? 'invest outbox list --all' : 'invest outbox list'
  const { d, gate, meta } = useOr<T.OutboxItem[]>(name, src)
  const [open, setOpen] = useState<string | null>(null)
  return (
    <Frame title='Operator outbox' size={size} src={src} meta={meta} head={head}>
      {!d ? (
        gate
      ) : (
        <div>
          {d.length === 0 && <Empty>Outbox empty: nothing waiting for the operator.</Empty>}
          {[...d].reverse().map((r) => (
            <div key={r.id} className='border-b border-desk-rule/60 px-3 py-1.5'>
              <button className='block w-full text-left' onClick={() => setOpen(open === r.id ? null : r.id)}>
                <div className='flex gap-2 text-[11px]'>
                  <span className='font-mono text-ink-3'>{r.id}</span>
                  <Chip>{r.kind}</Chip>
                  <span className='text-ink-3'>from {r.from}</span>
                  <span className={cn('ml-auto', tone(r.outcome ?? r.status))}>{r.outcome ? `${r.status}, ${r.outcome}` : r.status}</span>
                </div>
                <div className='text-[12px]'>{r.title}</div>
              </button>
              {open === r.id && (
                <div className='mt-1 space-y-1 text-[11.5px] text-ink-2'>
                  <div>{r.detail}</div>
                  {r.options?.filter(Boolean).length > 0 && <div>Options: {r.options.filter(Boolean).join(' | ')}</div>}
                  {r.recommend && <div>Recommends: {r.recommend}</div>}
                  {r.due && <div>Due {r.due}</div>}
                  {r.decided && (
                    <div>
                      Decided {r.decided.slice(0, 10)} by {r.decided_by}
                      {r.answer ? `: ${r.answer}` : ''}
                    </div>
                  )}
                  {r.done_note && <div>Done: {r.done_note}</div>}
                  {r.refs?.filter(Boolean).length > 0 && <div className='font-mono text-[10.5px] text-ink-3'>{r.refs.filter(Boolean).join(' · ')}</div>}
                </div>
              )}
            </div>
          ))}
          <div className='px-3 py-2 text-[11px] text-ink-3'>
            Read-only. Approve, deny and answer are the operator’s own, in a terminal: <span className='font-mono'>invest outbox approve ID</span>.
          </div>
        </div>
      )}
    </Frame>
  )
}

// ---------- res.howto: how the inbox, agenda, human channel and outbox work
export function ResHowTo({ size }: P) {
  const rows = [
    ['Inbox', '/ask captures the operator’s questions and ideas (invest inbox add); ops-watch hands judgement calls to research. Open items are research agenda tasks, P1 when they name a holding; research closes them.'],
    ['Agenda', 'invest agenda --loop research: the research loop’s task list by priority (P0 first), with the why and the command.'],
    ['Human channel', 'field requests to the operator (management, site visits, the real situation) and human notes in, each answered with the desk’s own probability and graded later: human vs desk Brier.'],
    ['Outbox', 'requests only the operator decides: a playbook or risk-rule change, a download, a term to verify. A decision covers exactly what the request states and becomes a P1 task for the loop that asked.'],
  ]
  return (
    <Frame title='How it works' size={size} src='CLAUDE.md, docs/FIRM_OPERATING_MODEL.md'>
      <div className='p-3'>
        {rows.map(([k, v]) => (
          <div key={k} className='py-[3px]'>
            <b className='text-fn'>{k}</b> <span className='text-ink-2'>{v}</span>
          </div>
        ))}
      </div>
    </Frame>
  )
}

// ---------- res.pbnote: playbook board with the registry entry (invest playbook list)
export function ResPbNote({ size }: P) {
  const { d, gate, src, meta } = useOr<T.PbList>('port.pblist', 'invest playbook list')
  const [sel, setSel] = useState<string>('PB-core-leaders')
  if (!d) return <Frame title='Note' size={size} src={src}>{gate}</Frame>
  const p = d[sel] as (T.PbList[string] & Record<string, unknown>) | undefined
  return (
    <Frame
      title='Note'
      size={size}
      src={src}
      meta={meta}
      head={
        <select value={sel} onChange={(e) => setSel(e.target.value)} className='max-w-[220px] rounded bg-desk-chip px-1 text-[11px] text-ink'>
          {Object.values(d).map((x) => (
            <option key={x.id} value={x.id}>
              {x.id}
            </option>
          ))}
        </select>
      }
    >
      {p && (
        <div className='p-3'>
          <div className='mb-1 text-[13px] font-semibold'>{p.name}</div>
          <div className='mb-2 flex flex-wrap gap-1'>
            <Chip className={tone(p.status)}>{p.status}</Chip>
            <Chip>{p.family}</Chip>
            <Chip>sleeve {p.sleeve}</Chip>
            {p.max_weight != null && <Chip>cap {pct(p.max_weight, 0, false)}</Chip>}
          </div>
          {['edge', 'where', 'trigger', 'pricing', 'entry', 'exit', 'kill', 'playbook_kill', 'evidence', 'rule'].map(
            (k) =>
              p[k] != null && (
                <div key={k} className='py-[3px] text-[12px]'>
                  <b className='text-fn capitalize'>{k.replace('_', ' ')}</b> <span className='text-ink-2'>{String(p[k])}</span>
                </div>
              )
          )}
        </div>
      )}
    </Frame>
  )
}

