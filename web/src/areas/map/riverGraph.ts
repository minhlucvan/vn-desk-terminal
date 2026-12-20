// The money river as a graph: nodes by stage (world → … → sectors) and links between them, built from the desk's own
// read-only sources. Same rules as vn-market-map SPEC §3 (its scripts/snapshot.py is the reference):
// - numbers are copied from the sources as printed, never computed here;
// - only the six `invest liquidity system` chain links carry a verdict colour (flowing / leaking / stuck); every other
//   reading is context and gets a context colour;
// - a link's width is an amount only on the BOP reach (USD bn over 4 quarters) and a share where the desk measures one
//   (credit by use, sectors by traded value); everything else is a fixed hollow pipe, a gap the desk declares.

export type Reading = { name: string; value: number | string | null | undefined; unit: string; as_of?: string | null; src: string; measured: boolean; note?: string }
export type VerdictKind = 'protocol' | 'context' | 'none'
export type Basis = 'usd_bn_4q' | 'share' | 'gap'
export type RNode = { id: string; label: string; stage: number; sub: string; kind: 'node' | 'sink' | 'sector'; readings: Reading[]; badge?: { verdict: string; src: string; reading: Reading } }
export type RLink = {
  id: string; source: string; target: string; label: string; value: number | null; unit: string; as_of?: string | null; src: string
  basis: Basis; verdict: string | null; verdict_kind: VerdictKind; verdict_src: string; note: string; readings: Reading[]; measured: boolean
}
export type ChainLink = { key: string; label: string; state: string; as_of: string }

export type MapRow = { layer: string; name: string; unit: string; value: number | null; chg_3m?: number | null; pct?: number | null; as_of?: string; source?: string; gap?: boolean; note?: string }
export type LiqMap = { as_of: string; rows: MapRow[]; arrows: Record<string, string>; choke?: { layer: string; reading: string }; flags?: { kind: string; status: string; risk: string; text: string }[]; gaps?: Record<string, string[]> }
export type SysLiq = {
  as_of: string; state: string; read: string; bop_as_of: string; ext4_usd_bn: number; ext4_vnd_tn: number; ext4_pct: number
  bop: { quarters: string[]; sum4: Record<string, number> }
  monthly: { reserves?: { last_usd_bn: number; as_of: string }; trade?: { sum_12m_usd_bn: number; as_of: string } }
  money_hist?: { as_of: string; m2_yoy: number }
  points?: { date: string; series: string; value: number; unit: string; note?: string; url?: string }[]
  balance?: { official_as_of: string; sbv: { key: string; label: string; chg12m_tn: number }[]; estimate?: { credit?: { tn: number; yoy: number; as_of: string; via: string }; m2?: { tn: number; yoy: number; as_of: string; via: string } } }
  chain: { links: ChainLink[]; stuck: string; inputs: Record<string, number | string | null> }
  state_path?: { q: string; state: string }[]
}
export type FxFlow = { as_of: string; stage: string; pace: Record<string, number>; by_year_bn?: Record<string, number> }
export type CreditMix = { pooled: { periods: string[]; banks: string[]; asset_share: number; productive_share: number; asset_ytd: number; productive_ytd: number; buckets: Record<string, { share: number; ytd: number }> } }
export type Credit = { quarter: string; gap: number; pctile: number; chg_4q: number }
export type Sbv = { now: { as_of: string; index: number; state: string; chg_3m: number; pct: number } }
export type Where = { answer?: string; rows: { channel: string; name: string; flow: number | null; flow_raw: number | null; flow_as_of: string; flow_basis: string; direction: string; reading: string }[] }
export type ChanBoard = { as_of: string; rows: { channel: string; value: number | null; unit: string; as_of: string; extra?: string; source?: string }[] }
export type RecapWeek = { from: string; to: string; groups: { group: string; kind: string; share: number | null; ret: number; share_pre60?: number | null; share_x?: number | null }[] }

export type Inputs = { sys: SysLiq; map: LiqMap; fx?: FxFlow; cm?: CreditMix; credit?: Credit; sbv?: Sbv; where?: Where; board?: ChanBoard; week?: RecapWeek }
export type River = { nodes: RNode[]; links: RLink[]; chain: ChainLink[]; stuck: string; tide: string; tide_path: { q: string; state: string }[]; read: string; flags: LiqMap['flags']; gaps: LiqMap['gaps']; channels_answer?: string; as_of: string; inputs: Record<string, number | string | null>; arrows: Record<string, string>; fx_stage?: string }

