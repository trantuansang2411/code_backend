# 📊 Raw SQL vs Prisma Comparison

## So sánh cách viết code

### 1. Select Data

**Raw SQL:**
```javascript
const sql = `
  SELECT symbol_code, interval_code, open_price, close_price
  FROM dim_symbols ds
  LEFT JOIN fact_klines fk ON ds.symbol_id = fk.symbol_id
  WHERE ds.symbol_code = $1 AND fk.interval_code = $2
  ORDER BY fk.open_time DESC
  LIMIT $3 OFFSET $4
`;
const result = await query(sql, [symbol_code, interval_code, limit, offset]);
```

**Prisma:**
```javascript
const symbol = await prisma.dimSymbol.findUnique({
  where: { symbol_code }
});

const klines = await prisma.factKline.findMany({
  where: {
    symbol_id: symbol.symbol_id,
    interval_code: interval_code,
  },
  orderBy: { open_time: 'desc' },
  skip: offset,
  take: limit,
});
```

**Ưu điểm Prisma:**
- ✅ Rõ ràng, dễ đọc
- ✅ Tự động parameterized (SQL Injection safe)
- ✅ Type-safe (autocomplete)
- ✅ Không viết SQL string

---

### 2. Count Data

**Raw SQL:**
```javascript
const sql = `
  SELECT COUNT(*) as total
  FROM fact_klines
  WHERE symbol_id = $1 AND interval_code = $2
`;
const result = await query(sql, [symbol_id, interval_code]);
const total = parseInt(result.rows[0].total, 10);
```

**Prisma:**
```javascript
const total = await prisma.factKline.count({
  where: {
    symbol_id: symbol_id,
    interval_code: interval_code,
  },
});
```

**Ưu điểm Prisma:**
- ✅ Trả về số nguyên trực tiếp
- ✅ Không cần parse
- ✅ Đơn giản

---

### 3. Create Data

**Raw SQL:**
```javascript
const sql = `
  INSERT INTO dim_symbols (symbol_code, base_asset, quote_asset)
  VALUES ($1, $2, $3)
  RETURNING *
`;
const result = await query(sql, ['BTCUSDT', 'BTC', 'USDT']);
const newSymbol = result.rows[0];
```

**Prisma:**
```javascript
const newSymbol = await prisma.dimSymbol.create({
  data: {
    symbol_code: 'BTCUSDT',
    base_asset: 'BTC',
    quote_asset: 'USDT',
  },
});
```

**Ưu điểm Prisma:**
- ✅ Rõ ràng semantics
- ✅ Tự động RETURNING
- ✅ Type-safe

---

### 4. Update Data

**Raw SQL:**
```javascript
const sql = `
  UPDATE dim_symbols
  SET base_asset = $1, updated_at = NOW()
  WHERE symbol_code = $2
  RETURNING *
`;
const result = await query(sql, ['BITCOIN', 'BTCUSDT']);
const updated = result.rows[0];
```

**Prisma:**
```javascript
const updated = await prisma.dimSymbol.update({
  where: { symbol_code: 'BTCUSDT' },
  data: { base_asset: 'BITCOIN' },
});
```

**Ưu điểm Prisma:**
- ✅ Tự động handle timestamps
- ✅ Không cần WHERE syntax
- ✅ Rõ ràng

---

### 5. Delete Data

**Raw SQL:**
```javascript
const sql = `DELETE FROM dim_symbols WHERE symbol_id = $1`;
await query(sql, [1]);
```

**Prisma:**
```javascript
await prisma.dimSymbol.delete({
  where: { symbol_id: 1 },
});
```

---

### 6. Complex Queries

**Raw SQL (Multiple joins):**
```javascript
const sql = `
  SELECT 
    ds.symbol_code,
    fts.price_change,
    fk.interval_code,
    fk.open_price,
    frt.price,
    frt.qty_base
  FROM dim_symbols ds
  LEFT JOIN fact_ticker_24h_snapshots fts ON ds.symbol_id = fts.symbol_id
  LEFT JOIN fact_klines fk ON ds.symbol_id = fk.symbol_id
  LEFT JOIN fact_raw_trades frt ON ds.symbol_id = frt.symbol_id
  WHERE ds.symbol_code = $1
  ORDER BY fk.open_time DESC
  LIMIT $2
`;
const result = await query(sql, ['BTCUSDT', 50]);
```

**Prisma:**
```javascript
const symbol = await prisma.dimSymbol.findUnique({
  where: { symbol_code: 'BTCUSDT' },
  include: {
    ticker24hSnapshots: { take: 1, orderBy: { snapshot_time: 'desc' } },
    klines: { take: 50, orderBy: { open_time: 'desc' } },
    rawTrades: { take: 50, orderBy: { trade_time: 'desc' } },
  },
});
```

**Ưu điểm Prisma:**
- ✅ Cấu trúc rõ ràng hơn
- ✅ Relations được xử lý tự động
- ✅ Type-safe

---

### 7. Conditional Queries

**Raw SQL:**
```javascript
let sql = `SELECT * FROM fact_klines WHERE symbol_id = $1`;
let params = [symbol_id];
let paramCount = 1;

if (start_time) {
  paramCount++;
  sql += ` AND open_time >= $${paramCount}`;
  params.push(start_time);
}

if (end_time) {
  paramCount++;
  sql += ` AND close_time <= $${paramCount}`;
  params.push(end_time);
}

const result = await query(sql, params);
```

**Prisma:**
```javascript
const whereClause = { symbol_id };

if (start_time) whereClause.open_time = { gte: start_time };
if (end_time) whereClause.close_time = { lte: end_time };

const klines = await prisma.factKline.findMany({
  where: whereClause,
});
```

**Ưu điểm Prisma:**
- ✅ Không cần đếm parameter
- ✅ Rõ ràng hơn
- ✅ Ít lỗi

---

## 🎯 Key Benefits của Prisma

| Feature | Raw SQL | Prisma |
|---------|---------|--------|
| **SQL Injection Safety** | ⚠️ Dễ lỗi | ✅ Tự động |
| **Type Safety** | ❌ | ✅ Auto-generated |
| **Autocomplete** | ❌ | ✅ IDE support |
| **Migration Management** | Manual | ✅ Versioned |
| **Schema Clarity** | Comments needed | ✅ Self-documenting |
| **Relation Handling** | Manual JOINs | ✅ Auto |
| **Read-time** | ⏱️ Longer | ✅ Shorter |
| **Maintenance** | 📝 Tedious | ✅ Easy |

---

## 🔄 Migration Path

Nếu bạn có dự án cũ sử dụng raw SQL:

1. **Backup database**
   ```bash
   pg_dump crypto_dw > backup.sql
   ```

2. **Cài Prisma**
   ```bash
   npm install @prisma/client prisma
   ```

3. **Tạo schema.prisma** từ database hiện tại
   ```bash
   npx prisma introspect
   ```

4. **Update code** từ raw SQL sang Prisma queries

5. **Test** toàn bộ API

---

## 💡 Best Practices

1. ✅ **Dùng Prisma queries** thay vì `$queryRaw` khi có thể
2. ✅ **Lưu complex queries** vào repository methods
3. ✅ **Sử dụng transactions** cho multiple operations
4. ✅ **Chạy migrations** trước deploy
5. ✅ **Backup database** trước reset

---

## 📚 Resources

- [Prisma Query Guide](https://www.prisma.io/docs/orm/reference/prisma-client-reference)
- [Prisma Advanced Queries](https://www.prisma.io/docs/orm/prisma-client/queries/advanced-queries)
- [Prisma Relations](https://www.prisma.io/docs/orm/prisma-schema/relations)
