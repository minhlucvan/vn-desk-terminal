// Screenshots for the README (docs/screens/): headless Chrome over the DevTools protocol, English UI, 1600x1000 at 1.25x
// (2000x1250 JPEG). Usage: node scripts/demo/shots.mjs [BASE=http://127.0.0.1:5181] [name=PATH ...]
// With no name=PATH pairs it shoots the default list below. Needs Node 22+ (global WebSocket).
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const OUT = resolve(import.meta.dirname, '../../docs/screens')
const args = process.argv.slice(2)
const BASE = args[0] && !args[0].includes('=') ? args.shift() : 'http://127.0.0.1:5181'
const DEFAULT = {
  'mkt-ovr': '/MKT/OVR', 'mkt-map': '/MKT/MAP', 'mkt-brd': '/MKT/BRD', 'mkt-sec': '/MKT/SEC', 'mkt-heat': '/MKT/HEAT',
  'eq-des': '/EQ/DES/FPT', 'eq-fa': '/EQ/FA/FPT', 'eq-val': '/EQ/VAL/FPT', 'eq-deal': '/EQ/DEAL/FPT', 'eq-risk': '/EQ/RISK/FPT',
  'eq-own': '/EQ/OWN/FPT', 'eq-chn': '/EQ/CHN/MBB', 'eq-rel': '/EQ/REL/MBB',
  'liq-chan': '/LIQ/CHAN', 'liq-flow': '/LIQ/FLOW', 'liq-bank': '/LIQ/BANK',
  'mac-house': '/MAC/HOUSE', 'mac-ovr': '/MAC/OVR', 'mac-pol': '/MAC/POL', 'mac-trade': '/MAC/TRADE',
  'sec-brd': '/SEC/BRD', 'news-top': '/NEWS/TOP', 'news-fil': '/NEWS/FIL', 'cal-week': '/CAL/WEEK', 'cal-pol': '/CAL/POL',
  'res-pipe': '/RES/PIPE', 'rpt-wdg': '/RPT/WDG',
  'map-ovr': '/MAP/OVR', 'map-river': '/MAP/RIVER', 'map-globe': '/MAP/GLOBE', 'map-city': '/MAP/CITY', 'map-clock': '/MAP/CLOCK',
  'map-radar': '/MAP/RADAR', 'wl-list': '/WL/LIST', 'wl-deals': '/WL/DEALS', 'wl-perf': '/WL/PERF', 'deal-page': '/WL/DEALS/T-20261207-FPT',
  'port-book': '/PORT/BOOK', 'port-deals': '/PORT/DEALS',
}
const shots = args.length ? Object.fromEntries(args.map((a) => a.split('='))) : DEFAULT

const port = 9300 + Math.floor(Math.random() * 500)
const chrome = spawn(CHROME, ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars', `--remote-debugging-port=${port}`,
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'shots-'))}`, 'about:blank'], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let target
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200)
  try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page') } catch { /* not up yet */ }
}
const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener('open', r, { once: true }))
let id = 0
const pending = new Map()
ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id) } })
const send = (method, params = {}) => new Promise((r) => { const n = ++id; pending.set(n, r); ws.send(JSON.stringify({ id: n, method, params })) })

await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1000, deviceScaleFactor: 1.25, mobile: false })
await send('Page.navigate', { url: BASE + '/' })
await sleep(2500)
await send('Runtime.evaluate', { expression: "localStorage.setItem('lang','en'); localStorage.setItem('ask.side','1')" })

const idle = async (ms) => {   // wait until no "Loading" text and a short quiet period, at most ms
  const end = Date.now() + ms
  await sleep(3000)
  while (Date.now() < end) {
    const r = await send('Runtime.evaluate', { expression: "document.body.innerText.match(/Loading|Đang tải|Opening chat|measuring|Measuring/) ? 1 : 0", returnByValue: true })
    if (!r.result?.result?.value) break
    await sleep(1000)
  }
  await sleep(2500)
}
for (const [name, path] of Object.entries(shots)) {
  await send('Page.navigate', { url: BASE + path })
  await idle(45000)
  const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 })
  writeFileSync(join(OUT, `${name}.jpg`), Buffer.from(r.result.data, 'base64'))
  console.log('  shot', name, path)
}
ws.close()
chrome.kill()
