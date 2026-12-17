// Shapes of the MKT sources (server/sources/mkt.yml), only the fields the widgets read.

export type Chg = { last: number; date: string; chg_1w: number | null; chg_1m: number | null; chg_3m: number | null; above_ma200: boolean | null }
export type Market = {
  as_of: string
  vn: {
    date: string
    vnindex: number
    chg_1w: number | null
    chg_1m: number | null
    chg_3m: number | null
    chg_1y: number | null
    above_ma50: boolean
    above_ma200: boolean
    ma50_slope_1m: number
    drawdown: number
    vol_20d: number
    vol_1y: number
    breadth_n?: number
    pct_above_ma50?: number
    pct_above_ma200?: number
    near_52w_high?: number
    near_52w_low?: number
    turnover_20d_bn?: number
    turnover_ratio_20_120?: number | null
  }
  global: Record<string, Chg>
  regime: { score: number; parts: Record<string, number>; model_exposure: number }
  vnindex_base_rate_63d?: {
    now: { above_ma200: boolean; drawdown: number; bucket: string }
    similar_state: { mean?: number; hit?: number; n_eff?: number }
    unconditional: { mean?: number; hit?: number }
  }
}

export type ScreenRow = {
  sector: string | null
  subsector: string | null
  exchange: string | null
  close: number | null
  pe: number | null
  pe_pctile_5y: number | null
  roe: number | null
  np_growth_ttm: number | null
  ret_3m: number | null
  adv20_value: number | null
  z_value: number | null
  z_quality: number | null
  z_growth: number | null
  z_momentum: number | null
  score: number | null
  canslim: number | null
  value_chk: number | null
}
/** `invest screen` prints {SYM: row} in score order, or {screen: [], note} when nothing matches. */
export type ScreenOut = Record<string, ScreenRow> | { screen: []; note: string }
export const screenRows = (d: ScreenOut | undefined): (ScreenRow & { sym: string })[] =>
  !d || 'screen' in d ? [] : Object.entries(d as Record<string, ScreenRow>).map(([sym, r]) => ({ sym, ...r }))

export type FlowDay = { date: string; f_net_bn: number | null; f_net_deal_bn: number | null; deal_value_bn: number | null; value_bn: number | null; n: number }
export type Flows = {
  as_of: string
  names: number
  days: FlowDay[]
  f_net_5d_bn: number | null
  f_net_20d_bn: number | null
  top_foreign_buy?: { symbol: string; bn: number }[]
  top_foreign_sell?: { symbol: string; bn: number }[]
  top_put_through?: { symbol: string; bn: number }[]
}

export type Monthly = {
  month: string
  for_month: string
  as_of: string
  score: number
  bucket: string
  posture: { stocks: number; cash: number; hedge: string }
  projection: Record<string, { call: string; conviction: string; p_up: number; p_flat: number; p_down: number } | string | number>
  house?: { bias?: Record<string, string>; sectors?: Record<string, string> }
  tilts?: Record<string, string>
}

export type SectorRow = {
  group: string
  stance: string
  basis: number
  completeness: number
  last_review: string | null
  fresh: boolean
  exists: boolean
  missing: string[]
  members: string[]
}

export type Tail = { n_days: number; n_months: number; mean: number; p10: number; median: number; p90: number; worst: number; best: number }
export type GaugeFull = {
  as_of: string
  mode: string
  side: string
  price_mode: string
  levels: Record<string, string | null>
  values: Record<string, number | string[] | null>
  history_share: Record<string, number>
  tails: Record<string, Record<string, Tail>>
}

export type Playbook = {
  id: string
  name: string
  family?: string
  status: string
  rule?: string
  contracts?: number
  horizon?: string
  trigger?: string
  entry?: string
  exit?: string
  kill?: string
  edge?: string
}

// The screen's choices; they mirror the param choices of mkt.screen in server/sources/mkt.yml (the server validates).
export const SECTORS = ['Oil & Gas', 'Chemicals', 'Basic Resources', 'Construction & Materials', 'Industrial Goods & Services', 'Automobiles & Parts', 'Food & Beverage', 'Personal & Household Goods', 'Health Care', 'Retail', 'Media', 'Travel & Leisure', 'Telecommunications', 'Utilities', 'Banks', 'Insurance', 'Real Estate', 'Financial Services', 'Technology']
export const SUBSECTORS = ['Exploration & Production', 'Oil Equipment & Services', 'Pipelines', 'Commodity Chemicals', 'Specialty Chemicals', 'Forestry', 'Paper', 'Aluminum', 'Nonferrous Metals', 'Iron & Steel', 'Coal', 'General Mining', 'Gold Mining', 'Building Materials & Fixtures', 'Heavy Construction', 'Defense', 'Containers & Packaging', 'Diversified Industrials', 'Electrical Components', 'Electronic Equipment', 'Commercial Vehicles & Trucks', 'Industrial Machinery', 'Delivery Services', 'Marine Transportation', 'Transportation Services', 'Trucking', 'Business Support Services', 'Industrial Suppliers', 'Waste & Disposal Services', 'Automobiles', 'Auto Parts', 'Tires', 'Brewers', 'Distillers & Vintners', 'Soft Drinks', 'Farming & Fishing', 'Food Products', 'Durable Household Products', 'Furnishings', 'Home Construction', 'Clothing & Accessories', 'Footwear', 'Personal Products', 'Tobacco', 'Health Care Providers', 'Medical Equipment', 'Medical Supplies', 'Pharmaceuticals', 'Drug Retailers', 'Food Retailers & Wholesalers', 'Apparel Retailers', 'Broadline Retailers', 'Specialty Retailers', 'Airlines', 'Hotels', 'Recreational Services', 'Restaurants & Bars', 'Travel & Tourism', 'Fixed Line Telecommunications', 'Mobile Telecommunications', 'Conventional Electricity', 'Alternative Electricity', 'Gas Distribution', 'Water', 'Banks', 'Property & Casualty Insurance', 'Life Insurance', 'Real Estate Holding & Development', 'Real Estate Services', 'Asset Managers', 'Specialty Finance', 'Investment Services', 'Computer Services', 'Internet', 'Software', 'Computer Hardware', 'Telecommunications Equipment']
export const MIN_ADV: [string, string][] = [['', 'any'], ['1000000000', '≥ 1bn/day'], ['3000000000', '≥ 3bn/day'], ['10000000000', '≥ 10bn/day'], ['20000000000', '≥ 20bn/day'], ['50000000000', '≥ 50bn/day']]
export const TOPS = ['25', '50', '100', '200']
