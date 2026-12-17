"""Hero banners for the two READMEs, in Vietnamese and English.

    python3 docs/banner/build.py

writes docs/banner/terminal.{vi,en}.png and docs/banner/desk.{vi,en}.png (2400x780) from HTML
with headless Chrome. Numbers are a snapshot of 2026-12-17.
"""
import pathlib
import subprocess
import tempfile

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
SHOTS = ROOT / "docs" / "screens"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
W, H = 1600, 520

BASE = """
* { box-sizing: border-box; margin: 0; padding: 0 }
html, body { width: %dpx; height: %dpx; overflow: hidden; background: #07090d }
body { font-family: -apple-system, 'Helvetica Neue', Arial, sans-serif; color: #e6e8ec; position: relative }
.grid { position: absolute; inset: 0;
  background-image: linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px);
  background-size: 40px 40px; mask-image: radial-gradient(ellipse at 70%% 50%%, #000 30%%, transparent 80%%) }
.glow { position: absolute; border-radius: 50%%; filter: blur(90px); opacity: .5 }
.left { position: absolute; left: 72px; top: 0; bottom: 0; width: 700px; display: flex; flex-direction: column; justify-content: center }
.eyebrow { font: 700 13px ui-monospace, Menlo, monospace; letter-spacing: .22em; color: #f5a623; display: flex; align-items: center; gap: 12px }
.mark { font-weight: 800; font-size: 15px; letter-spacing: 0; color: #e6e8ec; border: 1px solid #2a2f3a; border-radius: 6px; padding: 4px 8px; background: #0f131a }
.mark i { color: #3b82f6; font-style: normal }
h1 { font-size: 50px; line-height: 1.08; font-weight: 800; letter-spacing: -.02em; margin-top: 18px }
h1 em { font-style: normal; background: linear-gradient(90deg, #f5a623, #e8916f); -webkit-background-clip: text; color: transparent }
p.sub { margin-top: 16px; font-size: 18px; line-height: 1.5; color: #a3a9b5; max-width: 640px }
.chips { margin-top: 24px; display: flex; flex-wrap: wrap; gap: 8px }
.chip { font: 600 13px ui-monospace, Menlo, monospace; color: #cfd3da; background: #0f131a; border: 1px solid #252a35; border-radius: 6px; padding: 6px 10px }
.chip b { color: #f5a623 }
.foot { position: absolute; left: 72px; bottom: 26px; font: 12px ui-monospace, Menlo, monospace; color: #5d6472 }
""" % (W, H)


def page(body, css, lang):
    return f"<!doctype html><html lang='{lang}'><head><meta charset='utf-8'><style>{BASE}{css}</style></head><body>{body}</body></html>"


def render(name, html):
    src = HERE / f"{name}.html"
    out = HERE / f"{name}.png"
    src.write_text(html, encoding="utf-8")
    with tempfile.TemporaryDirectory() as d:
        subprocess.run([CHROME, "--headless=new", "--hide-scrollbars", "--allow-file-access-from-files",
                        f"--window-size={W},{H}", "--force-device-scale-factor=1.5", "--virtual-time-budget=4000",
                        f"--user-data-dir={d}", f"--screenshot={out}", src.as_uri()],
                       check=True, capture_output=True)
    print(out.relative_to(ROOT))


