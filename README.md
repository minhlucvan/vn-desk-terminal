<div align="center">
<p align="center"><b>🇻🇳 Tiếng Việt</b> · <a href="README.en.md">🇬🇧 English</a></p>

![VN Desk terminal: terminal nghiên cứu cho thị trường Việt Nam](docs/banner/terminal.vi.png)

# VND · VN Desk terminal

</div>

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

## Tám màn hình tiêu biểu

| | |
|---|---|
| ![Tổng quan thị trường](docs/screens/mkt-ovr.jpg) **MKT OVR: toàn cảnh thị trường.** Các chỉ số, biểu đồ ngày của VNINDEX, heatmap toàn bộ mã đang theo dõi, độ rộng thị trường, khối ngoại, số mã tăng/giảm và danh sách theo dõi xếp theo điểm nhân tố. | ![Tổng quan doanh nghiệp](docs/screens/eq-des.jpg) **EQ FPT DES: cả doanh nghiệp trên một màn hình.** Hồ sơ, giá 1 năm, các chỉ tiêu chính so với 5 năm qua của chính nó, cờ cảnh báo, doanh nghiệp cùng ngành, cơ cấu cổ đông và quan điểm của desk kèm EV. |
| ![Các kênh tài sản](docs/screens/liq-chan.jpg) **LIQ CHAN: tiền đang chảy về đâu.** Tiền gửi, vàng, USD, trái phiếu và cổ phiếu, mỗi kênh xếp hạng theo dòng tiền so với lịch sử của chính nó, kèm một câu trả lời ngắn và heatmap 10 năm. | ![Quan điểm tổng thể](docs/screens/mac-house.jpg) **MAC HOUSE: quan điểm tổng thể (house view).** Sáu trụ chấm điểm từ −2 đến +2 (đối ngoại, chính sách, kinh tế, thanh khoản, tâm lý, định giá) trên ba khung thời gian, các kịch bản kèm xác suất và điều kiện kích hoạt, bản đồ ngành và tỷ trọng cổ phiếu mục tiêu. |
| ![Chuỗi ngân hàng](docs/screens/eq-chn.jpg) **EQ MBB CHN: dòng tiền đi qua một ngân hàng.** Nguồn vốn, NIM, chất lượng tài sản, vốn, đường đi từ thu nhập lãi đến lợi nhuận và lịch sử định giá, trong một module dành riêng cho ngân hàng. | ![Bản đồ quan hệ](docs/screens/eq-rel.jpg) **EQ MBB REL: mã nào đi cùng mã nào.** Quan hệ sở hữu, cùng tập đoàn, cổ đông chung và chuỗi cung ứng vẽ thành đồ thị, kèm mức lan truyền đo được "khi có tin" với từng mã liên quan. |
| **PORT DEC: mỗi quyết định là một tập phương án có định giá.** Mọi phương án (giữ tiền, mua, chờ, chốt bớt, đổi mã) đều có EV, kịch bản căng thẳng và xác suất khớp lệnh. Sau đó là hồ sơ: phương án đã chọn so với phương án tốt nhất của mô hình, mức hối tiếc và độ chuẩn của xác suất. | **ASK: hỏi gì, trợ lý trả lời kèm cách làm** ([bốn cuộc trò chuyện thật](#hỏi-desk-bốn-cuộc-trò-chuyện-thật)). Hỏi bằng tiếng Việt hoặc tiếng Anh. Câu trả lời lấy từ cùng nguồn với các màn hình, có widget trực tiếp ngay trong câu trả lời, và tách riêng dữ kiện, quan điểm của desk và nhận định của trợ lý. |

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

### Hỏi desk: bốn cuộc trò chuyện thật

Trích nguyên văn (rút gọn) từ phiên làm việc thật với trợ lý `/ask` ngày 17/12/2026. Mỗi câu trả lời đi theo cùng
một khuôn: **kết luận trước**, số liệu kèm lệnh nguồn và ngày, **quan điểm của desk** tách khỏi **cách trợ lý đọc**,
rồi **điều gì sẽ làm đổi ý** và **ai hành động**. Trợ lý chỉ đọc: không đặt lệnh, không sửa nghiên cứu.

<details open>
<summary><b>💬 "Phân tích ngành may mặc"</b></summary>

> **Kết luận:** ngành rẻ nhưng chưa có cổ phiếu đáng mua. Cả nhóm giao dịch ở đáy định giá 5 năm, TNG và VGT vẫn tăng
> lãi 34–59%, nhưng chưa mã nào qua được sàng lọc của desk. Câu hỏi quyết định là thuế Mỹ: 20% hay 35%, phiên điều
> trần ngày 25/1/2027.
>
> | Mã | P/E (trung vị 5 năm) | Lãi 12 tháng | Nợ ròng/VCSH | Kết luận của desk |
> |---|---|---|---|---|
> | TNG | 4,5 (7,4) | +34% | 1,74 | **PASS**: nợ cao, dòng tiền/lãi chỉ ~14% |
> | MSH | 5,2 (8,4) | +6% | tiền mặt ròng | **WATCH**: chờ dòng tiền và mức thuế |
> | VGT | 4,6 (13,1) | +59% | 0,08 | **WATCH**: 58% lợi nhuận trước thuế đến từ liên kết và tài chính |
> | TCM | 7,9 (17,5) | −28% | tiền mặt ròng | **PASS**: lãi đang giảm |
>
> **Quan điểm của desk:** xác suất 65% thuế cuối cùng ≤20%; khi đó nhóm được kỳ vọng hơn VNINDEX ≥3% từ 25/1 đến 31/3,
> nếu 35% thì kém ≥8%. Khoảng một nửa rủi ro 35% đã nằm trong giá. Đây là ước tính, sẽ được chấm điểm ngày 31/3/2027.
> Bài học 2025: nhóm giảm 16–20% trong 20 phiên khi có tin thuế, rồi được định giá lại khi báo cáo ra, không phải khi có tin.
>
> **Cách tôi đọc** (không phải quan điểm của desk): ngành không thiếu độ rẻ mà thiếu một cổ phiếu sạch. TNG có tăng trưởng
> nhưng sống bằng nợ; MSH sạch nhưng lãi đi ngang và phụ thuộc Mỹ nhiều nhất, nên nếu thuế ra 20% thì MSH "ăn" việc gỡ
> rủi ro thuần nhất; VGT rẻ nhưng lãi không đến từ may mặc. Cơ hội ở đây là một sự kiện có ngày, không phải một vị thế
> mua để nắm giữ.
</details>

<details>
<summary><b>💬 "Ngành bất động sản có triển vọng không?"</b></summary>

> Desk đang **underweight** bất động sản và không có cổ phiếu nào đủ điều kiện mua. Yếu tố dài hạn có thật (luật mới
> 2024, tín dụng vẫn chảy vào ngành), nhưng cả ba điều kiện đổi quan điểm đều chưa xảy ra: lãi vay mua nhà giảm, dự án
> được duyệt kéo bán hàng tăng, và chu kỳ Trung Quốc đi lên.
>
> | Chỉ số | Giá trị |
> |---|---|
> | Rổ ngành so với VNINDEX | 12 tháng −15,6% |
> | Tăng trưởng lợi nhuận 12 tháng (trung vị) | +121%, chủ yếu từ bán buôn dự án một lần |
> | Nợ của doanh nghiệp BĐS niêm yết | 654 nghìn tỷ, 33,5% nợ phi tài chính; +23,1%/năm so với +16,8% ở sản xuất |
>
> - **Lãi đang ở đỉnh và không lặp lại.** VHM lãi 98,9 nghìn tỷ nhờ bán buôn, trung bình 2020–25 chỉ khoảng 34 nghìn tỷ.
> - **Bức tường đáo hạn trái phiếu 2027** (NVL, NLG, PDR): đã bị trừng phạt giá, đang đứng yên, chưa lan rộng.
>
> **Cách tôi đọc:** cổ phiếu bất động sản VN thường tăng mạnh khi tiền vốn rẻ đi, không phải khi lợi nhuận kỷ lục, mà lúc
> này tiền đang đắt lên. Cơ hội lớn có thể đến ở phía "đuôi": nếu bức tường trái phiếu gây bán tháo, đó mới là chỗ tìm.
>
> **Điều sẽ làm đổi quan điểm:** định hướng tín dụng 2027 của NHNN (cuối tháng 1), báo cáo quý 4 (bán lẻ và dòng tiền
> kinh doanh), lãi vay mua nhà quay đầu giảm.
</details>

<details>
<summary><b>💬 "So sánh TCB và MBB"</b></summary>

> Desk nghiêng về **MBB hơn TCB**, nhưng chưa mua mã nào: MBB có thesis mở với vùng mua 14.500–16.500 (giá đang
> 18.050), TCB mới ở mức WATCH với mốc xem lại 18.500 (giá 20.400).
>
> | | TCB | MBB |
> |---|---|---|
> | P/E (trung vị 5 năm) | 7,6 (8,3)\* | 5,7 (6,1) |
> | ROE | 15,2% | 21,2% |
> | Tăng trưởng EPS giá đang ngụ ý | +10,4%/năm | +11,4%/năm |
> | Beta / biến động 1 năm | 1,02 / 30% | 0,75 / 24% |
>
> \*Hub TCB ghi rằng lệnh `company` từng dùng số cổ phiếu trước đợt thưởng 50%; P/E thực khoảng 7,8.
>
> **MBB:** vốn rẻ nhất nhóm tư nhân lớn (NIM 3,9%, CASA 34%), nhưng bao phủ nợ xấu chỉ 85% và giảm 9 điểm từ đầu năm,
> giấy tờ có giá tăng 29,5% trong quý khi tiền gửi chỉ +3,1%. Kill line: bao phủ < 80%, NIM < 3,5%.
> **TCB:** vốn dày nhất nhóm (VCSH/tổng tài sản 15%), nhưng tăng trưởng dựa vào hệ sinh thái bất động sản.
>
> **Cách tôi đọc:** hai ngân hàng khác nhau ở loại rủi ro, không phải ở mức rủi ro. MBB lãi cao, vốn rẻ nhưng dự phòng
> mỏng; TCB đệm vốn dày nhưng gắn với chu kỳ bất động sản, đúng ngành desk đang underweight.
>
> **Một điểm cần sửa trong dữ liệu:** hub MBB vẫn ghi kết luận cũ ngày 7/12, trong khi deal đã được định giá lại 8 lần.
> *Ghi việc sửa vào inbox cho research nhé?* → "Có" → đã ghi, kèm đề xuất tự động so kết luận trên hub với thesis.
</details>

<details>
<summary><b>💬 "Phân tích FRT"</b></summary>

> **WATCH, không mở thesis.** Giá 152.500 gần như đã phản ánh đủ giá trị.
>
> - FRT thực chất là công ty mẹ nắm ~76% Long Châu; Long Châu đóng góp 90–97% lợi nhuận, FPT Shop gần hoà vốn.
> - Lợi thế của Long Châu: 2.741 nhà thuốc, ~16% thị phần, và doanh thu mỗi nhà thuốc vẫn tăng dù chuỗi mở thêm ~20%
>   mỗi năm, ngược với MWG/BHX nơi doanh thu mỗi cửa hàng giảm khi mở nhanh.
> - Rủi ro: biên lãi 2026 tăng một phần nhờ hàng mua trước, tài trợ bằng 14,2 nghìn tỷ nợ vay ngắn hạn.
> - Định giá từng phần 153.000–189.000 (đã chiết khấu 20% công ty mẹ). EV 1 năm chỉ +0,7%, thấp hơn mức cần 8%
>   (tiền gửi 5% + hurdle 3%). Xác suất lỗ 40%, kịch bản xấu −53%.
>
> **Điều làm đổi kết luận:** giá ≤135.000 trong một đợt cả thị trường giảm; báo cáo quý 4 cho biên EBITDA Long Châu
> ≥6,5% với tồn kho dưới 100 ngày; Long Châu nộp hồ sơ IPO. Red team đề nghị sửa (AMEND) nhưng giữ kết luận không mua.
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
