# 📋 Prisma Setup & Usage Guide

## Về Prisma

Prisma là một **ORM hiện đại** giúp:
- ✅ Định nghĩa schema rõ ràng với tính năng type-safe
- ✅ Tự động generate TypeScript/JavaScript types (ngay cả khi dùng JS)
- ✅ Migration dễ dàng
- ✅ Query builder mạnh mẽ
- ✅ Studio GUI để quản lý data

---

## 📂 Cấu Trúc Prisma

```
prisma/
├── schema.prisma      # Schema definition
└── migrations/        # Database migrations (tự động tạo)
```

**Schema Prisma** (`prisma/schema.prisma`):
```prisma
// Generator & Datasource
generator client { ... }
datasource db { ... }

// Models (tương ứng với tables)
model DimSymbol { ... }
model FactKline { ... }
model FactTicker24hSnapshot { ... }
model FactRawTrade { ... }
```

---

## 🚀 Cài đặt & Khởi tạo

### 1. Cài đặt dependencies
```bash
npm install
```

Sẽ cài:
- `@prisma/client` - Runtime client
- `prisma` - CLI tools

### 2. Cấu hình DATABASE_URL

**File `.env`:**
```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/crypto_dw"
```

Format: `postgresql://[user]:[password]@[host]:[port]/[database]`

### 3. Khởi tạo Prisma Client (automatic)

Khi chạy `npm install`, Prisma tự động:
- Đọc `prisma/schema.prisma`
- Generate Prisma Client vào `node_modules/.prisma/client`
- Tạo TypeScript types (tự động)

### 4. Chạy migrations (tạo schema trong DB)

**Option A: Chạy migration có sẵn**
```bash
# Chạy tất cả migrations chưa chạy
npx prisma migrate deploy

# Hoặc reset DB (delete all, rồi migrate)
npx prisma migrate reset
```

**Option B: Tạo migration từ schema.prisma**
```bash
# Tạo migration từ thay đổi schema
npx prisma migrate dev --name init

# Hoặc nếu data đã có trong DB
npx prisma db push
```

---

## 💡 Prisma Schema Explanation

### Models

```prisma
model DimSymbol {
  // Fields
  symbol_id   BigInt   @id @default(autoincrement())  // PK, auto-increment
  symbol_code String   @unique @db.VarChar(20)        // Unique constraint
  base_asset  String?  @db.VarChar(20)                 // Optional, VARCHAR(20)
  created_at  DateTime @default(now())                 // Default now()

  // Relations
  klines FactKline[]                    // One-to-Many relationship

  // Attributes
  @@map("dim_symbols")                  // Table name
  @@index([symbol_code])                // Index
}
```

**Các attributes thường dùng:**
- `@id` - Primary key
- `@unique` - Unique constraint
- `@default(autoincrement())` - Auto increment
- `@default(now())` - Current timestamp
- `@db.VarChar(20)` - Custom DB type
- `@relation(...)` - Define relationship
- `@@map("...")` - Map to table name
- `@@unique([...])` - Composite unique
- `@@index([...])` - Create index

### Relations

```prisma
// One-to-Many
model DimSymbol {
  klines FactKline[]  // One symbol has many klines
}

model FactKline {
  symbol_id BigInt
  symbol DimSymbol @relation(fields: [symbol_id], references: [symbol_id])
}

// onDelete: Cascade - Xóa symbol → xóa tất cả klines
```

---

## 🔍 Prisma Client Usage Examples

### Query Methods

