// Shapes of the PORT and RES sources (only the fields the widgets read), as the invest commands print them.

export type Alloc = {
  month: string
  as_of: string
  posture_stocks: number
  layers: Record<string, number>
  gross_target: number
  borrow_target: number
  cash_target: number
  hedge: { on: boolean; size: number; rule: string }
  trend_up: boolean
  crash_ladder: { vni_from_1y_high: number; status: string; tiers: string[] }
  nav: number
  stocks_now: number
  gross_vnd_target: number
  dry_powder_vnd: number
  recorded: string
}

export type Budget = {
  band: { low: number; high: number; posture: number; hedge: number; month: string }
  exposure: { nav: number; net_beta: number; gross: number; stock_value: number; fut_contracts: number }
  var: { var_99_pct: number | null; es_975_pct: number | null; worst_day?: number; worst_day_date?: string; method?: string }
  allowed_contracts: number | null
  directional_contracts: number
  lines: { check: string; status: string; value: string; action: string }[]
}

export type Health = {
  status: string
  nav: number
  checks: { check: string; status: string; value: unknown; note?: string }[]
}

type Episode = { peak: string; trough: string; index: number; total_vnd: number; total_nav: number }
export type Tails = {
  as_of: string
  study_as_of: string
  phase: { phase: string; dd12: number; sessions_since_12m_low: number; off_low: number; vol_pct: number; action: string }
  conditional_vn?: { n: number; to20: number; to30: number; to40: number; median_final: number; p10_final: number }
  impact: { family: string; n: number; median: Episode; worst: Episode; index_median: number }[]
}

export type Alternative = {
  id: string
  label: string
  metrics: { ev: number; p_loss: number; cvar05: number; exposure: number }
  score_vnd: number
  stress_score_vnd: number
  ev_gain_vnd: number
  robust_vnd: number
  feasible: boolean
  refusals: string[]
  rank: number
}
export type ChoiceSet = {
  id: string
  date: string
  alternatives: Alternative[]
  best: string
  chosen: string
  why: string
  override: boolean
  override_cost_vnd: number
}
export type ChoiceReview = {
  n: number
  as_of?: string
  chose_model_best?: number
  total_chosen_vs_nothing_vnd?: number
  total_regret_vnd?: number
  overrides?: number
  override_value_vnd?: number
  predicted_vs_realised_vnd?: [number, number]
  quadrants?: Record<string, number>
  rows: {
    id: string
    date: string
    context: string
    chosen: string
    chosen_label: string
    model_best: string
    override: boolean
    chosen_vs_nothing_vnd: number
    regret_vnd: number
    quadrant: string
  }[]
}

export type PbExposure = { playbooks: Record<string, { weight: number; cap: number }>; sleeves: Record<string, { weight: number; cap: number }> }
export type PbBoard = Record<
  string,
  { name?: string; status?: string; theses?: number; active?: number; closed?: number; hit?: number | null; verdict?: string }
>
export type PbList = Record<string, { id: string; name: string; family: string; sleeve: string; status: string; max_weight?: number; edge?: string }>

export type LearnRow = {
  playbook: string
  name: string
  status: string
  sleeve: string
  n: number
  n_eff: number
  m: number
  p_pos: number
  g: number
  g_gate: number
  cap: number
  effective_cap: number
  alarm: boolean
  sprt: { L: number; state: string }
  proposal: { from: string; to: string } | null
}
export type Learn = { as_of: string; cell: string; playbooks: Record<string, LearnRow> }

export type Reserve = { id: number; tier: string; amount: number; rate: number; matures: string | null; value: number; break_cost: number }
export type Treasury = {
  as_of: string
  nav: number
  posture: number
  month: string
  state: string
  free_cash: number
  reserves: number
  reserves_rows: Reserve[]
  liquid: number
  pending_buys: number
  planned_buys: number
  buffer: number
  idle: number
  ladder: { tier: string; amount: number; term_days: number; rate: number }[]
  t0_suggest: { amount: number; rate: number; name?: string } | null
  ladder_yield: number
  hurdle_cash_rate: number
  interest_per_year: number
  callback: { id: number; tier: string; value: number; break_cost: number }[]
  net_beta: { net_beta: number; low: number; high: number }
  opportunity_add: number
  verified: boolean
  need: Record<string, number | string>
  max_tenor_days: number
  note: string
}

