/**
 * Shape of a financial asset as consumed by the UI.
 * All fields except symbol/price/change are optional
 * because different endpoints return different subsets.
 */
export interface Asset {
  symbol: string;
  name?: string;
  price: number;
  change: number;
  changePercent: number;
  open?: number;
  high?: number;
  low?: number;
  previousClose?: number;
  volume?: number;
  latestTradingDay?: string;
  type?: 'Equity' | 'Crypto' | 'ETF' | 'Other';
  currency?: string;
  region?: string;
}
