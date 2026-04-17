import { TopCoinService } from '../services/TopCoinService.js';

/**
 * TopCoinController - xử lý HTTP request/response cho mart_top_coins
 *
 * API 1: GET /api/top-coins          → Danh sách top coins (symbol_code, long_term_score, signal, total_num_trades)
 * API 2: GET /api/top-coins/:symbol_code → Chi tiết 1 symbol (thêm volume, ratios, money_flow, whale_buy_ratio)
 */
export class TopCoinController {
    // ──────────────────────────────────────────────
    // API 1: Danh sách Top Coins
    // ──────────────────────────────────────────────

    /**
     * GET /api/top-coins
     *
     * Response:
     * {
     *   success: true,
     *   data: [
     *     { rank: 1, symbol_code: "BTCUSDT", long_term_score: 0.85, signal: "ACCUMULATING", total_num_trades: 123456 },
     *     ...
     *   ]
     * }
     */
    static async getTopCoins(req, res) {
        try {
            const data = await TopCoinService.getTopCoins();

            res.json({
                success: true,
                data,
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
            });
        }
    }

    // ──────────────────────────────────────────────
    // API 2: Chi tiết 1 Symbol
    // ──────────────────────────────────────────────

    /**
     * GET /api/top-coins/:symbol_code
     *
     * Response:
     * {
     *   success: true,
     *   data: {
     *     rank: 1,
     *     symbol_code: "BTCUSDT",
     *     long_term_score: 0.85,
     *     signal: "ACCUMULATING",
     *     total_num_trades: 123456,
     *     total_volume_quote: 999999999.123456,
     *     avg_taker_buy_ratio: 0.52,
     *     bullish_ratio: 0.65,
     *     volume_trend: 1.23,
     *     money_flow: 500000000,
     *     whale_buy_ratio: 0.35
     *   }
     * }
     */
    static async getTopCoinDetail(req, res) {
        try {
            const { symbol_code } = req.params;
            const data = await TopCoinService.getTopCoinDetail(symbol_code);

            res.json({
                success: true,
                data,
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
            });
        }
    }
}
