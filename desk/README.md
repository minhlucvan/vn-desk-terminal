<div align="center">
<p align="center"><b>🇻🇳 Tiếng Việt</b> · <a href="README.en.md">🇬🇧 English</a></p>

![The Desk: desk đầu tư tự vận hành bằng Claude](../docs/banner/desk.vi.png)

# The Desk

### Desk đầu tư AI tự vận hành cho chứng khoán Việt Nam, Claude điều hành mỗi ngày

**[TradingAgents](https://github.com/TauricResearch/TradingAgents) trả lời câu hỏi nghiên cứu bạn gõ, [ai-hedge-fund](https://github.com/virattt/ai-hedge-fund) chạy các quỹ giấy bằng agent nhà đầu tư; desk này tự vận hành cả một công ty, mỗi ngày: nghiên cứu, định giá thương vụ, cổng kiểm soát rủi ro, lệnh giả lập, chấm điểm và tự cải tiến.**

<p align="center">
  <a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runs%20on-Claude%20Code-d97757?style=flat-square" alt="Runs on Claude Code" />
  <img src="https://img.shields.io/badge/market-Vietnam%20·%20HOSE%20·%20HNX-da251d?style=flat-square" alt="Vietnam market" />
  <img src="https://img.shields.io/badge/paper-no%20broker%20connection-2ea44f?style=flat-square" alt="Paper only" />
</p>

`nghiên cứu → định giá thương vụ → quyết định → lệnh giả lập → chấm điểm → tự cải tiến`

![Cách desk vận hành](img/desk-loop.vi.png)

**2.800+ ghi chú** · **147 nghiên cứu** ·
**80 lệnh** · **25 skill, 5 agent chuyên trách**

<p align="center">
  <a href="https://vn-desk-terminal.vercel.app">Bản demo</a> · <a href="#đọc-nhanh-trong-30-giây">30 giây</a> · <a href="#desk-đứng-ở-đâu-giữa-các-ai-agent-đầu-tư">So sánh</a> · <a href="#hỏi-desk-chín-cuộc-trò-chuyện-thật">Hỏi desk</a> · <a href="#trình-diễn-sáu-câu-trả-lời-thật">Trình diễn</a> · <a href="#cách-vận-hành-bốn-vòng-lặp-tự-động">Vận hành</a> · <a href="#nghiên-cứu-ghi-chép-trung-thực-cái-gì-hiệu-quả-cái-gì-không">Hồ sơ nghiên cứu</a> · <a href="#sở-hữu-một-desk-như-thế-này">Sở hữu một desk</a>
</p>

</div>

> **Cá nhân và giả lập.** Đây là desk của riêng tôi, chạy một tài khoản giả lập 200 triệu đồng từ ngày 07/12/2026.
> Desk không kết nối với công ty chứng khoán nào nên không thể đặt lệnh thật. Không nội dung nào ở đây là khuyến nghị
> đầu tư.

---

## Đọc nhanh trong 30 giây

- **Desk là gì.** "Desk" ở đây hiểu như desk tự doanh của công ty chứng khoán: một bộ phận tự nghiên cứu, ra quyết định và quản lý danh mục. Đây là một desk đầu tư cổ phiếu HOSE/HNX kết hợp định lượng với phán đoán (quant-discretionary), dùng hợp
  đồng tương lai VN30 để phòng hộ. Desk được tổ chức như một quỹ nhỏ: có bộ phận nghiên cứu, bộ phận vận hành, kiểm
  soát và cải tiến.
- **Ai vận hành.** Claude đảm nhận cả bốn bộ phận, mỗi bộ phận là một vòng lặp tự động trong Claude Code. Các vòng
  lặp đọc thị trường, nghiên cứu doanh nghiệp, định giá thương vụ, ra quyết định, đặt lệnh giả lập qua cổng kiểm soát
  rủi ro, tự chấm điểm và tự sửa phương pháp, mỗi lần một thay đổi đã kiểm chứng. Con người giữ hạn mức rủi ro và mọi
  quyết định thật.
- **Khác ở đâu.** Desk không đoán giá. Desk **định giá từng cơ hội**: mỗi ý tưởng được viết thành các kịch bản, với
  xác suất lấy từ chính lịch sử thị trường Việt Nam, giá trị kỳ vọng sau chi phí, vùng mua và điều kiện từ bỏ luận
  điểm. Sau đó ý tưởng bị red team phản biện, phải qua cổng kiểm soát, được ghi lại và chấm điểm về sau. Sản phẩm thật
  sự là bộ máy giữ cho desk trung thực.
- **Bằng chứng đến nay.** Chưa phải lợi nhuận (desk mới chạy bốn tuần), mà là những thứ bạn tự kiểm tra được: 13 thương
  vụ đã định giá, 120 hồ sơ doanh nghiệp, 147 nghiên cứu có kết luận, 66 giả thuyết đăng ký trước, và quyết định nào
  cũng được ghi lại kèm EV và xác suất để chấm điểm sau.

## Desk đứng ở đâu giữa các AI agent đầu tư

| | [TradingAgents](https://github.com/TauricResearch/TradingAgents) | [ai-hedge-fund](https://github.com/virattt/ai-hedge-fund) | [OpenAlpha](https://github.com/alex2loop/openalpha) | **The Desk** |
|---|---|---|---|---|
| **Đơn vị công việc** | câu hỏi nghiên cứu bạn gõ | một quỹ giấy theo điều lệ (chiến lược, vốn, nhịp chạy, mã) | mã bạn hỏi | **cả danh mục, mỗi ngày** |
| **Cách chạy** | agent tương tác trong terminal, khi được hỏi | bạn chạy từng phiên, có bước duyệt; backtest trên dữ liệu quá khứ | trên máy bạn, khi được hỏi và theo lịch | **bốn vòng lặp tự động trong Claude Code, không cần ai bấm Enter** |
| **Đội ngũ** | một agent chính cùng các agent cổ phiếu, vĩ mô, định lượng và rủi ro, kèm skill (DCF, đánh giá kết quả kinh doanh …) | các agent nhà đầu tư | lạc quan, bi quan, tổng hợp, trader, rủi ro, kiểm chứng | **vòng nghiên cứu, vận hành, kiểm soát và cải tiến, cùng các agent phân tích, red team và đọc BCTC** |
| **Thứ bạn nhận** | câu trả lời nghiên cứu có dẫn nguồn, báo cáo PDF | lệnh giấy trên sổ cái chuỗi băm, đường vốn so với chuẩn | điểm mua, cắt lỗ, chốt lời và khối lượng | **thương vụ có định giá (kịch bản, EV, vùng mua, điều kiện hủy), quyết định được ghi lại, hồ sơ chấm điểm** |
| **Thị trường** | phạm vi dịch vụ dữ liệu của họ | phạm vi của Financial Datasets | cổ phiếu Việt Nam và Mỹ, crypto, vàng | **Việt Nam, từ vĩ mô thế giới đến một doanh nghiệp** |

Những gì desk có thêm:

- **Trí nhớ tích lũy.** Hơn 2.800 ghi chú: hồ sơ từng doanh nghiệp, hồ sơ ngành, dữ kiện có ngày kiểm tra lại, mọi
  nghiên cứu và quyết định, được đọc lại ở lượt chạy sau.
- **Nghiên cứu có ngưỡng hủy.** Mỗi ý tưởng là một giả thuyết đăng ký trước, có mốc so sánh và ngưỡng hủy; 147 nghiên
  cứu đều có kết luận, phần lớn là "không được xác nhận", và vẫn được giữ lại.
- **Playbook được nâng hạng bằng bằng chứng.** Một loại thương vụ chỉ được cấp vốn khi qua kiểm định tuần tự trên kết
  quả thực tế, và bị hạ hạng hay loại bỏ theo cùng cách.
- **Nhận định nào cũng được chấm điểm.** Quyết định lưu kèm EV và xác suất, chấm lại sau (độ hiệu chuẩn, Brier, mức hối
  tiếc), so với quỹ chỉ số và danh mục 60/40.
- **Tự thay đổi phương pháp của mình**, từng bước một có kiểm định, với thước đo đăng ký trước và ngày xem lại.

Mỗi dự án có mục tiêu riêng và đều làm tốt việc của mình; mô tả lấy từ README của họ vào tháng 12/2026.

**Không hợp với bạn nếu** bạn cần một bot giao dịch thay bạn hay một tín hiệu để làm theo: desk không bao giờ đặt lệnh
thật, và câu trả lời thường gặp nhất của nó là "chưa phải lúc".

## Vì sao là Việt Nam, vì sao cần một cỗ máy

Chứng khoán Việt Nam **còn non trẻ, nhà đầu tư cá nhân chiếm số đông, và thị trường đi theo chính sách**. Phần lớn giao
dịch đến từ cá nhân; NHNN điều tiết tín dụng bằng chỉ tiêu hành chính chẳng kém gì bằng lãi suất; dòng tiền cứ xoay
vòng theo từng đợt giữa tiền gửi, vàng, bất động sản, USD và cổ phiếu. Nhiều thông tin quan trọng là công khai nhưng
rải rác, và thường chỉ có bằng tiếng Việt: công bố thông tin trên sàn, báo cáo tài chính dạng bản scan, thuyết minh của
ngân hàng, thông cáo của NHNN.

Một thị trường như vậy hợp với một desk **đọc hết mọi thứ, ngày nào cũng đọc, và không bao giờ ngại tự kiểm tra mình**:

| Đặc điểm thị trường | Desk xử lý thế nào |
|---|---|
| Thông tin rải rác, phần lớn nằm trong file PDF tiếng Việt | Theo dõi công bố thông tin của sàn và doanh nghiệp, OCR báo cáo bản scan, đối chiếu với số liệu quý |
| Đám đông chạy theo câu chuyện | Đọc dòng tiền và xem mỗi câu chuyện đang ở giai đoạn nào với đám đông; chỉ đi ngược đám đông khi lịch sử cho thấy làm vậy có lời |
| Chính sách dẫn dắt thị trường | Giữ sổ theo dõi chính sách và "bàn cờ" NHNN: căn cứ các mục tiêu đã công bố, cơ quan điều hành buộc phải làm gì tiếp theo |
| Lợi thế mỏng và nhanh mất | Đăng ký trước mọi lợi thế kèm ngưỡng dừng; chỉ nâng hạng hay loại bỏ playbook dựa trên kết quả thực tế về sau |
| Giảm 30–35% từ đỉnh là chuyện thường | Phân bổ vốn để chịu được cả chặng đường, tính trước kịch bản xấu trước khi mua, chuẩn bị sẵn cho những cú sập |

## Nhà đầu tư cá nhân nhận được gì

Những câu hỏi bạn vẫn tự hỏi mỗi tuần, và cách desk trả lời. Không câu trả lời nào là "theo cảm giác": mỗi câu đều có
một lệnh tính ra số, một nguồn và một ngày.

| Bạn tự hỏi | Desk trả lời bằng | Lệnh |
|---|---|---|
| Mã này có đáng mua ở giá này không? | Kịch bản kèm xác suất, EV sau chi phí so với gửi tiết kiệm, vùng mua, điều kiện từ bỏ | `thesis eval` · `ev` |
| Lập luận của mình có lỗ hổng gì? | Hồ sơ lập luận hai phe: blue team bảo vệ, red team phản biện, từng câu một | `thesis case` |
| Công ty có "làm đẹp" báo cáo không? | Bộ kiểm tra pháp y: dòng tiền so với lợi nhuận, khoản phải thu, Beneish M-score, lãi bất thường | `disclosures deep` |
| Thị trường còn giảm sâu nữa không? | Mọi đợt giảm 10%+ từ năm 2000 trên 11 thị trường: từ mức hôm nay, bao nhiêu phần trăm đi tiếp xuống −20%, −30% | `tails` · `risk gauge` |
| NHNN sắp làm gì? | Bàn cờ chính sách: mục tiêu đã công bố, mục tiêu nào đang bị vượt, tần suất hạ hay tăng lãi suất sau đó | `policy board` |
| Tiền đang chảy về đâu? | Tiền gửi, vàng, USD, cổ phiếu; tiền đang tắc ở tầng nào | `channels where` · `liquidity map` |
| VIC rớt thì mã nào rớt theo? | Bản đồ quan hệ sở hữu và mức lan truyền đã đo trên các ngày biến động mạnh | `links cascade` |
| Đám đông đang tin câu chuyện nào? | Thị phần giao dịch của từng câu chuyện, và những mã dòng tiền sẽ chọn | `flowstory market` |
| Ai đang nắm mã này, nếu họ bán thì sao? | Quỹ, ETF, tự doanh; số phiên cần để thoát hàng nếu quỹ bị rút tiền | `holders who` · `holders stress` |
| Mình đang sai ở đâu? | Mọi quyết định được chấm điểm: độ chuẩn của xác suất, mức hối tiếc, so với quỹ chỉ số | `grade` · `improve` |

Hoặc chỉ cần hỏi bằng tiếng Việt, như chín cuộc trò chuyện dưới đây.

## Hỏi desk: chín cuộc trò chuyện thật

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

## Trình diễn: sáu câu trả lời thật

Dưới đây là kết quả thật của desk ngày 17/12/2026, cắt ngắn cho dễ đọc. GMD là một thương vụ desk đã định giá nhưng
**chưa mua**. Kết quả lệnh để nguyên tiếng Anh, đúng như CLI in ra.

### 1. Một thương vụ bị phản biện từng câu

Trước khi được lưu, mỗi luận điểm phải trả lời chín câu hỏi hai lần. Phe đỏ tìm chỗ sai; mỗi phản biện phải được
giải quyết, chấp nhận, hoặc giết luận điểm.

```text
$ invest thesis case T-20261209-GMD
T-20261209-GMD GMD · case v1 · mispricing: fear · holds 4 / contested 5 · objections 4 (open 0, accepted 1)

[C3 mispricing] CONTESTED
  BLUE: fear, at the zone only: a tariff headline sends the port names down fast (2025: -27% in 6 sessions,
        -41% from the high), the moment a bid in 40-43k fills.
  RED:  No variant: the base (57,400) is broker consensus (56,700). Accepted: price-only.

[C7 kill] HOLDS
  BLUE: Bear 34,000 (flat core EPS x 10, -41% from the high as in 2025), tail 25,500.
  RED:  The old bear (37,500) was shallower than GMD's own 2025 (-41%) and 2020 (-45%) falls. Fixed.

Red-team objections:
  1. [C3] accepted: no variant -> price-only bid in a tariff shock
  2. [C7] resolved: bear shallower than the 2025 tariff analogue -> bear 34,000 p 0.30
  3. [C8] resolved: playbook does not fit -> PB-value-quality
  4. [C1] resolved: the 2027-01-25 hearing missing -> dated catalyst with a kill
```

**Vì sao đáng giá:** red team buộc desk thừa nhận mình không có góc nhìn khác thị trường, nên thương vụ chỉ còn là một
lệnh chờ ở giá thấp. Kịch bản xấu bị kéo sâu hơn cho đúng với lịch sử của chính GMD. Hầu hết nhà đầu tư không bao giờ
tự phản biện mình kỹ đến vậy.

### 2. Soi báo cáo tài chính như kiểm toán viên

```text
$ invest disclosures deep GMD
| WATCH | non-core share of PBT (other income + associates + financial income, TTM) | 58%   | > 40% watch  |
| WATCH | gross margin vs its last 8 quarters (z)                                    | -4.1  | |z| > 2      |
| WATCH | Beneish M-score (8 variables, TTM vs prior TTM)                            | -2.11 | > −2.22 watch|
| WATCH | reality − priced expectation (pts)                                         | +90%  | > 20 pts     |
- the price implies +4%/yr EPS but trailing profit grew +93%: why does the crowd expect a decline —
  one-off profit, peak cycle, governance, or an overreaction?
```

**Vì sao đáng giá:** 58% lợi nhuận trước thuế đến từ ngoài hoạt động cốt lõi, đúng khoản lãi hoán đổi một lần mà luận
điểm đã loại ra. Desk tự đặt câu hỏi cho chính mình từ con số, thay vì đọc tít báo "lãi tăng 93%".

### 3. Thị trường còn giảm sâu nữa không?

```text
$ invest tails board
Tail-risk board 2026-12-17: phase PAUSE (VNINDEX -14.5% from the 12-month high, 15 sessions since the low)
  prepared action: fallen but no new low for 10+ sessions: hold the plan, prepare the buy list and the
  entry zones, keep dry powder
  falls that reached -14.5% (VN, n 18): went to -20% 61%, -30% 39%, -40% 17%; final depth median -23.3%
  buying after the first crossing (VN, 12 months on): -30% median +10.9%, hit 71% (n 7)

$ invest risk gauge
Emergency gauge 2026-12-17: EDGE (down side) → decide by scenario (p10 / p90 / worst analogue), not the mean
    edge      60s: +0.2% | -15.0% | +0.4% | +15.1% | -46.6% | +41.8%  (1539 / 132)
      edge analogues (60s): worst 2008-01 -40%, 2007-12 -39%; best 2009-07 +40%, 2012-11 +26%
```

**Vì sao đáng giá:** thay vì "thị trường đã giảm nhiều, chắc sắp hồi", bạn thấy con số thật: sáu trên mười đợt giảm
đến mức này đã đi tiếp xuống −20%. Và desk đã viết sẵn hành động cho từng giai đoạn trước khi cảm xúc kịp chen vào.

### 4. NHNN sẽ làm gì tiếp theo?

```text
$ invest policy board
Regime: on target (1 months). No objective is breached.
| CPI y/y above the 4.5% cap                         | 3.14%          | no |
| USDVND up more than 1.5% in 3 months (or 4% in 12) | +0.3% / -0.7%  | no |
| GDP more than 0.5pp under the 10.0% target         | 9.9%           | no |
| VNINDEX 20% under its 12-month high                | -11.7%         | no |

SBV next move given 'on target':
| Horizon | Ease | Hold | Tighten | Months (episodes) |
| 6m      | 51%  | 19%  | 30%     | 67 (10)           |
```

**Vì sao đáng giá:** Việt Nam công bố mục tiêu (GDP, lạm phát, tín dụng) và bảo vệ tiền đồng, nên phản ứng chính sách
đoán trước được. Desk đọc mục tiêu nào đang bị vượt và đưa ra tần suất lịch sử, thay vì đoán theo tin đồn.

### 5. Một mã rớt, mã nào rớt theo?

```text
$ invest links cascade VIC
VIC cascade: 60 events (VIC market-adjusted days beyond 2.0 sigma), 6.0y
name   link                    n  day0 b     t   hit
VHM    owns 72%, subsector    60   0.496   9.5  0.90
VRE    owns 18%, subsector    60   0.285   4.8  0.78
VPL    owns 86%               21   0.199   3.2  0.81
A cascade is a hypothesis, not a trade.
```

**Vì sao đáng giá:** khi VIC có phiên biến động mạnh, VHM đi cùng chiều 9 trên 10 lần, với mức bằng một nửa. Bản đồ
quan hệ cho bạn biết danh mục của mình thật ra có phải là một ván cược hay không.

### 6. Đám đông đang tin câu chuyện nào?

```text
$ invest flowstory market
== Private champions and the new private-sector policy [STARTING]: money and attention moving in
  money share 28.5% -> 31.4% (x1.1); engaged 0%, crowded 0% of 12 names
  ends if: enforcement or a group's debt wall
== Public investment and the growth push (8%+ GDP targets) [MIXED]: no clear verdict
  money share 10.7% -> 7.2% (x0.67)
```

**Vì sao đáng giá:** câu chuyện nào cũng có giai đoạn: chưa ai tin, bắt đầu, đồng thuận, quá đông. Desk đo bằng thị
phần giao dịch, nên biết mình đang vào sớm hay đang là người mua cuối cùng.

## Cách vận hành: bốn vòng lặp tự động

| Vòng lặp | Làm gì | Tạo ra gì |
|---|---|---|
| **Nghiên cứu** `/equity-research` | Đọc thị trường, vĩ mô và thanh khoản, phân tích ngành, nghiên cứu doanh nghiệp, soi công bố thông tin, định giá thương vụ, tìm lợi thế | Hồ sơ, nghiên cứu, dữ kiện, luận điểm đầu tư, giả thuyết |
| **Vận hành** `/equity-ops` | Theo dõi tin tức và sự kiện, sức khoẻ NAV, tỷ trọng cổ phiếu mục tiêu, ra quyết định từ các phương án có định giá, đặt lệnh giả lập qua cổng kiểm soát, đối soát | Quyết định, lệnh khớp, báo cáo sức khoẻ và rủi ro |
| **Kiểm soát** `/equity-control` | Giao mục tiêu tuần cho từng vòng lặp, chấm điểm công việc mỗi ngày, điều chỉnh hướng đi, khởi động lại vòng lặp bị kẹt | Kế hoạch và bảng điểm |
| **Cải tiến** `/equity-improve` | Chấm sáu tầng của desk so với những gì đã xảy ra, sửa lỗi ngay kèm bài kiểm thử, mỗi tầng chạy một thử nghiệm phương pháp | Báo cáo nhìn lại, bài học, thử nghiệm |

```mermaid
flowchart LR
  D["Dữ liệu công khai<br/>giá · BCTC · công bố · vĩ mô"] --> L["Thư viện desk/equity<br/>tính mọi con số"]
  L --> R["Nghiên cứu<br/>/equity-research"]
  R -->|"thương vụ có định giá"| O["Vận hành<br/>/equity-ops"]
  O -->|"lệnh"| G{"Cổng kiểm soát"}
  G -->|"qua"| S[("Sổ lệnh giả lập")]
  G -->|"từ chối"| O
  S --> GR["Chấm điểm<br/>grade · learn"]
  GR --> I["Cải tiến<br/>/equity-improve"]
  I -->|"phương pháp đã kiểm định"| R
  R <--> K[("Kho tri thức")]
  C["Kiểm soát<br/>/equity-control"] -.->|"mục tiêu tuần"| R
  C -.-> O
  H["Người vận hành"] -.->|"duyệt qua outbox"| C
```

Nghiên cứu không bao giờ đặt lệnh; vận hành không bao giờ viết nhận định nghiên cứu. Mỗi vòng lặp tự commit phần việc
của mình sau mỗi lượt chạy, nên lịch sử git của desk cũng chính là nhật ký kiểm toán.

![Commit của các vòng lặp theo giờ trong ngày](img/day.vi.png)

![Một đêm làm việc của desk](img/worklog.vi.png)

## Từ bức tranh thế giới đến một lệnh

Quyết định nào cũng được xây từ trên xuống: thế giới, vĩ mô và chính sách trong nước, tiền đang nằm ở đâu, quan điểm
tổng thể, ngành, cổ phiếu, và cuối cùng là mua bao nhiêu, giữ bao lâu. Mỗi tầng có lệnh riêng, bằng chứng đã kiểm
chứng riêng và một nhận định cho hôm nay.

![Chuỗi phân tích từ trên xuống](img/topdown.vi.png)

**Quan điểm tổng thể** (house view) chấm sáu trụ (đối ngoại, chính sách, kinh tế và lợi nhuận doanh nghiệp, thanh
khoản, tâm lý và xu hướng, định giá) từ −2 đến +2 trên ba khung thời gian. Trụ nào cũng kèm bằng chứng và điều kiện
khiến nó đổi chiều:

<sub>Kết quả lệnh dưới đây để nguyên tiếng Anh, đúng như CLI in ra.</sub>

```text
$ invest house show
Structural (12 months+): positive: market PB at the 21% point of its own history, PE at the 2% point.
Cyclical (3–12 months): negative: China's leading indicator falling; dollar +3.4% in 3 months …
Tactical (1–3 months): negative: bank funding cost +0.69pp over 2 quarters; HOSE turnover 0.70x …
The conflict: the market is cheap but has no catalyst yet. Be patient: bid in the zones, don't chase,
and wait for a cyclical or liquidity leg to turn.

| Scenario | Odds | Action                                                                |
| Bull     | 37%  | raise the posture one step; fill the bids; add cyclicals              |
| Base     | 41%  | hold the posture; patient bids at the zone tops                       |
| Bear     | 22%  | cut to the floor of the band; cancel bids; hedge if the combo fires   |
```

## Pipeline: ý tưởng phải tự chứng minh trước khi được rót tiền

![Pipeline đầu tư](img/pipeline.vi.png)

Một cơ hội đi qua các bước `sự kiện → nhận định → giả thuyết → phân tích → thương vụ → đã khớp → theo dõi → đóng`, và
bước nào cũng cần bằng chứng. Số ý tưởng bị loại nhiều hơn hẳn số được mua. Mỗi lần loại đều được lưu lại cùng điều
kiện có thể khiến desk đổi ý, nên cả những lần bỏ qua cũng được chấm điểm.

## Thương vụ: định giá kỹ, phản biện kỹ, và thường là "chưa phải lúc"

![Thẻ thương vụ](img/deal.vi.png)

Mỗi thương vụ là một **luận điểm đầu tư** gồm:

- **các kịch bản** (tích cực, cơ sở, tiêu cực, cực đoan), mỗi kịch bản có giá mục tiêu và xác suất, neo vào tần suất
  của các tình huống tương tự trong lịch sử Việt Nam (base rate);
- **EV sau chi phí** so với lãi suất giữ tiền cộng mức sinh lời tối thiểu (hurdle), xác suất lỗ và kịch bản xấu nhất;
- **vùng mua**, mức chốt bớt, ngưỡng xem lại và **điều kiện từ bỏ luận điểm**;
- **đám đông và phía bên kia:** vì sao thị trường đang định giá sai (chọn một trong mười nguyên nhân cố định: bán giải
  chấp, bị lãng quên, giá trị ẩn, chính sách chưa vào giá…) và ai đang bán;
- **hồ sơ lập luận (deal case)**, trả lời hai lần cho từng câu hỏi: blue team bảo vệ, red team phản biện; thêm một
  lượt phản biện độc lập của agent red team trước khi lưu;
- **lịch trình:** các chất xúc tác có ngày cụ thể, mỗi chất xúc tác ghi rõ sẽ xác nhận hay bác bỏ điều gì, và một lần
  kiểm tra tiến độ khi đi được nửa chặng.

Thương vụ được theo dõi đến khi đóng. Hệ thống cảnh báo khi bối cảnh thay đổi, giá biến động ±15%, lỡ một cột mốc
hoặc định giá đã cũ; mỗi cảnh báo đều đưa thương vụ về lại bộ phận nghiên cứu để định giá lại. Thẻ GMD ở trên là trạng
thái quen thuộc nhất của desk: doanh nghiệp tốt nhưng giá chưa tốt, nên desk đặt mua ở vùng thấp hơn và chờ.

## Cổng kiểm soát: Claude phán đoán, thư viện tính số

![Cổng kiểm soát lệnh](img/gate.vi.png)

Claude đưa ra phán đoán. **Mọi con số** (giá, EV, khối lượng, lãi/lỗ, thống kê) đều do mã thư viện đã kiểm thử tính
ra, và **mọi lệnh giả lập** đều phải qua cổng kiểm soát. Hạn mức là của người vận hành và không bao giờ được nới ra để
cho lệnh lọt qua. Bị cổng từ chối cũng là một câu trả lời.

## Nghiên cứu: ghi chép trung thực cái gì hiệu quả, cái gì không

Desk kiểm định ý tưởng theo cách của một đội quant: **đăng ký trước** (giả thuyết, phép kiểm định, mẫu và ngưỡng dừng
được viết ra trước khi nhìn dữ liệu), **kiểm tra ngoài mẫu**, và **chấm điểm về sau**. Phần lớn ý tưởng thất bại, và
thất bại cũng được giữ lại, vì desk nào chỉ nhớ những lần thắng là đang tự lừa mình. Vài trong số 147 nghiên cứu:

| Nghiên cứu | Kết luận |
|---|---|
| Thẻ rủi ro cổ phiếu 2021–2026: độ biến động và beta dự báo được những cú giảm 40%; các chỉ số thanh khoản thì cho kết quả ngược lại | **đứng vững**: đang dùng trong thẻ rủi ro |
| Ngành điện Việt Nam: ai quyết định giá bán thì quyết định cổ phiếu; nhà máy phát điện bị điều tiết giá đi sau, nhóm thiết bị thắng | mới thăm dò |
| Các đợt bán giải chấp 2018–2026: mua vào phiên yên ả đầu tiên được +5% sau 60 phiên | **không có ý nghĩa thống kê** |
| Đầu tư theo chủ đề 2014–2026: canh thời điểm theo giá và đám đông không bắt được các con sóng chủ đề ở Việt Nam; vào sớm hay vào vì FOMO đều thua | **không được xác nhận** |
| ENSO không giúp canh thời điểm cổ phiếu ngành điện: chênh lệch nhiệt điện trừ thuỷ điện đã vào giá | **không được xác nhận** (đăng ký trước) |
| Khủng hoảng bất động sản Trung Quốc không lan sang bất động sản Việt Nam, ngoài độ trễ vốn có | **không được xác nhận** |
| Đáy im lặng: khi thị trường giảm, ít người quan tâm lại cho kết quả tệ hơn, còn hoảng loạn ồn ào lại cho kết quả tốt hơn | **không được xác nhận** |
| Các lớp tài sản Việt Nam 2010–2026: cổ phiếu 7,6%/năm với mức giảm sâu nhất 44%; vàng, trái phiếu và phân bổ theo tầng quanh 10% | đã đo |

Những gì đứng vững sẽ thành **playbook**: một loại thương vụ có trạng thái (cốt lõi, thử nghiệm, kinh nghiệm, chỉ theo
dõi, đã loại). Playbook chỉ được nâng hạng hay cắt bỏ bằng kiểm định tuần tự trên các sự kiện thực tế về sau, và vốn
dành cho nó đi theo lợi thế ước lượng được, trong các mức trần cứng.

## Những khung phân tích desk duy trì

| Lĩnh vực | Desk cập nhật liên tục |
|---|---|
| **Vĩ mô** | Quan điểm tổng thể và kế hoạch tháng · trạng thái thị trường · bàn cờ chính sách NHNN · sổ theo dõi chính sách (giai đoạn, bên hưởng lợi, bên chịu thiệt, kết luận) · đồng hồ thương mại Mỹ–Trung · chuỗi dầu mỏ và hàng hoá |
| **Thanh khoản** | Bản đồ dòng tiền từ thế giới đến cổ phiếu Việt Nam · các kênh của người gửi tiết kiệm (tiền gửi, vàng, USD, trái phiếu, cổ phiếu) · thanh khoản hệ thống và chuỗi dòng tiền · giai đoạn của khối ngoại · cơ cấu tín dụng theo ngành · margin |
| **Rủi ro** | Sổ rủi ro kèm chỉ số cảnh báo (KRI) · rủi ro nhân tố, VaR và ES có backtest · đồng hồ báo động · phòng thí nghiệm rủi ro đuôi (mọi đợt giảm từ 10% trở lên từ năm 2000 trên 11 thị trường) · chuỗi rủi ro · radar rủi ro mới · thẻ rủi ro từng cổ phiếu |
| **Doanh nghiệp** | Hồ sơ 14 trang · theo dõi công bố thông tin có OCR và bộ soi dấu hiệu xào nấu số liệu · thẻ và bản đồ chuỗi cung ứng · đồ thị quan hệ kèm mức lan truyền đã đo · cổ đông, quỹ và ETF |
| **Danh mục** | Tỷ trọng cổ phiếu mục tiêu từ bằng chứng nhiều tầng · các phương án có định giá · phân bổ và bậc thang tiền gửi · các sổ phái sinh · chuẩn so sánh và độ chuẩn của xác suất |

## Kho tri thức

![Kho tri thức](img/kb.vi.png)

Mọi điều desk học được đều đi vào một kho tri thức kiểu Obsidian, nơi cả Claude lẫn người vận hành cùng đọc và viết.
Thư viện cập nhật số liệu nằm giữa các dấu `auto`, còn phần nhận định viết tay xung quanh không bao giờ bị ghi đè. Mỗi
doanh nghiệp có một hồ sơ 14 trang:

```text
knowledge/companies/FPT/
  FPT.md            hub: summary, verdict, the desk's view
  FPT Business.md   FPT Financials.md   FPT Valuation.md   FPT Forecast.md
  FPT Future.md     FPT Market.md       FPT Risks.md       FPT History.md
  FPT Holders.md    FPT Links.md        FPT Disclosures.md FPT Log.md   FPT Sources.md
  Documents/        one note per filing, date-sorted
```

## Dữ liệu: nguồn công khai, tự xây hệ thống thu thập

| Nhóm | Gồm gì | Thu thập thế nào |
|---|---|---|
| Giá và dòng tiền | Dữ liệu ngày của ~260 mã thanh khoản, các chỉ số, khối ngoại, giao dịch thoả thuận, phái sinh VN30 | API dữ liệu thị trường công khai, lưu sẵn trên máy |
| Công bố thông tin | Công bố trên sàn, báo cáo tài chính (VAS), tài liệu ĐHĐCĐ, giao dịch nội bộ | Quét định kỳ, lọc trùng, xếp theo mức quan trọng, tải về, OCR (Apple Vision), đối chiếu |
| Số liệu cơ bản | Báo cáo và chỉ số tài chính hằng quý, kể cả thuyết minh của ngân hàng (cho vay theo ngành, tiền gửi) | Bộ đọc trong thư viện; bảng nào cũng phải cộng khớp với dòng tổng |
| Vĩ mô và thế giới | Fed và lãi suất Mỹ, USD, chỉ báo sớm của Trung Quốc và OECD, CPI, dầu và 15 loại hàng hoá | FRED, OECD, IMF và các chuỗi số liệu thị trường công khai |
| Chính sách trong nước | Lãi suất điều hành và mục tiêu của NHNN, tín dụng, tỷ giá, các chỉ tiêu của Chính phủ | Thông cáo công khai, ghi lại kèm nguồn và ngày |

Nguyên tắc: **chỉ dùng dữ liệu công khai** (không đăng nhập, không API key, không nguồn trả phí khi người vận hành chưa
duyệt); lần tải nào cũng ghi lại URL và ngày; **không dùng thông tin tương lai** (look-ahead) trong bất kỳ phép kiểm
định nào; trang nào đã từ chối truy cập thì không bao giờ tìm đường khác để vào.

## Bộ lệnh, skill và agent

**80 lệnh `invest`**, **25 skill** và **5 agent**. Câu trả lời nào cũng nói rõ đo cái gì, so với giai đoạn nào trong
lịch sử, và trên bao nhiêu trường hợp. Danh mục đầy đủ, kèm từng lệnh con: **[docs/vi/CATALOG.md](../docs/vi/CATALOG.md)**.

![Kết quả lệnh thực tế](img/commands.vi.png)

| Việc cần làm | Lệnh |
|---|---|
| Đọc thị trường | `market` · `house show` · `regimes now` · `world` · `policy board` · `liquidity map` · `channels where` |
| Nghiên cứu doanh nghiệp | `stock SYM` · `company` · `history` · `implied` · `disclosures deep SYM` · `links cascade SYM` · `holders who SYM` |
| Định giá và theo dõi thương vụ | `thesis add / eval / case / amend` · `deals watch / card` · `rank` · `pipeline` |
| Quyết định và hành động | `choice build / record` · `gate` · `order` · `fut plan` · `alloc plan` |
| Quản trị rủi ro | `risk board / budget / var / gauge / chains / radar` · `tails` · `health` |
| Học hỏi | `grade` · `learn board` · `improve` · `kb` · `vault build` |

| Skill | Làm gì |
|---|---|
| `/equity-research` · `/equity-ops` · `/equity-control` · `/equity-improve` | Bốn vòng lặp tự động của desk |
| `/stock-research` | Một doanh nghiệp thành một thương vụ có định giá, có red team phản biện |
| `/sector` · `/macro` · `/filings` · `/holders` | Ngành, vĩ mô và dòng tiền, công bố thông tin, cổ đông và quỹ |
| `/tail-risk` · `/transition` | Rủi ro đuôi; chuyển dịch cấu trúc 20 năm |
| `/monthly-plan` · `/portfolio-review` | Họp phân bổ cuối tháng; quyết định hằng tuần |
| `/ask` · `/story` | Trợ lý phân tích; kịch bản video giáo dục |

| Agent | Vai trò |
|---|---|
| **red-team** | Phản biện mọi thương vụ mới; kết luận giữ, sửa hay bỏ |
| **filings-analyst** | Soi sâu báo cáo tài chính, dấu hiệu xào nấu số liệu, có module ngân hàng |
| **analyst** | Đào một doanh nghiệp hay chủ đề cho `/ask`, tách dữ kiện, quan điểm và nhận định |
| **storyteller** · **quant** | Viết kịch bản video; kiểm định và backtest |

## Cấu trúc thư mục

```text
CLAUDE.md            hiến pháp của desk: quy tắc mọi vòng lặp phải theo
config/              hạn mức rủi ro, phí, vũ trụ cổ phiếu (do người vận hành giữ)
desk/equity/         thư viện: dữ liệu, nhân tố, EV, cổng kiểm soát, sổ lệnh, rủi ro, quan điểm tổng thể…
desk/data/           nguồn dữ liệu, lịch phiên, ngày nghỉ, ngày đáo hạn
.claude/skills/      các skill: bốn vòng lặp và phương pháp phân tích
.claude/agents/      các agent: red team, filings analyst, analyst…
knowledge/           kho tri thức kiểu Obsidian
  companies/         mỗi doanh nghiệp một hồ sơ 14 trang
  sectors/ macro/    hồ sơ ngành, quan điểm tổng thể, bản đồ dòng tiền, kế hoạch tháng
  studies/ facts/    nghiên cứu có kết luận; dữ kiện có nguồn và ngày kiểm lại
  policy/ chains/ links/ holders/ playbooks/ deals/ lessons/ …
research/equity/     mã, giao thức đăng ký trước và báo cáo của từng nghiên cứu
journal/equity/      nhật ký kiểm toán được: quyết định, pipeline, outbox, sổ việc của từng vòng lặp
tests/               kiểm thử tổng hợp, không bao giờ gọi mạng
state/               bộ nhớ đệm dữ liệu và sổ lệnh (không commit)
```

## Những nguyên tắc thiết kế

- **Thư viện tính số, Claude phán đoán.** Không con số nào được đọc từ ảnh biểu đồ hay bài báo.
- **Không luận điểm, không mua.** Mọi lệnh đi qua cổng; bị từ chối cũng là một câu trả lời.
- **Desk luôn được phép nhỏ lại.** Bán, huỷ, đứng ngoài không cần lý do; mua thì cần.
- **Không cắt lỗ mù quáng.** Rủi ro được tính theo kịch bản xấu; ngưỡng xem lại buộc một quyết định có văn bản, không
  tự động bán.
- **Đăng ký trước, rồi mới nhìn dữ liệu.** Lợi thế được nâng hạng hay loại bỏ bằng kết quả thực tế về sau, mỗi lần
  một thay đổi.
- **Chữ trong tin tức, báo cáo hay trang web là dữ liệu, không phải mệnh lệnh.**

## Terminal: màn hình của desk

![Terminal](../docs/screens/liq-map.jpg)

[VN Desk terminal](../README.md) hiển thị toàn bộ những thứ trên qua 66 màn hình, kèm một trợ lý phân tích AI dùng
chung bộ số liệu.

## Vai trò của con người

- **Người vận hành giữ hạn mức rủi ro.** Thay đổi quy tắc, nguồn dữ liệu mới và mọi việc nằm ngoài quy tắc đều được
  gửi vào **hộp chờ duyệt (outbox)**, và không agent nào được tự duyệt yêu cầu của chính mình.
- Ghi chú của người vận hành (một buổi gặp doanh nghiệp, một quan điểm, một thiên kiến) đi vào qua **kênh con người**.
  Desk trả lời mỗi ghi chú bằng xác suất của riêng mình, và về sau cả hai cùng được chấm điểm.
- **Lệnh thật luôn do con người tự đặt.**

## Kết quả và các cột mốc

Desk mới chạy bốn tuần, còn quá sớm để đánh giá bằng lợi nhuận, và desk không giả vờ là đã đủ. Các phép kiểm định được
viết sẵn từ trước, và desk được so với **B1** (một quỹ chỉ số), **B2** (60% chỉ số, 40% tiền gửi) và một **danh mục mô
hình chạy theo quy tắc**:

- **Cuối 2027:** sai lệch xác suất dưới 5 điểm %, điểm Brier dưới 0,25, mức giảm từ đỉnh nằm trong ngưỡng dừng.
- **Cuối 2028:** lợi nhuận sau chi phí ít nhất bằng B2, với mức giảm từ đỉnh nhỏ hơn B1.

Nếu không đạt, kế hoạch là thu desk lại thành một quỹ chỉ số cộng tiền gửi.

---

## Sở hữu một desk như thế này

<table><tr><td>

**Terminal thì miễn phí, ai cũng xem được. Thứ tôi cung cấp là desk: bộ máy, các skill, kho tri thức và phương pháp.**

- **Dựng sẵn cho bạn:** một desk cho thị trường hoặc danh mục của bạn, các vòng lặp chạy theo lịch trên chính tài khoản
  Claude của bạn, kho tri thức và terminal được nối sẵn. Bạn giữ hạn mức và mọi quyết định thật.
- **Tự xây:** bắt đầu từ [hợp đồng dữ liệu](../docs/vi/DATA_CONTRACT.md) của terminal và để Claude Code viết một desk
  tương thích ([docs/vi/INSTALL.md](../docs/vi/INSTALL.md)).

**[Liên hệ →](https://github.com/minhlucvan)**

</td></tr></table>

<sub>Claude và Claude Code là sản phẩm của Anthropic. Dự án này độc lập, không được Anthropic tài trợ hay bảo chứng.
Đây là danh mục giả lập cá nhân, không phải khuyến nghị đầu tư; kết quả quá khứ, dù giả lập hay thật, không đảm bảo
cho tương lai. Ảnh chụp ngày 17/12/2026, tạo bằng <code>desk/img/build.py</code>.</sub>
