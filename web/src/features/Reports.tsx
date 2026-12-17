// RPT BOOK: reports are saved lists of widget calls and text blocks (DESIGN_DASHBOARD_UI.md §7).
// Each widget re-reads its source when the report opens, so a report is always current; print to PDF
// from the browser. Nothing here can trade.
import { useEffect, useState } from 'react'
import { UiView } from './genui'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { WIDGETS, WidgetView } from '@/widgets/registry'
import { cn } from '@/lib/utils'
import { deleteReport, listReports, loadReport, saveReport, slug, type Report, type ReportItem, type ReportRow } from './reportStore'

const btn = 'rounded border border-desk-rule px-2 py-0.5 text-ink-2 hover:border-fn hover:text-ink disabled:opacity-40'

export function Reports() {
  const [rows, setRows] = useState<ReportRow[]>([])
  const [id, setId] = useState<string | null>(null)
  const [rep, setRep] = useState<Report | null>(null)
  const [edit, setEdit] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [msg, setMsg] = useState('')

  const refresh = () => listReports().then(setRows).catch(() => setRows([]))
  useEffect(() => {
    refresh()
  }, [])
  useEffect(() => {
    if (id) loadReport(id).then((r) => (setRep(r), setDirty(false)))
  }, [id])

  const change = (f: (r: Report) => Report) => {
    setRep((r) => (r ? f({ ...r, items: r.items.slice() }) : r))
    setDirty(true)
  }

  async function create() {
    const title = prompt('Report title')
    if (!title) return
    const nid = slug(title)
    await saveReport(nid, { title, items: [] })
    await refresh()
    setId(nid)
    setEdit(true)
  }

  async function save() {
    if (!id || !rep) return
    try {
      await saveReport(id, rep)
      setDirty(false)
      setMsg('saved')
      refresh()
    } catch (e) {
      setMsg(String((e as Error).message))
    }
  }

  return (
    <main className='flex min-h-0 flex-1'>
      <aside className='w-[220px] flex-none overflow-auto border-r border-desk-rule bg-desk-panel p-2 print:hidden'>
        <div className='mb-2 flex items-center justify-between'>
          <b className='text-[12px]'>Reports</b>
          <button onClick={create} className={btn}>
            New
          </button>
        </div>
        {rows.length === 0 && <div className='text-ink-3'>No reports yet. In Ask, "+ report" on a widget adds it to Scratch.</div>}
        {rows.map((r) => (
          <button
            key={r.id}
            onClick={() => setId(r.id)}
            className={cn('block w-full rounded px-2 py-1 text-left hover:bg-desk-chip', r.id === id && 'bg-desk-chip text-ink')}
          >
            <div>{r.title}</div>
            <div className='text-[10.5px] text-ink-3'>{r.updated}</div>
          </button>
        ))}
      </aside>
      <section className='min-h-0 flex-1 overflow-auto'>
        {!rep ? (
          <div className='p-6 text-ink-2'>Pick a report, or make a new one. A report is a list of widgets and notes; the widgets re-read the desk when it opens.</div>
        ) : (
          <div className='mx-auto max-w-[900px] p-4'>
            <div className='mb-3 flex items-center gap-2 print:hidden'>
              {edit ? (
                <input
                  value={rep.title}
                  onChange={(e) => change((r) => ({ ...r, title: e.target.value }))}
                  className='flex-1 rounded border border-desk-rule bg-desk-bg px-2 py-1 text-[15px] font-semibold'
                  aria-label='Report title'
                />
              ) : (
                <h1 className='flex-1 text-[16px] font-semibold'>{rep.title}</h1>
              )}
              <button className={btn} onClick={() => setEdit((e) => !e)}>
                {edit ? 'Done' : 'Edit'}
              </button>
              <button className={btn} disabled={!dirty} onClick={save}>
                Save
              </button>
              <button className={btn} onClick={() => window.print()}>
                Print / PDF
              </button>
              <button
                className={btn}
                onClick={async () => {
                  if (id && confirm(`Delete the report "${rep.title}"?`)) {
                    await deleteReport(id)
                    setId(null)
                    setRep(null)
                    refresh()
                  }
                }}
              >
                Delete
              </button>
              <span className='text-[10.5px] text-ink-3'>{dirty ? 'unsaved' : msg || rep.updated}</span>
            </div>
            <h1 className='mb-3 hidden text-[18px] font-semibold print:block'>{rep.title}</h1>
            <div className='flex flex-col gap-3'>
              {rep.items.map((it, i) => (
                <div key={i} className='relative'>
                  {edit && (
                    <div className='mb-1 flex gap-1 print:hidden'>
                      <button className={btn} disabled={i === 0} onClick={() => change((r) => (([r.items[i - 1], r.items[i]] = [r.items[i], r.items[i - 1]]), r))}>
                        ↑
                      </button>
                      <button className={btn} disabled={i === rep.items.length - 1} onClick={() => change((r) => (([r.items[i + 1], r.items[i]] = [r.items[i], r.items[i + 1]]), r))}>
                        ↓
                      </button>
                      {it.type === 'widget' && (
                        <button className={btn} onClick={() => change((r) => ((r.items[i] = { ...it, size: it.size === 'L' ? 'M' : 'L' }), r))}>
                          size {it.size}
                        </button>
                      )}
                      <button className={btn} onClick={() => change((r) => (r.items.splice(i, 1), r))}>
                        remove
                      </button>
                    </div>
                  )}
                  <ItemView it={it} edit={edit} onText={(text) => change((r) => ((r.items[i] = { type: 'text', text }), r))} />
                </div>
              ))}
              {edit && <AddItem onAdd={(it) => change((r) => (r.items.push(it), r))} />}
            </div>
          </div>
        )}
      </section>
    </main>
  )
}

