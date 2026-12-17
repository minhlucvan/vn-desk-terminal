# VN Desk terminal: các tính năng

Đi qua từng màn hình của terminal. Mỗi màn hình là một lưới widget cố định, và widget nào cũng ghi lệnh nguồn cùng
ngày cập nhật trên thanh tiêu đề. Muốn mở màn hình nào, gõ mã của nó vào dòng lệnh, ví dụ `LIQ MAP`, `EQ FPT DES` hoặc
`PORT DEC`.

Terminal có nút chuyển Việt/Anh. Riêng nội dung do desk viết ra (nhận định, ghi chú) hiện vẫn bằng tiếng Anh.

**Mục lục:** [Thanh khoản](#liq) · [Thị trường](#mkt) · [Cổ phiếu](#eq) · [Vĩ mô](#mac) · [Ngành](#sec) ·
[Danh mục](#port) · [Nghiên cứu](#res) · [Tin tức](#news) · [Lịch](#cal) · [Hỏi](#ask) · [Báo cáo](#rpt) ·
[Khung giao diện](#shell)

---

<a id="liq"></a>
## Thanh khoản (`LIQ`)

Chứng khoán Việt Nam đi theo dòng tiền. Khu vực này lần theo dòng tiền từ thế giới xuống đến cổ phiếu trong nước và
chỉ ra tiền đang tắc ở đâu.

### LIQ MAP: Bản đồ dòng tiền
![LIQ MAP](../screens/liq-map.jpg)

- **Các tầng dòng tiền:** năm tầng (Thế giới, NHNN & tỷ giá, Ngân hàng, Công ty chứng khoán & margin, Cổ phiếu Việt
  Nam). Mỗi chỉ số có thay đổi 1 tháng và phân vị so với lịch sử của chính nó. Mỗi tầng có một mũi tên (vào / ra /
  lẫn lộn); tầng nơi tiền **bị tắc** được viền nổi bật, và trên cùng là một dòng nhận định.
- **Bản đồ kênh:** cổ phiếu so với các kênh an toàn (lợi suất thu nhập E/P trừ lãi suất tiền gửi và lợi suất trái phiếu
  10 năm), cùng tiền gửi, trái phiếu, vàng SJC, vàng thế giới và USD, mỗi kênh trên khung 3 và 6 tháng.

### LIQ CHAN: Các kênh tài sản
![LIQ CHAN](../screens/liq-chan.jpg)

- **Tiền đang chảy về đâu:** tiền gửi, vàng, USD, trái phiếu và cổ phiếu, xếp hạng theo dòng tiền so với lịch sử của
  từng kênh. Mỗi dòng cho biết dòng tiền hiện tại, 3 tháng trước, chiều đi, chỉ số gốc và cách đo, bên dưới một câu trả
  lời ngắn, ví dụ *"Money is going to Deposit 12m, SJC gold, USD; leaving Stocks."*
- **Kênh nào sinh lời tốt nhất:** heatmap 10 năm lợi suất 6 tháng của từng kênh, mỗi dòng một thang màu riêng.
- Ngoài ra: cổ phiếu so với tiền gửi theo thời gian, vàng và USD, và điều kiện kích hoạt dòng tiền tiết kiệm (A5).

### LIQ FLOW: Khối ngoại
![LIQ FLOW](../screens/liq-flow.jpg)

- Khối ngoại mua/bán ròng theo ngày, kèm giai đoạn (rút ròng tăng tốc / chậm lại / đảo chiều), cường độ, và mức tác
  động lên giá cho mỗi 1 nghìn tỷ bị bán ra.
- Các mã khối ngoại mua và bán nhiều nhất, các giao dịch thoả thuận lớn nhất, và các dòng tiền vĩ mô (dự trữ ngoại hối,
  cán cân thanh toán, M2) để tham khảo.

### LIQ BANK: Ngân hàng và tín dụng
![LIQ BANK](../screens/liq-bank.jpg)

- Chỉ số ngành ngân hàng: tiền gửi, cho vay, chi phí vốn và chênh lệch tín dụng.
- **Tín dụng chảy về đâu:** dư nợ theo ngành, đọc từ thuyết minh báo cáo quý của từng ngân hàng niêm yết.
- Cho vay bất động sản của từng ngân hàng, và chất lượng nợ của các doanh nghiệp niêm yết đi vay (nợ tốt / cần theo
  dõi / nợ xấu, theo khả năng trả lãi và dòng tiền).

Ngoài ra trong khu vực này: `LIQ WORLD`, `LIQ SBV` (thanh khoản hệ thống và chỉ số điều kiện của NHNN), `LIQ MRGN`
(margin) và `LIQ FUND` (quỹ, ETF và kịch bản rút vốn).

---

<a id="mkt"></a>
## Thị trường (`MKT`)

### MKT OVR: Tổng quan
![MKT OVR](../screens/mkt-ovr.jpg)

Các chỉ số kèm thay đổi 1 ngày / 1 tuần / 1 tháng, biểu đồ ngày của VNINDEX, độ rộng thị trường, khối ngoại ròng,
heatmap, số mã tăng/giảm và danh sách theo dõi xếp theo điểm nhân tố của desk.

### MKT MAP: Heatmap
![MKT MAP](../screens/mkt-map.jpg)

Toàn bộ các mã có thanh khoản, nhóm theo ngành, ô to nhỏ theo giá trị giao dịch, xem theo 1 ngày, 1 tuần hoặc 1 tháng.

### MKT BRD: Độ rộng và mức cảnh báo rủi ro
![MKT BRD](../screens/mkt-brd.jpg)

- Độ rộng thị trường: tỷ lệ cổ phiếu nằm trên MA50 và MA200, số mã lập đỉnh mới và đáy mới.
- **Mức cảnh báo rủi ro** (bình thường / sát ngưỡng / khẩn cấp) tính từ độ biến động, mức giảm từ đỉnh, tốc độ giảm và
  độ căng so với đường trung bình, kèm biên độ cực đoan 20 và 60 phiên của VNINDEX ở từng mức kể từ 2007.
- Lợi nhuận 3 tháng của toàn bộ các mã.

### MKT SEC: Ngành
![MKT SEC](../screens/mkt-sec.jpg)

Hiệu suất và heatmap theo ngành, quan điểm ngành của desk (tăng tỷ trọng / trung lập / giảm tỷ trọng), và mọi hồ sơ
ngành kèm quan điểm, mức độ đầy đủ của hồ sơ và các mã trong ngành.

Ngoài ra trong khu vực này: `MKT MOV` (mã biến động mạnh), `MKT FUT` (phái sinh VN30) và `MKT SCR` (bộ lọc theo nhân
tố).

---

<a id="eq"></a>
## Cổ phiếu (`EQ`)

Gõ một mã: `EQ FPT DES`, `HPG FA`, `MBB CHN`. Mỗi doanh nghiệp có 12 chức năng.

### DES: Tổng quan
![EQ DES](../screens/eq-des.jpg)

Hồ sơ, giá 1 năm kèm khối lượng, các chỉ tiêu chính so với 5 năm qua của chính doanh nghiệp, các cờ (bảng cân đối, thẻ
cơ hội, tín hiệu thiết lập), doanh nghiệp cùng ngành, cơ cấu cổ đông, và quan điểm của desk kèm EV và chất xúc tác.

### FA: Tài chính
![EQ FA](../screens/eq-fa.jpg)

Tóm tắt tài chính, doanh thu và lợi nhuận theo quý, ghi chú của chuyên viên phân tích, dự phóng dòng tiền 12 tháng,
bảng cân đối kế toán, và mức tăng trưởng mà giá đang hàm ý so với những gì doanh nghiệp thực sự đã làm được.

### VAL: Định giá
![EQ VAL](../screens/eq-val.jpg)

Dải P/E và P/B so với lịch sử của chính doanh nghiệp, giá hiện tại đang giả định điều gì (tăng trưởng hàm ý), các kịch
bản của luận điểm (tích cực / cơ sở / tiêu cực / cực đoan, kèm giá mục tiêu và xác suất) và doanh nghiệp cùng ngành.

### DEAL: Luận điểm và thẻ thương vụ
![EQ DEAL](../screens/eq-deal.jpg)

Biểu đồ thương vụ với vùng mua, giá mục tiêu và ngưỡng xem lại; luận điểm với các kịch bản, EV và xác suất lỗ; các
chất xúc tác có ngày cụ thể, mỗi cái sẽ xác nhận hay bác bỏ điều gì; thẻ thương vụ và lịch sử định giá lại; ghi chú và
nhật ký.

### CHN: Chuỗi cung ứng (ảnh minh hoạ là module ngân hàng)
![EQ CHN](../screens/eq-chn.jpg)

Với doanh nghiệp sản xuất: đầu vào, sản phẩm bán ra, khách hàng, động lực của cầu, giá dọc theo chuỗi, lịch sử biên
lợi nhuận và doanh nghiệp cùng chuỗi. Ngân hàng có module riêng: dòng tiền đi qua ngân hàng, NIM, nguồn vốn và dư địa
tăng trưởng, chất lượng tài sản, vốn và hiệu quả sinh lời, từ thu nhập lãi đến lợi nhuận, và lịch sử định giá.

### REL: Quan hệ
![EQ REL](../screens/eq-rel.jpg)

Đồ thị các quan hệ sở hữu, cùng tập đoàn, cổ đông chung và chuỗi cung ứng, cùng mục **khi có tin**: với mỗi mã liên
quan, beta sự kiện, tỷ lệ đi cùng chiều và diễn biến giá 1–20 phiên sau những phiên biến động lớn của doanh nghiệp này.

### RISK và OWN
![EQ RISK](../screens/eq-risk.jpg)
![EQ OWN](../screens/eq-own.jpg)

- **RISK:** 13 khía cạnh rủi ro, mỗi khía cạnh được so với doanh nghiệp cùng ngành và với lịch sử của chính doanh
  nghiệp, kèm cờ cảnh báo và nhận định.
- **OWN:** các cổ đông lớn nhất theo nhóm (Nhà nước, quỹ, ETF, doanh nghiệp), room ngoại, các ETF đang nắm, và cần bao
  nhiêu phiên để thị trường hấp thụ nếu họ bán ra.

Ngoài ra: `GP` (biểu đồ), `CN` (tin tức), `FIL` (công bố thông tin), `NOTE` (hồ sơ doanh nghiệp, kèm ghi chú của
riêng bạn).

---

<a id="mac"></a>
## Vĩ mô (`MAC`)

### MAC OVR: Tổng quan
![MAC OVR](../screens/mac-ovr.jpg)

Nhận định thị trường hằng ngày, chủ đề tin nổi bật, các trụ của quan điểm tổng thể, lịch sự kiện, tóm tắt thế giới,
chính sách và thanh khoản trên cùng một màn hình.

### MAC HOUSE: Quan điểm tổng thể
![MAC HOUSE](../screens/mac-house.jpg)

Sáu trụ chấm điểm từ −2 đến +2, trụ nào cũng kèm bằng chứng và điều kiện khiến nó đổi chiều, trên ba khung: chiến
thuật, chu kỳ và dài hạn. Kèm theo là các kịch bản tích cực / cơ sở / tiêu cực với xác suất, điều kiện kích hoạt và
hành động, bản đồ ngành, và tỷ trọng cổ phiếu mục tiêu.

### MAC POL: Chính sách
![MAC POL](../screens/mac-pol.jpg)

Các ngân hàng trung ương lớn (Fed, PBOC), NHNN so với các mục tiêu đã công bố, xác suất của bước đi tiếp theo theo tần
suất lịch sử, chuỗi thúc đẩy tăng trưởng, và **sổ theo dõi chính sách**: mọi chính sách đáng chú ý, đang ở giai đoạn
nào, ai hưởng lợi, ai chịu thiệt, và tác động lên từng ngành.

### MAC TRADE: Trung Quốc và Mỹ
![MAC TRADE](../screens/mac-trade.jpg)

Đồng hồ thương mại (Trung Quốc tăng/giảm × Mỹ tăng/giảm), các chỉ báo cung và cầu, rổ cổ phiếu Việt Nam theo từng góc
phần tư, và mục theo dõi Trung Quốc.

Ngoài ra trong khu vực này: `MAC REG` (trạng thái thị trường), `MAC SBV`, `MAC FX` (tỷ giá và ngưỡng NHNN phải bảo vệ
tỷ giá) và `MAC WORLD`.

---

<a id="sec"></a>
## Ngành (`SEC`)

### SEC BRD: Bảng ngành
![SEC BRD](../screens/sec-brd.jpg)

Từng nhóm ngành kèm quan điểm và mức độ bằng chứng đứng sau, các ngành theo góc phần tư thương mại, vị trí của từng
nhóm về định giá và lợi nhuận, và các mã trong nhóm. Mỗi ngành mở được thành hồ sơ: `SEC BANK DES`, `CTX`, `CYC`,
`RISK`, `LOG`.

---

<a id="port"></a>
## Danh mục (`PORT`)

### PORT BOOK: Danh mục
NAV, lợi nhuận so với VNINDEX, tỷ lệ đã đầu tư và tiền mặt; các vị thế kèm giá vốn, lãi/lỗ, tỷ trọng và ngưỡng xem lại;
cơ cấu mục tiêu; thương vụ xếp theo giá trị; nhật ký quyết định; phễu ý tưởng; kiểm tra ngân sách rủi ro; phân bổ theo
playbook.

### PORT RISK: Rủi ro
Sổ rủi ro, ngân sách rủi ro (beta ròng so với dải tỷ trọng cổ phiếu mục tiêu, VaR và ES), mức cảnh báo rủi ro, hành
động khuyến nghị cho giai đoạn hiện tại, danh mục sẽ chịu ảnh hưởng thế nào trong từng kiểu sập thị trường, và các kiểm
tra sức khoẻ.

### PORT DEC: Quyết định
Mỗi quyết định là một tập phương án có định giá. Phương án nào cũng được mô phỏng trên toàn bộ danh mục, với điểm vững
chắc, điểm cơ sở và điểm khi căng thẳng. Phần hồ sơ cho thấy phương án đã chọn so với phương án tốt nhất của mô hình,
những lần desk làm khác mô hình và cái giá của chúng, mức hối tiếc và bài học.

### PORT SCORE: Bảng điểm
Desk so với các chuẩn so sánh (một quỹ chỉ số thụ động, 60/40 chỉ số và tiền gửi, và danh mục mô hình chạy theo quy
tắc), các cột mốc cho 2027 và 2028, độ chuẩn của xác suất (điểm Brier, tỷ lệ đúng) và mọi nhận định đang chờ chấm điểm.

Ngoài ra: `PORT DEALS`, `PORT PB` (playbook), `PORT TSY` (ngân quỹ) và `PORT FUT` (các sổ phái sinh).

---

<a id="res"></a>
## Nghiên cứu (`RES`)

### RES PIPE: Pipeline
![RES PIPE](../screens/res-pipe.jpg)

Bảng theo dõi sự kiện → nhận định → giả thuyết → phân tích → thương vụ → đã mua → theo dõi, kèm tỷ lệ chuyển tiếp qua
từng bước và theo từng nguồn ý tưởng. Bấm vào một thẻ để xem toàn bộ chuỗi bằng chứng của nó.

### RES THS: Luận điểm
Mọi luận điểm đầu tư xếp theo EV, phần vượt so với giữ tiền mặt, xác suất lỗ, vùng mua và ngày xem lại, kèm danh sách
những gì một luận điểm bắt buộc phải có.

Ngoài ra: `RES STUDY`, `RES HYP`, `RES FACT`, `RES CASE` (hồ sơ lập luận thương vụ, blue team và red team), `RES PB` và
`RES INBOX`.

---

<a id="news"></a>
## Tin tức (`NEWS`)

### NEWS TOP: Luồng tin
![NEWS TOP](../screens/news-top.jpg)

Một luồng tin đã lọc trùng, gồm công bố thông tin và tin chính (công bố trên HOSE, công bố của doanh nghiệp, báo chí),
lọc được theo loại, cấp độ và nguồn, kèm các chủ đề đang nổi.

### NEWS FIL: Công bố thông tin theo mức độ quan trọng
![NEWS FIL](../screens/news-fil.jpg)

Công bố thông tin được xếp theo mức quan trọng với danh mục: cấp độ (đang nắm, có luận điểm, danh sách theo dõi, toàn
thị trường), mức nghiêm trọng của loại tin (ý kiến kiểm toán, pha loãng, người nội bộ bán ra…), độ mới, và desk có
đang chờ tin đó hay không. Cách chấm điểm được hiển thị ngay trên màn hình.

Ngoài ra: `NEWS MY` (mã của tôi và cảnh báo), `NEWS CO`, `NEWS MACRO`, `NEWS THEME`.

---

<a id="cal"></a>
## Lịch (`CAL`)

### CAL WEEK và CAL POL
![CAL WEEK](../screens/cal-week.jpg)
![CAL POL](../screens/cal-pol.jpg)

- **CAL WEEK:** những gì sắp diễn ra, lịch theo tháng, và mục theo dõi chính sách.
- **CAL POL:** sổ theo dõi chính sách kèm các giai đoạn, và chiều hướng chính sách trong từng lĩnh vực (đang chuyển
  sang hỗ trợ hay thắt chặt).

Ngoài ra: `CAL EARN` (mùa báo cáo và hạn nộp theo quy định), `CAL IDX` (kỳ cơ cấu chỉ số và dòng tiền ETF), `CAL EXP`
(ngày đáo hạn phái sinh và các khoản đến hạn).

---

<a id="ask"></a>
## Hỏi: trợ lý phân tích AI

![ASK dựng màn hình dòng tiền](../screens/ask-flow.jpg)
![ASK so sánh MBB và CTG](../screens/ask-banks.jpg)
![ASK giải thích thương vụ GMD](../screens/ask-deal.jpg)

- Hỏi về danh mục, một thương vụ, một doanh nghiệp, quan điểm tổng thể, vĩ mô hay tin tức, bằng **tiếng Việt hoặc
  tiếng Anh**.
- Câu trả lời dùng chính các nguồn chỉ-đọc của terminal và hiện **widget trực tiếp** ngay trong câu trả lời.
- Câu trả lời nào cũng tách riêng dữ kiện, quan điểm của desk và nhận định của trợ lý, kèm những điểm còn cần kiểm
  chứng.
- Các cuộc trò chuyện được lưu ở thanh bên; mở lại là tiếp tục từ chỗ đang dở.
- Chạy bằng một trong hai: CLI **Claude Code** trên máy với tài khoản của bạn, hoặc **Anthropic API**. Bộ công cụ này
  cũng có sẵn dưới dạng **MCP server**.

<a id="rpt"></a>
## Báo cáo (`RPT`)

![RPT WDG](../screens/rpt-wdg.jpg)

- **RPT BOOK:** lưu bất kỳ nhóm widget và ghi chú nào thành báo cáo. Mở báo cáo ra là số liệu tự lấy lại từ desk, và
  in được ra PDF.
- **RPT WDG:** danh mục widget: mọi widget, hiển thị gì, tham số nào, lệnh nào cấp dữ liệu và nằm ở màn hình nào.

<a id="shell"></a>
## Khung giao diện

- **Dòng lệnh:** `khu vực · mã hoặc nhóm · chức năng` rồi Enter, ví dụ `EQ FPT DES`, `SEC BANK DES`, `HPG FA`. Gõ không
  dấu cũng được.
- **Phím tắt:** `⌘K` mở mọi chức năng (kèm các màn hình mở gần đây), `[` / `]` chuyển qua lại giữa các chức năng,
  `Alt+1…8` nhảy giữa các khu vực, `A` mở cảnh báo, `/` đưa con trỏ về dòng lệnh.
- **Thanh trạng thái:** cho biết những lệnh nào đang cấp dữ liệu cho màn hình hiện tại và có bao nhiêu cảnh báo đang mở.
- **Không phải chờ:** kết quả đã lưu hiện ra ngay, bản mới được tải ngầm phía sau.
- **An toàn:** chỉ đọc, chỉ chạy trên máy bạn (`127.0.0.1`), không có chức năng đặt lệnh ở bất kỳ đâu.
- **Chưa có desk:** khi phía sau chưa có gì, terminal hiện màn hình thiết lập (kết nối desk, dựng desk bằng Claude
  Code, hoặc nhờ vận hành giúp) thay vì 66 màn hình trống. Xem [INSTALL.md](INSTALL.md).
