<p align="right"><b>🇻🇳 Tiếng Việt</b> · <a href="../CATALOG.md">🇬🇧 English</a></p>

# Danh mục đầy đủ của desk

Mọi thứ desk dùng hằng ngày: 80 lệnh `invest`, 25 skill của Claude Code và 5 agent. Xem phần giới thiệu ở
[desk/README.md](../../desk/README.md).

Quy tắc chung cho cả ba nhóm: **thư viện tính số, Claude phán đoán.** Mọi con số (giá, EV, khối lượng, thống kê) đều
đến từ một lệnh `invest` đã kiểm thử, và mọi lệnh giả lập đều phải qua cổng kiểm soát.

## 1. Lệnh `invest`

Cột "lệnh con" liệt kê các thao tác của mỗi lệnh. Lệnh in kết quả bằng tiếng Anh; thêm `--json` để lấy dữ liệu thô.

### Thị trường và vĩ mô

| Lệnh | Làm gì | Lệnh con |
|---|---|---|
| `market` | Toàn cảnh thị trường: chỉ số, độ rộng, trạng thái, nhóm dẫn dắt | |
| `regimes` | Chu kỳ lãi suất VN và Mỹ, xu hướng VNINDEX, tỷ giá; ngành nào dẫn hay tụt trong từng chu kỳ | `now` `study` |
| `house` | Quan điểm tổng thể: sáu trụ, ba khung thời gian, kịch bản kèm xác suất và hành động | `show` `study` |
| `monthly` | Kế hoạch tháng: ma trận 24 nhân tố từ 2007, tỷ trọng cổ phiếu, ngành ưu tiên, các tháng tương tự trong lịch sử | `build` `show` `grade` `study` `headlines` `topdown` |
| `world` | Bàn cờ thương mại thế giới: nguồn cung Trung Quốc, nhu cầu Mỹ, đồng hồ thương mại | `board` `study` |
| `policy` | Bàn cờ NHNN (bước đi tiếp theo theo mục tiêu đã công bố) và sổ theo dõi chính sách | `board` `register` `list` `show` `add` `stage` `next` `verdict` `grade` `note` `shift` `dates` `vault` `study` |
| `sbv` | Chỉ số điều kiện tiền tệ của NHNN qua mọi kênh | `show` `study` `record` |
| `cycles` | Chu kỳ dài: thị trường VN và kế hoạch 5 năm | |
| `views` | Kiểm định các quan điểm của người vận hành (doanh nghiệp đầu tàu, đám đông, hàng hoá, thanh khoản, chính sách) | `champions` `crowd` `commodity` `liquidity` `policy` |
| `oil` | Chuỗi dầu mỏ: dầu → biên lợi nhuận → CPI → NHNN, Fed → VNINDEX, đã đo | `board` `study` `record` `grade` |
| `commodity` | 15 loại hàng hoá → CPI, lãi suất, tỷ giá, VNINDEX, ngành | `board` `study` `show` `record` |
| `enso` | ENSO và cổ phiếu điện (nhiệt điện trừ thuỷ điện), nghiên cứu đăng ký trước | `show` `study` `fetch` |
| `transition` | Chuyển dịch cấu trúc 20 năm (AI trước): cột mốc, chỉ báo, kịch bản, chuỗi giá trị | `board` `mark` `add` `record` `fetch` |
| `credit` | Khoảng cách tín dụng: tăng trưởng tín dụng trừ GDP danh nghĩa | `show` `study` `record` `grade` |
| `creditmix` | Ngân hàng cho vay ngành nào, đọc từ thuyết minh BCTC (có OCR); nợ tốt và nợ xấu của doanh nghiệp | `show` `build` `bank` `corp` |

### Dòng tiền và thanh khoản

| Lệnh | Làm gì | Lệnh con |
|---|---|---|
| `liquidity` | Bản đồ dòng tiền năm tầng từ thế giới đến cổ phiếu VN; khối ngoại; thanh khoản hệ thống | `map` `show` `foreign` `system` |
| `channels` | Các kênh của người gửi tiết kiệm (tiền gửi, vàng, USD, trái phiếu, cổ phiếu): tiền đang chảy về đâu | `board` `where` `history` `study` `record` `grade` `add` `list` |
| `crowd` | Đám đông đang vào hay đang rời một cổ phiếu, và điều đó có ý nghĩa gì | `study` `show` `market` |
| `flowstory` | Câu chuyện dòng tiền: thị trường đang tin câu chuyện nào, và sẽ chọn cổ phiếu nào | `market` `check` `stage` `show` `tell` `status` `cycles` `study` `list` |
| `layers` | Chọn ngành hay chọn cổ phiếu: tách lợi nhuận theo tỷ trọng, ngành, cổ phiếu | `attrib` `study` `record` `grade` `list` |

