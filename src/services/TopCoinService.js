import { TopCoinRepository } from '../repositories/TopCoinRepository.js';

/**
 * TopCoinService - business logic cho mart_top_coins
 *
 * API 1: Danh sách top coins → bảng xếp hạng
 * API 2: Chi tiết 1 symbol  → popup/modal chi tiết
 */
export class TopCoinService {
    // ──────────────────────────────────────────────
    // 1. Danh sách Top Coins
    // ──────────────────────────────────────────────

    /**
     * Lấy danh sách top coins mới nhất
     * Trả về: [{ rank, symbol_code, long_term_score, signal, total_num_trades, computed_at }]
     */
    static async getTopCoins() {
        const topCoins = await TopCoinRepository.getTopCoins();

        if (!topCoins || topCoins.length === 0) {
            throw new Error('Không tìm thấy dữ liệu top coins');
        }

        return topCoins;
    }

    // ──────────────────────────────────────────────
    // 2. Chi tiết 1 Symbol
    // ──────────────────────────────────────────────

    /**
     * Lấy chi tiết tất cả chỉ số cho 1 symbol_code
     * Trả thêm: total_volume_quote, avg_taker_buy_ratio, bullish_ratio, volume_trend, money_flow, whale_buy_ratio
     */
    static async getTopCoinDetail(symbolCode) {
        if (!symbolCode) {
            throw new Error('symbol_code là bắt buộc');
        }

        const detail = await TopCoinRepository.getTopCoinDetail(symbolCode);

        if (!detail) {
            throw new Error(`Không tìm thấy dữ liệu cho symbol: ${symbolCode}`);
        }

        return detail;
    }
}
