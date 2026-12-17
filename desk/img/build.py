"""Render the desk showcase images (desk/img/*.png) from HTML, with headless Chrome.

Numbers are a snapshot of the desk on 2026-12-17 (commands named on each image). Terminal panels quote real
`invest` output, trimmed, from market-level commands only (no book, positions or NAV).
Each image is rendered in English (NAME.html → NAME.png) and Vietnamese (NAME.vi.html → NAME.vi.png). Every
user-facing string lives in the per-language dicts below; numbers are shared. Vietnamese terms follow
docs/vi/GLOSSARY.md. Terminal panels keep the real English CLI output; only their captions are translated.
Run: python3 desk/img/build.py   (needs Google Chrome)
"""
from __future__ import annotations

import re
import html
import subprocess
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
LANGS = ("en", "vi")

CSS = """
*{box-sizing:border-box;margin:0}
body{width:1600px;background:#0b0e14;color:#d7dae0;font:15px/1.4 -apple-system,"SF Pro Text",Inter,sans-serif;padding:40px 48px}
h1{font-size:30px;font-weight:700;color:#fff}h1 b{color:#f5a623}
.sub{color:#8b93a1;font-size:16px;margin-top:6px}
.k{font:600 11px/1 "SF Mono",Menlo,monospace;color:#f5a623;letter-spacing:1px;text-transform:uppercase}
.box{border:1px solid #2a3140;background:#121722;border-radius:10px;padding:14px 16px}
.c{border-color:#d97757;background:linear-gradient(180deg,#1f1611,#141016)}.c .k{color:#e8916f}
.h{border-color:#3b82f6;background:#0f1729}.h .k{color:#60a5fa}
.g{border-color:#2fb391;background:#0d1a17}.g .k{color:#34d399}
.t{font-size:17px;font-weight:650;color:#fff;margin:6px 0 4px}
.m{color:#9aa3b2;font-size:13.5px}
code,.mono{font-family:"SF Mono",Menlo,monospace}
.cmd{font:12.5px "SF Mono",Menlo,monospace;color:#f5a623}
.foot{color:#6b7383;font:12px "SF Mono",Menlo,monospace;margin-top:18px}
.up{color:#34d399}.dn{color:#f87171}.amb{color:#f5a623}
.term{border:1px solid #2a3140;border-radius:10px;background:#0f131c;overflow:hidden}
.term .bar{background:#161b26;padding:8px 14px;color:#6b7383;font:12px "SF Mono",Menlo,monospace;display:flex;gap:8px;align-items:center}
.term .bar i{width:11px;height:11px;border-radius:50%;display:inline-block}
.term pre{padding:14px 18px;font:13px/1.5 "SF Mono",Menlo,monospace;color:#c9ced8;white-space:pre-wrap}
.term pre .p{color:#34d399}
"""


def page(body: str, lang: str = "en") -> str:
    tag = "<html>" if lang == "en" else f'<html lang="{lang}">'
    return f"<!DOCTYPE html>{tag}<head><meta charset=utf-8><style>{CSS}</style></head><body>{body}</body></html>"


def render(name: str, body: str, height: int, lang: str = "en") -> None:
    stem = name if lang == "en" else f"{name}.{lang}"
    src = HERE / f"{stem}.html"
    src.write_text(page(body, lang))
    with tempfile.TemporaryDirectory() as prof:
        subprocess.run([CHROME, "--headless=new", "--hide-scrollbars", f"--window-size=1600,{height}",
                        "--force-device-scale-factor=1.5", f"--user-data-dir={prof}",
                        f"--screenshot={HERE / f'{stem}.png'}", src.as_uri()], capture_output=True, check=False)
    print("rendered", stem)


def term(cmd: str, out: str, title: str = "") -> str:
    return (f'<div class=term><div class=bar><i style="background:#ff5f57"></i><i style="background:#febc2e"></i>'
            f'<i style="background:#28c840"></i>&nbsp;{html.escape(title or "invest")}</div>'
            f'<pre><span class=p>$</span> {html.escape(cmd)}\n{html.escape(out)}</pre></div>')


# ---------------------------------------------------------------- 1. a day on the desk (commits by hour)
HOURS = {0: 5, 1: 4, 2: 4, 3: 4, 4: 7, 5: 11, 6: 26, 7: 32, 8: 33, 9: 19, 10: 16, 11: 26, 12: 17, 13: 19, 14: 11,
         15: 26, 16: 20, 17: 28, 18: 39, 19: 14, 20: 27, 21: 25, 22: 48, 23: 15}
