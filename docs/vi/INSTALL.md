# Cài đặt

Terminal gồm hai phần: một API viết bằng Python (`server/`) và một ứng dụng web (`web/`). Dữ liệu được lấy từ một
**desk**. Khi chưa có desk, terminal vẫn chạy bình thường và hiện màn hình thiết lập, cho biết còn thiếu gì.

![Màn hình thiết lập khi chưa kết nối desk](../screens/setup.jpg)

## 1. Cần chuẩn bị

- macOS hoặc Linux
- Python 3.12 trở lên và [uv](https://docs.astral.sh/uv/)
- Node.js 20 trở lên
- Để dùng **Ask**, cần một trong hai: CLI [Claude Code](https://claude.com/claude-code) đã đăng nhập
  (`claude auth login`), hoặc tài khoản Anthropic API (`ant auth login`, hoặc biến `ANTHROPIC_API_KEY`)

## 2. Chạy terminal

```bash
git clone <this repo> vn-desk-terminal && cd vn-desk-terminal
```
```bash
cd server && uv sync && uv run uvicorn app.main:app --host 127.0.0.1 --port 8765
```
```bash
cd web && npm install && npm run dev
```

Mở http://127.0.0.1:5181. Khi chưa có desk, bạn sẽ thấy màn hình thiết lập; riêng danh mục widget (`RPT WDG`) vẫn
dùng được.

## 3. Kết nối desk

### A. Bạn đã có desk

Chỉ cho server biết desk nằm ở đâu rồi khởi động lại:

```bash
DESK_ROOT=~/my-desk INVEST_BIN=~/my-desk/.venv/bin/invest uv run uvicorn app.main:app --host 127.0.0.1 --port 8765
```

Màn hình thiết lập tự kiểm tra lại sau mỗi 10 giây và chuyển sang giao diện chính ngay khi tìm thấy lệnh `invest`.

### B. Dựng desk bằng Claude Code

Repo đã có sẵn mọi thứ Claude cần để viết một desk tương thích: hợp đồng dữ liệu ([DATA_CONTRACT.md](DATA_CONTRACT.md)),
danh sách nguồn và lệnh ([schema/_index.json](../schema/_index.json), tiếng Anh), và JSON Schema cho đầu ra của từng
nguồn ([schema/](../schema), tiếng Anh).

1. Tạo một thư mục trống cạnh terminal và mở Claude Code trong đó:
   ```bash
   mkdir ~/my-desk && cd ~/my-desk && claude
   ```
2. Dán đoạn dưới đây (màn hình thiết lập có nút **Sao chép câu lệnh**; Claude hiểu tiếng Việt):

   ```text
   Đọc docs/DATA_CONTRACT.md và docs/schema/ trong repo vn-desk-terminal.
   Hãy xây cho tôi một desk mà terminal đọc được: một CLI Python tên `invest` trong một thư mục mới,
   sao cho `invest --json <command>` in ra JSON đúng schema của nguồn đó.
   Bắt đầu với các nguồn cốt lõi (book, rank, deals, risk gauge, calendar), dùng dữ liệu công khai
   của thị trường tôi, và chỉ dùng danh mục giả lập: không kết nối công ty chứng khoán, không có chức năng đặt lệnh.
   Viết test bằng dữ liệu giả. Xong thì cho tôi biết DESK_ROOT để khởi động terminal.
   ```
3. Nói cho Claude biết bạn đầu tư ở thị trường nào và được phép dùng những dữ liệu gì, rồi mở rộng dần từng khu vực. Vài
   bước nên làm tiếp:
   - "thêm `company --sym` và `cashflow --sym` cho các màn hình EQ";
   - "lưu giá ngày vào `state/equity/cache/prices/<SYM>.parquet` để vẽ biểu đồ";
   - "thêm bản đồ dòng tiền (`liquidity map`) từ dữ liệu công khai của ngân hàng trung ương và thị trường".
4. Khởi động terminal với `DESK_ROOT` trỏ vào thư mục mới (như mục A).

Lưu ý:
- **Con số phải do thư viện tính.** Hãy yêu cầu Claude đặt mọi phép tính trong mã thư viện có kiểm thử, còn CLI chỉ
  làm việc in kết quả. Đó là điều khiến một desk đáng tin.
- **Dữ liệu công khai, tôn trọng điều khoản.** Chỉ dùng nguồn có điều khoản cho phép mục đích của bạn, và đừng đưa dữ
  liệu tải về vào git.
- **Chỉ giả lập.** Terminal không bao giờ đặt lệnh, và desk bạn dựng cũng không nên làm vậy.

### C. Nhờ dựng và vận hành giúp

Desk trong các ảnh chụp chạy mỗi ngày bằng Claude: dữ liệu, nghiên cứu, quyết định trên danh mục giả lập, chấm điểm và
tự cải tiến, còn con người giữ hạn mức ([desk/README.md](../../desk/README.md)). Nếu bạn muốn có một desk tương tự cho
thị trường hoặc danh mục của mình, **[hãy liên hệ](https://github.com/minhlucvan)**.

## 4. Kiểm tra

```bash
curl -s 127.0.0.1:8765/api/health
```

`ok: true` là đã tìm thấy desk. Nếu thấy `"desk_found": false` hoặc `"invest_found": false` thì đường dẫn tương ứng
đang sai.

```bash
cd server && uv run pytest -q
```
```bash
cd web && npm test
```

Về mã nguồn: [DEVELOPING.md](../DEVELOPING.md) và [BUILDING_AN_AREA.md](../BUILDING_AN_AREA.md) (tiếng Anh).
Xem thêm: [Tính năng](FEATURES.md).
