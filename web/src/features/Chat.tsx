// ASK CHAT: the assistant (DESIGN_DASHBOARD_UI.md §6). Two engines behind one stream: Claude Code (the
// local `claude` CLI, headless, read-only tools; server/app/ask_cc.py) or the Messages API (ask.py). Both
// use the same read-only desk sources as the screens; widgets and composed views (genui.tsx) in an
// answer render live from their source. Chats are saved by the server (server/app/chats.py) and reopen
// at /ASK/CHAT?c=<id>, continuing the same Claude Code session. No order path.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useSearch } from '@tanstack/react-router'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  ArrowDown,
  ArrowUp,
  BriefcaseBusiness,
  CalendarClock,
  Check,
  ChevronRight,
  Copy,
  Landmark,
  LayoutDashboard,
  Loader2,
  MessageSquare,
  PanelLeft,
  Pencil,
  Plus,
  RotateCcw,
  Scale,
  Search,
  Settings2,
  Square,
  Trash2,
  TrendingUp,
} from 'lucide-react'
import { WIDGETS, WidgetView } from '@/widgets/registry'
import type { WidgetCall } from '@/screens/types'
import { cn } from '@/lib/utils'
import { UiView, type UiSpec } from './genui'
import { addToReport } from './reportStore'
import { getLang, t as tr, useLang } from '@/lib/i18n'
import { DEMO } from '@/demo/demo'

type Part =
  | { kind: 'text'; text: string }
  | { kind: 'tool'; label: string }
  | { kind: 'widget'; call: WidgetCall }
  | { kind: 'ui'; spec: UiSpec }
  | { kind: 'error'; text: string }
  | { kind: 'done'; text: string }
type Turn = { role: 'user' | 'assistant'; parts: Part[]; done?: boolean; at?: string }
type Engine = 'claude' | 'api'
type Avail = { claude: boolean; claude_signed_in: boolean | null; api: boolean; default: Engine }
type ChatRow = { id: string; title: string; engine?: Engine; updated?: string; created?: string; questions: number }
type SavedChat = { id: string; title: string; engine?: Engine; turns: Turn[] }

const ENGINE_LABEL: Record<Engine, string> = { claude: 'Claude Code', api: 'API' }
const ENGINE_INFO: Record<Engine, string> = {
  claude: 'Your local Claude Code (claude -p) on its own sign-in. Read-only tools: desk sources, the vault, Read/Grep/Glob on the desk repo, web search.',
  api: 'The Anthropic Messages API. Needs a credential where the server runs (ant auth login or ANTHROPIC_API_KEY).',
}
const SUGGEST = [
  { icon: BriefcaseBusiness, title: 'Brief me', q: 'Brief me: the book, the risk mode and what is coming this week' },
  { icon: TrendingUp, title: 'HPG deal', q: 'What is the EV of the HPG deal and why?' },
  { icon: Scale, title: 'Stock weight', q: 'Why are we at this stock weight?' },
  { icon: CalendarClock, title: 'FPT catalysts', q: 'Show the deal card for FPT and its next catalysts' },
  { icon: Landmark, title: 'Compare banks', q: 'Compare MBB and CTG: valuation, quality and the desk view, as a table' },
  { icon: LayoutDashboard, title: 'Book view', q: 'Build me a view of the book: NAV, cash, exposure, positions and the EV ranking as a chart' },
]
const SUGGEST_VI = [
  { icon: BriefcaseBusiness, title: 'Tóm tắt nhanh', q: 'Tóm tắt cho tôi: mức cảnh báo rủi ro và những gì sắp diễn ra tuần này' },
  { icon: TrendingUp, title: 'Thương vụ HPG', q: 'EV của thương vụ HPG là bao nhiêu và vì sao?' },
  { icon: Scale, title: 'Tỷ trọng cổ phiếu', q: 'Vì sao desk đang để tỷ trọng cổ phiếu ở mức này?' },
  { icon: CalendarClock, title: 'Chất xúc tác FPT', q: 'Cho xem thẻ thương vụ FPT và các chất xúc tác sắp tới' },
  { icon: Landmark, title: 'So sánh ngân hàng', q: 'So sánh MBB và CTG: định giá, chất lượng tài sản và quan điểm của desk, dạng bảng' },
  { icon: LayoutDashboard, title: 'Dòng tiền', q: 'Dòng tiền đang chảy về đâu? Dựng cho tôi một màn hình về các kênh tài sản' },
]

