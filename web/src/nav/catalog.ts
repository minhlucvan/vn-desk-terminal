// Areas and functions of the terminal (DESIGN_DASHBOARD_UI.md §3). DESIGN_TERMINAL.md owns the
// catalogue; these codes are the navigation it adopted. Change them there first.

export type Fn = { code: string; name: string }
export type Area = { code: string; name: string; fns: Fn[]; group: 'top' | 'data' | 'bottom' }

const f = (pairs: string): Fn[] =>
  pairs.split(';').map((p) => {
    const [code, name] = p.split(':')
    return { code: code.trim(), name: name.trim() }
  })

export const AREAS: Area[] = [
  { code: 'ASK', name: 'Ask', group: 'top', fns: f('CHAT:Chat') },
  { code: 'NEWS', name: 'News', group: 'data', fns: f('TOP:Top;MY:My book;CO:By company;MACRO:Macro;FIL:Filings;THEME:Themes') },
  { code: 'CAL', name: 'Calendar', group: 'data', fns: f('WEEK:Agenda;POL:Policy;EARN:Results;IDX:Index reviews;EXP:Expiries') },
  {
    code: 'EQ',
    name: 'Company',
    group: 'data',
    fns: f('DES:Overview;GP:Chart;FA:Financials;VAL:Valuation;CN:News;FIL:Filings;OWN:Holders;REL:Relations;CHN:Supply chain;RISK:Risk;DEAL:Thesis;NOTE:Notes'),
  },
  { code: 'MKT', name: 'Market', group: 'data', fns: f('OVR:Overview;MAP:Heatmap;MOV:Movers;SEC:Sectors;BRD:Breadth;FUT:VN30 futures;SCR:Screener') },
  { code: 'SEC', name: 'Sectors', group: 'data', fns: f('BRD:Board;DES:Overview;CTX:Context and story;CYC:Cycle and chain;RISK:Risks and catalysts;LOG:Stocks and log') },
  { code: 'MAC', name: 'Macro', group: 'data', fns: f('OVR:Overview;HOUSE:House view;REG:Regime;SBV:SBV and rates;FX:Currency;WORLD:World;TRADE:China and US;POL:Policy, world to VN') },
  { code: 'LIQ', name: 'Liquidity', group: 'data', fns: f('MAP:Money map;CHAN:Asset channels;WORLD:World;SBV:SBV and FX;BANK:Banks;MRGN:Margin;FLOW:Foreign flow;FUND:Funds and ETFs') },
  { code: 'COM', name: 'Commodities', group: 'data', fns: f('BRD:Landscape;DES:One commodity') },
  { code: 'PORT', name: 'Portfolio', group: 'data', fns: f('BOOK:Book;DEALS:Deals;RISK:Risk;DEC:Decisions;PB:Playbooks;TSY:Treasury;FUT:Futures;SCORE:Scorecard') },
  { code: 'RES', name: 'Research', group: 'data', fns: f('PIPE:Pipeline;THS:Theses;PB:Playbooks;STUDY:Studies;HYP:Hypotheses;FACT:Facts;CASE:Cases;INBOX:Inbox') },
  { code: 'RPT', name: 'Reports', group: 'bottom', fns: f('BOOK:Book report;WDG:Widgets') },
]

export const AREA = Object.fromEntries(AREAS.map((a) => [a.code, a])) as Record<string, Area>

