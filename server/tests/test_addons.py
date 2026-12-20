"""The add-on note readers (synthetic notes; no desk, no network)."""
from app import addons

NOTE = """---
type: framework
id: vingroup
version: v1
updated: 2026-12-20
---
# Add-on: Vingroup

### The group map (as of the dates given)
| Member | Held by | Share |
|---|---|---|
| VHM | VIC | 71.07% |
| **VPL** | VIC | 85.5% |

### The SOTP inputs that move it most
1. The holding discount.
2. VinFast: −60 to +92tn,
   on a thin float.

### Kill KPIs (any one lit)
- VinFast liquidity below one quarter of burn.
- VHM CFO (presale cash) turning negative for two quarters.

## The desk's context
- **The playbook answer (2026-12-20).** No long playbook fits.

<!-- auto:start -->
| auto | table |
"""


def test_front_and_sections():
    assert addons._front(NOTE)["version"] == "v1"
    h, body = addons._section(NOTE, "The group map")
    assert h.startswith("The group map")
    t = addons._table(body)
    assert t["header"] == ["Member", "Held by", "Share"]
    assert t["rows"] == [["VHM", "VIC", "71.07%"], ["**VPL**", "VIC", "85.5%"]]
    # a section stops at the next heading of its level and at the auto block
    assert "Kill" not in addons._section(NOTE, "The SOTP inputs")[1]
    assert "auto" not in addons._section(NOTE, "The desk's context")[1]


def test_bullets_join_continuations():
    b = addons._bullets(addons._section(NOTE, "The SOTP inputs")[1])
    assert b == ["The holding discount.", "VinFast: −60 to +92tn, on a thin float."]


def test_kpi_check_on_cache_only():
    bq = {"quarters": ["2026Q1", "2026Q2", "2026Q3"],
          "rows": [{"label": "VHM CFO (presale cash in)", "values": [5.0, -1.0, -2.5]}]}
    k = addons._kpis(addons._bullets(addons._section(NOTE, "Kill KPIs")[1]), bq)
    assert [x["status"] for x in k] == ["note", "lit"]
    assert "2026Q3 -2.5tn" in k[1]["check"]
    bq["rows"][0]["values"] = [5.0, -1.0, 3.0]
    assert addons._kpis(["VHM CFO negative two quarters"], bq)[0]["status"] == "clear"


def test_bridge_net_loans_is_drawn_plus_repaid():
    vhm = {"structure": {"quarters": {"CFO": {"2026Q3": 92493.6}}}, "meta": {"cmd": "invest cashflow VHM", "computed_at": 1}}
    vic = {"structure": {"quarters": {"CFO": {"2026Q3": 107500.0}, "loans drawn": {"2026Q3": 67200.0},
                                      "loans repaid": {"2026Q3": -34000.0}}},
           "meta": {"cmd": "invest cashflow VIC", "computed_at": 2}}
    bq = addons._bridge_q(vhm, vic)
    net = next(r for r in bq["rows"] if r["kind"] == "sum")
    assert net["values"] == [33.2]
    assert bq["computed_at"] == 1
