# Crypto DW Backend API

Backend API cho Crypto Data Warehouse với:
- ✅ **Prisma ORM** - Type-safe database queries
- ✅ **Layered Architecture** - Repository → Service → Controller → Route
- ✅ **PostgreSQL 16** - Modern relational database
- ✅ **Express.js** - Fast & minimal web framework
- ✅ **JavaScript (ES Modules)** - No TypeScript complexity

## 📋 Yêu cầu

- Node.js 16+
- PostgreSQL 16
- Docker (tùy chọn)

## 🚀 Hướng dẫn cài đặt

### 1. Cài đặt dependencies
```bash
npm install
```

### 2. Cấu hình PostgreSQL

**Với Docker:**
```bash
docker run --name crypto_dw_db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=your_password \
  -e POSTGRES_DB=crypto_dw \
  -p 5432:5432 \
  -d \
  postgres:16
```

### 3. Cấu hình Environment

Sao chép `.env.example` thành `.env`:
```bash
cp .env.example .env
```

Cập nhật `.env` với DATABASE_URL:
```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/crypto_dw"
```

### 4. Chạy Migrations (Tạo Schema)

```bash
# Tạo database schema từ prisma/schema.prisma
npx prisma migrate deploy

# Hoặc nếu muốn reset (delete all, tạo lại)
npx prisma migrate reset
```

### 5. Chạy server

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

Server sẽ chạy trên `http://localhost:3000`

### 6. (Tùy chọn) Mở Prisma Studio

```bash
npm run prisma:studio

# GUI chạy trên http://localhost:5555
```

## 📊 Prisma Schema

Schema được định nghĩa rõ ràng trong `prisma/schema.prisma`:

```prisma
model DimSymbol {
  symbol_id   BigInt   @id @default(autoincrement())
  symbol_code String   @unique
  base_asset  String?
  quote_asset String?
  
  klines            FactKline[]
  ticker24hSnapshots FactTicker24hSnapshot[]
  rawTrades         FactRawTrade[]
}

model FactKline {
  kline_id      BigInt   @id @default(autoincrement())
  symbol_id     BigInt
  interval_code String   // 1m, 5m, 15m, 30m, 1h, 4h, 1d
  open_time     DateTime
  close_time    DateTime
  open_price    Decimal
  high_price    Decimal
  low_price     Decimal
  close_price   Decimal
  
  symbol DimSymbol @relation(fields: [symbol_id], references: [symbol_id])
}
```