DAY = {
    "en": dict(
        cad=[
            ("08:30 pre-open", "Overnight news against every thesis; pending orders still wanted?", "research + ops"),
            ("09:00–15:00 session", "Event triggers, movers, filings poll; ops acts only on real events.", "ops (light)"),
            ("15:00 close", "<code>invest tick</code>: settle, NAV, alerts, VaR. Market read, health, publish.", "ops + research"),
            ("evening", "Deep work: company research, re-pricing, sector dossiers, studies, the vault.", "research"),
            ("weekly", "<code>/portfolio-review</code>, <code>/equity-improve</code>, scouting, risk review, objectives.", "all loops"),
            ("monthly", "<code>/monthly-plan</code>: house view, posture, sector tilts, grading last month.", "research → ops"),
        ],
        h1="The desk never clocks out: <b>477 loop commits</b> by hour of day",
        sub="""Every bar is work the research, ops and control loops committed (git log, 2026-11-22 → 2026-12-17, ICT).
Blue = market hours; orange = before and after.""",
        foot="loops self-pace: frequent in session, steady after the close, slow overnight · a loop silent for 26h is restarted by control"),
    "vi": dict(
        cad=[
            ("08:30 trước phiên", "Tin qua đêm đối chiếu với từng luận điểm; lệnh chờ còn cần giữ không?", "nghiên cứu + vận hành"),
            ("09:00–15:00 trong phiên", "Sự kiện kích hoạt, mã biến động, công bố thông tin; vận hành chỉ ra tay khi có sự kiện thật.", "vận hành (nhẹ)"),
            ("15:00 đóng cửa", "<code>invest tick</code>: tất toán, NAV, cảnh báo, VaR. Đọc thị trường, sức khoẻ, công bố.", "vận hành + nghiên cứu"),
            ("buổi tối", "Việc chuyên sâu: nghiên cứu doanh nghiệp, định giá lại, hồ sơ ngành, nghiên cứu, kho tri thức.", "nghiên cứu"),
            ("hằng tuần", "<code>/portfolio-review</code>, <code>/equity-improve</code>, tìm mã mới, rà soát rủi ro, mục tiêu.", "mọi vòng lặp"),
            ("hằng tháng", "<code>/monthly-plan</code>: quan điểm tổng thể, tỷ trọng mục tiêu, nghiêng ngành, chấm điểm tháng trước.", "nghiên cứu → vận hành"),
        ],
        h1="Desk không bao giờ nghỉ: <b>477 commit của các vòng lặp</b> theo giờ trong ngày",
        sub="""Mỗi cột là phần việc các vòng lặp nghiên cứu, vận hành và kiểm soát đã commit (git log, 2026-11-22 → 2026-12-17, giờ VN).
Xanh = giờ giao dịch; cam = trước và sau phiên.""",
        foot="các vòng lặp tự điều nhịp: dày trong phiên, đều sau giờ đóng cửa, thưa về đêm · vòng lặp im lặng 26 giờ sẽ được vòng kiểm soát khởi động lại"),
}


def build_day(lang: str) -> None:
    t = DAY[lang]
    mx = max(HOURS.values())
    bars = "".join(
        f'<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px">'
        f'<span style="font:11px Menlo;color:#8b93a1">{v}</span>'
        f'<div style="width:100%;height:{int(v / mx * 210)}px;border-radius:4px 4px 0 0;background:'
        f'{"#2f81f7" if 9 <= h < 15 else "#d97757"}"></div><span style="font:11px Menlo;color:#6b7383">{h:02d}</span></div>'
        for h, v in HOURS.items())
    rows = "".join(f'<div class=box style="padding:10px 14px"><div class=k>{a}</div><div class=m style="color:#c9ced8;margin-top:5px">{b}</div>'
                   f'<div class=m style="font-size:12px;margin-top:3px">{c}</div></div>' for a, b, c in t["cad"])
    render("day", f"""
<h1>{t["h1"]}</h1>
<div class=sub>{t["sub"]}</div>
<div style="display:flex;gap:6px;height:250px;margin-top:26px;align-items:flex-end">{bars}</div>
<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:12px;margin-top:26px">{rows}</div>
<div class=foot>{t["foot"]}</div>
""", 600, lang)