// SEC groups: the desk's house-view sector groups (knowledge/sectors/<G>/).
export const GROUPS = [
  'Banks', 'Brokers', 'Property', 'Steel', 'Industrial parks', 'Ports & shipping', 'Textiles', 'Seafood', 'Wood & furniture',
  'Chemicals & rubber', 'Domestic retail', 'Domestic staples', 'Aviation & airports', 'Power & utilities', 'Oil & gas',
  'Technology', 'Construction & public investment',
]
// Short words for the command line (`SEC BANK DES`); any unique prefix of a group's words also works.
const GROUP_ALIAS: Record<string, string> = {
  BANK: 'Banks', NH: 'Banks', NGANHANG: 'Banks', BROKER: 'Brokers', CK: 'Brokers', CHUNGKHOAN: 'Brokers',
  RE: 'Property', BDS: 'Property', REALESTATE: 'Property', THEP: 'Steel', IP: 'Industrial parks', KCN: 'Industrial parks',
  PORTS: 'Ports & shipping', PORT: 'Ports & shipping', SHIP: 'Ports & shipping', CANG: 'Ports & shipping',
  TEXTILE: 'Textiles', DETMAY: 'Textiles', FISH: 'Seafood', THUYSAN: 'Seafood', FURNITURE: 'Wood & furniture', GO: 'Wood & furniture',
  CHEM: 'Chemicals & rubber', RUBBER: 'Chemicals & rubber', RETAIL: 'Domestic retail', BANLE: 'Domestic retail',
  STAPLES: 'Domestic staples', FOOD: 'Domestic staples', AIR: 'Aviation & airports', AIRLINE: 'Aviation & airports',
  POWER: 'Power & utilities', DIEN: 'Power & utilities', UTIL: 'Power & utilities', OIL: 'Oil & gas', GAS: 'Oil & gas',
  OG: 'Oil & gas', DAUKHI: 'Oil & gas', TECH: 'Technology', IT: 'Technology', CNTT: 'Technology',
  CONS: 'Construction & public investment', XAYDUNG: 'Construction & public investment', PUBLIC: 'Construction & public investment',
}
const words = (g: string) => g.toUpperCase().split(/[^A-Z]+/).filter(Boolean)
/** A typed word → one group, or undefined when it names none or more than one. */
export function findGroup(word: string): string | undefined {
  const w = word.toUpperCase().replace(/[^A-Z]/g, '')
  if (!w) return undefined
  if (GROUP_ALIAS[w]) return GROUP_ALIAS[w]
  const exact = GROUPS.find((g) => words(g).join('') === w)
  if (exact) return exact
  if (w.length < 3) return undefined
  const hits = GROUPS.filter((g) => words(g).some((x) => x.startsWith(w)) || words(g).join('').startsWith(w))
  return hits.length === 1 ? hits[0] : undefined
}
/** The short word shown for a group (BANK, STEEL, OIL …). */
export const groupWord = (g: string) => (words(g)[0] === 'DOMESTIC' ? words(g)[1] : words(g)[0])

// COM: the commodities the desk tracks (research/equity/commodity/registry.yml keys), and short words for the command
// line (`COM GOLD`, `GOLD`, `VANG`, `DAU`).
export const COMMODITIES = ['oil', 'natgas', 'gold', 'copper', 'steel', 'ironore', 'rice', 'sugar', 'cotton', 'corn', 'soy', 'wheat', 'coffee', 'freight', 'broad']
const COMMODITY_ALIAS: Record<string, string> = {
  OIL: 'oil', WTI: 'oil', CRUDE: 'oil', DAU: 'oil', GAS: 'natgas', NATGAS: 'natgas', GOLD: 'gold', VANG: 'gold',
  COPPER: 'copper', DONG: 'copper', STEEL: 'steel', HRC: 'steel', IRONORE: 'ironore', IRON: 'ironore', QUANGSAT: 'ironore',
  RICE: 'rice', GAO: 'rice', SUGAR: 'sugar', DUONG: 'sugar', COTTON: 'cotton', BONG: 'cotton', CORN: 'corn', NGO: 'corn',
  SOY: 'soy', SOYBEAN: 'soy', WHEAT: 'wheat', COFFEE: 'coffee', CAPHE: 'coffee', FREIGHT: 'freight', BROAD: 'broad', DBC: 'broad',
}
/** A typed word → one commodity key, or undefined. */
export const findCommodity = (word: string) => COMMODITY_ALIAS[word.toUpperCase().replace(/[^A-Z]/g, '')]

export const DEFAULT_TICKER = 'FPT'
export const HOME = { area: 'PORT', fn: 'BOOK' }
