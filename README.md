<h1 align="center">VN Desk terminal</h1>

<p align="center">
  <strong>Terminal nghiên cứu chứng khoán Việt Nam theo kiểu Bloomberg, phía sau là một desk đầu tư AI do Claude vận hành mỗi ngày: nghiên cứu, định giá thương vụ, quyết định trên giấy, nhận định nào cũng được chấm điểm.</strong><br/>
  Vĩ mô, NHNN và tỷ giá, thanh khoản và dòng tiền, ngành, hồ sơ doanh nghiệp, hàng hóa và vàng, cùng một trợ lý phân tích AI dẫn nguồn mọi con số. VNINDEX · HOSE · HNX · phái sinh VN30.
</p>

<p align="center"><strong>🇻🇳 Tiếng Việt</strong> &bull; <strong><a href="README.en.md">🇬🇧 English</a></strong></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="MIT license" /></a>
  <img src="https://img.shields.io/github/last-commit/minhlucvan/vn-desk-terminal?style=flat-square" alt="Last commit" />
  <img src="https://img.shields.io/badge/market-Vietnam%20·%20HOSE%20·%20HNX-da251d?style=flat-square" alt="Vietnam market" />
  <img src="https://img.shields.io/badge/AI-Claude%20·%20MCP-d97757?style=flat-square" alt="Claude and MCP" />
  <img src="https://img.shields.io/badge/read--only-paper%20trading-2ea44f?style=flat-square" alt="Read-only, paper trading" />
</p>

<p align="center"><img src="docs/banner/terminal.vi.png" alt="VN Desk terminal: terminal nghiên cứu chứng khoán Việt Nam (VNINDEX, HOSE, HNX) có trợ lý phân tích AI, vĩ mô, thanh khoản, ngành và doanh nghiệp" width="100%" /></p>

Bạn hỏi về thị trường Việt Nam (*dòng tiền đang tắc ở đâu? đọc BCTC quý 3 của MWG. nếu Fed tăng lãi suất thì sao?*) và
nhận câu trả lời rút từ hơn 80 nguồn dữ liệu, cạnh các màn hình hiển thị cùng dữ liệu đó, con số nào cũng kèm nguồn và
ngày. Dành cho nhà đầu tư, chuyên viên phân tích và người quản lý danh mục muốn thấy lập luận đằng sau một nhận định,
không phải một mã "phím hàng".

- **Làm cho Việt Nam.** Chính sách NHNN và tỷ giá, vốn và tín dụng ngân hàng, margin, dòng tiền và room khối ngoại,
  công bố thông tin tiếng Việt được đọc và OCR, lịch chính sách; bằng tiếng Việt và tiếng Anh.
- **Con số nào cũng có chứng từ.** Mỗi widget ghi nguồn và ngày dữ liệu; số do thư viện đã kiểm thử tính, và mỗi chỉ
  số được đặt cạnh lịch sử của chính nó từ 2007.
- **Một desk AI tự chấm điểm.** Claude nghiên cứu, định giá deal theo giá trị kỳ vọng, quyết định trên giấy, ghi mỗi
  nhận định kèm xác suất rồi chấm lại sau. Phương pháp công khai: [desk](desk/README.md).
- **Chỉ đọc, chạy trên máy bạn.** Không có nút mua bán, endpoint hay công cụ AI nào đặt lệnh. Đây là công cụ hỗ trợ
  nghiên cứu, không phải khuyến nghị đầu tư.

<p align="center">
  <a href="https://vn-desk-terminal.vercel.app"><img src="https://img.shields.io/badge/D%C3%B9ng%20th%E1%BB%AD%20b%E1%BA%A3n%20demo-kh%C3%B4ng%20c%E1%BA%A7n%20c%C3%A0i-2ea44f?style=for-the-badge" alt="Dùng thử bản demo, không cần cài" /></a><br/>
  <sub>Bản chụp tĩnh của terminal: thị trường, vĩ mô, thanh khoản, hàng hóa, ngành và doanh nghiệp, cùng danh mục giấy và các thương vụ của desk tại thời điểm chụp. ASK phát lại các cuộc trò chuyện thật đã ghi.</sub>
</p>

<p align="center">
  <a href="https://vn-desk-terminal.vercel.app">Bản demo</a> · <a href="#xem-nó-chạy">Xem nó chạy</a> · <a href="#dành-cho-ai">Dành cho ai</a> · <a href="#-do-claude-vận-hành">Desk</a> · <a href="#hỏi-desk-chín-cuộc-trò-chuyện-thật">Hỏi desk</a> · <a href="#chạy-thử">Chạy thử</a> · <a href="#câu-hỏi-thường-gặp">Hỏi đáp</a> · <a href="docs/vi/CATALOG.md">Danh mục</a>
</p>

## Xem nó chạy

<p align="center"><img src="docs/banner/tour.vi.gif" alt="Một vòng VN Desk terminal: toàn cảnh thị trường, bản đồ thanh khoản, quan điểm thị trường, tài chính doanh nghiệp, bản đồ quan hệ, kênh tài sản và trợ lý phân tích AI" width="100%" /></p>

### Một lần chạy thật