### Doanh nghiệp

| Lệnh | Làm gì | Lệnh con |
|---|---|---|
| `stock` | Một cổ phiếu từ trên xuống: kế hoạch, ngành, câu chuyện, cơ hội, rủi ro, cổ đông, thương vụ, danh sách còn thiếu | |
| `company` | Báo cáo tài chính, chỉ số, định giá so với chính lịch sử 5 năm | |
| `compare` | So sánh nhiều mã cạnh nhau | |
| `screen` | Lọc cổ phiếu theo nhân tố, theo ngành hay ngành con | |
| `history` | Tần suất lịch sử: chuyện này đã xảy ra bao nhiêu lần, sau đó giá đi thế nào | |
| `implied` | Giá hiện tại đang hàm ý lợi nhuận tăng bao nhiêu mỗi năm | |
| `cashflow` | Dự phóng dòng tiền 12 tháng | |
| `spread` | Biên lợi nhuận = giá đầu ra − đầu vào; ước tính quý trước khi báo cáo ra | `board` `show` `study` `record` `grade` `clock` |
| `chain` | Thẻ chuỗi cung ứng của từng doanh nghiệp; tín hiệu nào vừa bật | `watch` `done` |
| `links` | Bản đồ quan hệ (sở hữu, tập đoàn, người chung, cổ đông chung) và mức lan truyền đã đo | `build` `show` `graph` `study` `scan` `vault` `cascade` |
| `holders` | Ai đang nắm cổ phiếu (quỹ, ETF, tự doanh), danh mục của từng quỹ, kịch bản quỹ rút tiền | `build` `who` `fund` `funds` `etf` `stress` `book` `study` `vault` |
| `disclosures` | Theo dõi công bố thông tin: quét, xếp hạng, tải và OCR tài liệu, bộ soi dấu hiệu xào nấu số liệu | `poll` `list` `rank` `show` `digest` `deep` `done` `registry` |
| `news` | Tin tức theo mã hoặc toàn thị trường | |
| `sector` | Hồ sơ ngành: quan điểm, bối cảnh, định giá, chuỗi cung ứng, rủi ro, chất xúc tác | `board` `show` `build` `tasks` |
| `coverage` | Bao nhiêu mã thanh khoản đã có kết luận; hàng đợi nghiên cứu lượt đầu | |
| `scout` | Dò cổ phiếu hằng tuần theo hai làn (thanh khoản lớn và chất lượng tốt nhưng ít người để ý) | `show` `record` `grade` |
| `corp` | Ghi nhận cổ tức tiền mặt và cổ phiếu | `cash` `stock` |

### Thương vụ

| Lệnh | Làm gì | Lệnh con |
|---|---|---|
| `thesis` | Luận điểm đầu tư: thêm, định giá lại, hồ sơ lập luận blue team và red team, đóng và chấm điểm | `add` `list` `show` `amend` `eval` `case` `review-case` `close` |
| `ev` | Giá trị kỳ vọng sau chi phí từ một bộ kịch bản | |
| `deals` | Theo dõi thương vụ: cảnh báo, thẻ, động lực, cột mốc, trang HTML | `watch` `card` `driver` `page` `milestone` `mark` `milestones` |
| `pipeline` | Pipeline từ sự kiện đến thương vụ, và đánh giá chính pipeline | `add` `advance` `board` `review` |
| `idea` | Sổ ý tưởng | `add` `update` `list` |
| `rank` | Xếp hạng các thương vụ và cổ phiếu đang nắm theo EV | |
| `playbook` | Các loại thương vụ desk săn: trạng thái, quét, bảng điểm, mức trần | `list` `show` `scan` `board` `exposure` `notes` |
| `dealhist` | Thương vụ trong lịch sử VN và các "trò chơi" lặp lại (chạy cổ tức, cơ cấu chỉ số, cổ phiếu thưởng) | `deals` `games` `corporate` `calendar` `watch` |
| `entry` | Phòng thí nghiệm vào lệnh: mua ngay hay chia lần, đặt giá thấp hay chờ đảo chiều | `show` `study` |
| `event` | Quy trình sự kiện và thiên nga đen: phát hiện, dữ kiện, giá, kiểm tra sức chịu đựng, quyết định | `scan` `open` `update` `assess` `plan` `list` `close` `drill` `hedge` |
| `calendar` | Các chất xúc tác sắp tới: báo cáo, cơ cấu chỉ số, FOMC, đáo hạn, ngày nghỉ | |
| `methods` | So sánh các phương pháp chọn cổ phiếu trên lịch sử | |

### Quyết định và lệnh

