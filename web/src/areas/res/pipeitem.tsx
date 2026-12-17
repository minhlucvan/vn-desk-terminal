// One pipeline item, Trello style: the board opens it in a modal (?item=ID, shareable), and /RES/PIPE/ID shows it
// as a full page. Both read `invest pipeline board` (res.pipeline) and the vault notes its refs name. Read-only:
// moving an item between stages is the research loop's (`invest pipeline move`), never the terminal's.
import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useSource, useVaultList } from '@/data/api'
import { pct } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Loading, Failed } from '@/widgets/frame'
import { Chip, VaultNote } from '@/areas/port/ui'
import type * as T from '@/areas/port/types'

export const STAGES = ['event', 'insight', 'hypothesis', 'analysis', 'deal', 'executed', 'watching'] as const
export const STAGE_LABEL: Record<string, string> = {
  event: 'Event',
  insight: 'Insight',
  hypothesis: 'Hypothesis',
  analysis: 'Analysis',
  deal: 'Deal',
  executed: 'Bought',
  watching: 'Watching',
  closed: 'Closed',
  dropped: 'Dropped',
}
export const STAGE_TONE: Record<string, string> = {
  deal: 'text-sym',
  executed: 'text-up',
  watching: 'text-up',
  closed: 'text-ink-2',
  dropped: 'text-down',
}

const DAY = 86_400_000
export const daysSince = (d: string) => Math.max(0, Math.round((Date.now() - new Date(d).getTime()) / DAY))
/** When the item reached its current stage (the last history row of that stage). */
export const stageSince = (it: T.PipeItem) => [...it.history].reverse().find((h) => h[1] === it.stage)?.[0] ?? it.opened

/** The item with this id, from whichever stage holds it. */
export function usePipeItem(id: string | undefined) {
  const q = useSource<T.Pipeline>('res.pipeline')
  const item = useMemo(() => (id && q.data ? Object.values(q.data).flat().find((x) => x.id === id) : undefined), [id, q.data])
  return { q, item }
}

// ---------- refs: what each stage pointed at, resolved to vault notes where the vault has them
type Ref =
  | { kind: 'note'; label: string; path: string }
  | { kind: 'pending'; label: string; folder: string; prefix: string }
  | { kind: 'url'; label: string; href: string }
  | { kind: 'text'; label: string }

const ID_FOLDER: Record<string, string> = {
  S: 'studies', H: 'hypotheses', T: 'deals', I: 'insights', L: 'lessons', R: 'reviews', D: 'decisions', E: 'events', C: 'cases',
}