export const STAGES = ['World', 'External door', 'SBV & FX', 'Banks', 'Credit by use', 'Deposits / M2', "Savers' channels", 'Brokers & margin', 'Stock market', 'Sectors · foreign']

const r = (name: string, value: Reading['value'], unit: string, as_of: string | null | undefined, src: string, measured = true, note = ''): Reading => ({ name, value, unit, as_of, src, measured, note })
const mapRows = (m: LiqMap, layer: string): Reading[] =>
  m.rows.filter((x) => x.layer === layer).map((x) => r(x.name, x.gap ? null : x.value, x.unit, x.as_of, `invest liquidity map · ${x.source ?? ''}`, !x.gap,
    [x.pct != null ? `pct ${x.pct}` : '', x.chg_3m != null ? `3m ${x.chg_3m}` : '', x.note ?? ''].filter(Boolean).join(' · ')))

export function buildRiver(x: Inputs): River {
  const { sys: S, map: M } = x
  const chain = Object.fromEntries(S.chain.links.map((l) => [l.key, l])) as Record<string, ChainLink>
  const inp = S.chain.inputs
  const s4 = S.bop.sum4
  const bopAs = S.bop_as_of
  const LS = 'invest liquidity system'
  const bopNote = `sum of the 4 quarters ${S.bop.quarters[0]}..${S.bop.quarters.at(-1)} as the desk printed it (bop.sum4)`
  const v = (key: string) => chain[key]
    ? { verdict: chain[key].state, verdict_kind: 'protocol' as const, verdict_src: `${LS}: ${chain[key].label} (${chain[key].as_of})` }
    : { verdict: null, verdict_kind: 'none' as const, verdict_src: '' }
  const nodes: RNode[] = []
  const links: RLink[] = []
  const N = (id: string, label: string, stage: number, o: Partial<RNode> = {}) => nodes.push({ id, label, stage, sub: '', kind: 'node', readings: [], ...o })
  const Lk = (id: string, source: string, target: string, label: string, o: Partial<RLink>) =>
    links.push({ id, source, target, label, value: null, unit: '', src: LS, basis: 'gap', verdict: null, verdict_kind: 'none', verdict_src: '', note: '', readings: [], measured: true, ...o })

  // 0-1 the external door, USD bn over 4 quarters
  N('world', 'World', 0, { sub: 'exports, FDI, portfolio money', readings: mapRows(M, 'World') })
  N('door', 'Balance of payments', 1, {
    sub: `balance of payments, 4 quarters to ${bopAs}`,
    readings: [
      ...Object.entries(s4).map(([k, val]) => r(`BOP ${k.replaceAll('_', ' ')} (4Q)`, val, 'USD bn', bopAs, `${LS} · bop.sum4`)),
      ...(S.monthly.reserves ? [r('reserves ex gold', S.monthly.reserves.last_usd_bn, 'USD bn', S.monthly.reserves.as_of, `${LS} · monthly.reserves`)] : []),
      ...(S.monthly.trade ? [r('trade balance, 12 months', S.monthly.trade.sum_12m_usd_bn, 'USD bn', S.monthly.trade.as_of, `${LS} · monthly.trade`)] : []),
    ],
  })
  N('leak_ext', 'Leaks abroad', 2, { sub: 'portfolio, other investment, errors', kind: 'sink' })
  const bop = (id: string, src: string, tgt: string, label: string, k: string, extra: Partial<RLink> = {}) =>
    Lk(id, src, tgt, label, { value: s4[k] ?? null, unit: 'USD bn (4Q)', as_of: bopAs, src: `${LS} · bop.sum4.${k}`, basis: 'usd_bn_4q', note: bopNote, ...extra })
  bop('ca', 'world', 'door', 'Current account', 'current_account', { readings: [r('of which goods (4Q)', s4.goods, 'USD bn', bopAs, `${LS} · bop.sum4.goods`)] })
  bop('fdi', 'world', 'door', 'Net FDI', 'fdi_net')
  bop('portfolio', 'door', 'leak_ext', 'Net portfolio money', 'portfolio_net')
  bop('other_inv', 'door', 'leak_ext', 'Net other investment', 'other_net')
  bop('errors', 'door', 'leak_ext', 'Errors and omissions (hidden flows)', 'errors')
  bop('reserves', 'door', 'sbv', 'Into reserves (the SBV buys dollars)', 'reserves', {
    readings: [
      r('4Q reserve flow in VND (desk conversion)', S.ext4_vnd_tn, 'tn VND', bopAs, `${LS} · ext4_vnd_tn`, true, `percentile since 1996: ${S.ext4_pct}`),
      r('reserves, 3m change', inp.reserves_3m_usd_bn, 'USD bn', S.monthly.reserves?.as_of, `${LS} · chain.inputs`),
      r('USD/VND, 3m change', inp.usdvnd_3m_pct, '%', chain.external?.as_of, `${LS} · chain.inputs`),
    ],
    ...v('external'),
  })

  // 2 SBV and the dong
  const pts = (S.points ?? []).map((p) => r(p.series.replaceAll('_', ' '), p.value, p.unit, p.date, `${LS} · points[]`, false, `press point: ${p.note ?? ''}`))
  N('sbv', 'SBV', 2, {
    sub: 'reserves → base money',
    readings: [...mapRows(M, 'VN: SBV & FX'), ...(x.sbv ? [r('SBV conditions index (+ easier)', x.sbv.now.index, 'z', x.sbv.now.as_of, 'invest sbv show', true, `state ${x.sbv.now.state}, 3m change ${x.sbv.now.chg_3m}, pct ${x.sbv.now.pct}`)] : [])],
  })
  N('leak_sbv', 'SBV absorbs', 3, { sub: 'bills, treasury deposits', kind: 'sink' })
  const offAs = S.balance?.official_as_of
  Lk('base', 'sbv', 'banks', 'Base money → banks', {
    as_of: chain.sbv?.as_of, note: 'no flow size from the desk for this link (monthly base money and OMO series are a declared gap)',
    readings: [r('SBV conditions index', inp.sbv_index, 'z', chain.sbv?.as_of, `${LS} · chain.inputs.sbv_index`), ...pts], ...v('sbv'),
  })
  Lk('absorb', 'sbv', 'leak_sbv', 'SBV absorbs', {
    unit: 'tn VND', as_of: offAs, measured: false, note: `the official balance sheet stops at ${offAs} (IMF IFS, stale): no current reading`,
    readings: (S.balance?.sbv ?? []).filter((b) => ['cb_govdep', 'cb_bills'].includes(b.key)).map((b) => r(`${b.label} (12m change)`, b.chg12m_tn, 'tn VND', offAs, `${LS} · balance.sbv`, false, 'stale official data')),
  })

  // 3-4 banks and credit by use (shares from the banks' notes)
  const est = S.balance?.estimate
  N('banks', 'Banks', 3, {
    sub: 'credit creates new money',
    readings: [
      ...mapRows(M, 'Banks'),
      ...(x.credit ? [r('credit gap (loans y/y − nominal GDP y/y)', x.credit.gap, 'pts', x.credit.quarter, 'invest credit show', true, `percentile ${x.credit.pctile}, 4q change ${x.credit.chg_4q}`)] : []),
      ...(est?.credit ? [r('ESTIMATE: system credit', est.credit.tn, 'tn VND', est.credit.as_of, `${LS} · balance.estimate.credit`, false, `carried forward from the IFS ${offAs} level by ${est.credit.via}: not data`)] : []),
    ],
  })
  const P = x.cm?.pooled
  const cmAs = P ? P.periods.join('..') : null
  const cmNote = P ? `share of loans in ${P.banks.length} listed banks' notes (${P.banks.join(', ')}); not the whole system` : ''
  const credR = [
    r("listed banks' loans y/y", inp.loans_yoy, '%', chain.credit?.as_of, `${LS} · chain.inputs.loans_yoy`),
    r('loans y/y, change over 2 quarters', inp.loans_chg2q, 'pts', chain.credit?.as_of, `${LS} · chain.inputs.loans_chg2q`),
  ]
  N('cr_asset', 'Assets', 4, { sub: 'creditmix: asset' })
  N('cr_prod', 'Production', 4, { sub: 'creditmix: productive' })
  N('cr_hh', 'Households', 4, { sub: 'creditmix: households' })
  const cm = (id: string, label: string, val: number | undefined, key: string, rs: Reading[]) =>
    Lk(id, 'banks', id, label, { value: val ?? null, unit: 'share of loans', as_of: cmAs, src: `invest creditmix show · pooled.${key}`, basis: val == null ? 'gap' : 'share', note: cmNote, readings: [...rs, ...credR], ...v('credit') })
  cm('cr_asset', 'Loans to assets / property', P?.asset_share, 'asset_share', P ? [r('asset credit YTD growth', P.asset_ytd, 'ratio', cmAs, 'invest creditmix show · pooled.asset_ytd'), r('real-estate bucket share', P.buckets.real_estate?.share, 'share', cmAs, 'invest creditmix show · pooled.buckets.real_estate')] : [])
  cm('cr_prod', 'Loans to production', P?.productive_share, 'productive_share', P ? [r('productive credit YTD growth', P.productive_ytd, 'ratio', cmAs, 'invest creditmix show · pooled.productive_ytd')] : [])
  cm('cr_hh', 'Loans to households', P?.buckets.households?.share, 'buckets.households', P ? [r('households YTD growth', P.buckets.households?.ytd, 'ratio', cmAs, 'invest creditmix show · pooled.buckets.households.ytd')] : [])

  // 5 deposits / M2
  const depR = [r("listed banks' deposits y/y", inp.deposits_yoy, '%', chain.deposits?.as_of, `${LS} · chain.inputs.deposits_yoy`)]
  N('m2', 'Deposits / M2', 5, {
    sub: "money in savers' hands",
    readings: [
      ...depR,
      ...(S.money_hist ? [r('M2 y/y (IFS, stale)', S.money_hist.m2_yoy, '%', S.money_hist.as_of, `${LS} · money_hist`, false, 'stale official data')] : []),
      ...(est?.m2 ? [r('ESTIMATE: M2', est.m2.tn, 'tn VND', est.m2.as_of, `${LS} · balance.estimate.m2`, false, `carried forward by ${est.m2.via}: not data`)] : []),
    ],
  })
  for (const c of ['cr_asset', 'cr_prod', 'cr_hh'])
    Lk(`${c}_dep`, c, 'm2', 'Credit → deposits', { as_of: chain.deposits?.as_of, note: 'no flow size: the desk measures deposit growth, not the VND that moves along this link', readings: depR, ...v('deposits') })

  // 6 savers' channels
  const cw = Object.fromEntries((x.where?.rows ?? []).map((w) => [w.channel, w]))
  const cb = (prefix: string) => (x.board?.rows ?? []).filter((b) => b.channel.trim().startsWith(prefix))
    .map((b) => r(b.channel.trim(), b.value, b.unit, b.as_of, `invest channels board · ${b.source ?? ''}`, true, b.extra ?? ''))
  const chans: [string, string, string, Reading[]][] = [
    ['deposits', 'ch_dep', 'Deposits', [...cb('Deposit'), ...cb('SBV avg')]],
    ['gold', 'ch_gold', 'Gold', cb('SJC')],
    ['usd', 'ch_usd', 'USD', cb('USD')],
    ['bond', 'ch_bond', 'Bonds', [...cb('VN 10y'), ...cb('Corporate')]],
    ['stocks', 'ch_stocks', 'Stocks', cb('Stocks')],
  ]
  for (const [key, id, label, extra] of chans) {
    const w = cw[key]
    N(id, label, 6, { sub: w?.reading ?? '', readings: extra })
    const wr = w ? [
      r(`flow proxy: ${w.flow_basis}`, w.flow_raw, '', w.flow_as_of, `invest channels where · rows[${key}].flow_raw`),
      r('flow percentile of its own history', w.flow, 'pct', w.flow_as_of, `invest channels where · rows[${key}].flow`),
    ] : []
    if (key === 'stocks')
      Lk('ch_stocks', 'm2', id, 'Money into stocks', {
        as_of: chain.channel?.as_of, note: 'no flow size: traded value is measured as a change, not as VND entering',
        readings: [
          r('HOSE traded value, 60 sessions vs a year earlier', inp.value_60s_yoy_pct, '%', chain.channel?.as_of, `${LS} · chain.inputs.value_60s_yoy_pct`),
          r('traded value, 60s vs 250s average (A4)', inp.value_ratio_pct, '%', String(inp.value_ratio_as_of ?? ''), `${LS} · chain.inputs.value_ratio_pct`, true, `second reading: ${inp.value_ratio_state}`),
          ...wr,
        ],
        ...v('channel'),
      })
    else
      Lk(id, 'm2', id, label, { as_of: w?.flow_as_of, src: 'invest channels where', verdict: w?.direction ?? null, verdict_kind: w ? 'context' : 'none', verdict_src: 'invest channels where: direction (flows are proxies, context)', note: "no flow size: the desk's channel flows are percentile proxies", readings: wr })
  }

  // 7-9 brokers, the market, foreign money and sectors
  N('brokers', 'Brokers & margin', 7, { sub: "investors' leverage", readings: mapRows(M, 'Brokers & margin') })
  N('market', 'Stock market', 8, {
    sub: 'HOSE', readings: mapRows(M, 'Market'),
    badge: chain.price ? { verdict: chain.price.state, src: `${LS}: ${chain.price.label} (${chain.price.as_of})`, reading: r('VNINDEX vs its 200-session average', inp.vni_vs_200d_pct, '%', chain.price.as_of, `${LS} · chain.inputs.vni_vs_200d_pct`) } : undefined,
  })
  N('foreign_out', 'Foreign money', 9, { sub: x.fx?.stage ?? '', kind: 'sink', readings: Object.entries(x.fx?.by_year_bn ?? {}).slice(-3).map(([y, val]) => r(`foreign net ${y}`, val, 'bn VND', y, 'invest liquidity foreign · by_year_bn')) })
  const arrows = M.arrows ?? {}
  Lk('to_brokers', 'ch_stocks', 'brokers', 'Through the brokers', { as_of: M.as_of, src: 'invest liquidity map', verdict: arrows['Brokers & margin'] ?? null, verdict_kind: 'context', verdict_src: "invest liquidity map: arrows['Brokers & margin'] (context)", note: 'no flow size', readings: mapRows(M, 'Brokers & margin').slice(0, 2) })
  Lk('to_market', 'brokers', 'market', 'Orders into the market', { as_of: M.as_of, src: 'invest liquidity map', verdict: arrows.Market ?? null, verdict_kind: 'context', verdict_src: "invest liquidity map: arrows['Market'] (context)", note: 'no flow size', readings: mapRows(M, 'Market').slice(0, 1) })
  if (x.fx) Lk('foreign', 'market', 'foreign_out', 'Foreign net', { as_of: x.fx.as_of, src: 'invest liquidity foreign', verdict: x.fx.stage, verdict_kind: 'context', verdict_src: 'invest liquidity foreign: stage (context)', note: "drawn as a gap: the size is in bn VND per session, not on the river's scale", readings: Object.entries(x.fx.pace).map(([k, val]) => r(`foreign net pace ${k}`, val, 'bn VND/session', x.fx!.as_of, 'invest liquidity foreign · pace')) })
  const wk = x.week
  const wkAs = wk ? `${wk.from}..${wk.to}` : null
  for (const g of [...(wk?.groups ?? [])].filter((q) => q.kind === 'sector' && q.share != null).sort((a, b) => b.share! - a.share!)) {
    const id = 'sec_' + g.group.toLowerCase().replace(/[^a-z0-9]/g, '')
    N(id, g.group, 9, { sub: 'ICB sector', kind: 'sector' })
    Lk(id, 'market', id, g.group, {
      value: g.share, unit: 'share of traded value (week)', as_of: wkAs, src: 'invest recap week · groups[kind=sector].share', basis: 'share',
      verdict: g.ret > 0 ? 'up' : 'down', verdict_kind: 'context', verdict_src: 'invest recap week: the group return over the week (context)',
      readings: [r('return over the week', g.ret, 'ratio', wkAs, 'invest recap week · groups.ret'), r('share before (60 sessions)', g.share_pre60, 'share', wkAs, 'invest recap week · groups.share_pre60'), r('share vs before', g.share_x, 'x', wkAs, 'invest recap week · groups.share_x')],
    })
  }
  return {
    nodes, links, chain: S.chain.links, stuck: S.chain.stuck, tide: S.state, tide_path: S.state_path ?? [], read: S.read,
    flags: M.flags, gaps: M.gaps, channels_answer: x.where?.answer, as_of: S.as_of, inputs: inp, arrows, fx_stage: x.fx?.stage,
  }
}