# ---------------------------------------------------------------- 2. the pipeline funnel
STAGE_N = [67, 55, 50, 39, 10, 5, 3, 0]
PIPE = {
    "en": dict(
        stages=[("event", "news, movers, filings, a screen, an operator idea"), ("insight", "what it means, written down"),
                ("hypothesis", "a claim with a test and a kill line"), ("analysis", "macro → sector → company"),
                ("deal", "a priced thesis: scenarios, EV, zone, kill"), ("executed", "choice set on the whole book + the gate"),
                ("watching", "alerts, reports, the give-back review"), ("closed", "graded; a lesson if it changes the method")],
        h1="Every idea earns its way to money: <b>the pipeline</b>",
        sub="""Each opportunity moves forward only with evidence. 67 events in, 10 priced deals, 5 executed on paper.
Most ideas are dropped, and every drop is kept with what would change the desk's mind.""",
        foot="invest pipeline review · 2026-12-17 · analysis → deal converts 26%: the desk says no three times out of four"),
    "vi": dict(
        stages=[("sự kiện", "tin tức, mã biến động, công bố thông tin, bộ lọc, ý tưởng của người vận hành"),
                ("nhận định", "ý nghĩa của sự kiện, được viết ra"),
                ("giả thuyết", "một nhận định có phép thử và ngưỡng huỷ"), ("phân tích", "vĩ mô → ngành → doanh nghiệp"),
                ("thương vụ", "luận điểm đã định giá: kịch bản, EV, vùng mua, điều kiện huỷ"),
                ("đã khớp", "tập lựa chọn trên toàn danh mục + cổng kiểm soát lệnh"),
                ("theo dõi", "cảnh báo, báo cáo, rà soát khi lãi bị trả lại"),
                ("đóng", "được chấm điểm; thành bài học nếu nó thay đổi phương pháp")],
        h1="Mỗi ý tưởng phải tự chứng minh mới được rót tiền: <b>pipeline</b>",
        sub="""Cơ hội chỉ tiến lên khi có bằng chứng. 67 sự kiện đầu vào, 10 thương vụ được định giá, 5 lệnh giả lập đã khớp.
Phần lớn ý tưởng bị loại, và mỗi lần loại đều ghi lại điều gì sẽ khiến desk đổi ý.""",
        foot="invest pipeline review · 2026-12-17 · phân tích → thương vụ chỉ đạt 26%: cứ bốn lần thì desk từ chối ba"),
}


def build_pipeline(lang: str) -> None:
    t = PIPE[lang]
    funnel = "".join(
        f'<div style="display:flex;align-items:center;gap:16px;margin:7px 0"><div style="width:120px;text-align:right" class=k>{s}</div>'
        f'<div style="width:{max(n / 67 * 760, 44):.0f}px;height:38px;border-radius:6px;background:linear-gradient(90deg,#d97757,#f5a623);'
        f'display:flex;align-items:center;padding-left:12px;font:700 17px Menlo;color:#0b0e14">{n}</div>'
        f'<div class=m style="font-size:14px">{d}</div></div>' for (s, d), n in zip(t["stages"], STAGE_N))
    render("pipeline", f"""
<h1>{t["h1"]}</h1>
<div class=sub>{t["sub"]}</div>
<div style="margin-top:26px">{funnel}</div>
<div class=foot>{t["foot"]}</div>
""", 640, lang)


# ---------------------------------------------------------------- 3. top-down cascade
LAYER_CMDS = ["invest world · invest liquidity show World", "invest policy board · invest sbv show",
              "invest liquidity map · invest channels where", "invest house show · /monthly-plan",
              "invest sector board · /sector", "/stock-research · invest thesis eval", "invest choice build · invest order"]
TOPDOWN = {
    "en": dict(
        layers=[
            ("World", "Fed path, dollar, China, oil, risk appetite", "money leaving: DXY p85, VIX p84"),
            ("Vietnam macro & policy", "SBV against its targets, the dong, CPI, growth push", "on target: CPI 3.1% vs 4.5% cap"),
            ("Liquidity", "where the money is and where it stops", "stuck at World; deposits rising fast"),
            ("House view", "six legs × three horizons → posture", "tactical −4, cyclical −2, structural +2"),
            ("Sector", "dossiers, cycle, trade quadrant, tilt", "overweight textiles, seafood, retail"),
            ("Stock", "dossier, scenarios from base rates, EV after costs", "13 priced theses, red-teamed"),
            ("How much, how long", "choice set on the whole book, half-Kelly, the gate", "posture 25% stocks; patient bids"),
        ],
        h1="From the world down to one order: <b>the top-down cascade</b>",
        sub="Each layer has its own command, its own tested evidence and today's reading. A stock's EV is adjusted by the layers above it.",
        foot="readings 2026-12-17 · posture = 60% base + valuation ±15 + tactical ±20 + cycle clock ±10 + trend −15, clipped 20–95%"),
    "vi": dict(
        layers=[
            ("Thế giới", "lộ trình Fed, USD, Trung Quốc, dầu, khẩu vị rủi ro", "tiền rút ra: DXY p85, VIX p84"),
            ("Vĩ mô & chính sách VN", "NHNN so với mục tiêu, tiền đồng, CPI, thúc đẩy tăng trưởng", "đúng mục tiêu: CPI 3,1%, trần 4,5%"),
            ("Thanh khoản", "tiền đang ở đâu và tắc ở đâu", "tắc ở tầng Thế giới; tiền gửi tăng nhanh"),
            ("Quan điểm tổng thể", "sáu trụ × ba khung thời gian → tỷ trọng mục tiêu", "chiến thuật −4, chu kỳ −2, dài hạn +2"),
            ("Ngành", "hồ sơ ngành, chu kỳ, góc phần tư thương mại, nghiêng ngành", "tăng tỷ trọng dệt may, thuỷ sản, bán lẻ"),
            ("Cổ phiếu", "hồ sơ, kịch bản theo tần suất lịch sử, EV sau chi phí", "13 luận điểm đã định giá, qua red team"),
            ("Bao nhiêu, bao lâu", "tập phương án, nửa Kelly, cổng kiểm soát lệnh", "tỷ trọng cổ phiếu 25%; kiên nhẫn đặt mua"),
        ],
        h1="Từ thế giới xuống một lệnh: <b>phân tích từ trên xuống</b>",
        sub="Mỗi tầng có lệnh riêng, bằng chứng đã kiểm định riêng và nhận định cho hôm nay. EV của một cổ phiếu được điều chỉnh theo các tầng phía trên.",
        foot="số liệu 2026-12-17 · tỷ trọng mục tiêu = 60% gốc + định giá ±15 + chiến thuật ±20 + đồng hồ chu kỳ ±10 + xu hướng −15, giới hạn 20–95%"),
}


