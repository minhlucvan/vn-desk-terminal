// One module per area (or half area for the company functions). Each owns its folder:
// widgets (src/areas/<a>/*.tsx), screens, and the server sources in server/sources/<a>.yml.
import type { Screen, WidgetEntry } from '@/screens/types'
import * as cal from './cal'
import * as com from './com'
import * as eq1 from './eq1'
import * as eq2 from './eq2'
import * as liq from './liq'
import * as map from './map'
import * as mac from './mac'
import * as mkt from './mkt'
import * as news from './news'
import * as port from './port'
import * as res from './res'
import * as sec from './sec'
import * as wl from './wl'

const MODULES = [news, cal, eq1, eq2, mkt, sec, mac, liq, map, com, port, res, wl]
export const AREA_SCREENS: Record<string, Screen> = Object.assign({}, ...MODULES.map((m) => m.screens))
export const AREA_WIDGETS: WidgetEntry[] = MODULES.flatMap((m) => m.widgets)