```javascript
import { getPrismaClient } from './config/database.js';

const prisma = getPrismaClient();

// ---- READ ----

// Find one
const symbol = await prisma.dimSymbol.findUnique({
  where: { symbol_code: 'BTCUSDT' }
});

// Find many
const klines = await prisma.factKline.findMany({
  where: {
    symbol_id: 1,
    interval_code: '1h'
  },
  orderBy: { open_time: 'desc' },
  skip: 0,
  take: 50
});

// Count
const count = await prisma.factKline.count({
  where: { symbol_id: 1 }
});

// Distinct
const intervals = await prisma.factKline.findMany({
  distinct: ['interval_code'],
  select: { interval_code: true }
});

// ---- CREATE ----

const newSymbol = await prisma.dimSymbol.create({
  data: {
    symbol_code: 'ETHUSDT',
    base_asset: 'ETH',
    quote_asset: 'USDT'
  }
});

// ---- UPDATE ----

const updated = await prisma.dimSymbol.update({
  where: { symbol_id: 1 },
  data: { base_asset: 'BITCOIN' }
});

// ---- DELETE ----

await prisma.dimSymbol.delete({
  where: { symbol_id: 1 }
});

// ---- TRANSACTION ----

const [symbol, kline] = await prisma.$transaction([
  prisma.dimSymbol.findUnique({ where: { symbol_code: 'BTCUSDT' } }),
  prisma.factKline.findFirst({ where: { symbol_id: 1 } })
]);
```

---

## 📊 Prisma Studio (GUI)

```bash
# Mở Prisma Studio
npx prisma studio

# Hoặc
npm run prisma:studio
```

Studio chạy trên `http://localhost:5555` - xem & edit data qua UI

---

## 🔄 Migration Commands

```bash
# Tạo migration mới từ schema changes
npm run prisma:migrate

# Xem migration history
npx prisma migrate status

# Revert migration
npx prisma migrate resolve

# Reset DB (delete all, create from scratch)
npx prisma migrate reset

# Chỉ push schema mà không tạo migration
npx prisma db push
```

---

## 🛠️ Thêm Model Mới

### 1. Sửa `prisma/schema.prisma`

```prisma
model NewTable {
  id        Int     @id @default(autoincrement())
  name      String
  symbol_id BigInt

  symbol DimSymbol @relation(fields: [symbol_id], references: [symbol_id])
  
  @@map("new_table")
}

// Update relation
model DimSymbol {
  newTables NewTable[]  // Add this
}
```

### 2. Chạy migration

```bash
npm run prisma:migrate -- --name add_new_table
```

### 3. Use in Repository

```javascript
const data = await prisma.newTable.findMany({ ... });
```

---

## ✅ Advantages so với Raw SQL

| Feature | Raw SQL | Prisma |
|---------|---------|--------|
| Type Safety | ❌ | ✅ Tự động |
| Query Safety | ⚠️ SQL Injection risk | ✅ Parameterized |
| Schema Management | Manual SQL | ✅ Schema + Migration |
| IDE Autocomplete | ❌ | ✅ Full autocomplete |
| Relations | Manual joins | ✅ Simple |
| Type Hints | ❌ | ✅ Auto-generated |
| Migrations | Manual | ✅ Versioned |

---

## 📝 Troubleshooting

### "ENOENT: no such file or directory .prisma"
```bash
npm run prisma:generate
```

### "Database connection error"
- Kiểm tra DATABASE_URL trong `.env`
- Kiểm tra PostgreSQL running
- Kiểm tra credentials

### "PrismaClientValidationError"
- Schema mismatch - chạy migration

### Prisma Client not found
```bash
npm install @prisma/client
npx prisma generate
```

---

## 🎯 Best Practices

1. **Luôn define relationships** rõ ràng trong schema
2. **Sử dụng transactions** cho multiple operations
3. **Lọc data ở database** (WHERE) thay vì application
4. **Dùng select/include** để lấy chỉ fields cần thiết
5. **Parameterize** tất cả user input (Prisma làm tự động)
6. **Run migrations** trước khi deploy
7. **Backup database** trước khi reset

---

## 📚 Resources

- [Prisma Docs](https://www.prisma.io/docs/)
- [Prisma API Reference](https://www.prisma.io/docs/reference/api-reference)
- [Schema Reference](https://www.prisma.io/docs/reference/api-reference/prisma-schema-reference)