def build_topdown(lang: str) -> None:
    t = TOPDOWN[lang]
    casc = "".join(
        f'<div style="display:flex;gap:14px;align-items:stretch;margin-left:{i * 34}px;margin-top:8px">'
        f'<div class="box {"c" if i in (3, 6) else ""}" style="flex:1;display:grid;grid-template-columns:230px 1fr 360px 300px;gap:14px;align-items:center;padding:11px 16px">'
        f'<div class=t style="margin:0">{a}</div><div class=m>{b}</div><div class=cmd>{c}</div><div class=m style="color:#e6e8ec">{d}</div></div></div>'
        for i, ((a, b, d), c) in enumerate(zip(t["layers"], LAYER_CMDS)))
    render("topdown", f"""
<h1>{t["h1"]}</h1>
<div class=sub>{t["sub"]}</div>
<div style="margin-top:24px">{casc}</div>
<div class=foot>{t["foot"]}</div>
""", 580, lang)


# ---------------------------------------------------------------- 4. knowledge base
KBT = {
    "en": dict(
        tiles=[("Company dossiers", "120 companies · 1,997 notes", "Business, Financials, Valuation, Forecast, Future, Market, Risks, History, Holders, Links, Log, Sources, Documents"),
               ("Sector dossiers", "17 groups · 159 notes", "stance and why, context, story and flow, cycle, supply chain, risks, catalysts, members"),
               ("Studies", "147", "pre-registered tests with a verdict: holds, not supported, exploratory"),
               ("Facts", "218", "one claim, its number, evidence and a recheck date"),
               ("Hypotheses", "66", "claims the desk could be wrong about, with a kill line"),
               ("Playbooks", "54", "deal types with a status: core, trial, shadow, retired"),
               ("Deal cases", "55", "blue team vs red team, question by question"),
               ("Decisions", "21", "choice sets, the chosen leg, regret later"),
               ("Policy · chains · events", "33", "policy register, supply chains, incidents"),
               ("Macro notes", "13", "monthly plans, the liquidity map, macro reads")],
        h1="A memory that compounds: <b>2,800+ notes</b> in the knowledge vault",
        sub="""Obsidian-style markdown. Libraries refresh the numbers between <code>auto</code> markers; the hand-written judgement around them is never overwritten.
Built to accumulate for years: every company keeps a weekly history row.""",
        foot="invest kb list · invest vault build · find . -name '*.md' | wc -l → 2,840 (2026-12-17)"),
    "vi": dict(
        tiles=[("Hồ sơ doanh nghiệp", "120 DN · 1.997 ghi chú", "Kinh doanh, Tài chính, Định giá, Dự phóng, Tương lai, Thị trường, Rủi ro, Lịch sử, Cổ đông, Liên kết, Nhật ký, Nguồn, Tài liệu"),
               ("Hồ sơ ngành", "17 nhóm · 159 ghi chú", "quan điểm và lý do, bối cảnh, câu chuyện và dòng tiền, chu kỳ, chuỗi cung ứng, rủi ro, chất xúc tác, thành viên"),
               ("Nghiên cứu", "147", "kiểm định đăng ký trước, có kết luận: đứng vững, không được xác nhận, mới thăm dò"),
               ("Dữ kiện", "218", "một nhận định, con số, bằng chứng và ngày kiểm tra lại"),
               ("Giả thuyết", "66", "những điều desk có thể sai, kèm ngưỡng dừng"),
               ("Playbook", "54", "loại thương vụ có trạng thái: cốt lõi, thử nghiệm, chỉ theo dõi, đã loại"),
               ("Hồ sơ lập luận", "55", "blue team đối đầu red team, từng câu hỏi một"),
               ("Quyết định", "21", "các phương án, phương án được chọn, mức hối tiếc về sau"),
               ("Chính sách · chuỗi · sự kiện", "33", "sổ theo dõi chính sách, chuỗi cung ứng, sự cố"),
               ("Ghi chú vĩ mô", "13", "kế hoạch tháng, bản đồ thanh khoản, các bài đọc vĩ mô")],
        h1="Bộ nhớ tích luỹ theo năm tháng: <b>2.800+ ghi chú</b> trong kho tri thức",
        sub="""Markdown kiểu Obsidian. Thư viện cập nhật con số giữa các dấu <code>auto</code>; phần nhận định viết tay xung quanh không bao giờ bị ghi đè.
Tích luỹ nhiều năm: mỗi doanh nghiệp thêm một dòng lịch sử mỗi tuần.""",
        foot="invest kb list · invest vault build · find . -name '*.md' | wc -l → 2,840 (2026-12-17)"),
}


