import { getPrismaClient } from '../config/database.js';

/**
 * TopCoinRepository - truy vấn dữ liệu mart_top_coins từ database qua Prisma
 *
 * API 1: Danh sách top coins (symbol_code, long_term_score, signal, total_num_trades)
 * API 2: Chi tiết 1 symbol (thêm total_volume_quote, avg_taker_buy_ratio, bullish_ratio, volume_trend, money_flow, whale_buy_ratio)
 */
export class TopCoinRepository {
    // ──────────────────────────────────────────────
    // 1. Danh sách Top Coins — snapshot mới nhất
    // ──────────────────────────────────────────────

    /**
     * Lấy danh sách top coins mới nhất (timeframe = '1d')
     * SELECT symbol_code, long_term_score, signal, total_num_trades, rank
     * WHERE timeframe = '1d'
     *   AND computed_at = (SELECT MAX(computed_at) FROM mart_top_coins WHERE timeframe = '1d')
     * ORDER BY rank
     */
    static async getTopCoins() {
        const prisma = getPrismaClient();

        // Bước 1: Lấy computed_at mới nhất
        const latest = await prisma.martTopCoin.findFirst({
            where: { timeframe: '1d' },
            orderBy: { computed_at: 'desc' },
            select: { computed_at: true },
        });

        if (!latest || !latest.computed_at) return [];

        // Bước 2: Lấy tất cả records với computed_at đó
        const topCoins = await prisma.martTopCoin.findMany({
            where: {
                timeframe: '1d',
                computed_at: latest.computed_at,
            },
            orderBy: { rank: 'asc' },
            select: {
                rank: true,
                symbol_code: true,
                long_term_score: true,
                signal: true,
                total_num_trades: true,
                computed_at: true,
            },
        });

        return topCoins;
    }

    // ──────────────────────────────────────────────
    // 2. Chi tiết 1 symbol — tất cả chỉ số
    // ──────────────────────────────────────────────

    /**
     * Lấy chi tiết 1 symbol từ snapshot mới nhất
     * Trả thêm: total_volume_quote, avg_taker_buy_ratio, bullish_ratio, volume_trend, money_flow, whale_buy_ratio
     */
    static async getTopCoinDetail(symbolCode) {
        const prisma = getPrismaClient();

        // Lấy computed_at mới nhất
        const latest = await prisma.martTopCoin.findFirst({
            where: { timeframe: '1d' },
            orderBy: { computed_at: 'desc' },
            select: { computed_at: true },
        });

        if (!latest || !latest.computed_at) return null;

        // Lấy record của symbol_code đó
        const detail = await prisma.martTopCoin.findFirst({
            where: {
                timeframe: '1d',
                computed_at: latest.computed_at,
                symbol_code: symbolCode,
            },
            select: {
                rank: true,
                symbol_code: true,
                long_term_score: true,
                signal: true,
                total_num_trades: true,
                total_volume_quote: true,
                avg_taker_buy_ratio: true,
                bullish_ratio: true,
                volume_trend: true,
                money_flow: true,
                whale_buy_ratio: true,
                computed_at: true,
            },
        });

        return detail;
    }
}
