// EQ NOTE: the company dossier in knowledge/companies/SYM/, read-only. Writes go through the desk's loops.
import { useState, useSyncExternalStore } from 'react'
import { useVault, useVaultList } from '@/data/api'
import { Frame } from '@/widgets/frame'
import type { WidgetProps } from '@/screens/types'
import { cn } from '@/lib/utils'
import { gate, Md, NA, pick, sections, symOf, useNote } from './common'

// The page chosen in the list, shared with the Page pane (per ticker, in memory only).
const chosen = new Map<string, string>()
const subs = new Set<() => void>()
const choose = (sym: string, file: string) => {
  chosen.set(sym, file)
  subs.forEach((f) => f())
}
function useChosen(sym: string) {
  return useSyncExternalStore(
    (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
    () => chosen.get(sym) ?? `${sym}.md`
  )
}

export function NoteList({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const q = useVaultList(`companies/${sym}`)
  const cur = useChosen(sym)
  const [docs, setDocs] = useState(false)
  const d = useVaultList(docs ? `companies/${sym}/Documents` : undefined)
  const g = gate(q, `knowledge/companies/${sym}`)
  const label = (f: string) => (f === `${sym}.md` ? 'Hub' : f.replace(/\.md$/, '').replace(new RegExp(`^${sym} `), ''))
  return (
    <Frame title='Dossier' size={size} src={`vault: knowledge/companies/${sym}/`}>
      {q.error ? (
        <NA why={`no dossier for ${sym} in the vault`} />
      ) : (
        g ?? (
          <div className='py-1 text-[12px]'>
            {(q.data ?? [])
              .filter((f) => f.endsWith('.md'))
              .sort((a, b) => (a === `${sym}.md` ? -1 : b === `${sym}.md` ? 1 : a.localeCompare(b)))
              .map((f) => (
                <button
                  key={f}
                  onClick={() => choose(sym, f)}
                  className={cn('block w-full px-3 py-[3px] text-left hover:bg-desk-chip', cur === f ? 'bg-desk-chip text-ink' : 'text-ink-2')}
                >
                  {label(f)}
                </button>
              ))}
            {(q.data ?? []).includes('Documents') && (
              <>
                <button onClick={() => setDocs(!docs)} className='block w-full px-3 py-[3px] text-left text-ink-2 hover:bg-desk-chip'>
                  {docs ? '▾' : '▸'} Documents (filings)
                </button>
                {docs &&
                  (d.isLoading ? (
                    <div className='px-5 text-ink-3'>…</div>
                  ) : (
                    [...(d.data ?? [])].reverse().map((f) => (
                      <button
                        key={f}
                        onClick={() => choose(sym, `Documents/${f}`)}
                        className={cn('block w-full truncate py-[2px] pl-6 pr-3 text-left text-[11px] hover:bg-desk-chip', cur === `Documents/${f}` ? 'bg-desk-chip text-ink' : 'text-ink-3')}
                        title={f}
                      >
                        {f.replace(/\.md$/, '')}
                      </button>
                    ))
                  ))}
              </>
            )}
          </div>
        )
      )}
    </Frame>
  )
}

export function NotePage({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const cur = useChosen(sym)
  const q = useVault(cur.endsWith('.md') ? `companies/${sym}/${cur}` : undefined)
  const list = useVaultList(`companies/${sym}`)
  const g = gate(q, cur)
  const onWiki = (t: string) => {
    const f = `${t}.md`
    if (list.data?.includes(f)) choose(sym, f)
  }
  return (
    <Frame title={cur.replace(/\.md$/, '')} size={size} src={`vault: knowledge/companies/${sym}/${cur}`}>
      {q.error ? <NA why={`${cur} is not in the vault`} /> : g ?? <Md text={q.data ?? ''} fn='NOTE' onWiki={onWiki} />}
    </Frame>
  )
}

export function NoteYours({ size, params }: WidgetProps) {
  const sym = symOf(params)
  return (
    <Frame title='Your note' size={size} src='–'>
      <div className='p-3 text-[12px] text-ink-2'>
        <p>not available yet: writes go through the desk.</p>
        <p className='mt-2 text-ink-3'>
          The terminal is read-only. To add a thought on {sym}, ask in ASK CHAT; it is captured with <code>invest inbox add</code> and the research loop answers it in the {sym} dossier.
        </p>
      </div>
    </Frame>
  )
}

export function NoteLog({ size, params }: WidgetProps) {
  const sym = symOf(params)
  const q = useNote(sym, 'Log')
  const g = gate(q, `${sym} Log`)
  const lines = q.data ? (pick(sections(q.data), 'Log')?.body ?? '').split('\n').filter((l) => l.startsWith('- ')) : []
  return (
    <Frame title='Latest on the log' size={size} src={`vault: ${sym} Log`} head={<span className='text-[11px] text-ink-3'>last 8, newest first</span>}>
      {q.error ? <NA why={`no Log page in the ${sym} dossier`} /> : g ?? (lines.length ? <Md text={lines.slice(-8).reverse().join('\n')} fn='NOTE' /> : <NA why='the log is empty' />)}
    </Frame>
  )
}
