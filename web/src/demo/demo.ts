// ASK in the demo replays the desk's recorded conversations (scripts/demo/build.py exports them) through the real
// chat UI: the question is matched to the closest recorded one and its answer is streamed back as the live server
// would (steps, widgets, text), at a reading pace. Nothing is sent anywhere.
// The public demo build (`vite build --mode demo`, VITE_DEMO=1): no server, no desk. Every GET /api/... call is
// answered from a recorded snapshot under /demo/ (scripts/demo/), anything else is refused. policy.json says what is
// never recorded or shown: the book, deals, theses, the research workflow and anything that marks a holding.
import rawPolicy from './policy.json'

type Policy = { open_book?: boolean; hide_areas: string[]; hide_fns: string[]; deny_sources: string[]; deny_source_prefixes: string[]; deny_paths: string[] }
const policy = rawPolicy as unknown as Policy

export const DEMO = import.meta.env.VITE_DEMO === '1'
export const DEMO_POLICY = policy

/** File key of an API URL, the same rule as server/app/demo_record.py. */
export function demoKey(url: string): string {
  const u = new URL(url, 'http://x')
  const clean = (s: string) => decodeURIComponent(s).replace(/[^A-Za-z0-9._-]/g, '_')
  const path = clean(u.pathname.replace(/^\/api\//, ''))
  const q = u.search.slice(1)
  return q ? `${path}~${clean(q)}` : path
}

export function demoDenied(url: string): boolean {
  const p = new URL(url, 'http://x').pathname
  if (policy.deny_paths.some((d) => p === d || p.startsWith(d + '/'))) return true
  const m = p.match(/^\/api\/src\/([^/]+)/)
  if (m) {
    const name = decodeURIComponent(m[1])
    return policy.deny_sources.includes(name) || policy.deny_source_prefixes.some((x) => name.startsWith(x))
  }
  return false
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

/** Route /api/* to the snapshot. Called once before the app renders. */
export function installDemoFetch() {
  const real = window.fetch.bind(window)
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const path = new URL(url, location.href).pathname
    if (path === '/api/health') return json(200, { ok: true, demo: true, paper_only: true })
    const chat = await chatRoute(path, url, input, init, real)
    if (chat) return chat
    if (!path.startsWith('/api/')) return real(input, init)
    const method = (init?.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase()
    if (method !== 'GET' || demoDenied(url)) return json(403, { detail: 'Not in the public demo' })
    const r = await real(`/demo/${demoKey(url)}.json`)
    if (!r.ok) return json(404, { detail: 'Not in the demo snapshot' })
    return r
  }
}

type DemoPart = { kind: string; text?: string; label?: string; call?: { widget: string; params?: unknown; size?: string }; spec?: { title?: string; blocks?: unknown[] } }
type DemoTurn = { role: 'user' | 'assistant'; parts: DemoPart[] }
type DemoChat = { id: string; title: string; turns: DemoTurn[] }
type ChatRow = { id: string; title: string }

let chatList: Promise<ChatRow[]> | null = null
const chatCache = new Map<string, Promise<DemoChat | null>>()
const loadList = (real: typeof fetch): Promise<ChatRow[]> =>
  (chatList ??= real('/demo/chats.json').then((r) => (r.ok ? (r.json() as Promise<ChatRow[]>) : [])).catch(() => []))
const loadChat = (real: typeof fetch, id: string) => {
  if (!chatCache.has(id)) chatCache.set(id, real(`/demo/chats_${id.replace(/[^A-Za-z0-9_-]/g, '_')}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null))
  return chatCache.get(id)!
}

const words = (s: string) => new Set(s.toLowerCase().normalize('NFC').split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1))
/** The recorded answer closest to the question: exact first, then the share of the question's words it covers (Jaccard breaks ties). */
async function match(real: typeof fetch, q: string, prefer: string | null): Promise<{ chat: DemoChat; turn: number } | null> {
  const rows = await loadList(real)
  const chats = (await Promise.all(rows.map((r) => loadChat(real, r.id)))).filter((c): c is DemoChat => !!c)
  const qw = words(q)
  let best: { chat: DemoChat; turn: number; score: number } | null = null
  for (const c of chats)
    c.turns.forEach((t, i) => {
      if (t.role !== 'user' || !c.turns[i + 1]) return
      const tx = t.parts.map((p) => p.text ?? '').join(' ')
      const tw = words(tx)
      const inter = [...qw].filter((w) => tw.has(w)).length
      let score = tx.trim() === q.trim() ? 10 : inter / Math.max(1, qw.size) + 0.2 * (inter / Math.max(1, new Set([...qw, ...tw]).size))
      if (prefer && c.id === prefer) score += 0.05
      if (!best || score > best.score) best = { chat: c, turn: i + 1, score }
    })
  return best ? { chat: (best as { chat: DemoChat }).chat, turn: (best as { turn: number }).turn } : null
}

const sse = (ev: string, data: unknown) => `event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`
const wait = (ms: number, signal?: AbortSignal | null) =>
  new Promise<void>((ok, no) => {
    const t = setTimeout(ok, ms)
    signal?.addEventListener('abort', () => { clearTimeout(t); no(new DOMException('Stopped', 'AbortError')) }, { once: true })
  })

/** A recorded answer as the server's event stream, paced like a live answer (about 20 s for a long one). */
function replay(chat: DemoChat, turn: number, signal: AbortSignal | null | undefined, newConv: boolean): Response {
  const enc = new TextEncoder()
  const parts = chat.turns[turn].parts
  const chars = parts.reduce((n, p) => n + (p.kind === 'text' ? (p.text ?? '').length : 0), 0)
  const cps = Math.max(220, chars / 18)        // characters per second
  const body = new ReadableStream<Uint8Array>({
    async start(ctl) {
      const put = (ev: string, d: unknown) => ctl.enqueue(enc.encode(sse(ev, d)))
      try {
        if (newConv) put('conversation', { id: chat.id })
        await wait(700, signal)
        let tools = 0
        for (const p of parts) {
          if (p.kind === 'tool') { await wait(450 + Math.random() * 650, signal); put('tool', { label: p.label }); tools++ }
          else if (p.kind === 'widget' && p.call) { await wait(500, signal); put('widget', p.call) }
          else if (p.kind === 'ui' && p.spec) { await wait(600, signal); put('ui', p.spec) }
          else if (p.kind === 'text' && p.text) {
            const tx = p.text
            for (let i = 0; i < tx.length; ) {
              const n = 6 + Math.floor(Math.random() * 18)
              put('text', { t: tx.slice(i, i + n) })
              i += n
              await wait((n / cps) * 1000, signal)
            }
          }
        }
        put('done', { turns: Math.max(1, tools) })
        ctl.close()
      } catch (e) {
        ctl.error(e)
      }
    },
  })
  return new Response(body, { status: 200, headers: { 'content-type': 'text/event-stream' } })
}

/** ASK's endpoints in the demo: engines, the chat list and chats from the export, POST /api/ask as a replay. */
async function chatRoute(path: string, url: string, input: RequestInfo | URL, init: RequestInit | undefined, real: typeof fetch): Promise<Response | null> {
  const method = (init?.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase()
  if (path === '/api/ask/engines') return json(200, { claude: true, claude_signed_in: true, api: false, default: 'claude' })
  if (path === '/api/chats' && method === 'GET') return json(200, await loadList(real))
  const m = path.match(/^\/api\/chats\/([^/]+)$/)
  if (m && method === 'GET') {
    const c = await loadChat(real, decodeURIComponent(m[1]))
    return c ? json(200, c) : json(404, { detail: 'Not in the demo' })
  }
  if (path === '/api/ask' && method === 'POST') {
    const b = JSON.parse(String(init?.body ?? '{}')) as { question?: string; conversation?: string | null }
    const hit = await match(real, b.question ?? '', b.conversation ?? null)
    if (!hit) return json(404, { detail: 'No recorded answer in the demo' })
    return replay(hit.chat, hit.turn, init?.signal, !b.conversation)
  }
  if (path.startsWith('/api/ask/') || path.startsWith('/api/chats')) return json(200, { ok: true, demo: true })
  void url
  return null
}