| Lệnh | Làm gì | Lệnh con |
|---|---|---|
| `choice` | Mỗi quyết định là một tập phương án có định giá (giữ tiền, mua, chờ, chốt, đổi mã), chọn phương án tốt nhất trong cả kịch bản xấu | `build` `record` `review` `show` |
| `decide` | Ghi lại một quyết định kèm EV và xác suất | |
| `gate` | Hỏi cổng kiểm soát xem một lệnh có được phép không, không đặt lệnh | `buy` `sell` `cancel` |
| `order` | Đặt lệnh giả lập qua cổng kiểm soát | `buy` `sell` `cancel` |
| `fut` | Hợp đồng tương lai VN30 như một công cụ: kế hoạch theo playbook, cổng riêng, lệnh | `buy` `sell` |
| `alloc` | Phân bổ tiền mặt, cổ phiếu, margin, phòng hộ; tái cân bằng | `plan` `rebalance` `margin` `study` `show` `crash` |
| `treasury` | Tiền nhàn rỗi và bậc thang tiền gửi | `plan` `request` `place` `redeem` `list` `study` `record` `grade` |
| `fund` | Lớp quỹ: chứng chỉ quỹ, nạp và rút (chỉ người vận hành) | `status` `deposit` `withdraw` `release` `payout` `plan` |
| `style` | Phong cách đầu tư: chịu đựng sụt giảm, vòng đời một vị thế | `all` `roundtrip` `tolerance` |
| `model` | Danh mục mô hình chạy theo quy tắc để so sánh | |

### Rủi ro

| Lệnh | Làm gì | Lệnh con |
|---|---|---|
| `risk` | Sổ rủi ro, ngân sách rủi ro, VaR, nhân tố, đồng hồ báo động, chuỗi rủi ro, radar, rủi ro cấu trúc, thẻ rủi ro cổ phiếu, rủi ro đã vào giá, bảng cơ hội | `board` `price` `review` `budget` `var` `backtest` `attrib` `factors` `record` `opportunity` `gauge` `chains` `radar` `structural` `stocks` `priced` |
| `tails` | Phòng thí nghiệm rủi ro đuôi: mọi đợt giảm 10%+ từ năm 2000 trên 11 thị trường, hôm nay đang ở giai đoạn nào | `board` `study` `episodes` |
| `health` | Kiểm tra sức khoẻ danh mục: cảnh báo cần trả lời bằng văn bản | |

### Học hỏi, kiểm soát và con người

| Lệnh | Làm gì | Lệnh con |
|---|---|---|
| `grade` | Chấm điểm desk so với B1, B2 và danh mục mô hình | |
| `learn` | Bộ máy học thích nghi: lợi thế ước lượng của từng playbook, kiểm định tuần tự, cảnh báo suy giảm | `board` `show` `report` `grade` `veto` `cred` |
| `improve` | Vòng tự cải tiến: phát hiện, thử nghiệm đăng ký trước, chấm điểm | `card` `findings` `audit` `propose` `start` `grade` `close` `list` |
| `control` | Kiểm soát trên hai vòng lặp: mục tiêu tuần, sức khoẻ vòng lặp | `review` `plan` `close` `list` |
| `kb` | Kho tri thức: dữ kiện, sự kiện, nhận định, giả thuyết, nghiên cứu, bài học | `add` `update` `list` `index` |
| `vault` | Cập nhật số liệu trong kho tri thức (chỉ giữa các dấu `auto`) | `build` |
| `human` | Kênh con người: yêu cầu thực địa gửi người vận hành, ghi chú của họ, chấm điểm người so với máy | `list` `add` `respond` `grade` `score` `ask` `triggers` |
| `outbox` | Hộp chờ duyệt: mọi việc cần người vận hành quyết | `add` `list` `show` `approve` `deny` `answer` `done` `withdraw` `page` |
| `inbox` | Câu hỏi và ý tưởng do `/ask` ghi lại, thành việc của bộ phận nghiên cứu | `add` `list` `done` `drop` |
| `brief` | Bản tin cho người vận hành (chỉ đọc) | |

### Vận hành hằng ngày

| Lệnh | Làm gì | Lệnh con |
|---|---|---|
| `data` | Đồng bộ dữ liệu, xây lại vũ trụ cổ phiếu, khối ngoại | `sync` `status` `broad` `flows` |
| `tick` | Chốt sổ cuối ngày: đánh giá lại, lãi margin, VaR, phái sinh | |
| `agenda` | Danh sách việc cho từng vòng lặp, xếp theo ưu tiên | |
| `status` · `book` · `report` | Trạng thái, sổ danh mục, báo cáo | |
| `loop` · `research` · `watch` | Nhật ký vòng lặp, trạng thái nghiên cứu, danh sách theo dõi | |

## 2. Skill

Mỗi skill đóng gói phương pháp của một đầu việc, gọi trong Claude Code bằng `/tên-skill`.