# ------------------------------------------------------------------ terminal
T = {
    "vi": dict(
        eyebrow="VN DESK TERMINAL",
        h1="Terminal nghiên cứu<br>cho <em>thị trường Việt Nam</em>",
        sub="Vĩ mô, thanh khoản, ngành, doanh nghiệp, danh mục và trợ lý AI trong một terminal thao tác bằng bàn phím. "
            "Con số nào cũng có nguồn và ngày cập nhật.",
        chips=["<b>10</b> khu vực", "<b>66</b> màn hình", "<b>160+</b> widget", "<b>80+</b> nguồn dữ liệu", "trợ lý <b>AI</b>"],
        foot="chỉ đọc · không có chức năng đặt lệnh · giao diện tiếng Việt / English",
    ),
    "en": dict(
        eyebrow="VN DESK TERMINAL",
        h1="The research terminal<br>for <em>Vietnam's market</em>",
        sub="Macro, liquidity, sectors, companies, the portfolio and an AI analyst on one keyboard-driven "
            "screen. Every number has a source and an as-of date.",
        chips=["<b>10</b> areas", "<b>66</b> screens", "<b>160+</b> widgets", "<b>80+</b> data sources", "<b>AI</b> analyst"],
        foot="read-only · no order path · Vietnamese / English UI",
    ),
}
T_CSS = """
.stack { position: absolute; right: -40px; top: 0; bottom: 0; width: 820px; perspective: 1800px }
.shot { position: absolute; border-radius: 10px; border: 1px solid #2a2f3a; overflow: hidden;
  box-shadow: 0 30px 80px rgba(0,0,0,.7), 0 0 0 1px rgba(255,255,255,.03); background: #0b0e13 }
.shot img { display: block; width: 100%; }
.s1 { width: 700px; left: 150px; top: 36px; transform: rotateY(-16deg) rotateX(4deg); opacity: .55 }
.s2 { width: 700px; left: 90px; top: 110px; transform: rotateY(-16deg) rotateX(4deg); opacity: .8 }
.s3 { width: 720px; left: 20px; top: 190px; transform: rotateY(-16deg) rotateX(4deg) }
.fade { position: absolute; inset: 0; background: linear-gradient(90deg, #07090d 0%, #07090dcc 38%, transparent 55%) }
.cmd { position: absolute; left: 860px; top: 62px; font: 600 14px ui-monospace, Menlo, monospace; color: #f5a623;
  background: #0f131aee; border: 1px solid #3a3020; border-radius: 6px; padding: 7px 12px; box-shadow: 0 10px 30px rgba(0,0,0,.5) }
.cmd span { color: #5d6472 }
"""


def terminal(lang):
    c = T[lang]
    chips = "".join(f"<span class='chip'>{x}</span>" for x in c["chips"])
    body = f"""
<div class='glow' style='width:520px;height:520px;right:120px;top:-120px;background:#f5a62333'></div>
<div class='glow' style='width:420px;height:420px;right:-60px;bottom:-200px;background:#3b82f633'></div>
<div class='grid'></div>
<div class='stack'>
  <div class='shot s1'><img src='{(SHOTS / "mkt-map.jpg").as_uri()}'></div>
  <div class='shot s2'><img src='{(SHOTS / "eq-fa.jpg").as_uri()}'></div>
  <div class='shot s3'><img src='{(SHOTS / "liq-map.jpg").as_uri()}'></div>
</div>
<div class='fade'></div>
<div class='cmd'><span>&gt;</span> LIQ MAP <span>· EQ FPT FA · MKT MAP</span></div>
<div class='left'>
  <div class='eyebrow'><span class='mark'>VN<i>D</i></span>{c['eyebrow']}</div>
  <h1>{c['h1']}</h1>
  <p class='sub'>{c['sub']}</p>
  <div class='chips'>{chips}</div>
</div>
<div class='foot'>{c['foot']}</div>"""
    return page(body, T_CSS, lang)


# ------------------------------------------------------------------ desk
D = {
    "vi": dict(
        eyebrow="THE DESK · DO CLAUDE VẬN HÀNH",
        h1="Desk đầu tư<br><em>tự vận hành</em> mỗi ngày",
        sub="Nghiên cứu, định giá thương vụ theo EV, quyết định, đặt lệnh giả lập qua cổng kiểm soát, "
            "tự chấm điểm và tự cải tiến. Con người giữ hạn mức rủi ro.",
        chips=["<b>2.800+</b> ghi chú", "<b>147</b> nghiên cứu", "<b>80</b> lệnh", "<b>26</b> skill"],
        nodes=["Nghiên cứu", "Vận hành", "Kiểm soát", "Cải tiến"],
        center="Claude",
        cards=[("THƯƠNG VỤ GMD", "EV +3,7% · chưa mua, chờ giá về 40–43k"),
               ("CỔNG KIỂM SOÁT", "✓ luận điểm ✓ EV &gt; tiền mặt ✓ lỗ xấu nhất ≤ 2,5% NAV"),
               ("NGHIÊN CỨU", "ENSO không giúp canh thời điểm cổ phiếu điện: không được xác nhận")],
        foot="danh mục giả lập · không kết nối công ty chứng khoán · không phải khuyến nghị đầu tư",
    ),
    "en": dict(
        eyebrow="THE DESK · RUN BY CLAUDE",
        h1="An investment desk<br>that <em>runs itself</em> every day",
        sub="It researches, prices deals by EV, decides, places paper orders through a gate, grades itself "
            "and improves its own method. A human owns the risk limits.",
        chips=["<b>2,800+</b> notes", "<b>147</b> studies", "<b>80</b> commands", "<b>26</b> skills"],
        nodes=["Research", "Operations", "Control", "Improve"],
        center="Claude",
        cards=[("DEAL · GMD", "EV +3.7% · not bought, bids at 40–43k"),
               ("THE GATE", "✓ thesis ✓ EV &gt; cash ✓ worst loss ≤ 2.5% NAV"),
               ("STUDY", "ENSO does not time VN power stocks: not supported")],
        foot="paper portfolio · no broker connection · not investment advice",
    ),
}
D_CSS = """
.ring { position: absolute; left: 830px; top: 70px; width: 380px; height: 380px }
.ring svg { position: absolute; inset: 0 }
.core { position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%); width: 132px; height: 132px; border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #f0a07f, #d97757 55%, #a84f33); display: flex; align-items: center; justify-content: center;
  font-weight: 800; font-size: 22px; color: #fff; box-shadow: 0 0 60px #d9775766, inset 0 -6px 18px #0003 }
.node { position: absolute; transform: translate(-50%,-50%); background: #0f131a; border: 1px solid #3a2a22; border-radius: 8px;
  padding: 8px 14px; font-weight: 700; font-size: 14px; white-space: nowrap; box-shadow: 0 10px 30px rgba(0,0,0,.6) }
.node i { display: block; font: 600 10px ui-monospace, Menlo, monospace; color: #e8916f; font-style: normal; letter-spacing: .1em }
.card { position: absolute; width: 270px; background: #0f131aee; border: 1px solid #252a35; border-radius: 8px; padding: 10px 13px;
  box-shadow: 0 16px 40px rgba(0,0,0,.6) }
.card b { display: block; font: 700 10.5px ui-monospace, Menlo, monospace; letter-spacing: .12em; color: #f5a623 }
.card span { display: block; margin-top: 4px; font-size: 13px; line-height: 1.35; color: #cfd3da }
"""


