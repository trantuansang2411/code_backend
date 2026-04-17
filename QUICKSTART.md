# 🚀 Hướng dẫn Khởi Chạy Nhanh (Quick Start)

## Cách 1: Chạy Local với Docker Database

### Bước 1: Khởi động PostgreSQL với Docker
```bash
docker run --name crypto_dw_db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=your_password \
  -e POSTGRES_DB=crypto_dw \
  -p 5432:5432 \
  -d \
  postgres:16
```

### Bước 2: Cài dependencies
```bash
npm install
```

### Bước 3: Cấu hình .env
```bash
# Sao chép file mẫu
cp .env.example .env

# Chỉnh sửa với thông tin PostgreSQL
# DATABASE_URL="postgresql://postgres:your_password@localhost:5432/crypto_dw"
```

### Bước 4: Chạy migrations (tạo schema)
```bash
# Tạo schema trong database từ prisma/schema.prisma
npx prisma migrate deploy

# Hoặc nếu muốn reset DB (delete all, tạo lại)
npx prisma migrate reset
```

### Bước 5: (Tùy chọn) Mở Prisma Studio
```bash
npm run prisma:studio

# Studio chạy trên http://localhost:5555
```

### Bước 6: Chạy server
```bash
npm run dev
```

Server sẽ chạy trên: **http://localhost:3000**

---

## Cách 2: Chạy toàn bộ với Docker Compose (Recommended)

### Bước 1: Chỉnh sửa docker-compose.yml (tùy chọn)
```yaml
# Thay đổi password trong environment:
POSTGRES_PASSWORD: your_password
DB_PASSWORD: your_password
```

### Bước 2: Khởi động
```bash
docker-compose up -d
```

Các service sẽ chạy:
- PostgreSQL: `localhost:5432`
- Backend API: `localhost:3000`

### Bước 3: Kiểm tra trạng thái
```bash
docker-compose ps
docker-compose logs -f backend
```

### Dừng services
```bash
docker-compose down
```

---

## 🧪 Test API

### 1. Health Check
```bash
curl http://localhost:3000/api/ticker/health
```

### 2. Lấy danh sách symbol
```bash
curl http://localhost:3000/api/ticker/symbols
```

### 3. Lấy danh sách interval
```bash
curl http://localhost:3000/api/ticker/intervals
```

### 4. Lấy dữ liệu (Basic)
```bash
curl "http://localhost:3000/api/ticker/data?symbol_code=BTCUSDT&interval_code=1h&page=1&limit=50"
```

### 5. Lấy dữ liệu (Advanced - with date range)
```bash
curl "http://localhost:3000/api/ticker/data/advanced?symbol_code=BTCUSDT&interval_code=1d&start_time=2026-04-01T00:00:00Z&end_time=2026-04-16T23:59:59Z&page=1&limit=100"
```

---

## 📊 Thêm dữ liệu test

```sql
-- Thêm symbol
INSERT INTO dim_symbols (symbol_code, base_asset, quote_asset)
VALUES ('BTCUSDT', 'BTC', 'USDT');

-- Thêm kline data
INSERT INTO fact_klines (
  symbol_id, interval_code, open_time, close_time,
  open_price, high_price, low_price, close_price, volume_base
)
VALUES (
  1, '1h', NOW() - INTERVAL '1 hour', NOW(),
  54000.00, 55000.00, 53500.00, 54321.12, 1234.567
);

-- Thêm ticker 24h snapshot
INSERT INTO fact_ticker_24h_snapshots (
  symbol_id, snapshot_time, price_change, price_change_percent,
  last_price, high_price, low_price, volume_base_24h, volume_quote_24h, trade_count
)
VALUES (
  1, NOW(), 1234.56, 2.34, 54321.12, 55000.00, 53500.00,
  1234.567, 67890123.45, 1000000
);

-- Thêm raw trades
INSERT INTO fact_raw_trades (
  symbol_id, trade_id, trade_time, price, qty_base, quote_qty, is_buyer_maker, is_best_match
)
VALUES (
  1, 123456789, NOW(), 54321.12, 0.5, 27160.56, FALSE, TRUE
);
```

---

## 🔧 Env Variables

```env
# Database
DB_HOST=localhost          # PostgreSQL host
DB_PORT=5432              # PostgreSQL port
DB_USER=postgres          # PostgreSQL user
DB_PASSWORD=your_password # PostgreSQL password
DB_NAME=crypto_dw         # Database name

# Server
PORT=3000                 # API port
NODE_ENV=development      # development | production

# Logging
LOG_LEVEL=info           # info | debug | error | warn
```

---

## 📚 Cấu trúc API

**Base URL:** `http://localhost:3000/api/ticker`

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/health` | Kiểm tra server |
| GET | `/symbols` | Danh sách symbol |
| GET | `/intervals` | Danh sách interval |
| GET | `/:symbol_code/intervals` | Interval cho symbol |
| GET | `/data` | Lấy dữ liệu (basic) |
| GET | `/data/advanced` | Lấy dữ liệu (with date range) |

---

## ⚠️ Troubleshooting

### Port 5432 already in use
```bash
# Liệt kê processes sử dụng port 5432
netstat -ano | findstr :5432

# Kill process (Windows)
taskkill /PID <PID> /F
```

### Database connection error
```bash
# Kiểm tra PostgreSQL đang chạy
docker ps | grep postgres

# Hoặc test connection
psql -h localhost -U postgres -d crypto_dw -c "SELECT 1"
```

### Node dependencies error
```bash
# Xóa node_modules và reinstall
rm -r node_modules package-lock.json
npm install
```

---

## 📝 Ghi chú

- Interval hợp lệ: `1m, 5m, 15m, 30m, 1h, 4h, 1d`
- Max limit per request: 1000
- Default limit: 50
- Tất cả timestamps sử dụng ISO 8601 format