### Các vòng lặp

| Skill | Làm gì |
|---|---|
| `/equity-research` | Một lượt của vòng nghiên cứu: đọc thị trường, nghiên cứu doanh nghiệp thành thương vụ có định giá, tìm lợi thế, giữ kho tri thức. Không bao giờ đặt lệnh. |
| `/equity-ops` | Một lượt của vòng vận hành: dữ liệu, sức khoẻ NAV, tin tức và sự kiện, quyết định, lệnh giả lập qua cổng, đối soát, chấm điểm. |
| `/equity-control` | Lớp kiểm soát: giao mục tiêu tuần, chấm điểm hai vòng lặp mỗi ngày, điều chỉnh hướng đi. |
| `/equity-improve` | Vòng tự cải tiến: chấm sáu tầng của desk, sửa lỗi kèm bài kiểm thử, mỗi lần một thử nghiệm phương pháp. |
| `/equity-loop` · `/equity-desk` | Một chu kỳ gộp, và tài liệu tham chiếu của vòng lặp. |

### Phân tích

| Skill | Làm gì |
|---|---|
| `/stock-research` | Nghiên cứu một doanh nghiệp thành thương vụ có định giá: mô hình kinh doanh, câu chuyện của đám đông, báo cáo tài chính, dòng tiền, kịch bản, EV, vùng mua, điều kiện từ bỏ, red team. |
| `/sector` | Phân tích một ngành theo mười bước, tìm phân khúc nhỏ nơi cơ hội nằm. |
| `/macro` | Đọc chuỗi dòng tiền từ thế giới đến cổ phiếu, chỉ ra tiền đang tắc ở đâu và điều gì sẽ khơi thông. |
| `/filings` | Theo dõi công bố thông tin: xếp hạng, đọc báo cáo, quyết định có phải định giá lại không. |
| `/holders` | Quỹ, ETF, tự doanh: ai nắm gì, kịch bản rút tiền, danh mục có đang cùng một ván cược không. |
| `/tail-risk` | Rủi ro đuôi: phân loại đợt giảm, đo giải phẫu, áp lên danh mục hôm nay. |
| `/transition` | Chuyển dịch cấu trúc 5–20 năm (AI trước tiên). |
| `/monthly-plan` | Họp phân bổ cuối tháng: quan điểm thật về thị trường, kế hoạch tháng sau từ trên xuống. |
| `/portfolio-review` | Quyết định hằng tuần: tỷ trọng, xếp hạng EV, mua, giữ, chốt, đổi mã. |

### Trợ lý và nội dung

| Skill | Làm gì |
|---|---|
| `/ask` | Trợ lý phân tích của người vận hành: trả lời về danh mục, thương vụ, doanh nghiệp, vĩ mô, tin tức, kèm nguồn. Chỉ đọc. |
| `/story` | Viết kịch bản video giáo dục từ số liệu có nguồn. Không khuyến nghị mua bán. |

### Skill từ cộng đồng

Tám skill lấy từ bộ skill mã nguồn mở của tradermonty (giữ nguyên giấy phép trong `UPSTREAM_LICENSE_tradermonty.txt`):
`backtest-expert`, `data-quality-checker`, `edge-strategy-reviewer`, `market-news-analyst`, `position-sizer`,
`scenario-analyzer`, `strategy-pivot-designer`, `trade-hypothesis-ideator`.

## 3. Agent

Agent là các "đồng nghiệp" chạy độc lập, cho một góc nhìn không bị neo vào lập luận của vòng lặp chính.

| Agent | Vai trò |
|---|---|
| **red-team** | Phản biện mọi thương vụ mới như người phản biện của hội đồng đầu tư: góc nhìn khác thị trường thật ra là đồng thuận, trụ cột thiếu bằng chứng, kịch bản xấu quá nông, rủi ro đám đông. Trả về các phản biện xếp hạng và một kết luận: giữ, sửa hay bỏ. |
| **filings-analyst** | Soi sâu một doanh nghiệp từ bộ kiểm tra pháp y, báo cáo mới nhất và hồ sơ: chất lượng lợi nhuận, dấu hiệu xào nấu, kỳ vọng so với thực tế; có module riêng cho ngân hàng. |
| **analyst** | Chuyên viên phân tích cho `/ask`: đào một doanh nghiệp, thương vụ hay chủ đề, tách dữ kiện, quan điểm của desk và nhận định riêng. |
| **storyteller** | Viết kịch bản cho `/story`, chỉ dùng số liệu có trong gói dữ kiện. |
| **quant** | Kiểm định và backtest (từ thời desk phái sinh trong ngày, nay đã nghỉ). |

Cả năm agent đều chỉ đọc: không agent nào đặt lệnh hay tự viết luận điểm đầu tư.