function parseRefs(s: string): Ref[] {
  return s
    .split(/;\s+/)
    .map((x) => x.trim())
    .filter((x) => x && x !== 'none')
    .map((x): Ref => {
      if (/^https?:\/\//.test(x)) return { kind: 'url', label: new URL(x).hostname.replace(/^www\./, ''), href: x }
      const id = x.match(/^([A-Z])-\d{8}-[\w-]+\*?$/)
      if (id && ID_FOLDER[id[1]]) return { kind: 'pending', label: x, folder: ID_FOLDER[id[1]], prefix: x.replace(/\*$/, '') }
      if (x.startsWith('knowledge/')) {
        const rel = x.slice('knowledge/'.length)
        if (rel.endsWith('.md')) return { kind: 'note', label: rel.split('/').pop()!.replace(/\.md$/, ''), path: rel }
        const base = rel.split('/').pop()!
        return { kind: 'note', label: base, path: `${rel}/${base}.md` }
      }
      return { kind: 'text', label: x }
    })
}

/** IDs in refs are file-name prefixes (S-…, H-… are cut short): find the notes in their folder's listing. */
function resolve(refs: Ref[] | undefined, lists: Record<string, string[] | undefined>): Ref[] {
  return (refs ?? []).flatMap((r): Ref[] => {
    if (r.kind !== 'pending') return [r]
    const files = (lists[r.folder] ?? []).filter((f) => f.startsWith(r.prefix) && f.endsWith('.md'))
    if (!files.length) return [{ kind: 'text', label: r.label }]
    return files.map((f) => ({ kind: 'note', label: f.replace(/\.md$/, ''), path: `${r.folder}/${f}` }))
  })
}
// Every id folder's listing, a fixed set so the hook count never changes.
const ID_FOLDERS = [...new Set(Object.values(ID_FOLDER))]
function useFolderLists() {
  const out: Record<string, string[] | undefined> = {}
  // eslint-disable-next-line react-hooks/rules-of-hooks
  for (const f of ID_FOLDERS) out[f] = useVaultList(f).data
  return out
}

// ---------- the detail: header, stage track, timeline with refs | reader of linked notes
export function PipeDetail({ item, full }: { item: T.PipeItem; full?: boolean }) {
  const lists = useFolderLists()
  const byStage = useMemo(
    () => Object.fromEntries(Object.entries(item.refs ?? {}).map(([k, v]) => [k, resolve(parseRefs(v), lists)])),
    [item.refs, lists]
  )
  const all = Object.values(byStage).flat()
  // Notes to read: every resolved ref, then each symbol's company hub.
  const notes = useMemo(() => {
    const seen = new Set<string>()
    const list: { label: string; path: string }[] = []
    for (const r of all) if (r.kind === 'note' && !seen.has(r.path)) (seen.add(r.path), list.push({ label: r.label, path: r.path }))
    for (const s of item.symbols) {
      const p = `companies/${s}/${s}.md`
      if (!seen.has(p)) (seen.add(p), list.push({ label: `${s} dossier`, path: p }))
    }
    return list
  }, [all, item.symbols])
  const [pick, setPick] = useState<string | undefined>(undefined)
  const reading = pick ?? notes[0]?.path
  const reached = new Set(item.history.map((h) => h[1]))
  const ended = item.stage === 'closed' || item.stage === 'dropped'

  return (
    <div className={cn('flex h-full min-h-0 flex-col', full ? 'gap-3 p-4' : 'gap-3 p-4')}>
      {/* header */}
      <div>
        <div className='flex flex-wrap items-center gap-2 font-mono text-[11px] text-ink-3'>
          <span>{item.id}</span>
          <Chip className={STAGE_TONE[item.stage] ?? 'text-ink'}>{STAGE_LABEL[item.stage] ?? item.stage}</Chip>
          <span>
            opened {item.opened} · {daysSince(item.opened)}d · in stage {daysSince(stageSince(item))}d
          </span>
          <span>source: {item.source}</span>
        </div>
        <h2 className={cn('mt-1 leading-snug font-semibold', full ? 'text-[18px]' : 'text-[15px]')}>{item.title}</h2>
        <div className='mt-1.5 flex flex-wrap items-center gap-1.5'>
          {item.symbols.map((s) => (
            <span key={s} className='flex items-center gap-1 rounded border border-desk-rule px-1.5 py-0.5 text-[11px]'>
              <b className='text-sym'>{s}</b>
              {(['DES', 'DEAL', 'NOTE'] as const).map((fn) => (
                <Link key={fn} to='/EQ/$fn/$sym' params={{ fn, sym: s }} className='font-mono text-[10px] text-fn hover:underline'>
                  {fn}
                </Link>
              ))}
            </span>
          ))}
          {item.ev_entry != null && <Chip>EV at entry {pct(item.ev_entry)}</Chip>}
          {item.outcome != null && <Chip className={item.outcome >= 0 ? 'text-up' : 'text-down'}>outcome {pct(item.outcome)}</Chip>}
        </div>
      </div>

      {/* stage track */}
      <div className='flex items-center gap-1'>
        {STAGES.map((st, i) => {
          const on = reached.has(st)
          const cur = item.stage === st
          return (
            <div key={st} className='flex min-w-0 flex-1 items-center gap-1'>
              <div
                className={cn(
                  'flex-1 truncate rounded px-1.5 py-1 text-center text-[10.5px]',
                  cur ? 'bg-fn text-desk-bg font-semibold' : on ? 'bg-desk-chip text-ink' : 'border border-dashed border-desk-rule text-ink-3'
                )}
              >
                {STAGE_LABEL[st]}
              </div>
              {i < STAGES.length - 1 && <span className='text-[10px] text-ink-3'>›</span>}
            </div>
          )
        })}
        {ended && (
          <Chip className={cn('ml-1', STAGE_TONE[item.stage])}>{STAGE_LABEL[item.stage]}</Chip>
        )}
      </div>

      <div className={cn('grid min-h-0 flex-1 gap-3', full ? 'grid-cols-[minmax(320px,2fr)_3fr]' : 'grid-cols-[minmax(280px,2fr)_3fr]')}>
        {/* timeline */}
        <section className='flex min-h-0 flex-col rounded border border-desk-rule'>
          <b className='border-b border-desk-rule px-3 py-1.5 text-[12px]'>History</b>
          <ol className='min-h-0 flex-1 overflow-auto px-3 py-2'>
            {item.history.map((h, k) => [h, k] as const).reverse().map(([[dt, st, note], k], i) => {
              // a stage's refs go on its last history row
              const refs = !item.history.slice(k + 1).some((x) => x[1] === st) ? byStage[st] ?? [] : []
              return (
                <li key={i} className='relative border-l border-desk-rule pb-3 pl-3 last:pb-0'>
                  <span className={cn('absolute top-1 -left-[4px] size-[7px] rounded-full', st === item.stage ? 'bg-fn' : 'bg-ink-3')} />
                  <div className='text-[11px]'>
                    <span className='font-mono text-ink-3'>{dt}</span>{' '}
                    <b className={STAGE_TONE[st] ?? 'text-ink'}>{STAGE_LABEL[st] ?? st}</b>
                  </div>
                  {note && <div className='mt-0.5 text-[12px] leading-[1.45] text-ink'>{note}</div>}
                  {refs.length > 0 && (
                    <div className='mt-1 flex flex-wrap gap-1'>
                      {refs.map((r, j) => (
                        <RefChip key={j} r={r} active={r.kind === 'note' && r.path === reading} onRead={setPick} />
                      ))}
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
        </section>

        {/* reader */}
        <section className='flex min-h-0 flex-col rounded border border-desk-rule'>
          <div className='flex flex-wrap gap-1 border-b border-desk-rule px-2 py-1.5'>
            {notes.length === 0 && <span className='text-[11px] text-ink-3'>No vault note is linked.</span>}
            {notes.map((n) => (
              <button
                key={n.path}
                onClick={() => setPick(n.path)}
                title={n.path}
                className={cn(
                  'max-w-[260px] truncate rounded px-1.5 py-0.5 text-[11px]',
                  n.path === reading ? 'bg-desk-chip text-ink' : 'text-ink-2 hover:text-ink'
                )}
              >
                {n.label}
              </button>
            ))}
          </div>
          <div className='min-h-0 flex-1 overflow-auto'>
            <VaultNote path={reading} empty='Nothing to read for this item.' />
          </div>
        </section>
      </div>
    </div>
  )
}

function RefChip({ r, active, onRead }: { r: Ref; active: boolean; onRead: (p: string) => void }) {
  const base = 'max-w-full truncate rounded border px-1.5 py-0.5 text-[10.5px]'
  if (r.kind === 'note')
    return (
      <button onClick={() => onRead(r.path)} title={r.path} className={cn(base, active ? 'border-fn text-fn' : 'border-desk-rule text-fn hover:border-fn')}>
        {r.label}
      </button>
    )
  if (r.kind === 'url')
    return (
      <a href={r.href} target='_blank' rel='noopener noreferrer' title={r.href} className={cn(base, 'border-desk-rule text-ink-2 hover:text-ink')}>
        ↗ {r.label}
      </a>
    )
  return (
    <span title={r.label} className={cn(base, 'border-desk-rule text-ink-3')}>
      {r.label}
    </span>
  )
}

// ---------- the full page: /RES/PIPE/ID
export function PipePage({ id }: { id: string }) {
  const { q, item } = usePipeItem(id)
  return (
    <main className='flex min-h-0 flex-1 flex-col overflow-hidden bg-desk-panel'>
      <div className='flex items-center gap-3 border-b border-desk-rule px-4 py-2 text-[11.5px]'>
        <Link to='/$area/$fn' params={{ area: 'RES', fn: 'PIPE' }} className='text-fn hover:underline'>
          ← Pipeline board
        </Link>
        <span className='text-ink-3'>invest pipeline board · {id}</span>
      </div>
      {q.isLoading ? (
        <Loading what='invest pipeline board' />
      ) : q.error ? (
        <Failed what='invest pipeline board' error={q.error} />
      ) : !item ? (
        <div className='p-4 text-ink-3'>No pipeline item {id}.</div>
      ) : (
        <div className='min-h-0 flex-1'>
          <PipeDetail item={item} full />
        </div>
      )}
    </main>
  )
}