def build_kb(lang: str) -> None:
    t = KBT[lang]
    tiles = "".join(f'<div class="box {"c" if i < 2 else ""}"><div class=k>{a}</div><div class=t style="font-size:24px">{b}</div><div class=m>{c}</div></div>'
                    for i, (a, b, c) in enumerate(t["tiles"]))
    render("kb", f"""
<h1>{t["h1"]}</h1>
<div class=sub>{t["sub"]}</div>
<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-top:24px">{tiles}</div>
<div class=foot>{t["foot"]}</div>
""", 560, lang)


# ---------------------------------------------------------------- 5. a deal card (GMD: researched, not bought)
SC_NUM = [("20%", "71,500"), ("42%", "58,900"), ("30%", "35,000"), ("8%", "26,000")]
KV_VAL = ["49,600", None, '<span class=dn>−6.6%</span>', "38% / −48%", '<span class=amb>40,000 – 43,000</span>', "39,000",
          "56,000 / 57,400", "2027-02-20"]
DEAL = {
    "en": dict(
        sc=[("bull", "core NP +18%/yr: Gemalink ramp, phase 2 on time · EPS 4,700 × PE 15"),
            ("base", "core NP +10%/yr, no re-rating · EPS 4,100 × PE 14"),
            ("bear", "US tariffs cut VN container exports · EPS flat × PE 11"),
            ("tail", "trade war + Cai Mep price war · EPS −25% × PE 10")],
        kv=["Price now", "EV after costs", "vs cash", "P(loss) / worst", "Entry zone", "Review line", "Trim / fair value", "Review by"],
        ev="+3.7% (1y)",
        h1='What a deal looks like: <b>priced, red-teamed, and often a "not yet"</b>',
        sub="T-20261209-GMD (Gemadept, ports) · researched and priced, <b>not bought</b>: at today's price the EV doesn't beat cash, so the desk bids lower and waits.",
        k_sc="Scenarios (odds anchored on base rates)", k_crowd="The crowd and the other side",
        crowd="""The crowd fears US tariffs and a Cai Mep price war,
  and the headline PE (11.6) flatters because of a one-off swap gain. The desk is paid only below ~45k, where the bear costs ~17% and the base pays ~8–11% a year.""",
        k_kill="Kill conditions",
        kill="""core NPAT &lt; 450bn/quarter for 2 quarters · US tariffs cut VN container exports &gt; 10% ·
  Gemalink phase 2 delayed &gt; 1 year or heavily diluted · another undisclosed one-off""",
        k_card="Deal card", k_ver="Versions",
        ver="v1 12-08 opened · EV +8.6%<br>v2 12-11 re-underwritten, unchanged<br>v3 12-15 red team: deeper bear, zone lowered · EV +4.2%<br>v4 12-15 forward view: EPS per scenario, catalyst map",
        foot="knowledge/deals/T-20261209-GMD.md · invest deals card · invest thesis eval · plan alert today: EV EXHAUSTED → wait for the zone"),
    "vi": dict(
        sc=[("tích cực", "LN lõi +18%/năm: Gemalink tăng công suất, giai đoạn 2 đúng hạn · EPS 4.700 × PE 15"),
            ("cơ sở", "LN lõi +10%/năm, không tái định giá · EPS 4.100 × PE 14"),
            ("tiêu cực", "thuế quan Mỹ làm giảm container xuất khẩu của VN · EPS đi ngang × PE 11"),
            ("cực đoan", "chiến tranh thương mại + chiến tranh giá ở Cái Mép · EPS −25% × PE 10")],
        kv=["Giá hiện tại", "EV sau chi phí", "so với tiền mặt", "P(lỗ) / xấu nhất", "Vùng mua", "Ngưỡng xem lại", "Chốt bớt / giá trị hợp lý", "Xem lại trước"],
        ev="+3,7% (1 năm)",
        h1='Một thương vụ trông thế nào: <b>định giá, qua red team, và thường là "chưa phải lúc"</b>',
        sub="T-20261209-GMD (Gemadept, cảng biển) · đã nghiên cứu và định giá, <b>chưa mua</b>: ở giá hôm nay EV không thắng tiền mặt, nên desk đặt mua thấp hơn và chờ.",
        k_sc="Kịch bản (xác suất neo theo tần suất lịch sử)", k_crowd="Đám đông và phía bên kia",
        crowd="""Đám đông lo thuế quan Mỹ và chiến tranh giá ở Cái Mép,
  còn PE bề mặt (11,6) trông rẻ nhờ khoản lãi swap một lần. Desk chỉ thấy có lời khi giá dưới ~45k, nơi kịch bản tiêu cực mất ~17% và kịch bản cơ sở mang lại ~8–11% mỗi năm.""",
        k_kill="Điều kiện từ bỏ luận điểm",
        kill="""LNST lõi &lt; 450 tỷ/quý trong 2 quý · thuế quan Mỹ làm container xuất khẩu của VN giảm &gt; 10% ·
  Gemalink giai đoạn 2 trễ &gt; 1 năm hoặc pha loãng mạnh · thêm một khoản bất thường không công bố""",
        k_card="Thẻ thương vụ", k_ver="Phiên bản",
        ver="v1 12-08 mở · EV +8,6%<br>v2 12-11 thẩm định lại, không đổi<br>v3 12-15 red team: tiêu cực sâu hơn, hạ vùng mua · EV +4,2%<br>v4 12-15 góc nhìn tương lai: EPS từng kịch bản, bản đồ chất xúc tác",
        foot="knowledge/deals/T-20261209-GMD.md · invest deals card · invest thesis eval · cảnh báo hôm nay: EV EXHAUSTED → chờ giá về vùng mua"),
}


