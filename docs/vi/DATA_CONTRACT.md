# Hợp đồng dữ liệu

Terminal chỉ hiển thị dữ liệu của một **desk**; bản thân nó không tính gì cả. Trang này liệt kê những gì một desk cần
cung cấp. Dựng một desk đáp ứng các yêu cầu dưới đây (tự viết, hoặc nhờ Claude Code: xem [INSTALL.md](INSTALL.md)) là
mọi màn hình sẽ có số liệu.

## 1. Một lệnh, nhiều nguồn

Desk là một thư mục chứa đúng một file thực thi: `invest`. Server tìm nó như sau:

| Thiết lập | Mặc định | Ý nghĩa |
|---|---|---|
| `DESK_ROOT` | `~/Documents/vn30f-desk` | Thư mục của desk; các lệnh được chạy trong thư mục này. |
| `INVEST_BIN` | `$DESK_ROOT/.venv/bin/invest` | File thực thi. Viết bằng ngôn ngữ nào cũng được, miễn chạy đúng như mô tả dưới đây. |

Mỗi **nguồn dữ liệu** là một lần gọi `invest` và nhận về JSON:

```bash
invest --json book                  # → danh mục
invest --json company --sym FPT     # → hồ sơ và số liệu của một doanh nghiệp
invest --json channels where        # → tiền đang chảy về đâu
```

Quy tắc:
- **In ra đúng một giá trị JSON trên stdout** và thoát với mã 0. Có một dòng chữ trước JSON cũng không sao; server lấy
  ký tự `{` hoặc `[` đầu tiên làm điểm bắt đầu.
- **Lỗi thì thoát với mã khác 0** và ghi lý do ra stderr. Widget sẽ hiện đúng lý do đó.
- **Chỉ đọc.** Khi phục vụ terminal, nguồn dữ liệu không bao giờ được ghi, đặt lệnh, ghi nhận hay tải dữ liệu từ web.
  Ngay lúc khởi động, server từ chối mọi lệnh khai báo có chứa từ khoá ghi, và file YAML của mỗi nguồn có ghi chú nó đã
  được kiểm tra thế nào.
- **Chậm cũng được.** Kết quả được lưu theo từng nguồn (`ttl`); kết quả cũ được trả ngay trong lúc bản mới đang chạy.
  Mỗi lệnh được chạy tối đa 300 giây.

## 2. Các nguồn dữ liệu

Mọi nguồn được khai báo trong [`server/sources/*.yml`](../../server/sources), mỗi khu vực một file:

```yaml
area: liq
sources:
  liq.where: {args: channels where, ttl: 1800, timeout: 180}
  eq.fa.cashflow: {args: cashflow --sym {symbol}, params: {symbol: symbol}}
```

Tham số có kiểu (`symbol`, `int`, `id`, hoặc một danh sách giá trị cho phép) và được kiểm tra trước khi chạy.

**[docs/schema/_index.json](../schema/_index.json)** (tiếng Anh) liệt kê đủ 81 nguồn: tên, khu vực, lệnh chính xác,
tham số và file schema. **`docs/schema/<source>.json`** là JSON Schema cho đầu ra của từng nguồn, chỉ gồm tên trường và
kiểu dữ liệu. Schema được suy ra từ đầu ra thực tế; những object có khoá là dữ liệu (mã cổ phiếu, ngày, quý, ID) đều
được gộp thành `additionalProperties`, nên schema không chứa giá trị nào. Tạo lại bằng
`cd server && uv run python scripts/schema.py`.

| Khu vực | Số nguồn | Ví dụ |
|---|---|---|
| core | 7 | `book`, `rank`, `deals`, `gauge` (mức cảnh báo rủi ro), `calendar`, `health`, `agenda` |
| port | 14 | ngân sách rủi ro, VaR, quyết định, playbook, ngân quỹ, phái sinh, bảng điểm |
| liq | 12 | bản đồ dòng tiền, các kênh tài sản, thanh khoản hệ thống, khối ngoại, cơ cấu tín dụng, cổ đông |
| eq1 / eq2 | 16 | doanh nghiệp, tài chính, dòng tiền, định giá, công bố thông tin, cổ đông, quan hệ, chuỗi cung ứng, thẻ rủi ro |
| mkt | 8 | tổng quan thị trường, bộ lọc, ngành, độ rộng thị trường, phái sinh |
| res | 8 | pipeline, luận điểm, nghiên cứu, giả thuyết, dữ kiện, hồ sơ lập luận thương vụ, hộp việc |
| mac | 6 | quan điểm tổng thể, trạng thái thị trường, bàn cờ chính sách, thương mại thế giới, kế hoạch tháng |
| cal | 5 | sự kiện, sổ theo dõi chính sách, các mốc ngân quỹ |
| news | 4 | danh sách, xếp hạng, danh mục nguồn đăng ký và chi tiết công bố thông tin |
| sec | 1 | bảng ngành |

**Bắt đầu nhỏ.** Các widget độc lập với nhau: một desk chỉ cần trả về `book`, `rank`, `deals`, `gauge` và `calendar` là
đã đủ cho các màn hình danh mục; widget nào chưa có nguồn sẽ báo "chưa có dữ liệu".

## 3. Các file server đọc trực tiếp

Một số tính năng đọc thẳng thư mục của desk thay vì chạy lệnh:

| Tính năng | Đường dẫn trong `DESK_ROOT` | Định dạng |
|---|---|---|
| Biểu đồ giá và bảng thị trường | `state/equity/cache/prices/<SYM>.parquet` | Dữ liệu ngày: `date`, `open`, `high`, `low`, `close`, `volume` |
| Chuỗi số liệu thế giới và vĩ mô trên một số biểu đồ | `state/equity/cache/macro/<NAME>.parquet` | Chỉ mục ngày và một cột `close` hoặc `value` |
| Ghi chú, hồ sơ, kho tri thức | `knowledge/**/*.md` | Markdown kiểu Obsidian (các liên kết `[[links]]` được nối theo) |
| Danh sách mã cho dòng lệnh | `web/public/fixtures/tickers.json` (trong repo này) | `[{"s": "FPT", "b": "HSX", "n": "name"}]` |

## 4. Những điều terminal không bao giờ làm

- Không đặt lệnh: không có chức năng, nút bấm hay công cụ AI nào để đặt lệnh.
- Không tự tính con số nào mà widget hiển thị: chỉ sắp xếp và định dạng.
- Không gửi dữ liệu của desk ra khỏi máy, trừ khi gửi cho công cụ AI bạn chọn để chạy Ask.