function ItemView({ it, edit, onText }: { it: ReportItem; edit: boolean; onText: (t: string) => void }) {
  if (it.type === 'text')
    return edit ? (
      <textarea
        value={it.text}
        onChange={(e) => onText(e.target.value)}
        rows={4}
        className='w-full rounded border border-desk-rule bg-desk-bg p-2'
        aria-label='Note'
      />
    ) : (
      <div className='md leading-relaxed'>
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{it.text}</ReactMarkdown>
      </div>
    )
  if (it.type === 'ui') return <UiView spec={it} />
  return (
    <div className={cn('flex flex-col [&>section]:flex-1', it.size === 'L' && 'h-[420px]')}>
      <WidgetView widget={it.widget} params={it.params} size={it.size} />
    </div>
  )
}

function AddItem({ onAdd }: { onAdd: (it: ReportItem) => void }) {
  const [wid, setWid] = useState(WIDGETS[0]?.id ?? '')
  const [params, setParams] = useState('')
  const w = WIDGETS.find((x) => x.id === wid)
  const parsed = () =>
    Object.fromEntries(
      params
        .split(/[,\s]+/)
        .filter(Boolean)
        .map((kv) => kv.split('='))
        .filter((p) => p.length === 2)
    ) as Record<string, string>
  return (
    <div className='rounded-md border border-dashed border-desk-rule p-2 print:hidden'>
      <div className='flex flex-wrap items-center gap-2'>
        <select value={wid} onChange={(e) => setWid(e.target.value)} className='rounded border border-desk-rule bg-desk-bg px-1 py-0.5' aria-label='Widget'>
          {WIDGETS.map((x) => (
            <option key={x.id} value={x.id}>
              {x.id} · {x.name}
            </option>
          ))}
        </select>
        <input
          value={params}
          onChange={(e) => setParams(e.target.value)}
          placeholder={w?.params && w.params !== '–' ? `${w.params}=… (e.g. symbol=HPG)` : 'no parameters'}
          className='w-[220px] rounded border border-desk-rule bg-desk-bg px-2 py-0.5'
          aria-label='Parameters'
        />
        <button className={btn} onClick={() => onAdd({ type: 'widget', widget: wid, params: parsed(), size: 'M' })}>
          + widget
        </button>
        <button className={btn} onClick={() => onAdd({ type: 'text', text: '' })}>
          + note
        </button>
      </div>
      {w && <div className='mt-1 text-[10.5px] text-ink-3'>{w.shows} · fed by {w.fedBy}</div>}
    </div>
  )
}