const textOf = (t: Turn) =>
  t.parts
    .filter((p): p is { kind: 'text'; text: string } => p.kind === 'text')
    .map((p) => p.text)
    .join('\n\n')

export function Chat() {
  const qc = useQueryClient()
  const nav = useNavigate()
  const search = useSearch({ strict: false }) as { c?: string }
  const [turns, setTurns] = useState<Turn[]>([])
  const [title, setTitle] = useState<string | null>(null)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [loadingChat, setLoadingChat] = useState(false)
  const [sideOpen, setSideOpen] = useState(() => {
    const v = localStorage.getItem('ask.side')
    return v === null ? window.innerWidth >= 1200 : v !== '0'
  })
  const conv = useRef<string | null>(null)
  const abort = useRef<AbortController | null>(null)
  const box = useRef<HTMLTextAreaElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const pinned = useRef(true)
  const run = useRef(0) // bumped when the visible chat changes; a stale stream stops writing
  const [atBottom, setAtBottom] = useState(true)

  const engines = useQuery({
    queryKey: ['ask-engines'],
    queryFn: async () => (await (await fetch('/api/ask/engines')).json()) as Avail,
    staleTime: 60_000,
  })
  const [picked, setPicked] = useState<Engine | null>(() => (localStorage.getItem('ask.engine') as Engine | null) ?? null)
  const engine: Engine = picked ?? engines.data?.default ?? 'claude'

  const setChatParam = useCallback((id: string | undefined) => nav({ to: '.', search: (p: Record<string, unknown>) => ({ ...p, c: id }) } as never), [nav])

  // Open the chat named in the URL (?c=ID), or start empty.
  useEffect(() => {
    const id = search.c
    if (!id) {
      if (conv.current && !busy) {
        conv.current = null
        setTurns([])
        setTitle(null)
      }
      return
    }
    if (id === conv.current) return
    run.current++
    abort.current?.abort()
    conv.current = id
    setLoadingChat(true)
    fetch(`/api/chats/${id}`)
      .then((r) => (r.ok ? (r.json() as Promise<SavedChat>) : Promise.reject(new Error('This chat no longer exists.'))))
      .then((c) => {
        if (conv.current !== id) return
        setTurns(c.turns.map((t) => ({ ...t, done: true })))
        setTitle(c.title)
        if (c.engine) setPicked(c.engine)
        pinned.current = true
      })
      .catch((e: Error) => {
        setTurns([{ role: 'assistant', parts: [{ kind: 'error', text: e.message }], done: true }])
        setTitle(null)
      })
      .finally(() => setLoadingChat(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search.c])

  // Follow the answer while it streams, unless the reader scrolled up.
  useLayoutEffect(() => {
    const el = scroller.current
    if (el && pinned.current) el.scrollTop = el.scrollHeight
  }, [turns])
  const content = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = content.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      const sc = scroller.current
      if (sc && pinned.current) sc.scrollTop = sc.scrollHeight
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [turns.length > 0, loadingChat])
  const onScroll = () => {
    const el = scroller.current
    if (!el) return
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 60
    pinned.current = near
    setAtBottom(near)
  }
  const toBottom = () => {
    const el = scroller.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    pinned.current = true
  }

  const patchFor = (my: number) => (f: (t: Turn) => void) =>
    my === run.current &&
    setTurns((ts) => {
      if (!ts.length) return ts
      const copy = ts.slice()
      const last = { ...copy[copy.length - 1], parts: copy[copy.length - 1].parts.slice() }
      f(last)
      copy[copy.length - 1] = last
      return copy
    })

  async function send(q: string) {
    q = q.trim()
    if (!q || busy) return
    setInput('')
    if (box.current) box.current.style.height = 'auto'
    setBusy(true)
    pinned.current = true
    if (!conv.current) setTitle(q.length > 80 ? q.slice(0, 77) + '…' : q)
    setTurns((ts) => [...ts, { role: 'user', parts: [{ kind: 'text', text: q }] }, { role: 'assistant', parts: [] }])
    const ac = new AbortController()
    abort.current = ac
    const my = run.current
    const patch = patchFor(my)
    try {
      const r = await fetch('/api/ask', {
        signal: ac.signal,
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question: q, engine, conversation: conv.current, widgets: WIDGETS.map((w) => ({ id: w.id, params: w.params, shows: w.shows })) }),
      })
      if (!r.body) throw new Error(`HTTP ${r.status}`)
      const reader = r.body.getReader()
      const dec = new TextDecoder()
      let buf = ''
      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        buf += dec.decode(value, { stream: true })
        let i
        while ((i = buf.indexOf('\n\n')) >= 0) {
          const chunk = buf.slice(0, i)
          buf = buf.slice(i + 2)
          const ev = /^event: (.*)$/m.exec(chunk)?.[1]
          const data = JSON.parse(/^data: (.*)$/m.exec(chunk)?.[1] ?? '{}')
          if (my !== run.current) continue
          if (ev === 'conversation') {
            if (conv.current !== data.id) {
              conv.current = data.id
              setChatParam(data.id)
            }
            qc.invalidateQueries({ queryKey: ['chats'] })
          } else if (ev === 'text')
            patch((t) => {
              const lastPart = t.parts[t.parts.length - 1]
              if (lastPart?.kind === 'text') t.parts[t.parts.length - 1] = { kind: 'text', text: lastPart.text + data.t }
              else t.parts.push({ kind: 'text', text: data.t })
            })
          else if (ev === 'tool') patch((t) => t.parts.push({ kind: 'tool', label: data.label }))
          else if (ev === 'widget') patch((t) => t.parts.push({ kind: 'widget', call: { widget: data.widget, params: data.params, size: data.size } }))
          else if (ev === 'ui') patch((t) => t.parts.push({ kind: 'ui', spec: { title: data.title, blocks: data.blocks ?? [] } }))
          else if (ev === 'error') patch((t) => t.parts.push({ kind: 'error', text: data.message }))
          else if (ev === 'done' && data.turns)
            patch((t) => t.parts.push({ kind: 'done', text: `${ENGINE_LABEL[engine]} · ${data.turns} turns` }))
        }
      }
    } catch (e) {
      const stopped = (e as Error).name === 'AbortError'
      patch((t) => t.parts.push({ kind: 'error', text: stopped ? 'Stopped.' : String((e as Error).message ?? e) }))
    } finally {
      if (abort.current === ac) abort.current = null
      patch((t) => (t.done = true))
      setBusy(false)
      qc.invalidateQueries({ queryKey: ['chats'] })
      box.current?.focus()
    }
  }

  function newChat() {
    run.current++
    abort.current?.abort()
    if (conv.current) fetch(`/api/ask/${conv.current}`, { method: 'DELETE' })
    conv.current = null
    setTurns([])
    setTitle(null)
    setChatParam(undefined)
    setTimeout(() => box.current?.focus())
  }
  const pick = (e: Engine) => {
    localStorage.setItem('ask.engine', e)
    setPicked(e)
    newChat()
  }
  const toggleSide = () =>
    setSideOpen((o) => {
      localStorage.setItem('ask.side', o ? '0' : '1')
      return !o
    })
  const retry = () => {
    const lastQ = [...turns].reverse().find((t) => t.role === 'user')
    if (lastQ) send(textOf(lastQ))
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'o') {
        e.preventDefault()
        newChat()
      } else if (e.key === 'Escape' && busy) abort.current?.abort()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const asked = turns.filter((t) => t.role === 'user').length
  const lastIdx = turns.length - 1
  return (
    <main className='flex min-h-0 flex-1'>
      {sideOpen && <History active={conv.current} onOpen={(id) => setChatParam(id)} onNew={newChat} onDeleted={(id) => id === conv.current && newChat()} />}
      <div className='flex min-w-0 flex-1 flex-col'>
        <header className='flex h-10 flex-none items-center gap-2 border-b border-desk-rule bg-desk-panel px-2'>
          <button type='button' onClick={toggleSide} title={sideOpen ? 'Hide chats' : 'Show chats'} aria-label='Toggle chat history' className='grid size-7 place-items-center rounded text-ink-3 hover:bg-desk-chip hover:text-ink'>
            <PanelLeft size={15} />
          </button>
          <div className='min-w-0 truncate text-[12.5px] font-semibold'>{title ?? tr('New chat')}</div>
          {asked > 0 && <div className='flex-none text-[11px] text-ink-3'>{getLang() === 'vi' ? `${asked} câu hỏi` : `${asked} question${asked > 1 ? 's' : ''}`}</div>}
          <div className='flex-1' />
          {!sideOpen && (
            <button type='button' onClick={newChat} title='New chat (⌘⇧O)' className='flex flex-none items-center gap-1 rounded border border-desk-rule px-2 py-0.5 text-[11.5px] whitespace-nowrap text-ink-2 hover:border-fn hover:text-ink'>
              <Plus size={13} /> {tr('New chat')}
            </button>
          )}
          <SettingsMenu engine={engine} avail={engines.data} disabled={busy} inChat={asked > 0} onPick={pick} onOpen={() => engines.refetch()} />
        </header>

        <div className='relative min-h-0 flex-1'>
          <div ref={scroller} onScroll={onScroll} className='absolute inset-0 overflow-auto'>
            {loadingChat ? (
              <div className='flex h-full items-center justify-center gap-2 text-ink-3'>
                <Loader2 size={14} className='animate-spin' /> {tr('Opening chat…')}
              </div>
            ) : turns.length === 0 ? (
              <Empty onAsk={send} />
            ) : (
              <div ref={content} className='mx-auto flex max-w-[860px] flex-col gap-6 px-5 py-6'>
                {turns.map((t, i) => (
                  <TurnView key={i} t={t} live={busy && i === lastIdx} onRetry={!busy && i === lastIdx ? retry : undefined} />
                ))}
              </div>
            )}
          </div>
          {!atBottom && turns.length > 0 && (
            <button
              type='button'
              onClick={toBottom}
              aria-label='Scroll to the latest'
              className='absolute bottom-3 left-1/2 grid size-8 -translate-x-1/2 place-items-center rounded-full border border-desk-rule bg-desk-panel text-ink-2 shadow-lg hover:text-ink'
            >
              <ArrowDown size={15} />
            </button>
          )}
        </div>

        <form
          className='flex-none px-5 pt-2 pb-3'
          onSubmit={(e) => {
            e.preventDefault()
            send(input)
          }}
        >
          <div className='mx-auto max-w-[860px]'>
            <div className='flex items-end gap-2 rounded-lg border border-desk-rule bg-desk-panel px-3 py-2 shadow-sm focus-within:border-fn'>
              <textarea
                ref={box}
                autoFocus
                value={input}
                onChange={(e) => {
                  setInput(e.target.value)
                  e.target.style.height = 'auto'
                  e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault()
                    send(input)
                  }
                }}
                rows={1}
                placeholder={asked > 0 ? tr('Ask a follow-up…') : tr('Ask about the book, a deal, a company, the house view…')}
                className='max-h-[200px] min-h-[22px] flex-1 resize-none bg-transparent py-0.5 leading-snug outline-none placeholder:text-ink-3'
                aria-label='Question'
              />
              {busy ? (
                <button type='button' onClick={() => abort.current?.abort()} aria-label='Stop' title='Stop (Esc)' className='grid size-7 flex-none place-items-center rounded-md border border-down/70 text-down hover:bg-down/10'>
                  <Square size={11} fill='currentColor' />
                </button>
              ) : (
                <button type='submit' disabled={!input.trim()} aria-label='Send' title='Send (Enter)' className='grid size-7 flex-none place-items-center rounded-md bg-fn text-white disabled:opacity-30'>
                  <ArrowUp size={15} />
                </button>
              )}
            </div>
            <div className='mt-1 flex gap-3 px-1 text-[10.5px] text-ink-3'>
              <span className='hidden truncate md:inline'>{tr('Enter to send · Shift+Enter new line · ⌘⇧O new chat')}</span>
              <span className='flex-1' />
              <span className='whitespace-nowrap'>{DEMO ? (getLang() === 'vi' ? 'demo · phát lại câu trả lời đã ghi' : 'demo · replaying recorded answers') : ENGINE_LABEL[engine]} · {tr('read-only · paper desk')}</span>
            </div>
          </div>
        </form>
      </div>
    </main>
  )
}