def desk(lang):
    c = D[lang]
    chips = "".join(f"<span class='chip'>{x}</span>" for x in c["chips"])
    pos = [(50, 2), (98, 50), (50, 98), (2, 50)]
    tags = ["01", "02", "03", "04"]
    nodes = "".join(f"<div class='node' style='left:{x}%;top:{y}%'><i>LOOP {t}</i>{n}</div>"
                    for (x, y), n, t in zip(pos, c["nodes"], tags))
    cards = "".join(f"<div class='card' style='{s}'><b>{h}</b><span>{t}</span></div>"
                    for (h, t), s in zip(c["cards"], ["left:1270px;top:52px", "left:1300px;top:206px", "left:1270px;top:362px"]))
    body = f"""
<div class='glow' style='width:560px;height:560px;left:820px;top:-40px;background:#d9775740'></div>
<div class='glow' style='width:380px;height:380px;right:-80px;bottom:-160px;background:#f5a62326'></div>
<div class='grid'></div>
<div class='ring'>
  <svg viewBox='0 0 380 380'><defs><marker id='a' viewBox='0 0 10 10' refX='5' refY='5' markerWidth='7' markerHeight='7' orient='auto'>
    <path d='M0,0 L10,5 L0,10 z' fill='#e8916f'/></marker></defs>
    <circle cx='190' cy='190' r='150' fill='none' stroke='#3a2a22' stroke-width='2'/>
    <circle cx='190' cy='190' r='150' fill='none' stroke='#e8916f' stroke-width='2' stroke-dasharray='6 10' opacity='.7'/>
    <path d='M 296 84 A 150 150 0 0 1 300 92' stroke='#e8916f' stroke-width='2' fill='none' marker-end='url(#a)'/>
    <path d='M 296 296 A 150 150 0 0 1 288 300' stroke='#e8916f' stroke-width='2' fill='none' marker-end='url(#a)'/>
    <path d='M 84 296 A 150 150 0 0 1 80 288' stroke='#e8916f' stroke-width='2' fill='none' marker-end='url(#a)'/>
    <path d='M 84 84 A 150 150 0 0 1 92 80' stroke='#e8916f' stroke-width='2' fill='none' marker-end='url(#a)'/>
  </svg>
  <div class='core'>{c['center']}</div>
  {nodes}
</div>
{cards}
<div class='left'>
  <div class='eyebrow'>{c['eyebrow']}</div>
  <h1>{c['h1']}</h1>
  <p class='sub'>{c['sub']}</p>
  <div class='chips'>{chips}</div>
</div>
<div class='foot'>{c['foot']}</div>"""
    return page(body, D_CSS, lang)


if __name__ == "__main__":
    for lang in ("vi", "en"):
        render(f"terminal.{lang}", terminal(lang))
        render(f"desk.{lang}", desk(lang))