Hỏi bằng ngôn ngữ thường. Đây là một câu, đã rút gọn (bản đầy đủ ở [bên dưới](#hỏi-desk-chín-cuộc-trò-chuyện-thật)):

```
Bạn:  Đọc BCTC quý 3/2026 của MWG như một chuyên viên phân tích dày dạn: chất lượng lợi nhuận,
      dấu hiệu làm đẹp số liệu, bảng cân đối, giá đang hàm ý gì, ba câu hỏi cho ban lãnh đạo.

Kết luận: lãi quý 3 là thật nhưng chưa thành tiền. Dòng tiền kinh doanh −531 tỷ, lãi ròng 3.521 tỷ.
  CFO / lãi ròng 12 tháng   0,22    cờ: dưới 70%
  Số ngày tồn kho           75,5    tăng từ 73,0; phải thu không phình
  Beneish M-score          −1,20    RED, cờ cần kiểm tra, chưa phải bằng chứng
  P/E và P/CF (phân vị 5 năm)  0% / 89%

Giá đang hàm ý:     EPS +4,1%/năm với P/E thoát 12 → thị trường coi biên 2026 là bền vững.
Điều đã thay đổi:   WATCH ngày 8/12 → đóng deal trước khi mua sau phản biện red team ngày 15/12.
Hỏi ban lãnh đạo:   Vì sao CFO âm trong quý lãi kỷ lục? Tồn kho dồn ở chuỗi nào?
Đổi ý nếu:          BCTC quý 4 có CFO / lãi ròng > 0,6 và biên ròng > 5% sau VAT 10%.

Nguồn: invest cashflow · invest company · invest risk stocks · BCTC quý 3 MWG (OCR) · CafeF
```

## Dành cho ai

| 🇻🇳 Nhà đầu tư Việt Nam | 🌏 Nhà đầu tư nước ngoài vào Việt Nam | 🤖 Người học về AI agent và Claude |
|---|---|---|
| Thấy điều gì đang đẩy VNINDEX, gom về một chỗ: chính sách NHNN, thanh khoản và margin, khối ngoại, câu chuyện ngành, công bố thông tin, bằng tiếng Việt. | Thị trường Việt Nam giải thích bằng tiếng Anh: cuộc chơi chính sách, tỷ giá, ai đang nắm cổ phiếu, room khối ngoại, con số nào cũng kèm nguồn và ngày. | Một AI agent đầu tư chạy thật, đọc được từ đầu đến cuối: Claude nghiên cứu, ra quyết định trên giấy, tự chấm điểm và tự cải tiến qua skill, subagent và công cụ MCP. |
| **📊 Quản lý danh mục** | **🏦 Quản lý quỹ** | **🔎 Chuyên viên phân tích cổ phiếu** |
| Tỷ trọng đi theo bằng chứng: tỷ trọng cổ phiếu theo từng lớp, một ngân sách rủi ro chung với VaR và rủi ro nhân tố, mỗi quyết định là một tập phương án có định giá (giữ tiền, mua, chờ, chốt bớt, đổi mã) và được chấm lại so với mô hình và chuẩn so sánh. | Desk vận hành như một quỹ mở: NAV trên mỗi chứng chỉ quỹ, tiền nộp và rút không bao giờ bị tính là hiệu quả đầu tư, bậc thang tiền gửi cho tiền nhàn rỗi, quan điểm và phân bổ hằng tháng, playbook có hạn mức, bảng điểm so với quỹ chỉ số và danh mục 60/40. | Mỗi doanh nghiệp một hồ sơ tích lũy qua nhiều năm: số liệu tài chính so với lịch sử của chính nó, bộ phân tích pháp y báo cáo tài chính, định giá và kỳ vọng mà giá đang hàm ý, chuỗi cung ứng, cổ đông, quan hệ, và hồ sơ deal phản biện hai phía (blue team / red team) trước mọi luận điểm. |

---

## 🤖 Do Claude vận hành

Terminal này là màn hình của một **desk đầu tư cá nhân mà Claude vận hành mỗi ngày** ("desk" ở đây hiểu như desk tự doanh của công ty chứng khoán: một bộ phận tự nghiên cứu, ra quyết định và quản lý danh mục): Claude lo từ thu thập dữ liệu,
nghiên cứu, vận hành đến tự chấm điểm công việc của mình, còn con người giữ hạn mức rủi ro và quyền phê duyệt.

[![Một desk đầu tư do Claude vận hành](desk/img/desk-loop.vi.png)](desk/README.md)

**[Tìm hiểu desk → desk/README.md](desk/README.md)** · **[Danh mục lệnh, skill, agent → docs/vi/CATALOG.md](docs/vi/CATALOG.md)**

---

## Vì sao làm sản phẩm này

Chứng khoán Việt Nam chạy theo dòng tiền, chính sách và tâm lý nhà đầu tư cá nhân. Thông tin quan trọng thì nằm rải
rác khắp nơi: thông cáo của NHNN, báo cáo của các ngân hàng, công bố thông tin bằng tiếng Việt, số liệu khối ngoại,
dữ liệu vĩ mô thế giới. VN Desk terminal gom tất cả về một chỗ và xếp theo đúng mạch đi của dòng tiền: **thế giới →
NHNN và tỷ giá → ngân hàng → công ty chứng khoán và margin → thị trường → ngành → doanh nghiệp → danh mục của bạn**.
Terminal làm việc như một chuyên viên phân tích luôn cho bạn xem cách ra con số:

- **Widget nào cũng ghi nguồn và ngày cập nhật** ngay trên thanh tiêu đề, nên bạn luôn biết mình đang xem số liệu gì,
  mới đến đâu.
- **Mọi con số do thư viện đã kiểm thử tính ra, giao diện không tự tính.** Màn hình chỉ hiển thị, nên biểu đồ và bảng
  đặt cạnh nhau không bao giờ lệch số.
- **Chỉ số nào cũng được so với lịch sử của chính nó** (phân vị từ 2007 hoặc 2018). "Cao" là cao so với chính thị
  trường Việt Nam, không phải cao theo một quy tắc chung chung.
- **Số liệu đo được và quan điểm được tách riêng.** Mỗi nghiên cứu ghi rõ kết luận ("đứng vững", "không được xác
  nhận", "mới thăm dò"), còn quan điểm của desk luôn được ghi rõ là quan điểm.

**Không hợp với bạn nếu** bạn cần tín hiệu mua bán, giá mục tiêu hay một bot tự giao dịch: ở đây không có những thứ
đó, và đó là chủ ý. Terminal cũng cần dữ liệu của một desk phía sau; Claude Code có thể dựng desk từ [hợp đồng dữ liệu](docs/DATA_CONTRACT.md).

## Tám màn hình tiêu biểu

| | |
|---|---|
| ![Tổng quan thị trường](docs/screens/mkt-ovr.jpg) **MKT OVR: toàn cảnh thị trường.** Các chỉ số, biểu đồ ngày của VNINDEX, heatmap toàn bộ mã đang theo dõi, độ rộng thị trường, khối ngoại, số mã tăng/giảm và danh sách theo dõi xếp theo điểm nhân tố. | ![Tổng quan doanh nghiệp](docs/screens/eq-des.jpg) **EQ FPT DES: cả doanh nghiệp trên một màn hình.** Hồ sơ, giá 1 năm, các chỉ tiêu chính so với 5 năm qua của chính nó, cờ cảnh báo, doanh nghiệp cùng ngành, cơ cấu cổ đông và quan điểm của desk kèm EV. |
| ![Các kênh tài sản](docs/screens/liq-chan.jpg) **LIQ CHAN: tiền đang chảy về đâu.** Tiền gửi, vàng, USD, trái phiếu và cổ phiếu, mỗi kênh xếp hạng theo dòng tiền so với lịch sử của chính nó, kèm một câu trả lời ngắn và heatmap 10 năm. | ![Quan điểm tổng thể](docs/screens/mac-house.jpg) **MAC HOUSE: quan điểm tổng thể (house view).** Sáu trụ chấm điểm từ −2 đến +2 (đối ngoại, chính sách, kinh tế, thanh khoản, tâm lý, định giá) trên ba khung thời gian, các kịch bản kèm xác suất và điều kiện kích hoạt, bản đồ ngành và tỷ trọng cổ phiếu mục tiêu. |
| ![Chuỗi ngân hàng](docs/screens/eq-chn.jpg) **EQ MBB CHN: dòng tiền đi qua một ngân hàng.** Nguồn vốn, NIM, chất lượng tài sản, vốn, đường đi từ thu nhập lãi đến lợi nhuận và lịch sử định giá, trong một module dành riêng cho ngân hàng. | ![Bản đồ quan hệ](docs/screens/eq-rel.jpg) **EQ MBB REL: mã nào đi cùng mã nào.** Quan hệ sở hữu, cùng tập đoàn, cổ đông chung và chuỗi cung ứng vẽ thành đồ thị, kèm mức lan truyền đo được "khi có tin" với từng mã liên quan. |
| **PORT DEC: mỗi quyết định là một tập phương án có định giá.** Mọi phương án (giữ tiền, mua, chờ, chốt bớt, đổi mã) đều có EV, kịch bản căng thẳng và xác suất khớp lệnh. Sau đó là hồ sơ: phương án đã chọn so với phương án tốt nhất của mô hình, mức hối tiếc và độ chuẩn của xác suất. | **ASK: hỏi gì, trợ lý trả lời kèm cách làm** ([chín cuộc trò chuyện thật](#hỏi-desk-chín-cuộc-trò-chuyện-thật)). Hỏi bằng tiếng Việt hoặc tiếng Anh. Câu trả lời lấy từ cùng nguồn với các màn hình, có widget trực tiếp ngay trong câu trả lời, và tách riêng dữ kiện, quan điểm của desk và nhận định của trợ lý. |

**[Xem tất cả các khu vực kèm ảnh → docs/vi/FEATURES.md](docs/vi/FEATURES.md)**

## Thư viện ảnh

Các màn hình còn lại. Bấm vào ảnh để xem kích thước đầy đủ; mô tả chi tiết ở [docs/vi/FEATURES.md](docs/vi/FEATURES.md).

<table>
<tr>
<td width="33%" valign="top"><a href="docs/screens/liq-flow.jpg"><img src="docs/screens/liq-flow.jpg" alt="LIQ FLOW · Dòng tiền khối ngoại"></a><br><sub><b>LIQ FLOW · Dòng tiền khối ngoại</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/liq-bank.jpg"><img src="docs/screens/liq-bank.jpg" alt="LIQ BANK · Ngân hàng và tín dụng"></a><br><sub><b>LIQ BANK · Ngân hàng và tín dụng</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/mkt-map.jpg"><img src="docs/screens/mkt-map.jpg" alt="MKT MAP · Heatmap"></a><br><sub><b>MKT MAP · Heatmap</b></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="docs/screens/mkt-brd.jpg"><img src="docs/screens/mkt-brd.jpg" alt="MKT BRD · Độ rộng và chế độ rủi ro"></a><br><sub><b>MKT BRD · Độ rộng và chế độ rủi ro</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/mkt-sec.jpg"><img src="docs/screens/mkt-sec.jpg" alt="MKT SEC · Ngành"></a><br><sub><b>MKT SEC · Ngành</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/eq-fa.jpg"><img src="docs/screens/eq-fa.jpg" alt="EQ FA · Tài chính"></a><br><sub><b>EQ FA · Tài chính</b></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="docs/screens/eq-val.jpg"><img src="docs/screens/eq-val.jpg" alt="EQ VAL · Định giá"></a><br><sub><b>EQ VAL · Định giá</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/eq-deal.jpg"><img src="docs/screens/eq-deal.jpg" alt="EQ DEAL · Luận điểm và thẻ thương vụ"></a><br><sub><b>EQ DEAL · Luận điểm và thẻ thương vụ</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/eq-risk.jpg"><img src="docs/screens/eq-risk.jpg" alt="EQ RISK · Rủi ro theo từng chiều"></a><br><sub><b>EQ RISK · Rủi ro theo từng chiều</b></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="docs/screens/eq-own.jpg"><img src="docs/screens/eq-own.jpg" alt="EQ OWN · Cổ đông và room ngoại"></a><br><sub><b>EQ OWN · Cổ đông và room ngoại</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/mac-ovr.jpg"><img src="docs/screens/mac-ovr.jpg" alt="MAC OVR · Tổng quan vĩ mô"></a><br><sub><b>MAC OVR · Tổng quan vĩ mô</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/mac-pol.jpg"><img src="docs/screens/mac-pol.jpg" alt="MAC POL · Chính sách"></a><br><sub><b>MAC POL · Chính sách</b></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="docs/screens/mac-trade.jpg"><img src="docs/screens/mac-trade.jpg" alt="MAC TRADE · Trung Quốc và Mỹ"></a><br><sub><b>MAC TRADE · Trung Quốc và Mỹ</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/sec-brd.jpg"><img src="docs/screens/sec-brd.jpg" alt="SEC BRD · Bảng ngành"></a><br><sub><b>SEC BRD · Bảng ngành</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/res-pipe.jpg"><img src="docs/screens/res-pipe.jpg" alt="RES PIPE · Pipeline nghiên cứu"></a><br><sub><b>RES PIPE · Pipeline nghiên cứu</b></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="docs/screens/news-top.jpg"><img src="docs/screens/news-top.jpg" alt="NEWS TOP · Luồng tin"></a><br><sub><b>NEWS TOP · Luồng tin</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/news-fil.jpg"><img src="docs/screens/news-fil.jpg" alt="NEWS FIL · Công bố thông tin theo mức độ quan trọng"></a><br><sub><b>NEWS FIL · Công bố thông tin theo mức độ quan trọng</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/cal-week.jpg"><img src="docs/screens/cal-week.jpg" alt="CAL WEEK · Sắp diễn ra"></a><br><sub><b>CAL WEEK · Sắp diễn ra</b></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="docs/screens/cal-pol.jpg"><img src="docs/screens/cal-pol.jpg" alt="CAL POL · Lịch chính sách"></a><br><sub><b>CAL POL · Lịch chính sách</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/rpt-wdg.jpg"><img src="docs/screens/rpt-wdg.jpg" alt="RPT WDG · Danh mục widget"></a><br><sub><b>RPT WDG · Danh mục widget</b></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="docs/screens/map-ovr.jpg"><img src="docs/screens/map-ovr.jpg" alt="MAP OVR · Tiền đang đi đâu"></a><br><sub><b>MAP OVR · Tiền đang đi đâu</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/map-river.jpg"><img src="docs/screens/map-river.jpg" alt="MAP RIVER · Dòng sông tiền"></a><br><sub><b>MAP RIVER · Dòng sông tiền</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/map-globe.jpg"><img src="docs/screens/map-globe.jpg" alt="MAP GLOBE · Bản đồ thương mại"></a><br><sub><b>MAP GLOBE · Bản đồ thương mại</b></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="docs/screens/map-city.jpg"><img src="docs/screens/map-city.jpg" alt="MAP CITY · Thành phố thị trường (3D)"></a><br><sub><b>MAP CITY · Thành phố thị trường (3D)</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/map-clock.jpg"><img src="docs/screens/map-clock.jpg" alt="MAP CLOCK · Đồng hồ chu kỳ"></a><br><sub><b>MAP CLOCK · Đồng hồ chu kỳ</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/mkt-heat.jpg"><img src="docs/screens/mkt-heat.jpg" alt="MKT HEAT · Độ nóng × cú sốc"></a><br><sub><b>MKT HEAT · Độ nóng × cú sốc</b></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="docs/screens/port-book.jpg"><img src="docs/screens/port-book.jpg" alt="PORT BOOK · Danh mục giấy"></a><br><sub><b>PORT BOOK · Danh mục giấy</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/wl-deals.jpg"><img src="docs/screens/wl-deals.jpg" alt="WL DEALS · Mọi thương vụ theo sức khỏe"></a><br><sub><b>WL DEALS · Mọi thương vụ theo sức khỏe</b></sub></td>
<td width="33%" valign="top"><a href="docs/screens/deal-page.jpg"><img src="docs/screens/deal-page.jpg" alt="WL DEALS · Trang riêng của một thương vụ"></a><br><sub><b>WL DEALS · Trang riêng của một thương vụ</b></sub></td>
</tr>
</table>

## Bên trong có gì

| Khu vực | Mã | Trả lời câu hỏi |
|---|---|---|
| **Tin tức** | `NEWS` | Có gì mới, xếp theo mức ảnh hưởng đến danh mục *của bạn*: công bố thông tin, tin chính, chủ đề nóng, tin đang chờ. |
| **Lịch** | `CAL` | Sắp tới có gì: mùa báo cáo, các mốc chính sách, kỳ cơ cấu chỉ số, ngày đáo hạn, luận điểm đến hạn xem lại. |
| **Cổ phiếu** | `EQ` | Mọi thứ về một mã: tổng quan, biểu đồ, tài chính, định giá, công bố thông tin, cổ đông, quan hệ, chuỗi cung ứng, rủi ro, thương vụ, hồ sơ. |
| **Thị trường** | `MKT` | Hôm nay thị trường thế nào: tổng quan, heatmap, mã biến động mạnh, ngành, độ rộng, phái sinh VN30, bộ lọc nhân tố. |
| **Ngành** | `SEC` | Quan điểm từng ngành và lý do, chu kỳ, các mã trong ngành so với lịch sử của chính chúng, rủi ro và sự kiện sắp tới. |
| **Vĩ mô** | `MAC` | Quan điểm tổng thể, trạng thái thị trường, NHNN và Fed, tỷ giá, giá hàng hoá thế giới, đồng hồ thương mại Mỹ–Trung, sổ theo dõi chính sách. |
| **Thanh khoản** | `LIQ` | Tiền đang nằm ở đâu và tắc ở đâu: bản đồ dòng tiền, các kênh tài sản, NHNN, ngân hàng và tín dụng, margin, khối ngoại, quỹ và ETF. |
| **Hàng hóa** | `COM` | Toàn cảnh hàng hóa (dầu, khí, vàng, kim loại, nông sản, cước vận tải) và từng mặt hàng: giá, các mắt xích đã đo tới lạm phát, lãi suất và cổ phiếu Việt Nam, và ai ở Việt Nam chịu tác động. Mỗi mặt hàng một tab, bố cục theo điều quan trọng của nó (vàng: chênh lệch SJC, lãi suất thực, ngân hàng trung ương; dầu: chuỗi tới CPI và NHNN; thép: quặng sắt và biên lợi nhuận nhà sản xuất thép). Gõ `COM GOLD` hoặc chỉ `VANG`. |
| **Danh mục** | `PORT` | Danh mục, ngân sách rủi ro và VaR, quyết định, playbook, ngân quỹ, phái sinh, bảng điểm so với chuẩn so sánh. |
| **Nghiên cứu** | `RES` | Pipeline từ sự kiện đến thương vụ đã đóng, luận điểm xếp theo EV, nghiên cứu, giả thuyết, dữ kiện, hồ sơ lập luận thương vụ, hộp việc. |
| **Báo cáo** | `RPT` | Lưu bất kỳ nhóm widget nào thành báo cáo, mở ra là số liệu tự cập nhật; in được ra PDF. |

## Thao tác nhanh

- **Dòng lệnh trên cùng.** Gõ `EQ FPT DES`, `HPG FA`, `SEC BANK DES` hoặc `CAL POL` rồi nhấn Enter. Gõ không dấu cũng được.
- **Dùng bàn phím là chính.** `⌘K` mở mọi chức năng, `[` / `]` chuyển qua lại giữa các chức năng trong một khu vực,
  `Alt+1…8` nhảy giữa các khu vực, `A` mở ngăn cảnh báo.
- **Lưới cố định 12 × 6.** Mỗi màn hình được bố trí như màn hình của dân giao dịch chuyên nghiệp: dày thông tin, không phải cuộn.
- **Không phải chờ.** Kết quả đã lưu hiện ra ngay, bản mới được tải ngầm phía sau.
- **Nền tối, dễ nhìn lâu.** Màu hổ phách cho lệnh và nguồn, xanh/đỏ chỉ dành cho tăng/giảm, và chỉ báo nào cũng có
  thanh phân vị.

## Trợ lý phân tích AI nối thẳng vào dữ liệu

**ASK** chạy bằng Claude, qua tài khoản Claude Code đã đăng nhập trên máy bạn hoặc qua Anthropic API. Trợ lý đọc đúng
những nguồn chỉ-đọc mà các màn hình đang dùng, và có thể:

- trả lời bằng **widget trực tiếp** ngay trong câu trả lời (thẻ thương vụ, bảng danh mục, heatmap) thay vì dán số liệu;
- dựng **một màn hình riêng theo câu hỏi**, trong đó con số nào cũng gắn với một nguồn và được kiểm tra trước khi hiển thị;
- đọc **kho tri thức**: hồ sơ doanh nghiệp, hồ sơ ngành, nghiên cứu và dữ kiện;
- tìm tin trên web, để riêng khỏi số liệu của desk;
- lưu lại cuộc trò chuyện và biến các widget trong đó thành **báo cáo**.

### Hỏi desk: chín cuộc trò chuyện thật

Trích (rút gọn) từ các câu trả lời thật của trợ lý `/ask` ngày 17/12/2026, mỗi câu một kiểu câu hỏi: tuyên ngôn, rủi ro, báo cáo tài chính, vĩ mô, giả định,
lịch sử, chuỗi nhân quả, ngành, doanh nghiệp. Câu trả lời nào cũng đi theo một khuôn: **kết luận trước**, số liệu kèm
lệnh nguồn và ngày, **tần suất lịch sử trước câu chuyện**, **quan điểm của desk** tách khỏi **nhận định của trợ lý**,
rồi **điều gì sẽ làm đổi ý**. Trợ lý chỉ đọc và tự chỉ ra chỗ số liệu của desk còn vênh nhau.

<details open>
<summary><b>🧭 Tuyên ngôn · "Phương pháp đầu tư của desk là gì, và khác nhà đầu tư cá nhân ở đâu?"</b></summary>

> **Tóm lại:** desk là nhà đầu tư giá trị có chọn lọc chất lượng, kết hợp định lượng với phán đoán, và **đánh ngược
> đám đông chứ không đánh ngược thị trường**. Desk chỉ mua khi EV sau chi phí cao hơn tiền mặt cộng ngưỡng yêu cầu, và
> sống sót qua chu kỳ bằng việc chỉnh tỷ trọng cổ phiếu, không bằng cắt lỗ. Mọi niềm tin là giả thuyết cho tới khi
> chính sổ sách của desk chứng minh. Và hiện desk **chưa có bằng chứng thực chiến nào về lợi thế**.
>
> **Bốn điều desk tin** (trích hồ sơ `docs/METHODOLOGY.md`, `docs/FIRM_PHILOSOPHY.md`, `docs/INVESTMENT_STYLE.md`):
> 1. **Đánh ngược đám đông.** Chứng khoán Việt Nam là thị trường của nhỏ lẻ: bầy đàn, FOMO rồi hoảng loạn, bán giải
>    chấp margin, sốc chính sách bị định giá thấp nhiều tuần, deal rò rỉ trước khi công bố.
> 2. **Giá đi trước câu chuyện.** Câu chuyện chỉ giải thích *vì sao giá đang sai*; nó không phải lý do để mua.
> 3. **Ưu tiên có thứ tự:** hiểu thị trường → không mất tiền vĩnh viễn → thắng thị trường → học và cải tiến.
>    "Không hiểu deal thì không làm deal."
> 4. **Triết lý không có sẵn, sổ sách sẽ chọn ra nó.** Sau 1–2 chu kỳ (khoảng 8 năm), playbook nào sống sót mới thành
>    triết lý. Trước đó, mọi ý kiến, của người vận hành lẫn của Claude, đều là giả thuyết.
>
> | Niềm tin | Desk tự ghi trạng thái |
> |---|---|
> | Chất lượng ở giá hợp lý thắng chỉ mua rẻ | đã đo (riêng "rẻ" thì thua) |
> | Tin tốt đã vào giá trước khi công bố | đã đo |
> | Sốc chính sách trong nước bị định giá thấp nhiều tuần | đã đo |
> | Lớp xu hướng là thứ bảo vệ danh mục khi sập | đã đo |
> | Giữ vài cổ phiếu đầu ngành nhiều năm thắng phần lớn việc mua bán | **chưa kiểm định ở VN** |
>
> **Lợi thế đến từ đâu:** kỷ luật tỷ trọng thay cho cắt lỗ. Trên 9.375 lần nắm giữ cổ phiếu HOSE 2013–2024, 86% từng
> giảm 20% từ đỉnh trong 12 tháng; trailing stop −15% kéo lợi nhuận trung bình từ +10,2% xuống +6,9%. Giữ 100% cổ phiếu
> khi VNINDEX trên MA200 và 33% khi dưới thì mức sụt trung vị là −47%, so với −67% nếu luôn đầy cổ phiếu. Không đuổi
> đám đông: một phần ba mã tăng trần liên tiếp sau đó giảm hơn 30%, cổ phiếu mới niêm yết có trung vị −13% sau 60 ngày.
>
> | Nhà đầu tư thông thường | Desk |
> |---|---|
> | Mua vì câu chuyện hoặc vì giá đang chạy | Mua vì EV đã định giá |
> | Cắt lỗ theo cảm xúc hoặc % cứng | Thoát khi hết EV, khi luận điểm gãy, hoặc khi đã trả lại nửa phần lãi |
> | Luôn đầy cổ phiếu | "Tiền mặt là một vị thế", tỷ trọng 20–95% theo bằng chứng |
> | Nỗi đau đến bất ngờ | Viết pre-mortem khi vào lệnh: "có thể giảm 20–35%; tôi giữ nếu…, bán nếu…" |
> | Không chấm điểm mình | Mọi quyết định có EV và p_up, chấm Brier, so với quỹ chỉ số và 60/40 |
>
> **Bằng chứng hôm nay:** 35 quyết định đã ghi, **0** đã đáo hạn. p_up trung bình 0,59 so với tỷ lệ trúng 0,36 (đánh
> dấu theo giá hiện tại): desk đang tự tin quá mức. Ba playbook kiểu đám đông đã bị cho nghỉ: đuổi trần, sóng mid-cap
> "vé số", bắt đáy cổ phiếu khốn khó.
>
> **Nhận định của tôi:** vế **phòng thủ** của tuyên ngôn là mạnh nhất, vì dựa trên các nghiên cứu lịch sử có mẫu lớn.
> Vế **tấn công**, tức chọn được cổ phiếu có EV thật, thì chưa có bằng chứng. Mốc kiểm tra đã viết sẵn: cuối 2027 chênh
> hiệu chuẩn dưới 5 điểm %, Brier dưới 0,25; cuối 2028 lợi nhuận sau chi phí ≥ 60/40 với mức sụt nhỏ hơn quỹ chỉ số.
> Trượt mốc thì desk thu về quỹ chỉ số cộng tiền gửi.
</details>

<details>
<summary><b>⚠️ Rủi ro · "Rủi ro lớn nhất với chứng khoán Việt Nam 6 tháng tới? Xác suất giảm thêm 10%?"</b></summary>

> **Kết luận:** rủi ro lớn nhất là **thanh khoản trong nước bị siết**: chi phí vốn ngân hàng vẫn tăng trong khi margin
> đã cao, và rủi ro này còn đang di chuyển. Thứ hai là **đô la mạnh và thế giới bán tháo**, nhưng tỷ giá VND vẫn đứng
> yên nên cú sốc chưa vào được trong nước. Khối ngoại bán, định giá và độ dài chu kỳ tăng thì phần lớn đã vào giá.
>
> | # | Rủi ro | Trạng thái | Bằng chứng chính |
> |---|---|---|---|
> | 1 | Siết thanh khoản, tín dụng và margin | **đang di chuyển** | Chi phí vốn ngân hàng 5,21% (năm trước 4,09%), cao nhất từ 2019; tiền mặt khách hàng / margin ở p3 |
> | 2 | Đô la mạnh, thế giới bán tháo | **di chuyển bên ngoài**, chưa vào trong | DXY +6,3% 3 tháng, EEM −16,5%; nhưng USDVND chỉ +0,3%, xa ngưỡng +1,5% |
> | 3 | Xu hướng và độ rộng xấu | đang di chuyển | 16,5% số mã trên xu hướng; VNINDEX dưới MA200 6,9% |
> | 4 | Tập trung vào Vingroup | đang tích tụ | thẻ rủi ro riêng trên radar |
> | 5 | Thuế Mỹ tới 35% | **có ngày**: 25/1/2027 | desk đặt 65% cho mức ≤ 20%; đánh vào dệt may, thủy sản, khu công nghiệp hơn là cả chỉ số |
> | 6 | Dầu, lạm phát, El Niño | tích tụ, còn xa | CPI 3,14% so với trần 4,5%; giá gạo +55% 6 tháng |
>
> **Đã vào giá** (lịch sử sau những tháng như vậy thường tốt, desk gọi là "washout"): khối ngoại bán ròng 3 tháng p97,
> P/E 10,4 gần mức rẻ nhất từ 2018. Nhưng mỗi 1.000 tỷ khối ngoại bán vẫn kéo chỉ số giảm ~1% (p87): vào giá phần lớn,
> chưa hết.
>
> **Xác suất giảm thêm 10%:** desk không có một con số trực tiếp, nên trợ lý ghép các bảng tỷ lệ nền. Đợt giảm sâu như
> hôm nay đi tiếp tới −20% từ đỉnh ở 61% số lần, tới −30% ở 39% (n 18). Giảm thêm 10% nằm giữa hai mốc đó, nên **có
> lúc chạm** khoảng 39–61%; còn **kết thúc 6 tháng** ở mức đó chỉ khoảng 10–15%. Mẫu mỏng: tỷ lệ nền, không phải dự báo.
>
> **Nhận định của tôi:** đây là thị trường **thiếu người mua, chưa phải hoảng loạn**. Kịch bản xấu thật cần hai rủi ro
> đầu bảng nối vào nhau: đô la đẩy USDVND qua ngưỡng → NHNN phòng thủ tỷ giá → chi phí vốn tăng tiếp → bán giải chấp
> margin.
>
> **Tín hiệu rủi ro đang thành thật:** USDVND +1,5% trong 3 tháng (riêng tháng qua đã +1,39%); chi phí vốn ngân hàng
> quý 4 còn tăng; VNINDEX vào vùng 1.330–1.410 (vùng giải chấp, ước lượng); thủng −20% từ đỉnh (cắt cả hai chiều: 5
> lần trước đều có hỗ trợ, 6 tháng sau +10,6%); risk gauge chuyển sang emergency. **Hạ nhiệt** khi khối ngoại mua ròng 5
> phiên liền và thanh khoản 20/120 phiên vượt 1.
</details>

<details>
<summary><b>📑 Báo cáo tài chính · "Đọc BCTC quý 3/2026 của MWG như một chuyên viên phân tích dày dạn"</b></summary>

**Câu hỏi** (chép nguyên để dùng với mã khác):

```text
Đọc báo cáo tài chính quý 3/2026 của MWG như một chuyên viên phân tích cổ phiếu dày dạn:
(1) chất lượng lợi nhuận: dòng tiền kinh doanh so với lợi nhuận, vốn lưu động, phải thu, tồn kho, chi phí vốn hóa;
(2) dấu hiệu làm đẹp số liệu (Beneish, accruals, giao dịch bên liên quan, thu nhập bất thường);
(3) bảng cân đối và khả năng trả nợ; (4) kỳ vọng so với thực tế và giá đang hàm ý điều gì;
(5) điều gì thay đổi so với nhận định trước của desk; (6) ba câu tôi nên hỏi ban lãnh đạo. Số nào cũng kèm nguồn.
```

Trợ lý đọc 17 nguồn: số liệu `invest`, hồ sơ MWG trong vault, bản digest BCTC đã OCR, thẻ rủi ro pháp y, và báo chí.

> **Kết luận:** lợi nhuận quý 3 là **thật nhưng chưa thành tiền**. Dòng tiền kinh doanh (CFO) quý âm 531 tỷ trong khi
> lãi sau thuế 3.521 tỷ, và Beneish ở mức RED. Lãi thuộc công ty mẹ chỉ +75% so với +97% của lãi hợp nhất, vì sau IPO
> Điện Máy Xanh một phần lãi thuộc cổ đông thiểu số.
>
> | Chất lượng lợi nhuận | Giá trị |
> |---|---|
> | CFO quý 3 | **−531 tỷ** (cùng kỳ +2.776 tỷ) |
> | CFO / lãi ròng 12 tháng | **0,22** (cờ "dưới 70%") |
> | Tồn kho tăng nhanh hơn doanh thu | +17 điểm %; số ngày tồn kho 75,5 (quý 2: 73,0) |
> | Phải thu | không phình ra: tiền bị giữ ở tồn kho, không ở công nợ |
> | P/E so với P/CF | P/E ở phân vị 0% trong 5 năm, P/CF ở phân vị 89% |
>
> **Dấu hiệu cần mở ra kiểm tra:**
> - Beneish −1,20, cao hơn 95% nhóm so sánh. Nhận định của trợ lý: doanh thu +28% và biên gộp tăng đẩy hai cấu phần
>   của chỉ số lên một cách cơ học, nên đây là cờ cần kiểm tra, chưa phải bằng chứng gian lận.
> - Một phần lãi "mềm" nằm trong lãi hoạt động: thu nhập tài chính 1.162 tỷ (chủ yếu lãi tiền gửi) và lãi từ hàng
>   tồn kho giá rẻ.
> - IPO Điện Máy Xanh đi thẳng vào vốn chủ, không qua lãi lỗ: vốn chủ +65%, nên ROE và D/E sau quý 3 không so trực
>   tiếp với các quý trước được.
> - Cam kết hỗ trợ tài chính và bảo lãnh vay cho Bách Hóa Xanh (tháng 10 và 11). Từ khi DMX có 14% cổ đông thiểu số,
>   giá chuyển giao giữa các công ty con ảnh hưởng thẳng tới lãi của cổ đông MWG.
> - Một bản **đính chính BCTC ngày 29/10** desk chưa đọc nội dung: trợ lý tự nêu ra là việc cần kiểm tra.
>
> **Bảng cân đối không phải điểm yếu:** tiền ròng 32 nghìn tỷ, thanh toán ngắn hạn 1,83, khả năng trả lãi 9,3 lần.
> Rủi ro nằm ở thu nhập lãi tiền gửi sẽ giảm khi lãi suất giảm.
>
> **Giá đang hàm ý:** với P/E thoát 12, cần EPS tăng 4,1%/năm; tức là thị trường coi **biên lợi nhuận 2026 là bền
> vững**. Desk thì cho rằng biên đang ở đỉnh chu kỳ: chuẩn hóa về 4,5% thì giá trị chỉ khoảng 52–62 nghìn đồng.
>
> **Thay đổi so với nhận định trước:** ngày 8/12 desk để WATCH (EV +25% trong 2 năm). Sau phản biện red team ngày 15/12,
> desk **đóng deal trước khi mua**: biên có chứa lãi hàng tồn kho giá rẻ, cổ đông thiểu số DMX lấy khoảng 1,7 nghìn tỷ
> mỗi năm, và VAT trở lại 10% từ 2027. BCTC không đổi; cách đọc nó đã đổi, từ "P/E rẻ" sang "biên đỉnh chu kỳ, cộng phần
> lãi bị chia cho cổ đông thiểu số".
>
> **Ba câu nên hỏi ban lãnh đạo:**
> 1. Trong biên gộp 21,4%, bao nhiêu điểm đến từ hàng nhập giá rẻ, bao nhiêu là biên cấu trúc? VAT 10% từ 2027 đi vào
>    giá bán hay vào biên?
> 2. Vì sao CFO âm trong quý lãi kỷ lục? Tồn kho dồn ở chuỗi nào, mục tiêu cuối năm bao nhiêu, và bản đính chính 29/10
>    sửa gì?
> 3. Nguyên tắc giá chuyển giao và phân bổ chi phí giữa DMX, BHX và công ty mẹ là gì? Cam kết hỗ trợ cho BHX quy mô bao
>    nhiêu? Chi phí quản lý quý 3 giảm còn 992 tỷ có phải do hoàn nhập dự phòng không?
>
> **Điều gì đổi nhận định:** BCTC quý 4 (khoảng 12/2/2027) cho CFO/lãi ròng trên 0,6 và biên ròng giữ trên 5% sau VAT
> 10% thì nâng hạng; doanh thu điện máy giảm mà tồn kho vẫn tăng thì tránh xa.
</details>

<details>
<summary><b>🌊 Vĩ mô · "Tiền trong hệ thống đang tắc ở đâu?"</b></summary>

> **Kết luận:** hệ thống có tiền nhưng tiền không chảy vào cổ phiếu. Ngoại tệ vẫn vào ròng, NHNN đang nới, tiền gửi
> tăng. Chỗ tắc là cửa từ tiết kiệm sang chứng khoán: giá trị giao dịch HOSE 60 phiên thấp hơn cùng kỳ 45,3%. Phía
> ngoài còn một lực ép: đồng đô la mạnh làm vốn ngoại rút khỏi các thị trường mới nổi.
>
> | # | Mắt xích | Số liệu | Trạng thái |
> |---|---|---|---|
> | 1 | Thế giới | DXY +6,3% 3 tháng; US 10y 4,90% (p95); EEM −16,5% | **rút ra** |
> | 2 | Cửa ngoại tệ | Dự trữ +3,1 tỷ USD trong 4 quý; FDI ròng +22,4 tỷ; gián tiếp −6,2 tỷ | chảy, nhưng mỏng |
> | 3 | NHNN và tỷ giá | Chỉ số điều kiện +0,28 (p84); OMO bơm ròng 101.200 tỷ tháng 11 | **chảy** (đang nới) |
> | 4 | Ngân hàng | Cho vay +17,0%; **chi phí vốn 5,21% (p100, +1,12 điểm trong 4 quý)** | **rò rỉ** |
> | 5 | Người tiết kiệm | Tiền vào tiền gửi 12 tháng, vàng SJC, USD; cổ phiếu "rẻ nhưng vẫn mất tiền" | **không dịch chuyển** |
> | 6 | Môi giới và margin | Margin 260,9 nghìn tỷ (p97); tiền khách hàng / margin 0,191, dưới ngưỡng mong manh 0,20 | vay nhiều, ít tiền mặt |
> | 7 | Thị trường | Khối ngoại bán ròng 20 phiên −13.729 tỷ; độ rộng p4; VNINDEX dưới MA200 6,7% | **tắc** |
>
> **Nhận định của tôi:** hai công cụ của desk đặt điểm tắc ở hai chỗ ("thế giới" và "cửa vào cổ phiếu") nhưng không
> mâu thuẫn, vì chúng đo hai lớp. Mắt xích đáng theo dõi nhất là **chi phí vốn ngân hàng ở p100**, vì nó nối hai lớp:
> vốn đắt thì lãi tiền gửi đủ hấp dẫn để giữ tiền ở ngân hàng, và margin vay đắt khi tiền mặt của nhà đầu tư đã mỏng.
> Nếu có cú sốc, kịch bản gỡ đòn bẩy dễ xảy ra hơn kịch bản tiền trong nước quay lại.
>
> **Điều gì sẽ khơi thông:** chi phí vốn ngân hàng quay đầu giảm (lịch sử: VNINDEX 6 tháng sau +11,8% so với +3,0%);
> lãi tiền gửi 12 tháng giảm hơn 25bp trong 6 tháng; DXY giảm 3% và khối ngoại chuyển sang giai đoạn đảo chiều; các
> mốc có ngày: chỉ tiêu tín dụng 2027 (15/1), điều trần thuế Mỹ (25/1), FTSE nâng hạng (20/3).
>
> **Cần kiểm tra:** CPI lệch giữa các nguồn của desk (4,4% và 5,1%); đề nghị ghi một việc kiểm tra cho research.
</details>

<details>
<summary><b>🏦 Giả định · "Nếu Fed cắt 50bp vào tháng 1 thì chứng khoán Việt Nam phản ứng thế nào?"</b></summary>

> **Kết luận:** theo lịch sử của desk, giai đoạn Fed cắt lãi suất lại là giai đoạn xấu với VNINDEX, vì Fed thường cắt
> mạnh khi có khủng hoảng. Một cú cắt 50bp ngay sau lần **tăng** 25bp hôm 9/12 gần như chỉ xảy ra khi Fed thấy một cú
> sốc. Ngành nào hưởng lợi phụ thuộc vào việc NHNN có nới theo hay không, chứ không phải bản thân Fed.
>
> | Chế độ lãi suất Mỹ | Số tháng | VNINDEX/năm | t |
> |---|---|---|---|
> | Mỹ đang cắt | 38 | −16,7% | −0,8 |
> | Mỹ đang tăng | 27 | −15,0% | −1,2 |
> | Mỹ giữ ở mức cao (hiện nay) | 49 | +16,7% | 1,7 |
> | VN nới và Mỹ giữ | 63 | +25,6% | |
>
> Kết luận của nghiên cứu: VN yếu khi Fed **đang thay đổi** lãi suất, dù tăng hay giảm. Khi cả VN và Mỹ cùng nới, thép
> dẫn đầu +3,0%/tháng (t 4,2) và xây dựng +1,9%/tháng, nhưng ô này chỉ có 12 tháng. Chứng khoán là "beta, không phải
> alpha": khuếch đại thị trường theo cả hai chiều.
>
> **Cơ chế:** Fed cắt → USD yếu → bớt áp lực tỷ giá → NHNN có thêm room → chi phí vốn ngân hàng giảm → cổ phiếu. Bằng
> chứng: khi chi phí vốn giảm 2 quý liền, VNINDEX 6 tháng sau +10,2% (n 13) so với +3,75%.
>
> **Nhận định của tôi:** cần tách hai kịch bản. Cắt vì một cú sốc (như 2008, 3/2020) thì VN nhiều khả năng giảm trước,
> chứng khoán và xây dựng bị đánh mạnh nhất. Cắt "bảo hiểm" khi Mỹ không khủng hoảng thì kênh tỷ giá → NHNN → chi phí
> vốn chiếm ưu thế. Desk không có số đo xác suất cho hai kịch bản, nên tôi không gán xác suất.
>
> **Chỗ còn thiếu:** desk chưa có bảng VNINDEX theo từng lần Fed cắt 50bp (2001, 2007, 2008, 2020, 2024); đề nghị ghi
> thành một nghiên cứu mới.
</details>

<details>
<summary><b>📉 Lịch sử · "VNINDEX đang giảm 15% từ đỉnh. Những lần trước thế nào, lần này giống đợt nào?"</b></summary>

> **Kết luận:** đợt này đã chạm −15,5% ngày 26/11. Trong 18 lần VN chạm −15%, **61% đi tiếp xuống −20%**, độ sâu cuối
> có trung vị −23,3%. Nhưng lợi nhuận 6 tháng sau lần đầu chạm −15% vẫn có trung vị **+8,5%**. Đợt này giống pha giữa
> **2018 và 2015–16** (cú sốc bên ngoài, rủi ro toàn cầu) hơn là 2022.
>
> | Sau lần đầu chạm −15% | Trung vị | Tỷ lệ tăng | p10 | p90 |
> |---|---|---|---|---|
> | 3 tháng | +1,2% | 56% | −10,1% | +17,6% |
> | 6 tháng | +8,5% | 61% | −13,8% | +16,2% |
> | 12 tháng | +5,8% | 59% | −47,3% | +51,1% |
>
> | Yếu tố | Bây giờ | Giống đợt nào |
> |---|---|---|
> | Toàn cầu | SPX −8% 1 tháng, VIX 24, DXY +5,8% | 2018 |
> | Hàng hoá, Trung Quốc | Dầu −24,9%, đồng −19,2%, HSI −11% | 2015–16 |
> | Nguồn vốn ngân hàng | Chi phí vốn 5,21%, cao nhất trong mẫu | phần nào 2022 |
> | Tỷ giá, lạm phát | USDVND +0,3%, CPI 3,14% dưới trần | **khác** 2008, 2011, 2022 |
> | Định giá | P/E 10,4 | **khác** đỉnh 2018 |
>
> **Nhận định của tôi:** những đợt kết thúc ở −30% đến −40% (2008, 2011, 2022) đều cần một cú kích hoạt trong nước:
> NHNN siết để chống lạm phát hoặc giữ tỷ giá, hoặc một làn sóng xử lý vi phạm. Hiện chưa có cú nào. Điểm giống 2022
> đáng lo nhất là chi phí vốn tăng và margin trên vốn hoá cao (p91). Mua đúng đáy thì 3 tháng sau luôn tăng (24/24 lần),
> nhưng đáy chỉ biết khi nhìn lại; chỉ các dòng "lần đầu chạm" là mua được thật.
>
> **Điều gì sẽ đổi nhận định:** USDVND tăng quá 1,5% trong 3 tháng (thành kiểu 2022); chạm −20% (sau 5 đợt như vậy,
> VNINDEX 12 tháng tăng ở 91% số tháng, vì có biện pháp hỗ trợ khi CPI còn dưới trần); một đáy mới dưới đáy 26/11.
</details>

<details>
<summary><b>🛢️ Chuỗi nhân quả · "Giá dầu đi qua những mắt xích nào để tới chứng khoán? Mắt xích nào có thật?"</b></summary>

> **Tóm lại:** desk đã đo chuỗi dầu → CPI → NHNN → VNINDEX trên dữ liệu 2007–2026. Hai mắt xích vĩ mô có thật. Mắt xích
> tới chứng khoán chỉ là lực kéo chậm và rộng, mạnh giai đoạn 2007–16 và yếu hẳn từ 2017. Biên lợi nhuận doanh nghiệp
> và cược theo ngành sau cú sốc thì **không** có bằng chứng.
>
> | Mắt xích | Kết quả | Kết luận |
> |---|---|---|
> | Dầu → CPI | +0,34, t 2,9; cả hai nửa mẫu dương | **có thật** |
> | Dầu → lãi suất NHNN | +0,32, t 2,9 | **có thật**, trừ năm 2026 |
> | Dầu → VNINDEX 6 tháng | −0,35, t −3,0; nhưng từ 2017 chỉ −0,18 | qua ngưỡng, **yếu dần** |
> | Dầu → biên gộp doanh nghiệp niêm yết | t 0,6 | **không**: bên dùng dầu lỗ, bên sản xuất lãi, bù nhau |
> | Ngành sau cú sốc | dầu khí −4,3 điểm (t −1,1), còn lại ≈ 0 | **không**: khi cú sốc lộ rõ, giá đã phản ánh |
>
> **Năm 2026 là phép thử thật:** WTI từ 62 lên 101 trong tháng 3, CPI lên 5,6% tháng 6, nhưng NHNN **giữ nguyên 4,5%**,
> trái với mắt xích thứ hai, vì chính phủ ưu tiên mục tiêu GDP 10%.
>
> **Nhận định của tôi:** ở Việt Nam, dầu tới chứng khoán chủ yếu qua phản ứng chính sách. Điều đáng theo dõi là CPI có
> vượt trần 4,5% hay không, quan trọng hơn mức tăng của bản thân giá dầu. CPI vượt trần cùng lúc tỷ giá chịu áp lực
> mới là kịch bản xấu thật sự. Desk chưa có kịch bản stress dầu 130 USD hay lạm phát đình trệ; việc này đã nằm trong
> hàng đợi của research.
</details>

<details>
<summary><b>🧵 Ngành và chính sách · "Phân tích ngành may mặc"</b></summary>

> **Kết luận:** ngành rẻ nhưng chưa có cổ phiếu đáng mua. Cả nhóm giao dịch ở đáy định giá 5 năm, TNG và VGT vẫn tăng
> lãi 34–59%, nhưng chưa mã nào qua được sàng lọc của desk. Câu hỏi quyết định là thuế Mỹ: 20% hay 35%, phiên điều trần
> ngày 25/1/2027.
>
> | Mã | P/E (trung vị 5 năm) | Lãi 12 tháng | Nợ ròng/VCSH | Kết luận của desk |
> |---|---|---|---|---|
> | TNG | 4,5 (7,4) | +34% | 1,74 | **PASS**: nợ cao, dòng tiền/lãi chỉ ~14% |
> | MSH | 5,2 (8,4) | +6% | tiền mặt ròng | **WATCH**: chờ dòng tiền và mức thuế |
> | VGT | 4,6 (13,1) | +59% | 0,08 | **WATCH**: 58% lợi nhuận trước thuế từ liên kết và tài chính |
>
> **Quan điểm của desk:** xác suất 65% thuế cuối cùng ≤ 20%; khi đó nhóm được kỳ vọng hơn VNINDEX ≥ 3% từ 25/1 đến
> 31/3, nếu 35% thì kém ≥ 8%. Ước tính một nửa rủi ro 35% đã nằm trong giá; sẽ được chấm điểm ngày 31/3/2027.
>
> **Nhận định của tôi:** ngành không thiếu độ rẻ mà thiếu một cổ phiếu sạch. Cơ hội ở đây là một sự kiện có ngày,
> không phải một vị thế để nắm giữ. Bài học 2025: nhóm giảm 16–20% khi có tin thuế, rồi được định giá lại khi báo cáo
> quý ra, không phải khi có tin.
</details>

<details>
<summary><b>🏛️ Doanh nghiệp · "So sánh TCB và MBB"</b></summary>

> Desk nghiêng về **MBB hơn TCB**, nhưng chưa mua mã nào: MBB có thesis mở với vùng mua 14.500–16.500 (giá đang 18.050),
> TCB mới ở mức WATCH với mốc xem lại 18.500 (giá 20.400).
>
> | | TCB | MBB |
> |---|---|---|
> | P/E (trung vị 5 năm) | 7,6 (8,3)\* | 5,7 (6,1) |
> | ROE | 15,2% | 21,2% |
> | Beta / biến động 1 năm | 1,02 / 30% | 0,75 / 24% |
>
> \*Hub TCB ghi rằng lệnh `company` từng dùng số cổ phiếu trước đợt thưởng 50%; P/E thực khoảng 7,8.
>
> **Nhận định của tôi:** hai ngân hàng khác nhau ở *loại* rủi ro, không ở *mức* rủi ro. MBB lãi cao, vốn rẻ (NIM 3,9%,
> CASA 34%) nhưng dự phòng mỏng: bao phủ nợ xấu 85% và đang giảm. TCB đệm vốn dày nhất nhóm nhưng gắn với chu kỳ bất
> động sản, đúng ngành desk đang underweight.
>
> **Một điểm cần sửa trong dữ liệu:** hub MBB vẫn ghi kết luận cũ ngày 7/12, trong khi deal đã được định giá lại 8 lần.
> *Ghi việc sửa vào inbox cho research nhé?* → "Có" → đã ghi, kèm đề xuất tự động so kết luận trên hub với thesis.
</details>

### Dùng với Claude Code, Codex hay DeepSeek

Bộ công cụ chỉ-đọc của desk là một **MCP server** chuẩn (`server/app/mcp_desk.py`), nên không bị khoá vào một hãng AI
nào. Cùng các công cụ và cùng quy tắc chỉ đọc đó dùng được từ:

| Harness | Cách nối |
|---|---|
| **Claude Code** | Có sẵn: trang ASK tự khởi động server này cho Claude Code. Hoặc `claude mcp add desk -- uv run --directory <repo>/server python -m app.mcp_desk` |
| **Codex** | `codex mcp add desk -- uv run --directory <repo>/server python -m app.mcp_desk` |
| **DeepSeek** | Chạy model DeepSeek trong bất kỳ harness nào hỗ trợ MCP, rồi khai báo cùng lệnh trên |

Server gọi ngược về API của terminal (`TERMINAL_API`, mặc định `http://127.0.0.1:8765`), nên terminal cần đang chạy.
Trang ASK trong giao diện thì hiện chạy bằng Claude Code hoặc Anthropic API.

## Chỉ đọc, từ gốc thiết kế

Terminal **không có chức năng đặt lệnh**: không nút mua/bán, không biểu mẫu, không endpoint, không công cụ AI nào đặt
được lệnh. Server chỉ chạy những lệnh khai báo trong `server/sources/*.yml`; mỗi lệnh đều đã được kiểm tra tay là chỉ
đọc, và server từ chối ngay khi khởi động nếu có lệnh nào chứa từ khoá ghi, đặt lệnh, ghi nhận hay tải dữ liệu. Server
chỉ nghe trên `127.0.0.1`. Vì vậy bạn có thể yên tâm đưa terminal cho một chuyên viên phân tích, một khách hàng hay một
tác tử AI: nó giúp ra quyết định, nhưng không thể tự đặt lệnh.

## Chạy thử

```bash
cd server && uv sync && uv run uvicorn app.main:app --host 127.0.0.1 --port 8765
```
```bash
cd web && npm install && npm run dev
```

Rồi mở http://127.0.0.1:5181. **Chưa có desk?** Terminal sẽ hiện màn hình thiết lập với ba lựa chọn: kết nối desk bạn
đã có, **để Claude Code dựng một desk** dựa trên [hợp đồng dữ liệu](docs/vi/DATA_CONTRACT.md) và
[JSON schema của từng nguồn](docs/schema) (tiếng Anh), hoặc nhờ chúng tôi dựng và vận hành giúp. Hướng dẫn từng bước:
[docs/vi/INSTALL.md](docs/vi/INSTALL.md). Cấu trúc mã nguồn: [docs/DEVELOPING.md](docs/DEVELOPING.md) (tiếng Anh).

## Câu hỏi thường gặp

**VN Desk terminal là gì?**
Một terminal web mã nguồn mở, chỉ đọc, để nghiên cứu chứng khoán Việt Nam (VNINDEX, HOSE, HNX, UPCoM và phái sinh
VN30). Nó hiển thị vĩ mô, chính sách của Ngân hàng Nhà nước (NHNN) và tỷ giá, thanh khoản và dòng tiền khối ngoại,
ngành, báo cáo tài chính và công bố thông tin của doanh nghiệp, hàng hóa và vàng, cùng một danh mục giấy. Con số nào
cũng kèm nguồn và ngày.

**Ai vận hành desk phía sau?**
Một desk đầu tư AI do Claude (Anthropic) vận hành hằng ngày: dữ liệu, nghiên cứu, quyết định trên giấy, tự chấm điểm và
tự cải tiến. Con người giữ hạn mức rủi ro và quyền phê duyệt. Xem [desk/README.md](desk/README.md).

**Nó có giao dịch tiền thật không?**
Không. Desk chỉ giao dịch trên giấy, và terminal hoàn toàn không có đường đặt lệnh: không nút mua bán, không endpoint,
không công cụ AI nào đặt lệnh được.

**Có hỏi bằng tiếng Việt được không?**
Được. ASK là trợ lý phân tích chạy trên Claude, trả lời bằng tiếng Việt hoặc tiếng Anh từ cùng các nguồn chỉ đọc như
màn hình. Nó tách dữ kiện, quan điểm của desk và nhận định riêng, và nói điều gì sẽ làm nó đổi ý. Xem
[các cuộc trò chuyện thật](#hỏi-desk-chín-cuộc-trò-chuyện-thật).

**Công cụ AI nào dùng được dữ liệu của nó?**
Các công cụ của desk là một máy chủ MCP chuẩn, nên Claude Code, Codex hoặc một mô hình DeepSeek trong bất kỳ môi trường
hỗ trợ MCP nào đều dùng được, với cùng quy tắc chỉ đọc.

**Tôi là người nước ngoài, công cụ này có giúp tôi hiểu thị trường Việt Nam không?**
Có. Toàn bộ terminal và tài liệu có cả tiếng Anh, và bao quát những điều nhà đầu tư nước ngoài hay hỏi: chính sách
NHNN và tỷ giá, dòng tiền và room khối ngoại, quỹ và ETF, và cách thị trường định giá các cú sốc chính sách. Đây là
công cụ nghiên cứu, không phải công ty chứng khoán.

**Tôi là người quản lý danh mục, quản lý quỹ hoặc chuyên viên phân tích. Tôi sẽ dùng gì?**
Quản lý danh mục: các màn PORT (danh mục, ngân sách rủi ro và VaR, quyết định dưới dạng tập phương án có định giá,
playbook, bảng điểm) và MAC HOUSE cho quan điểm thị trường và tỷ trọng mục tiêu. Quản lý quỹ: như trên, cộng bậc thang
tiền gửi, phân bổ hằng tháng và bảng điểm so với chuẩn; bản thân desk có lớp quỹ với NAV trên mỗi chứng chỉ quỹ. Chuyên
viên phân tích: EQ (tổng quan, tài chính, định giá, công bố thông tin, cổ đông, quan hệ, chuỗi cung ứng, rủi ro, luận
điểm, hồ sơ), SEC cho hồ sơ ngành, và ASK để có bản đọc nhanh có dẫn nguồn về bất kỳ mã nào. Công cụ hỗ trợ ra quyết
định và không bao giờ tự đặt lệnh.

**Tôi muốn học cách AI agent giao dịch. Bắt đầu từ đâu?**
Đọc [phần desk](desk/README.md): Claude chạy hai vòng lặp (nghiên cứu và vận hành) ra sao, định giá mỗi deal bằng giá
trị kỳ vọng thế nào, ghi mỗi quyết định kèm xác suất rồi tự chấm điểm, và các skill, subagent, công cụ MCP làm gì
([danh mục](docs/vi/CATALOG.md)). Sau đó chạy terminal và đặt câu hỏi cho trợ lý phân tích AI.

**Cần gì để chạy?**
Python 3 với `uv` cho máy chủ FastAPI và Node.js cho ứng dụng web React; xem [Chạy thử](#chạy-thử). Terminal đọc dữ
liệu của desk qua một [hợp đồng dữ liệu](docs/DATA_CONTRACT.md) đã công bố, và Claude Code có thể dựng một desk từ đó.

**Khác gì TradingAgents, ai-hedge-fund hay OpenAlpha?**
[TradingAgents](https://github.com/TauricResearch/TradingAgents) là agent nghiên cứu trong terminal, trả lời câu hỏi tài chính
kèm nguồn; [ai-hedge-fund](https://github.com/virattt/ai-hedge-fund) chạy các quỹ giấy bằng agent nhà đầu tư; [OpenAlpha](https://github.com/alex2loop/openalpha) là trợ lý bạn cài về máy, đưa ra điểm mua, điểm cắt lỗ và
khối lượng. VN Desk terminal là terminal nghiên cứu chỉ đọc, đặt trên một desk chạy liên tục trên thị trường Việt Nam:
nó cho thấy bức tranh từ vĩ mô đến doanh nghiệp kèm nguồn, cùng hồ sơ chấm điểm của desk, và không đưa kế hoạch giao dịch.
Bảng so sánh đầy đủ ở [README của desk](desk/README.md#desk-đứng-ở-đâu-giữa-các-ai-agent-đầu-tư).

**Có miễn phí không? Giấy phép là gì?**
Có. Mã nguồn mở theo [giấy phép MIT](LICENSE): được dùng, sửa và chia sẻ tự do. Dữ liệu thị trường lấy từ các nguồn công
khai, theo điều khoản của từng nguồn.

**Đây có phải khuyến nghị đầu tư không?**
Không. Đây là công cụ nghiên cứu, hiển thị một danh mục mô phỏng.

## Bạn muốn có một desk do Claude vận hành?

<table><tr><td>

**Terminal thì miễn phí. Thứ có giá trị là desk đứng sau nó.**

Một desk như trong các ảnh trên tự lo dữ liệu, nghiên cứu, ra quyết định trên danh mục giả lập, chấm điểm và tự cải
tiến mỗi ngày bằng Claude, còn bạn giữ hạn mức rủi ro và mọi quyết định thật. Nếu bạn muốn dựng một desk cho thị
trường, danh mục hay đội ngũ của mình, **[hãy liên hệ →](https://github.com/minhlucvan)**

<sub>Desk vận hành thế nào: [desk/README.md](desk/README.md)</sub>

</td></tr></table>

---

<sub>Ảnh chụp lấy từ một danh mục giả lập. Không nội dung nào ở đây là khuyến nghị đầu tư. "VN Desk" là sản phẩm độc
lập, không liên quan đến nhà cung cấp terminal nào. Giấy phép bên thứ ba: [web/NOTICE](web/NOTICE).</sub>
