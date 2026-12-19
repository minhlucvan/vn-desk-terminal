// Screens = fixed grids of widgets at size L, one per function (DESIGN_DASHBOARD_UI.md §4).
// Built so far: a first screen per area where a widget exists. The rest show what is planned.
import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { AREA } from '@/nav/catalog'
import { AREA_SCREENS } from '@/areas'
import type { Screen } from './types'
import { WIDGETS, WidgetView } from '@/widgets/registry'
import { Frame } from '@/widgets/frame'
import { Chat } from '@/features/Chat'
import { DEMO } from '@/demo/demo'
import { DemoAsk } from '@/demo/DemoPanel'
import { Reports } from '@/features/Reports'
import { t } from '@/lib/i18n'

export const SCREENS: Record<string, Screen> = AREA_SCREENS

export function screenKey(area: string, fn: string) {
  return `${area} ${fn}`
}

export function ScreenView({ area, fn, sym }: { area: string; fn: string; sym?: string }) {
  if (area === 'RPT' && fn === 'WDG') return <WidgetCatalogue />
  if (area === 'RPT' && fn === 'BOOK') return <Reports />
  if (area === 'ASK') return DEMO ? <DemoAsk /> : <Chat />
  const s = SCREENS[screenKey(area, fn)]
  if (!s) return <Planned area={area} fn={fn} />
  return (
    <main className='grid min-h-0 flex-1 grid-cols-12 grid-rows-6 gap-1.5 p-1.5'>
      {s.cells(sym).map((c, i) => (
        <div key={i} className='flex min-h-0 min-w-0 flex-col [&>section]:flex-1' style={{ gridColumn: c.col, gridRow: c.row }}>
          <WidgetView widget={c.widget} params={c.params} size={c.size} />
        </div>
      ))}
    </main>
  )
}

export const screenSource = (area: string, fn: string) =>
  SCREENS[screenKey(area, fn)]?.src ?? ({ 'RPT WDG': 'widget catalogue', 'RPT BOOK': 'saved reports (server/data/reports)', 'ASK CHAT': 'assistant over read-only sources' } as Record<string, string>)[`${area} ${fn}`] ?? 'not built yet'

function Planned({ area, fn }: { area: string; fn: string }) {
  const a = AREA[area]
  const name = a?.fns.find((f) => f.code === fn)?.name ?? fn
  return (
    <main className='flex flex-1 items-center justify-center p-6'>
      <div className='max-w-[560px] rounded-md border border-desk-rule bg-desk-panel p-5 leading-relaxed'>
        <div className='font-mono text-[11px] text-ink-3'>
          {area} {fn}
        </div>
        <h1 className='mt-1 text-[16px] font-semibold'>
          {a?.name}: {name}
        </h1>
        <p className='mt-2 text-ink-2'>
          Not built yet. Its panes and the commands that feed them are in DESIGN_DASHBOARD_UI.md §4, and the canvas board
          shows the layout. A screen is added by listing its widgets in <code className='font-mono'>src/screens/screens.tsx</code>.
        </p>
        <p className='mt-2 text-ink-2'>
          Built so far:{' '}
          {Object.keys(SCREENS).map((k, i) => (
            <span key={k}>
              {i > 0 && ' · '}
              <Hop k={k} />
            </span>
          ))}
        </p>
      </div>
    </main>
  )
}

function Hop({ k }: { k: string }) {
  const [area, fn] = k.split(' ')
  const link: ReactNode =
    area === 'EQ' ? (
      <Link to='/EQ/$fn/$sym' params={{ fn, sym: 'FPT' }} className='text-fn'>FPT {fn}</Link>
    ) : (
      <Link to='/$area/$fn' params={{ area, fn }} className='text-fn'>{k}</Link>
    )
  return link
}

function WidgetCatalogue() {
  return (
    <main className='grid min-h-0 flex-1 grid-cols-12 gap-1.5 overflow-auto p-1.5'>
      <div className='col-span-12'>
        <Frame title='Widget catalogue' size='L' src='src/widgets/registry.tsx'>
          <table className='w-full'>
            <thead>
              <tr className='text-left text-ink-2'>
                {['Widget', 'Name', 'Shows', 'Parameters', 'Fed by', 'Screen'].map((h) => (
                  <th key={h} className='px-3 py-1.5 font-medium'>{t(h)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {WIDGETS.map((w) => (
                <tr key={w.id} className='border-t border-desk-rule/60'>
                  <td className='px-3 py-1.5 font-mono text-fn'>{w.id}</td>
                  <td className='px-3 py-1.5'>{w.name}</td>
                  <td className='px-3 py-1.5 text-ink-2'>{w.shows}</td>
                  <td className='px-3 py-1.5 font-mono'>{w.params}</td>
                  <td className='px-3 py-1.5 text-ink-2'>{w.fedBy}</td>
                  <td className='px-3 py-1.5 text-ink-2'>{w.home}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Frame>
      </div>
      <div className='col-span-4'>
        <Frame title='S · inline in a sentence' size='L' src='eq.deal, risk.gauge, port.nav'>
          <div className='p-3 leading-8'>
            FPT <WidgetView widget='eq.deal' size='S' params={{ symbol: 'FPT' }} />, the market is in{' '}
            <WidgetView widget='risk.gauge' size='S' />, and the account is at <WidgetView widget='port.nav' size='S' />.
          </div>
        </Frame>
      </div>
      <div className='col-span-4'>
        <div className='mb-1 px-1 text-[10.5px] font-semibold tracking-wider text-ink-2 uppercase'>M · card in chat or a report</div>
        <WidgetView widget='eq.deal' size='M' params={{ symbol: 'HPG' }} />
      </div>
      <div className='col-span-4 h-[360px]'>
        <div className='mb-1 px-1 text-[10.5px] font-semibold tracking-wider text-ink-2 uppercase'>L · pane on a screen</div>
        <div className='flex h-[330px] flex-col [&>section]:flex-1'>
          <WidgetView widget='eq.deal' size='L' params={{ symbol: 'HPG' }} />
        </div>
      </div>
    </main>
  )
}