def num(v: str, lang: str) -> str:
    """Vietnamese writes 49.600 and 6,6%: swap the separators outside HTML tags."""
    if lang != "vi":
        return v
    return re.sub(r"(?<=\d)([.,])(?=\d)", lambda m: "." if m.group(1) == "," else ",", v)


def build_deal(lang: str) -> None:
    t = DEAL[lang]
    sct = "".join(f'<tr><td class=k style="padding:7px 10px">{a}</td><td style="padding:7px 10px">{b}</td><td style="padding:7px 10px;font-family:Menlo">{c}</td>'
                  f'<td class=m style="padding:7px 10px">{d}</td></tr>' for (a, d), (b, c) in zip(t["sc"], [(x, num(y, lang)) for x, y in SC_NUM]))
    kv = [(a, num(b, lang) if b is not None else t["ev"]) for a, b in zip(t["kv"], KV_VAL)]
    kvt = "".join(f'<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid #1d2330"><span class=m>{a}</span><b>{b}</b></div>' for a, b in kv)
    render("deal", f"""
<h1>{t["h1"]}</h1>
<div class=sub>{t["sub"]}</div>
<div style="display:grid;grid-template-columns:1.55fr 1fr;gap:18px;margin-top:22px">
 <div class=box><div class=k>{t["k_sc"]}</div><table style="width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px">{sct}</table>
  <div class=k style="margin-top:16px">{t["k_crowd"]}</div><div class=m style="margin-top:6px;color:#c9ced8">{t["crowd"]}</div>
  <div class=k style="margin-top:16px">{t["k_kill"]}</div><div class=m style="margin-top:6px;color:#c9ced8">{t["kill"]}</div></div>
 <div style="display:flex;flex-direction:column;gap:14px"><div class="box c"><div class=k>{t["k_card"]}</div><div style="margin-top:6px">{kvt}</div></div>
  <div class=box><div class=k>{t["k_ver"]}</div><div class=m style="margin-top:6px;font-family:Menlo;font-size:12.5px;line-height:1.7">
  {t["ver"]}</div></div></div>
</div>
<div class=foot>{t["foot"]}</div>
""", 640, lang)


