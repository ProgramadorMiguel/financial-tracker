import { Asset } from '../models/asset';

/**
 * Offline fallback data.
 * Used when the external API is rate-limited or unreachable,
 * so the user always sees a reasonable response and the app
 * keeps functioning during demos.
 *
 * Values are representative snapshots, not live data.
 */
export const MOCK_QUOTES: Record<string, Asset> = {
  AAPL: {
    symbol: 'AAPL', name: 'Apple Inc.',
    price: 293.32, change: 5.88, changePercent: 2.05,
    open: 290.01, high: 294.76, low: 290.00, previousClose: 287.44,
    volume: 52692761, latestTradingDay: '2026-05-08',
    type: 'Equity', currency: 'USD', region: 'NASDAQ',
  },
  MSFT: {
    symbol: 'MSFT', name: 'Microsoft Corporation',
    price: 415.12, change: -5.65, changePercent: -1.34,
    open: 417.38, high: 418.63, low: 414.00, previousClose: 420.77,
    volume: 33383790, latestTradingDay: '2026-05-08',
    type: 'Equity', currency: 'USD', region: 'NASDAQ',
  },
  GOOGL: {
    symbol: 'GOOGL', name: 'Alphabet Inc.',
    price: 178.45, change: 2.31, changePercent: 1.31,
    open: 176.80, high: 179.10, low: 176.45, previousClose: 176.14,
    volume: 21450000, latestTradingDay: '2026-05-08',
    type: 'Equity', currency: 'USD', region: 'NASDAQ',
  },
  AMZN: {
    symbol: 'AMZN', name: 'Amazon.com Inc.',
    price: 198.67, change: 3.12, changePercent: 1.60,
    open: 196.20, high: 199.45, low: 195.80, previousClose: 195.55,
    volume: 35120000, latestTradingDay: '2026-05-08',
    type: 'Equity', currency: 'USD', region: 'NASDAQ',
  },
  TSLA: {
    symbol: 'TSLA', name: 'Tesla, Inc.',
    price: 256.78, change: -8.43, changePercent: -3.18,
    open: 262.10, high: 263.50, low: 255.30, previousClose: 265.21,
    volume: 78920000, latestTradingDay: '2026-05-08',
    type: 'Equity', currency: 'USD', region: 'NASDAQ',
  },
  NVDA: {
    symbol: 'NVDA', name: 'NVIDIA Corporation',
    price: 132.45, change: 4.21, changePercent: 3.28,
    open: 129.80, high: 133.20, low: 129.50, previousClose: 128.24,
    volume: 245000000, latestTradingDay: '2026-05-08',
    type: 'Equity', currency: 'USD', region: 'NASDAQ',
  },
  META: {
    symbol: 'META', name: 'Meta Platforms, Inc.',
    price: 542.90, change: 7.15, changePercent: 1.33,
    open: 538.20, high: 544.80, low: 537.50, previousClose: 535.75,
    volume: 14520000, latestTradingDay: '2026-05-08',
    type: 'Equity', currency: 'USD', region: 'NASDAQ',
  },
  IBM: {
    symbol: 'IBM', name: 'International Business Machines',
    price: 218.45, change: 1.23, changePercent: 0.57,
    open: 217.80, high: 219.10, low: 216.95, previousClose: 217.22,
    volume: 3850000, latestTradingDay: '2026-05-08',
    type: 'Equity', currency: 'USD', region: 'NYSE',
  },
  BTC: {
    symbol: 'BTC', name: 'Bitcoin',
    price: 81484.10, change: 828.46, changePercent: 1.03,
    open: 80655.64, high: 81489.26, low: 80558.07, previousClose: 80655.64,
    volume: 17713606656, latestTradingDay: '2026-05-08',
    type: 'Crypto', currency: 'USD', region: 'CRYPTO',
  },
  ETH: {
    symbol: 'ETH', name: 'Ethereum',
    price: 3245.67, change: 45.12, changePercent: 1.41,
    open: 3200.50, high: 3260.80, low: 3195.20, previousClose: 3200.55,
    volume: 8450000000, latestTradingDay: '2026-05-08',
    type: 'Crypto', currency: 'USD', region: 'CRYPTO',
  },
  SOL: {
    symbol: 'SOL', name: 'Solana',
    price: 182.45, change: 3.21, changePercent: 1.79,
    open: 179.20, high: 183.80, low: 178.90, previousClose: 179.24,
    volume: 1450000000, latestTradingDay: '2026-05-08',
    type: 'Crypto', currency: 'USD', region: 'CRYPTO',
  },
  ADA: {
    symbol: 'ADA', name: 'Cardano',
    price: 0.52, change: -0.01, changePercent: -1.88,
    open: 0.53, high: 0.54, low: 0.51, previousClose: 0.53,
    volume: 520000000, latestTradingDay: '2026-05-08',
    type: 'Crypto', currency: 'USD', region: 'CRYPTO',
  },
};

/** Look up a mock asset, case-insensitive. */
export function getMockAsset(symbol: string): Asset | null {
  return MOCK_QUOTES[symbol.toUpperCase()] ?? null;
}
