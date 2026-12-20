import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createRootRoute, createRoute, createRouter, Outlet, redirect, RouterProvider } from '@tanstack/react-router'
import { AREA, DEFAULT_TICKER, HOME } from '@/nav/catalog'
import { Shell } from '@/shell/Shell'
import { PipePage } from '@/areas/res/pipeitem'
import { DealPage } from '@/areas/wl/deal'
import '@/styles/index.css'
import { DEMO, installDemoFetch } from '@/demo/demo'

if (DEMO) installDemoFetch()

// Routes: /AREA/FN for the areas, /EQ/FN/SYM for a company.
const rootRoute = createRootRoute({ component: () => <Outlet /> })
const index = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: `/${HOME.area}/${HOME.fn}` })
  },
})
const areaFn = createRoute({
  getParentRoute: () => rootRoute,
  path: '/$area/$fn',
  beforeLoad: ({ params }) => {
    const area = params.area.toUpperCase()
    if (area === 'EQ') throw redirect({ to: `/EQ/${params.fn.toUpperCase()}/${DEFAULT_TICKER}` })
    if (!AREA[area]) throw redirect({ to: `/${HOME.area}/${HOME.fn}` })
  },
  component: function AreaScreen() {
    const { area, fn } = areaFn.useParams()
    return <Shell area={area.toUpperCase()} fn={fn.toUpperCase()} />
  },
})
// /AREA alone opens the area's first function.
const areaHome = createRoute({
  getParentRoute: () => rootRoute,
  path: '/$area',
  beforeLoad: ({ params }) => {
    const a = AREA[params.area.toUpperCase()]
    throw redirect({ to: a ? `/${a.code}/${a.fns[0].code}` : `/${HOME.area}/${HOME.fn}` })
  },
})
const company = createRoute({
  getParentRoute: () => rootRoute,
  path: '/EQ/$fn/$sym',
  beforeLoad: ({ params }) => {
    if (!AREA.EQ.fns.some((f) => f.code === params.fn.toUpperCase())) throw redirect({ to: `/EQ/DES/${params.sym.toUpperCase()}` })
  },
  component: function CompanyScreen() {
    const { fn, sym } = company.useParams()
    return <Shell area='EQ' fn={fn.toUpperCase()} sym={sym.toUpperCase()} />
  },
})

// One research pipeline item as a full page (the board opens the same item in a modal).
const pipeItem = createRoute({
  getParentRoute: () => rootRoute,
  path: '/RES/PIPE/$id',
  beforeLoad: () => {
    if (!AREA.RES) throw redirect({ to: `/${HOME.area}/${HOME.fn}` })
  },
  component: function PipeItemScreen() {
    const { id } = pipeItem.useParams()
    return <Shell area='RES' fn='PIPE' page={<PipePage id={id} />} />
  },
})

// One deal (thesis ID) as its own page: health lights, price against the plan, pillars, milestones, case, versions.
const dealPage = createRoute({
  getParentRoute: () => rootRoute,
  path: '/WL/DEALS/$id',
  beforeLoad: () => {
    if (!AREA.WL) throw redirect({ to: `/${HOME.area}/${HOME.fn}` })
  },
  component: function DealScreen() {
    const { id } = dealPage.useParams()
    return <Shell area='WL' fn='DEALS' page={<DealPage id={id} />} />
  },
})

const router = createRouter({ routeTree: rootRoute.addChildren([index, areaHome, areaFn, company, pipeItem, dealPage]) })
const queryClient = new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false } } })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>
)