// The demo suggests the questions it has recorded answers for (demo.ts replays them).
const DEMO_ICONS = [BriefcaseBusiness, TrendingUp, Landmark, LayoutDashboard, Scale, CalendarClock]
function useDemoSuggest() {
  const q = useQuery({
    queryKey: ['demo-suggest'],
    queryFn: async () => (await (await fetch('/api/chats')).json()) as (ChatRow & { q?: string })[],
    enabled: DEMO,
    staleTime: Infinity,
  })
  return (q.data ?? []).slice(0, 9).map((c, i) => {
    const text = c.q ?? c.title
    return { icon: DEMO_ICONS[i % DEMO_ICONS.length], title: text.split(/[?:.,]/)[0].slice(0, 40), q: text }
  })
}

function Empty({ onAsk }: { onAsk: (q: string) => void }) {
  const lang = useLang()
  const demo = useDemoSuggest()
  const suggest = DEMO ? demo : lang === 'vi' ? SUGGEST_VI : SUGGEST
  return (
    <div className='mx-auto flex min-h-full max-w-[760px] flex-col justify-center gap-5 px-5 py-8'>
      <div>
        <div className='flex items-center gap-2 text-[18px] font-semibold'>
          <MessageSquare size={18} className='text-fn' /> {tr('What do you want to know?')}
        </div>
        <p className='mt-1 max-w-[600px] text-ink-2'>
          {tr("Answers come from the desk's read-only sources and the vault. Tables, charts and figures render live from those sources, so the model never types a number. No orders, ever.")}
        </p>
        {DEMO && (
          <p className='mt-2 max-w-[600px] rounded border border-fn/40 bg-fn/5 px-2 py-1 text-[11.5px] text-ink-2'>
            {lang === 'vi'
              ? 'Bản demo: không có Claude phía sau. Câu hỏi của bạn được ghép với câu gần nhất trong các cuộc trò chuyện thật đã ghi lại, và câu trả lời được phát lại đúng như desk đã trả lời.'
              : 'Demo: no Claude behind it. Your question is matched to the closest of the recorded real conversations, and that answer is replayed as the desk gave it.'}
          </p>
        )}
      </div>
      <div className='grid grid-cols-2 gap-2 lg:grid-cols-3'>
        {suggest.map((s) => (
          <button key={s.title} onClick={() => onAsk(s.q)} className='group flex flex-col gap-1 rounded-md border border-desk-rule bg-desk-panel p-3 text-left transition-colors hover:border-fn'>
            <div className='flex items-center gap-1.5 text-[12px] font-semibold text-ink'>
              <s.icon size={14} className='text-fn' /> {s.title}
            </div>
            <div className='text-[11.5px] leading-snug text-ink-3 group-hover:text-ink-2'>{s.q}</div>
          </button>
        ))}
      </div>
    </div>
  )
}