# ---------------------------------------------------------------- 6. the gate
GATE = {
    "en": dict(
        checks=["a written, priced thesis (no thesis, no buy)", "EV after costs beats cash + hurdle", "price inside the entry zone",
                "worst-scenario loss ≤ 2.5% of NAV", "name, sector, playbook and sleeve weights", "liquidity: days to exit",
                "net beta inside the posture band", "margin only within the house rules", "drawdown halt not triggered",
                "rumour rule: no buy after a run-up catalyst"],
        h1="Judgement by Claude, numbers by libraries, <b>the last word by the gate</b>",
        sub="Every paper order passes the same checks. A refusal is an answer: it is relayed, the cause fixed, or the desk stands aside.",
        rk="Claude · research", rt="A priced thesis", rm="scenarios, odds from base rates, EV, zone, exit, kill conditions, red team",
        ok="Claude · ops", ot="A choice set", om="cash, buy, bid lower, hold, trim, switch, the model book: each simulated on the whole book one year out",
        gk="invest order · the gate",
        fk="Paper fill", fm="booked in the ledger at the close; journal published",
        lk="Graded later", lm="Brier, calibration, regret, the override's cost, vs B1 index fund, B2 60/40 and the model book",
        hk="Human", hm="owns the limits; any real order is placed by hand",
        foot="desk/equity/gate.py · config/equity.yml limits are the operator's: never loosened to make an order pass"),
    "vi": dict(
        checks=["luận điểm viết ra và đã định giá (không luận điểm, không mua)", "EV sau chi phí cao hơn lãi giữ tiền + mức sinh lời tối thiểu",
                "giá nằm trong vùng mua", "lỗ ở kịch bản xấu nhất ≤ 2,5% NAV", "tỷ trọng theo mã, ngành, playbook và nhóm chiến lược",
                "thanh khoản: số ngày cần để thoát", "beta ròng nằm trong biên tỷ trọng mục tiêu", "margin chỉ trong quy tắc nội bộ",
                "chưa chạm ngưỡng dừng do sụt giảm từ đỉnh", "quy tắc tin đồn: không mua sau chất xúc tác đã chạy giá"],
        h1="Claude phán đoán, thư viện tính số, <b>cổng kiểm soát lệnh nói lời cuối</b>",
        sub="Mọi lệnh giả lập đi qua cùng một bộ kiểm tra. Bị từ chối cũng là một câu trả lời: được báo lại, sửa nguyên nhân, hoặc desk đứng ngoài.",
        rk="Claude · nghiên cứu", rt="Luận điểm đã định giá", rm="kịch bản, xác suất theo tần suất lịch sử, EV, vùng mua, kế hoạch bán, điều kiện từ bỏ, red team",
        ok="Claude · vận hành", ot="Tập phương án", om="tiền mặt, mua, đặt giá thấp hơn, giữ, chốt bớt, chuyển đổi, danh mục mô hình: mỗi phương án mô phỏng trên toàn danh mục một năm tới",
        gk="invest order · cổng kiểm soát",
        fk="Khớp giả lập", fm="ghi sổ lúc đóng cửa; nhật ký được công bố",
        lk="Chấm điểm sau", lm="Brier, độ chuẩn của xác suất, mức hối tiếc, cái giá khi làm trái mô hình, so với B1 quỹ chỉ số, B2 60/40 và danh mục mô hình",
        hk="Con người", hm="giữ các hạn mức; lệnh thật luôn do con người tự đặt",
        foot="desk/equity/gate.py · hạn mức trong config/equity.yml là của người vận hành: không bao giờ nới ra để lệnh lọt qua"),
}


def build_gate(lang: str) -> None:
    t = GATE[lang]
    chk = "".join(f'<div style="display:flex;gap:10px;padding:6px 0"><span class=up>✓</span><span>{c}</span></div>' for c in t["checks"])
    render("gate", f"""
<h1>{t["h1"]}</h1>
<div class=sub>{t["sub"]}</div>
<div style="display:grid;grid-template-columns:1fr 60px 1.25fr 60px 1fr;gap:0;margin-top:26px;align-items:center">
 <div style="display:flex;flex-direction:column;gap:12px">
  <div class="box c"><div class=k>{t["rk"]}</div><div class=t>{t["rt"]}</div><div class=m>{t["rm"]}</div></div>
  <div class="box c"><div class=k>{t["ok"]}</div><div class=t>{t["ot"]}</div><div class=m>{t["om"]}</div></div></div>
 <div style="text-align:center;font-size:30px;color:#5b6475">→</div>
 <div class=box style="border-color:#f5a623"><div class=k>{t["gk"]}</div><div style="margin-top:8px;font-size:15px">{chk}</div></div>
 <div style="text-align:center;font-size:30px;color:#5b6475">→</div>
 <div style="display:flex;flex-direction:column;gap:12px">
  <div class="box g"><div class=k>{t["fk"]}</div><div class=m>{t["fm"]}</div></div>
  <div class=box><div class=k>{t["lk"]}</div><div class=m>{t["lm"]}</div></div>
  <div class="box h"><div class=k>{t["hk"]}</div><div class=m>{t["hm"]}</div></div></div>
</div>
<div class=foot>{t["foot"]}</div>
""", 620, lang)


