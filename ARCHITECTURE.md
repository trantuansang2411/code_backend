## 📁 Cấu Trúc Backend - Layered Architecture + Prisma ORM

```
d:\backend/
│
├── 📄 Core Files
│   ├── package.json              # Dependencies (include Prisma)
│   ├── .env.example              # Environment template
│   ├── .env                       # Environment (local)
│   ├── .gitignore                # Git ignore
│   ├── init.sql                  # Original SQL schema (reference)
│   ├── Dockerfile                # Docker image
│   └── docker-compose.yml        # Docker compose
│
├── 📚 Documentation
│   ├── README.md                 # Full documentation
│   ├── QUICKSTART.md             # Quick start guide
│   ├── PRISMA_GUIDE.md           # Prisma detailed guide
│   ├── SQL_VS_PRISMA.md          # Comparison guide
│   └── ARCHITECTURE.md           # This file
│
├── 📊 Prisma
│   ├── schema.prisma             # Database schema definition
│   └── migrations/               # Database migrations
│       ├── 0_init/migration.sql  # Initial migration
│       └── migration_lock.toml   # Migration lock file
│
└── 📂 src/ (Application Code)
    │
    ├── server.js                 # Express server entry point
    │   └── Khởi tạo server, middleware, error handling
    │
    ├── config/                   # Configuration
    │   ├── env.js                # Environment variables
    │   └── database.js           # Prisma Client singleton
    │
    ├── models/                   # Data Models
    │   └── TickerModel.js        # TickerData, PaginationData
    │
    ├── repositories/             # Data Access Layer (CRUD)
    │   └── TickerRepository.js   # Prisma queries
    │       ├── getTickerData()
    │       ├── countTickerData()
    │       ├── getAvailableSymbols()
    │       ├── getAvailableIntervals()
    │       └── getTickerDataAdvanced()
    │
    ├── services/                 # Business Logic Layer
    │   └── TickerService.js      # Service methods
    │       ├── getTickerData()
    │       ├── getAvailableSymbols()
    │       ├── getValidIntervals()
    │       ├── getAvailableIntervals()
    │       └── getTickerDataWithFilters()
    │
    ├── controllers/              # Request Handler Layer
    │   └── TickerController.js   # HTTP request processing
    │       ├── getTickerData()
    │       ├── getAvailableSymbols()
    │       ├── getValidIntervals()
    │       ├── getAvailableIntervals()
    │       ├── getTickerDataAdvanced()
    │       └── health()
    │
    ├── routes/                   # API Route Definitions
    │   └── tickerRoutes.js       # Route mapping
    │       ├── GET /health
    │       ├── GET /symbols
    │       ├── GET /intervals
    │       ├── GET /:symbol_code/intervals
    │       ├── GET /data
    │       └── GET /data/advanced
    │
    └── utils/                    # Utilities (empty, for future use)
        └── (logger, validators, etc.)
```

---

## 🔄 Data Flow (Request → Response)

```
1. HTTP Request
   ↓
2. Route Layer (tickerRoutes.js)
   - Định nghĩa endpoint & method
   ↓
3. Controller Layer (TickerController.js)
   - Nhận request
   - Validate input
   - Gọi Service
   ↓
4. Service Layer (TickerService.js)
   - Xử lý business logic
   - Validation chuyên sâu
   - Gọi Repository
   ↓
5. Repository Layer (TickerRepository.js)
   - CRUD operations
   - Database queries
   - Gọi database.js
   ↓
6. Database Layer (database.js)
   - PostgreSQL connection pool
   - Execute SQL queries
   ↓
7. Database (PostgreSQL)
   - Lưu trữ dữ liệu
   ↓
8. Response (JSON)
   - Transform data thành TickerModel
   - Tạo response object
   - Return HTTP 200/400/500
```

---

## 📊 Database Schema

```sql
-- Dimension Table
dim_symbols
├── symbol_id (PK)
├── symbol_code (UNIQUE)
├── base_asset
└── quote_asset

-- Fact Tables
fact_ticker_24h_snapshots
├── ticker_snapshot_id (PK)
├── symbol_id (FK → dim_symbols)
├── snapshot_time
├── price_change, price_change_percent
├── last_price, high_price, low_price
├── volume_base_24h, volume_quote_24h
└── trade_count

fact_klines
├── kline_id (PK)
├── symbol_id (FK → dim_symbols)
├── interval_code (1m, 5m, 15m, 30m, 1h, 4h, 1d)
├── open_time, close_time
├── open_price, high_price, low_price, close_price
├── volume_base
└── num_trades

fact_raw_trades
├── raw_trade_sk (PK)
├── symbol_id (FK → dim_symbols)
├── trade_id
├── trade_time
├── price, qty_base, quote_qty
└── is_buyer_maker, is_best_match
```

---

## 🔀 Key Classes & Methods

### TickerRepository (CRUD Layer)
```javascript
- getTickerData(symbol, interval, limit, offset)
- countTickerData(symbol, interval)
- getAvailableSymbols()
- getAvailableIntervals(symbol)
- getTickerDataAdvanced(filters)
```