// ---- history

function bucket(iso?: string): string {
  if (!iso) return tr('Older')
  const d = new Date(iso)
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const diff = Math.round((day(new Date()) - day(d)) / 86_400_000)
  return tr(diff <= 0 ? 'Today' : diff === 1 ? 'Yesterday' : diff < 7 ? 'This week' : diff < 31 ? 'This month' : 'Older')
}

function History({ active, onOpen, onNew, onDeleted }: { active: string | null; onOpen: (id: string) => void; onNew: () => void; onDeleted: (id: string) => void }) {
  const qc = useQueryClient()
  const [q, setQ] = useState('')
  const chats = useQuery({
    queryKey: ['chats'],
    queryFn: async () => (await (await fetch('/api/chats')).json()) as ChatRow[],
    staleTime: 10_000,
  })
  const rows = (chats.data ?? []).filter((c) => !q || c.title.toLowerCase().includes(q.toLowerCase()))
  const groups: [string, ChatRow[]][] = []
  for (const r of rows) {
    const b = bucket(r.updated)
    const g = groups.find((x) => x[0] === b)
    if (g) g[1].push(r)
    else groups.push([b, [r]])
  }
  return (
    <aside className='flex w-[248px] flex-none flex-col border-r border-desk-rule bg-desk-panel'>
      <div className='flex flex-none flex-col gap-2 p-2'>
        <button type='button' onClick={onNew} title='New chat (⌘⇧O)' className='flex items-center justify-center gap-1.5 rounded-md border border-desk-rule py-1.5 text-[12px] font-semibold text-ink hover:border-fn'>
          <Plus size={14} /> {tr('New chat')}
        </button>
        <label className='flex items-center gap-1.5 rounded border border-desk-rule bg-desk-bg px-2 focus-within:border-fn'>
          <Search size={12} className='text-ink-3' />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr('Search chats')} aria-label='Search chats' className='min-w-0 flex-1 bg-transparent py-1 text-[11.5px] outline-none placeholder:text-ink-3' />
        </label>
      </div>
      <div className='min-h-0 flex-1 overflow-auto px-1.5 pb-2'>
        {chats.isLoading && <div className='px-2 py-1 text-[11px] text-ink-3'>Loading…</div>}
        {!chats.isLoading && rows.length === 0 && <div className='px-2 py-1 text-[11px] text-ink-3'>{tr(q ? 'No chat matches.' : 'No saved chats yet.')}</div>}
        {groups.map(([label, list]) => (
          <div key={label} className='mb-2'>
            <div className='px-2 pt-1 pb-0.5 text-[10px] font-semibold tracking-wide text-ink-3 uppercase'>{label}</div>
            {list.map((c) => (
              <HistoryRow
                key={c.id}
                c={c}
                active={c.id === active}
                onOpen={() => onOpen(c.id)}
                onChanged={() => qc.invalidateQueries({ queryKey: ['chats'] })}
                onDeleted={() => {
                  qc.invalidateQueries({ queryKey: ['chats'] })
                  onDeleted(c.id)
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </aside>
  )
}

function HistoryRow({ c, active, onOpen, onChanged, onDeleted }: { c: ChatRow; active: boolean; onOpen: () => void; onChanged: () => void; onDeleted: () => void }) {
  const [mode, setMode] = useState<'view' | 'rename' | 'confirm'>('view')
  const [name, setName] = useState(c.title)
  const when = c.updated ? new Date(c.updated) : null
  if (mode === 'rename')
    return (
      <form
        className='px-1 py-0.5'
        onSubmit={async (e) => {
          e.preventDefault()
          await fetch(`/api/chats/${c.id}`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title: name }) })
          setMode('view')
          onChanged()
        }}
      >
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => setMode('view')}
          onKeyDown={(e) => e.key === 'Escape' && setMode('view')}
          aria-label='Chat title'
          className='w-full rounded border border-fn bg-desk-bg px-1.5 py-1 text-[12px] outline-none'
        />
      </form>
    )
  return (
    <div className={cn('group relative rounded-md', active ? 'bg-desk-chip' : 'hover:bg-desk-chip/60')}>
      <button type='button' onClick={onOpen} className='block w-full px-2 py-1.5 pr-12 text-left' title={c.title}>
        <div className={cn('truncate text-[12px]', active ? 'text-ink' : 'text-ink-2')}>{c.title}</div>
        <div className='truncate text-[10.5px] text-ink-3'>
          {when?.toLocaleString(getLang() === 'vi' ? 'vi-VN' : undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })} · {getLang() === 'vi' ? `${c.questions} câu hỏi` : `${c.questions} question${c.questions === 1 ? '' : 's'}`}
        </div>
      </button>
      <div className={cn('absolute top-1.5 right-1 gap-0.5', mode === 'confirm' ? 'flex' : 'hidden group-hover:flex')}>
        {mode === 'confirm' ? (
          <>
            <button
              type='button'
              title='Delete this chat'
              onClick={async () => {
                await fetch(`/api/chats/${c.id}`, { method: 'DELETE' })
                onDeleted()
              }}
              className='rounded bg-down px-1.5 text-[10.5px] font-semibold text-white'
            >
              Delete
            </button>
            <button type='button' onClick={() => setMode('view')} className='rounded border border-desk-rule bg-desk-bg px-1.5 text-[10.5px] text-ink-2'>
              Keep
            </button>
          </>
        ) : (
          <>
            <button type='button' title='Rename' aria-label='Rename chat' onClick={() => setMode('rename')} className='grid size-5 place-items-center rounded text-ink-3 hover:bg-desk-bg hover:text-ink'>
              <Pencil size={11} />
            </button>
            <button type='button' title='Delete' aria-label='Delete chat' onClick={() => setMode('confirm')} className='grid size-5 place-items-center rounded text-ink-3 hover:bg-desk-bg hover:text-down'>
              <Trash2 size={11} />
            </button>
          </>
        )}
      </div>
    </div>
  )
}

// ---- settings

function SettingsMenu({
  engine,
  avail,
  disabled,
  inChat,
  onPick,
  onOpen,
}: {
  engine: Engine
  avail?: Avail
  disabled: boolean
  inChat: boolean
  onPick: (e: Engine) => void
  onOpen: () => void
}) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const needsLogin = engine === 'claude' && avail?.claude_signed_in === false
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !box.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('mousedown', close)
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('mousedown', close)
      window.removeEventListener('keydown', close)
    }
  }, [open])
  return (
    <div ref={box} className='relative'>
      <button
        type='button'
        onClick={() => {
          if (!open) onOpen()
          setOpen((o) => !o)
        }}
        aria-expanded={open}
        aria-label='Assistant settings'
        className={cn('flex flex-none items-center gap-1.5 rounded border px-2 py-0.5 text-[11.5px] whitespace-nowrap hover:text-ink', open ? 'border-fn text-ink' : 'border-desk-rule text-ink-2')}
      >
        <span className={cn('size-1.5 rounded-full', avail?.[engine] === false ? 'bg-down' : needsLogin ? 'bg-sym' : 'bg-up')} title={needsLogin ? 'Claude Code is not signed in' : undefined} />
        {ENGINE_LABEL[engine]}
        <Settings2 size={13} />
      </button>
      {open && (
        <div className='absolute top-full right-0 z-30 mt-1 w-[320px] rounded-md border border-desk-rule bg-desk-panel p-2 shadow-xl' role='radiogroup' aria-label='Engine'>
          <div className='px-1 pb-1.5 text-[10.5px] font-semibold tracking-wide text-ink-3 uppercase'>Engine</div>
          {(['claude', 'api'] as Engine[]).map((e) => {
            const off = avail?.[e] === false
            return (
              <button
                key={e}
                type='button'
                role='radio'
                aria-checked={engine === e}
                disabled={disabled || off}
                onClick={() => {
                  if (e !== engine) onPick(e)
                  setOpen(false)
                }}
                className={cn('mb-1 flex w-full gap-2 rounded border p-2 text-left disabled:opacity-40', engine === e ? 'border-fn bg-desk-bg' : 'border-transparent hover:border-desk-rule')}
              >
                <span className={cn('mt-1 grid size-3 flex-none place-items-center rounded-full border', engine === e ? 'border-fn' : 'border-ink-3')}>
                  {engine === e && <span className='size-1.5 rounded-full bg-fn' />}
                </span>
                <span>
                  <span className='text-[12px] font-semibold'>
                    {ENGINE_LABEL[e]}
                    {off && <span className='ml-1 font-normal text-down'>not found</span>}
                    {e === 'claude' && !off && avail?.claude_signed_in === false && <span className='ml-1 font-normal text-sym'>sign in needed</span>}
                    {e === 'claude' && avail?.claude_signed_in === true && <span className='ml-1 font-normal text-up'>signed in</span>}
                  </span>
                  <span className='block text-[11px] leading-snug text-ink-3'>{ENGINE_INFO[e]}</span>
                </span>
              </button>
            )
          })}
          {needsLogin && (
            <div className='mb-1.5 rounded border border-sym/40 bg-sym/5 px-2 py-1.5 text-[11px] text-ink-2'>
              Claude Code is not signed in on this machine. Run <code className='text-sym'>claude auth login</code> in a terminal, then ask.
            </div>
          )}
          <div className='border-t border-desk-rule px-1 pt-1.5 text-[10.5px] text-ink-3'>
            {inChat ? 'Switching the engine starts a new chat; this one stays in the history.' : 'Chats are saved and can be reopened from the history.'}
            {disabled ? ' Wait for the answer to finish.' : ''}
          </div>
        </div>
      )}
    </div>
  )
}