export type FutStatus = {
  futures: { price: number; net: number; unrealised: number; books: Record<string, unknown>; margin: number; net_notional: number }
  nav: number
  cash: number
  free_cash: number
  pending: unknown[]
}
export type FutBook = {
  name: string
  status: string
  rule: string
  holding: number
  queued: number
  target: number
  rule_target: number
  order: { side: string; qty: number; at: string } | null
  note: string | null
  signal?: { why?: string; next?: string }
}
export type FutPlan = { as_of: string; price: number; net: number; books: Record<string, FutBook> }

export type GradeRow = { date: string; symbol: string; action: string; matured: boolean; days: number; p_up: number | null; ev: number | null; ret: number; excess: number }
export type Grade = {
  n: number
  matured: number
  rows: GradeRow[]
  all_marked: {
    n: number
    brier: number
    brier_coinflip: number
    mean_p_up: number
    hit_rate: number
    long_mean_ev: number
    long_mean_realised: number
    long_bias: number
    exits_mean_after_excess: number
  }
  scorecard: { desk: { ret: number; max_dd: number }; bench?: { ret: number }; model?: { ret: number; max_dd: number } }
  benchmarks:
    | string
    | {
        from: string
        to: string
        days: number
        desk: { ret: number; max_dd: number }
        B1: { ret: number; max_dd: number }
        B2: { ret: number; max_dd: number }
        excess_vs_B1: number
        excess_vs_B2: number
        milestones: {
          end_2027: { status: string; basis: string; n: number; calibration_gap: number; calibration_ok: boolean; brier: number; brier_ok: boolean; max_dd: number; dd_ok: boolean }
          end_2028: { status: string; ret_vs_B2: number; ret_ok: boolean; dd_vs_B1: number; dd_ok: boolean }
        }
      }
  benchmarks_text?: string[]
}

export type DealRow = {
  thesis: string
  symbol: string
  playbook: string
  held: boolean
  price: number
  review_price: number | null
  reviewed: string
  status: string
  review: string[]
  watch: string[]
  context?: {
    stamped: string
    regime?: { vn: string; us: string; trend?: string }
    house_bucket: string
    posture_stocks: number | null
    sector: string
    sector_tilt: string
    vnindex_trend: string
    playbook_status: string
    roles?: string[]
  }
}

export type ThesisRow = { id: string; status: string; tier: string; review_by: string; entry: [number, number] | null; review_line: number | null }

// ---- RES
export type PipeItem = {
  id: string
  title: string
  source: string
  symbols: string[]
  stage: string
  opened: string
  history: [string, string, string][]
  refs?: Record<string, string>
  outcome: number | null
  ev_entry: number | null
}
export type Pipeline = Record<string, PipeItem[]>
export type PipeReview = {
  items: number
  open: number
  funnel: { from: string; to: string; n_from: number; n_to: number; conversion: number }[]
  median_days_in_stage: Record<string, number>
  by_source: Record<string, { items: number; deals: number; executed: number; dropped: number; deal_rate: number }>
  drop_reasons: [string, number][]
  stale: unknown[]
}
export type KbRow = {
  id: string
  type: string
  date: string
  status: string
  symbols: string[]
  source: string
  title: string
  path: string
  area?: string
  recheck?: string
  regime?: string
}
export type InboxItem = { id: string; kind: string; text: string; symbols: string[]; source: string; status: string; ts: string }
export type OutboxItem = {
  id: string
  from: string
  kind: string
  title: string
  detail: string
  options: string[]
  recommend: string
  refs: string[]
  due: string
  status: string
  ts: string
  note?: string
  answer?: string
  decided?: string
  decided_by?: string
  outcome?: string
  done_note?: string
}
export type HumanNote = { id: string; ts: string; claim?: string; source?: string; p?: number; check_by?: string; status?: string; [k: string]: unknown }
