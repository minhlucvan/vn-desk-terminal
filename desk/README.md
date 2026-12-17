<div align="center">
<p align="center"><b>🇻🇳 Tiếng Việt</b> · <a href="README.en.md">🇬🇧 English</a></p>

![The Desk: desk đầu tư tự vận hành bằng Claude](../docs/banner/desk.vi.png)

# The Desk

### Desk đầu tư tự vận hành cho thị trường Việt Nam, Claude điều hành mỗi ngày

`nghiên cứu → định giá thương vụ → quyết định → lệnh giả lập → chấm điểm → tự cải tiến`

![Cách desk vận hành](img/desk-loop.vi.png)

**2.800+ ghi chú** · **147 nghiên cứu** ·
**80 lệnh** · **25 skill, 5 agent chuyên trách**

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

Hoặc chỉ cần hỏi bằng tiếng Việt, như bốn cuộc trò chuyện dưới đây.

## Hỏi desk: bốn cuộc trò chuyện thật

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
