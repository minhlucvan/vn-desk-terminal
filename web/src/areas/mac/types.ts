// Shapes of the MAC and LIQ sources (only the fields the widgets read).
export type Odds3 = { ease: number; hold: number; tighten: number; months: number; episodes: number }

export type Plan = {
  month: string
  for_month: string
  as_of: string
  vnindex: number
  regime: { us: string; us_curve: string; vn: string; trend: string; fx: string; vn_us: string }
  score: number
  bucket: string
  groups: Record<string, number | null>
  posture: { stocks: number; cash: number; hedge: string; layers: Record<string, number>; rule: string }
  projection: Record<string, { conviction: string; p_up: number; p_flat: number; p_down: number; call: string; n_same: number } | string | number>
  supportive: string[]
  headwinds: string[]
  valuation: { pe: number; pb: number; n_stocks: number }
  signals: { risk_count: number; opp_count: number; net: number; active: string[] }
  headlines: { month: string; headlines: number; days: number; share: Record<string, number> }
  house: { legs: Record<string, number>; bias: Record<string, string>; sectors: Record<string, string> }
  trade: { quadrant: string; china_score: number; us_score: number }
  policy: { regime: string }
  tilts: Record<string, string>
}

export type Alloc = {
  month: string
  as_of: string
  recorded: string
  posture_stocks: number
  layers: Record<string, number>
  gross_target: number
  borrow_target: number
  cash_target: number
  allowed_gross: number
  hedge: { on: boolean; size: number; rule: string }
  trend_up: boolean
  crash_ladder: { vni_from_1y_high: number; status: string; tiers: string[] }
  nav: number
  stocks_now: number
  gross_vnd_target: number
  stocks_vnd_now: number
  dry_powder_vnd: number
}

export type Regime = {
  month: string
  us: string
  us_curve: string
  vn: string
  trend: string
  fx: string
  combo: string
  history_in_this_regime: {
    months: number
    vnindex_pm: number
    sectors: Record<string, { excess_pm: number; nw_t: number; hit: number; n: number }>
  }
}

export type Watch = {
  line: string
  now: string
  distance: number
  breached: boolean
  if_crossed: string
  odds: Record<string, number>
}
export type NextMove = Record<'3m' | '6m' | '12m', { regime: Odds3; all: Odds3; vni?: number; vni_up?: number; vni_all?: number }> & {
  regime: string
  basis: string
  irx?: number
  as_of?: string
}
export type Policy = {
  as_of: string
  regime: string
  months_in_regime: number
  playbook: string
  state: Record<string, number | string>
  targets: {
    this_year: Record<string, unknown> & { ytd?: Record<string, number | string> }
    next_year: Record<string, number | null>
  }
  odds: Record<string, number>
  market: Record<string, { regime: number; up: number; all: number }>
  watch: Watch[]
  bank_proxies: Record<string, unknown>
  recent_actions: { date: string; tool: string; dir: number; name: string; trigger: string; verified: boolean }[]
  chain: { link: string; indicator: string; now: string; status: string; forces: string }[]
  sbv_next: NextMove
  fed_next: NextMove
  china: {
    cny_3m: number
    beta_3m_since_2020: number
    corr: number
    months: number
    pboc_ease_past_3m: boolean
    last_pboc_ease: string
    sbv_ease_6m_after_pboc_ease: Odds3
    sbv_ease_6m_otherwise: Odds3
    fx_3m_now: number
    yuan_3m_to_fx_defence: number
    basis: string
  }
}

export type Sbv = {
  now: {
    as_of: string
    index: number
    chg_3m: number
    state: string
    n: number
    pct: number
    last_turn: { month: string; state: string }
    components: Record<string, { raw: number; z: number }>
    series: Record<string, number>
  }
}

export type World = {
  quadrant: string
  months_in_quadrant: number
  factors: { factor: string; side: string; what: string; value: number; z: number; reads: string; as_of: string }[]
  china_score: number
  us_score: number
  china_watch: { cn_imports_yoy: number; as_of: string; tercile: string; seafood: string; basis: string } | null
  quadrant_history: Record<string, number>
  sectors_led: [string, number][]
  sectors_lagged: [string, number][]
  baskets_led: [string, number][]
  baskets_lagged: [string, number][]
  baskets_all_quadrants: Record<string, Record<string, number>>
}