Xem chi tiết: [PRISMA_GUIDE.md](PRISMA_GUIDE.md)

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api/ticker
```

### Endpoints

#### 1. **GET /health**
Kiểm tra trạng thái server
```bash
curl http://localhost:3000/api/ticker/health
```

#### 2. **GET /symbols**
Lấy danh sách symbol có sẵn
```bash
curl http://localhost:3000/api/ticker/symbols
```

Response:
```json
{
  "success": true,
  "message": "Lấy danh sách symbol thành công",
  "data": ["BTCUSDT", "ETHUSDT", "BNBUSDT"]
}
```

#### 3. **GET /intervals**
Lấy danh sách các interval hợp lệ
```bash
curl http://localhost:3000/api/ticker/intervals
```

Response:
```json
{
  "success": true,
  "message": "Lấy danh sách interval thành công",
  "data": ["1m", "5m", "15m", "30m", "1h", "4h", "1d"]
}
```

#### 4. **GET /:symbol_code/intervals**
Lấy các interval có dữ liệu cho symbol cụ thể
```bash
curl http://localhost:3000/api/ticker/BTCUSDT/intervals
```

#### 5. **GET /data**
Lấy dữ liệu ticker cơ bản

**Query Parameters:**
- `symbol_code` (required): Mã symbol (VD: BTCUSDT)
- `interval_code` (required): Khung thời gian (1m, 5m, 15m, 30m, 1h, 4h, 1d)
- `page` (optional, default: 1): Trang
- `limit` (optional, default: 50): Số bản ghi mỗi trang (max: 1000)

**Ví dụ:**
```bash
curl "http://localhost:3000/api/ticker/data?symbol_code=BTCUSDT&interval_code=1h&page=1&limit=50"
```

**Response:**
```json
{
  "success": true,
  "message": "Lấy dữ liệu thành công",
  "data": [
    {
      "symbol_code": "BTCUSDT",
      "price_change": "1234.56",
      "price_change_percent": "2.34",
      "last_price": "54321.12",
      "high_price": "55000.00",
      "low_price": "53500.00",
      "volume_base_24h": "1234.567",
      "volume_quote_24h": "67890123.45",
      "trade_count": 1000000,
      "interval_code": "1h",
      "open_time": "2026-04-16T10:00:00Z",
      "close_time": "2026-04-16T10:59:59Z",
      "open_price": "54000.00",
      "close_price": "54321.12",
      "volume_base": "1234.567",
      "trade_time": "2026-04-16T10:59:59Z",
      "price": "54321.12",
      "qty_base": "0.5",
      "is_buyer_maker": false
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 1000,
    "totalPages": 20
  }
}
```

#### 6. **GET /data/advanced**
Lấy dữ liệu với filter nâng cao (thời gian)

**Query Parameters:**
- `symbol_code` (required): Mã symbol
- `interval_code` (required): Khung thời gian (1m, 5m, 15m, 30m, 1h, 4h, 1d)
- `start_time` (optional): Thời gian bắt đầu (ISO 8601 format: 2026-04-16T00:00:00Z)
- `end_time` (optional): Thời gian kết thúc (ISO 8601 format: 2026-04-16T23:59:59Z)
- `page` (optional, default: 1): Trang
- `limit` (optional, default: 50): Số bản ghi mỗi trang (max: 1000)

**Ví dụ:**
```bash
curl "http://localhost:3000/api/ticker/data/advanced?symbol_code=BTCUSDT&interval_code=1d&start_time=2026-04-01T00:00:00Z&end_time=2026-04-16T23:59:59Z&page=1&limit=100"
```

## 🏗️ Cấu trúc dự án

```
backend/
├── src/
│   ├── config/           # Configuration files
│   │   ├── env.js        # Environment variables
│   │   └── database.js   # Database connection
│   ├── models/           # Data models
│   │   └── TickerModel.js
│   ├── repositories/     # CRUD operations
│   │   └── TickerRepository.js
│   ├── services/         # Business logic
│   │   └── TickerService.js
│   ├── controllers/      # Request handlers
│   │   └── TickerController.js
│   ├── routes/           # API route definitions
│   │   └── tickerRoutes.js
│   ├── utils/            # Utility functions
│   └── server.js         # Server entry point
├── init.sql              # Database schema
├── .env                  # Environment variables (local)
├── .env.example          # Environment variables example
├── package.json          # Dependencies
└── README.md             # This file
```

## 🔄 Data Flow

```
HTTP Request
    ↓
Route (định nghĩa endpoint)
    ↓
Controller (xử lý request)
    ↓
Service (business logic)
    ↓
Repository (CRUD operations)
    ↓
Database (PostgreSQL)
    ↓
Response (JSON)
```

## 📝 Lọc theo Interval

Hệ thống hỗ trợ 7 loại interval:
- `1m` - 1 phút
- `5m` - 5 phút
- `15m` - 15 phút
- `30m` - 30 phút
- `1h` - 1 giờ
- `4h` - 4 giờ
- `1d` - 1 ngày

## �️ Prisma Commands

```bash
# Generate Prisma Client
npm run prisma:generate

# Tạo & chạy migration (development)
npm run prisma:migrate

# Deploy migrations (production)
npx prisma migrate deploy

# Mở Prisma Studio (GUI)
npm run prisma:studio

# Reset database (delete all, create from scratch)
npx prisma migrate reset

# Xem migration history
npx prisma migrate status
```

Xem thêm: [PRISMA_GUIDE.md](PRISMA_GUIDE.md)

## 🐛 Troubleshooting

### Lỗi kết nối database
- Kiểm tra PostgreSQL có chạy không
- Kiểm tra DATABASE_URL trong `.env`
- Kiểm tra credentials

### Prisma Client not found
```bash
npm run prisma:generate
```

### Migration error
```bash
# Reset hoàn toàn
npx prisma migrate reset

# Hoặc deploy
npx prisma migrate deploy
```

### Port đã được sử dụng
- Thay đổi PORT trong `.env`

### Module not found
- Chạy `npm install` để cài đặt dependencies

## 📄 License

MIT

## 👤 Author

Crypto DW Team
