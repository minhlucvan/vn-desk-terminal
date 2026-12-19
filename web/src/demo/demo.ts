// The public demo build (`vite build --mode demo`, VITE_DEMO=1): no server, no desk. Every GET /api/... call is
// answered from a recorded snapshot under /demo/ (scripts/demo/), anything else is refused. policy.json says what is
// never recorded or shown: the book, deals, theses, the research workflow and anything that marks a holding.
import policy from './policy.json'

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
    if (!path.startsWith('/api/')) return real(input, init)
    const method = (init?.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase()
    if (method !== 'GET' || demoDenied(url)) return json(403, { detail: 'Not in the public demo' })
    const r = await real(`/demo/${demoKey(url)}.json`)
    if (!r.ok) return json(404, { detail: 'Not in the demo snapshot' })
    return r
  }
}