// ---------- LIQ
export type MapRow = {
  layer: string
  name: string
  unit: string
  source: string
  note: string
  span: [string, string]
  value: number | null
  chg_1m: number | null
  chg_3m: number | null
  pct: number | null
  as_of: string
  dir: number
  gap: boolean
  kind?: 'pct' | 'level'
}
export type LiqMap = {
  as_of: string
  rows: MapRow[]
  arrows: Record<string, 'in' | 'out' | 'mixed'>
  choke: { layer: string | null; upstream_in: string[]; reading: string }
  flags: { kind: string; status: string; risk: string; text: string; see: string }[]
  gaps: Record<string, string[]>
}

export type Bucket = { share: number; ytd: number | null; cur: number }
export type CreditMix = {
  banks: Record<
    string,
    { symbol: string; period: string; title: string; consolidated: boolean; total_cur: number; buckets: Record<string, Bucket>; asset_share: number; productive_share: number; asset_ytd: number | null; productive_ytd: number | null; total_ytd: number | null }
  >
  pooled: { banks: string[]; coarse: string[]; periods: string[]; buckets: Record<string, Bucket>; asset_share: number; productive_share: number; asset_ytd: number; productive_ytd: number; total_ytd: number }
}

export type Corp = {
  summary: { period: string; vs: string; n: number; total_bn: number; total_yoy: number; re_share: number; re_yoy: number; productive_yoy: number; tilt: number }
  quality: {
    period: string
    n: number
    debt_bn: number
    share: Record<string, number>
    bad_share: number
    good_share: number
    sectors: Record<string, Record<string, number>>
    largest_bad: { sym: string; sector: string; debt_bn: number; cover: number | null; cfo_bn: number | null }[]
  }
  quality_history: { period: string; bad_share: number; good_share: number; watch_share: number; na_share: number }[]
}

export type Credit = {
  quarter: string
  known: string
  gap: number
  loans_yoy: number
  nominal_gdp: number
  pctile: number
  chg_4q: number | null
  annual_median_2008: number
  annual: Record<string, { gap: number; credit: number; nominal_gdp: number; estimate: boolean }>
}

export type Gauge = {
  id: string
  name: string
  group: string
  bad: string
  value: number
  worst_pct: number
  level: number
  as_of: string
  register: string
  impact: { verdict: string; line?: number; worst_quintile?: { mean: number; p_fall20: number }; rest?: { mean: number; p_fall20: number } }
}
export type Structural = { as_of: string; gauges: Gauge[]; gaps: string[]; lit: number; red: number }

export type Flows = {
  as_of: string
  names: number
  days: { date: string; f_net_bn: number | null; f_net_deal_bn: number | null; deal_value_bn: number | null; value_bn: number | null; n: number }[]
  f_net_5d_bn: number
  f_net_20d_bn: number
  top_foreign_buy?: { symbol: string; bn: number }[]
  top_foreign_sell?: { symbol: string; bn: number }[]
  top_put_through?: { symbol: string; bn: number }[]
}

export type Fund = { manager: string; kind: string; origin: string; names: number; value: number; vehicles: number; latest: string }

export type ChannelRow = {
  channel: string
  value: number | null
  unit: string
  as_of: string | null
  chg_3m?: number | null
  chg_6m?: number | null
  pct?: number | null
  extra: string
  source: string
  kind?: 'pct'
  gap?: boolean
}
export type Channels = {
  as_of: string
  month: string
  rows: ChannelRow[]
  spreads: Record<string, { value: number; as_of: string; pct: number | null; since: string } | null>
  composite: { as_of: string; score: number; state: string; parts: Record<string, { name: string; raw: number | null; unit: string; z: number | null }> } | null
  flags: { flag: string; what: string; side: string }[]
  momentum_6m: [string, number][]
  stale: { series: string; last: string | null; max_days: number }[]
  /** A5 savings-flow rule at the latest month with a readable confirmation. */
  flow_lags?: { channel: string; name: string; best_lag: number | null; corr: number | null; n: number | null; corr_same_month: number | null }[]
  a5?: { month: string; state: 'flow on' | 'armed' | 'liquidity only' | 'off' | 'unreadable'; t1_bp: number | null; t2_bp: number | null; c_pct: number | null } | null
}
/** `invest channels history`: column → {ISO month end → value}. */
export type ChannelHistory = Record<string, Record<string, number | string | null>>

export type ChannelWhere = {
  month: string | null
  answer: string
  rows: {
    channel: string; name: string; flow: number | null; flow_3m_ago: number | null; flow_raw: number | null; flow_as_of: string | null
    flow_basis: string; direction: string; attract: number | null; value: number | null; value_basis: string | null
    pull: number | null; pull_basis: string; reading: string
  }[]
  trail: ({ month: string } & Record<string, number | string | null>)[]
  top_count: Record<string, number>
  lead: { channel: string; n: number; corr: number | null; t: number | null }[]
  lead_months: number
  gaps: string[]
}