### TickerService (Business Logic)
```javascript
- getTickerData(symbol, interval, page, limit)
  → Validates input, calls repository, returns PaginationData
  
- getAvailableSymbols()
  → Lấy danh sách symbol từ repository
  
- getValidIntervals()
  → Trả về danh sách interval hợp lệ
  
- getAvailableIntervals(symbol)
  → Lấy các interval có dữ liệu cho symbol
  
- getTickerDataWithFilters(filters)
  → Support thêm start_time/end_time filtering
```

### TickerController (Request Handler)
```javascript
- getTickerData(req, res)
  → GET /data?symbol_code=...&interval_code=...
  
- getAvailableSymbols(req, res)
  → GET /symbols
  
- getValidIntervals(req, res)
  → GET /intervals
  
- getAvailableIntervals(req, res)
  → GET /:symbol_code/intervals
  
- getTickerDataAdvanced(req, res)
  → GET /data/advanced?symbol_code=...&interval_code=...&start_time=...
  
- health(req, res)
  → GET /health
```

---

## ✅ Features

✓ Layered architecture (Repository → Service → Controller → Route)
✓ PostgreSQL 16 integration
✓ 7 interval types: 1m, 5m, 15m, 30m, 1h, 4h, 1d
✓ Pagination support (max 1000 records per request)
✓ Advanced filtering (time range: start_time, end_time)
✓ Error handling & validation
✓ CORS & Helmet security
✓ Docker & Docker Compose support
✓ Graceful shutdown
✓ Health check endpoint

---

## 🚀 Interval Filters

Hệ thống hỗ trợ lọc theo các khung thời gian:

| Interval | Mô tả | Endpoint |
|----------|-------|----------|
| 1m | 1 phút | `/data?interval_code=1m` |
| 5m | 5 phút | `/data?interval_code=5m` |
| 15m | 15 phút | `/data?interval_code=15m` |
| 30m | 30 phút | `/data?interval_code=30m` |
| 1h | 1 giờ | `/data?interval_code=1h` |
| 4h | 4 giờ | `/data?interval_code=4h` |
| 1d | 1 ngày | `/data?interval_code=1d` |

---

## 📥 API Request Examples

### Basic Data Request
```
GET /api/ticker/data?symbol_code=BTCUSDT&interval_code=1h&page=1&limit=50
```

### Advanced Filter (with date range)
```
GET /api/ticker/data/advanced
  ?symbol_code=BTCUSDT
  &interval_code=1d
  &start_time=2026-04-01T00:00:00Z
  &end_time=2026-04-16T23:59:59Z
  &page=1
  &limit=100
```

### Available Symbols
```
GET /api/ticker/symbols
```

### Available Intervals for Symbol
```
GET /api/ticker/BTCUSDT/intervals
```

---

## 🔐 Error Handling

- Validation errors: 400 Bad Request
- Database errors: Logged & returned as 400/500
- Missing required params: 400 Bad Request
- Invalid interval: 400 Bad Request

---

## �️ Prisma ORM Integration

### Why Prisma?

✅ **Type-Safe** - Auto-generated types (even with plain JS)
✅ **Type-Safe Queries** - No more SQL string errors
✅ **Schema as Code** - `prisma/schema.prisma` là source of truth
✅ **Migrations** - Versioned, trackable
✅ **Relations** - Automatic handling
✅ **Studio** - GUI để xem & edit data
✅ **Performance** - Optimized queries

### Database Layer

**File: `src/config/database.js`**
```javascript
// Singleton Prisma Client
export function initializeDatabase() { ... }
export function getPrismaClient() { ... }
export async function closeDatabase() { ... }
```

### Schema Definition

**File: `prisma/schema.prisma`**
- Rõ ràng, dễ đọc definition
- Auto-generated types
- Relations được handle tự động
- Indexes, constraints explicit

### Repository with Prisma

**File: `src/repositories/TickerRepository.js`**
- Sử dụng `getPrismaClient()` để access Prisma
- Viết queries rõ ràng, dễ bảo trì
- Type-safe (autocomplete)
- No SQL strings

**Ví dụ:**
```javascript
const klines = await prisma.factKline.findMany({
  where: { symbol_id: 1, interval_code: '1h' },
  orderBy: { open_time: 'desc' },
  skip: 0,
  take: 50,
});
```

### Prisma Commands

```bash
# Generate client
npm run prisma:generate

# Create & run migration
npm run prisma:migrate

# Deploy migrations
npx prisma migrate deploy

# Open Studio GUI
npm run prisma:studio

# Reset database
npx prisma migrate reset
```

---

## �🛠️ Development

### Add New Feature

1. **Update Database** (if needed)
   - Modify `init.sql`

2. **Create Model** (if needed)
   - `src/models/NewModel.js`

3. **Create Repository**
   - `src/repositories/NewRepository.js`
   - Implement CRUD methods

4. **Create Service**
   - `src/services/NewService.js`
   - Implement business logic

5. **Create Controller**
   - `src/controllers/NewController.js`
   - Implement request handlers

6. **Create Routes**
   - Add routes in `src/routes/tickerRoutes.js`
   - Or create new route file

7. **Test**
   - Use curl or Postman
   - Test with different parameters

---

## 📞 Support

Xem chi tiết tại:
- [README.md](README.md) - Full documentation
- [QUICKSTART.md](QUICKSTART.md) - Quick start guide