// ---- turns

type Seg = { kind: 'steps'; labels: string[] } | { kind: 'part'; part: Part }

function segments(parts: Part[]): Seg[] {
  const out: Seg[] = []
  for (const p of parts) {
    const last = out[out.length - 1]
    if (p.kind === 'tool') {
      if (last?.kind === 'steps') last.labels.push(p.label)
      else out.push({ kind: 'steps', labels: [p.label] })
    } else out.push({ kind: 'part', part: p })
  }
  return out
}

function Steps({ labels, live }: { labels: string[]; live: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <div className='text-[11px] text-ink-3'>
      <button type='button' onClick={() => setOpen((o) => !o)} className='flex items-center gap-1 hover:text-ink-2'>
        {live ? <Loader2 size={12} className='animate-spin text-fn' /> : <ChevronRight size={12} className={cn('transition-transform', open && 'rotate-90')} />}
        <span className={cn(live && 'text-ink-2')}>{live ? labels[labels.length - 1] : getLang() === 'vi' ? `${labels.length} bước` : `${labels.length} step${labels.length > 1 ? 's' : ''}`}</span>
        {live && labels.length > 1 && <span>· {getLang() === 'vi' ? 'bước' : 'step'} {labels.length}</span>}
      </button>
      {open && (
        <ul className='mt-1 ml-1.5 border-l border-desk-rule pl-3 font-mono text-[10.5px] leading-relaxed'>
          {labels.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

function TurnView({ t, live, onRetry }: { t: Turn; live: boolean; onRetry?: () => void }) {
  if (t.role === 'user')
    return <div className='max-w-[75%] self-end rounded-lg rounded-br-sm bg-desk-chip px-3 py-2 whitespace-pre-wrap'>{textOf(t)}</div>
  const segs = segments(t.parts)
  const streaming = live && !t.done
  const failed = t.parts.some((p) => p.kind === 'error')
  const meta = t.parts.find((p): p is { kind: 'done'; text: string } => p.kind === 'done')
  return (
    <div className='group flex flex-col gap-3'>
      {segs.map((s, i) =>
        s.kind === 'steps' ? (
          <Steps key={i} labels={s.labels} live={streaming && i === segs.length - 1} />
        ) : s.part.kind === 'done' ? null : (
          <PartView key={i} p={s.part} />
        )
      )}
      {streaming && (segs.length === 0 || segs[segs.length - 1].kind !== 'steps') && (
        <div className='flex items-center gap-1.5 text-[11px] text-ink-3'>
          <Loader2 size={12} className='animate-spin text-fn' /> {tr(segs.length === 0 ? 'Thinking…' : 'Writing…')}
        </div>
      )}
      {!streaming && (
        <div className='flex h-5 items-center gap-1 text-ink-3'>
          {textOf(t) && <CopyButton text={textOf(t)} />}
          {failed && onRetry && (
            <button type='button' onClick={onRetry} className='flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] hover:bg-desk-chip hover:text-ink'>
              <RotateCcw size={11} /> {tr('Retry')}
            </button>
          )}
          {meta && <span className='ml-1 font-mono text-[10px] opacity-0 transition-opacity group-hover:opacity-100'>{meta.text}</span>}
        </div>
      )}
    </div>
  )
}

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type='button'
      title='Copy the answer text'
      aria-label='Copy answer'
      onClick={async () => {
        await navigator.clipboard.writeText(text)
        setDone(true)
        setTimeout(() => setDone(false), 1500)
      }}
      className='grid size-5 place-items-center rounded opacity-0 transition-opacity group-hover:opacity-100 hover:bg-desk-chip hover:text-ink'
    >
      {done ? <Check size={12} className='text-up' /> : <Copy size={12} />}
    </button>
  )
}

function PartView({ p }: { p: Part }) {
  switch (p.kind) {
    case 'text':
      return (
        <div className='md leading-relaxed'>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{p.text}</ReactMarkdown>
        </div>
      )
    case 'widget':
      return <WidgetCard call={p.call} />
    case 'ui':
      return <UiCard spec={p.spec} />
    case 'error':
      return (
        <div className='md rounded-md border border-down/50 bg-down/5 px-3 py-2 text-down'>
          <ReactMarkdown>{p.text}</ReactMarkdown>
        </div>
      )
    default:
      return null
  }
}

function SaveButton({ onSave }: { onSave: () => Promise<void> }) {
  const [saved, setSaved] = useState(false)
  return (
    <button
      onClick={async () => {
        await onSave()
        setSaved(true)
      }}
      className='absolute top-2 right-2 z-10 hidden rounded border border-desk-rule bg-desk-bg px-1.5 text-[10.5px] text-ink-2 group-hover/card:block hover:text-ink'
    >
      {tr(saved ? '✓ in Scratch report' : '+ report')}
    </button>
  )
}

function WidgetCard({ call }: { call: WidgetCall }) {
  if (call.size === 'S') return <WidgetView {...call} />
  return (
    <div className='group/card relative max-w-[560px]'>
      <WidgetView {...call} />
      <SaveButton onSave={() => addToReport('scratch', { type: 'widget', ...call })} />
    </div>
  )
}

function UiCard({ spec }: { spec: UiSpec }) {
  return (
    <div className='group/card relative'>
      <UiView spec={spec} />
      <SaveButton onSave={() => addToReport('scratch', { type: 'ui', ...spec })} />
    </div>
  )
}