# ---------------------------------------------------------------- 7. commands (real output, market level; kept in English)
CW = """Where the money is going, 2026-12

Money is going to Deposit 12m (rising fast), SJC gold (rising), USD (rising fast); leaving Stocks (steady).

  channel       flow 3m ago  direction         raw  why (attract / value / pull)
  Deposit 12m   0.87   0.36  rising fast    +15.8%  0.46 / 0.46 /   -
  SJC gold      0.76   0.55  rising         +16.2%  0.15 / 0.24 / 0.06
  USD           0.50   0.09  rising fast     +0.3%  0.52 / 0.91 / 0.14
  Stocks        0.07   0.03  steady         -49.4%  0.57 / 0.95 / 0.19

Does attractiveness come before money? (rank corr with the flow change over the next 6 months)
  gold      corr +0.39  t +3.3  n 169
  usd       corr -0.24  t -2.4  n 200"""
GA = """Emergency gauge 2026-12-16: EDGE (down side)  → decide by scenario (p10 / p90 / worst analogue), not the mean
  readings: volatility pct 0.59, from 12m high -14.0%, vs 200-day -6.4%, VIX 24.4, foreign 20d pct 0.10, breadth 0.17
  VNINDEX after days in each state (since 2007): mean | p10 | median | p90 | worst | best
    normal    60s: +1.5% | -9.9%  | +1.3% | +13.8% | -31.4% | +33.3%
    edge      60s: +0.2% | -15.0% | +0.4% | +15.1% | -46.6% | +41.8%
    emergency 60s: +4.7% | -29.3% | +4.7% | +32.6% | -45.6% | +104.2%
  Advisory: the mode chooses how to decide (statistics vs scenarios); limits stay in the gates."""
TA = """Tail-risk board 2026-12-16: phase PAUSE  (VNINDEX -14.0% from the 12-month high, 14 sessions since the low)
  prepared action: hold the plan, prepare the buy list and the entry zones, keep dry powder
  falls that reached -14.0% (VN, n 18): went to -20% 61%, -30% 39%, -40% 17%; final depth median -23.3%
  falls that reached -14.0% (VN + 9 Asian + S&P 500, n 127): went to -20% 67%, -30% 42%; median -25.6%
  buying after the first crossing (VN, 12 months on): -30% median +10.9%, hit 71% (n 7)"""
PB = """## Policy game board (what the authorities must do next)
**Regime: on target** (1 months). The policy rate stays put; credit room and directives do the fine tuning.
| Objective                         | Now          | Breached |
| CPI y/y above the 4.5% cap        | 3.14%        | no       |
| USDVND up > 1.5% in 3 months      | +0.3%        | no       |
| GDP > 0.5pp under the 10% target  | 9.9%         | no       |
| VNINDEX 20% under its 12m high    | -11.7%       | no       |"""
CMDS = {
    "en": dict(
        h1="Ask the desk anything, get a number with its source: <b>the <code>invest</code> CLI</b>",
        sub="80 commands. Real output from 2026-12-16/17, trimmed. Every line says what it measured, against which history, and how many cases.",
        cw="where is the money going?", ga="how should we decide today?", pb="what must the SBV do next?", ta="how deep can this fall go?"),
    "vi": dict(
        h1="Hỏi desk bất cứ điều gì, nhận về con số kèm nguồn: <b>CLI <code>invest</code></b>",
        sub="80 lệnh. Output thật ngày 2026-12-16/17, đã rút gọn, giữ nguyên tiếng Anh. Mỗi dòng nói rõ đo cái gì, so với lịch sử nào và trên bao nhiêu trường hợp.",
        cw="tiền đang chảy về đâu?", ga="hôm nay nên quyết định thế nào?", pb="NHNN phải làm gì tiếp theo?", ta="đợt giảm này có thể sâu đến đâu?"),
}


def build_commands(lang: str) -> None:
    t = CMDS[lang]
    render("commands", f"""
<h1>{t["h1"]}</h1>
<div class=sub>{t["sub"]}</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:22px">
{term("invest channels where", CW, t["cw"])}
<div style="display:flex;flex-direction:column;gap:16px">{term("invest risk gauge", GA, t["ga"])}{term("invest policy board", PB, t["pb"])}</div>
</div>
<div style="margin-top:16px">{term("invest tails", TA, t["ta"])}</div>
""", 860, lang)


if __name__ == "__main__":
    for lang in LANGS:
        for build in (build_day, build_pipeline, build_topdown, build_kb, build_deal, build_gate, build_commands):
            build(lang)
