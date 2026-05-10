import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, tap, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Asset } from '../models/asset';
import { getMockAsset } from './mock-data';

/**
 * Service for consuming Financial Modeling Prep (FMP) REST API.
 *
 * Docs: https://site.financialmodelingprep.com/developer/docs
 * Free tier: 250 requests/day (with undocumented burst limits).
 *
 * Robustness strategy:
 *  1. LocalStorage cache (15 min TTL) — avoids hitting API for recently-seen tickers.
 *  2. Offline mock fallback — if the API returns an error, a snapshot is served
 *     so the app never freezes during demos.
 *  3. `usingFallback` signal lets the UI show a subtle banner when mock data is used.
 *
 * Endpoints used:
 *  - /stable/quote?symbol=AAPL   → stocks & ETFs.
 *  - /stable/quote?symbol=BTCUSD → crypto (ticker + USD suffix).
 */
@Injectable({ providedIn: 'root' })
export class FinanceApiService {
  private readonly http = inject(HttpClient);
  private readonly url = environment.fmpUrl;
  private readonly apiKey = environment.fmpApiKey;

  /** Cache TTL: 15 minutes. */
  private readonly TTL_MS = 15 * 60 * 1000;

  /** LocalStorage key for the persistent cache. */
  private readonly CACHE_KEY = 'ft_quote_cache_v1';

  /** Common crypto tickers that need the "USD" suffix for FMP. */
  private readonly CRYPTO = new Set([
    'BTC', 'ETH', 'XRP', 'SOL', 'ADA', 'DOGE', 'DOT', 'LTC',
    'BCH', 'BNB', 'LINK', 'MATIC', 'AVAX', 'USDT', 'USDC',
  ]);

  /** True when the last fetched asset came from the offline mock. */
  private readonly _usingFallback = signal(false);
  readonly usingFallback = this._usingFallback.asReadonly();

  /**
   * Get the latest quote for a stock, ETF or crypto symbol.
   * Order of resolution:
   *   1. LocalStorage cache (no network).
   *   2. FMP REST API.
   *   3. Offline mock snapshot (never fails for known tickers).
   */
  getQuote(symbol: string): Observable<Asset> {
    const sym = symbol.toUpperCase();
    const apiSymbol = this.CRYPTO.has(sym) ? `${sym}USD` : sym;

    const cached = this.readCache(apiSymbol);
    if (cached) {
      this._usingFallback.set(false);
      return of(cached);
    }

    const params = new HttpParams()
      .set('symbol', apiSymbol)
      .set('apikey', this.apiKey);

    return this.http.get<any>(`${this.url}/quote`, { params }).pipe(
      map((res) => this.parseQuote(res, sym, apiSymbol)),
      tap((asset) => {
        this.writeCache(apiSymbol, asset);
        this._usingFallback.set(false);
      }),
      catchError((err) => {
        // Try mock fallback before surfacing the error.
        const mock = getMockAsset(sym);
        if (mock) {
          this._usingFallback.set(true);
          return of(mock);
        }
        return throwError(() => this.friendlyError(err));
      }),
    );
  }

  /** Whether a ticker is treated as crypto. */
  isCrypto(symbol: string): boolean {
    return this.CRYPTO.has(symbol.toUpperCase());
  }

  /** Drop all cached quotes — forces fresh fetches. */
  clearCache(): void {
    try {
      localStorage.removeItem(this.CACHE_KEY);
    } catch {
      // LocalStorage may be disabled (private mode).
    }
  }

  // ---------- Cache helpers (LocalStorage-based) ----------

  private readCache(key: string): Asset | null {
    try {
      const raw = localStorage.getItem(this.CACHE_KEY);
      if (!raw) return null;
      const all = JSON.parse(raw) as Record<string, { at: number; asset: Asset }>;
      const hit = all[key];
      if (!hit) return null;
      if (Date.now() - hit.at > this.TTL_MS) {
        delete all[key];
        localStorage.setItem(this.CACHE_KEY, JSON.stringify(all));
        return null;
      }
      return hit.asset;
    } catch {
      return null;
    }
  }

  private writeCache(key: string, asset: Asset): void {
    try {
      const raw = localStorage.getItem(this.CACHE_KEY);
      const all = raw
        ? (JSON.parse(raw) as Record<string, { at: number; asset: Asset }>)
        : {};
      all[key] = { at: Date.now(), asset };
      localStorage.setItem(this.CACHE_KEY, JSON.stringify(all));
    } catch {
      // Quota exceeded — ignore.
    }
  }

  // ---------- Parsers ----------

  private parseQuote(res: any, displaySymbol: string, apiSymbol: string): Asset {
    if (res?.['Error Message']) {
      throw new Error(res['Error Message']);
    }
    if (!Array.isArray(res) || res.length === 0) {
      throw new Error(`No se encontraron datos para "${displaySymbol}".`);
    }
    const q = res[0];
    const isCrypto = this.CRYPTO.has(displaySymbol);

    return {
      symbol: displaySymbol,
      name: q.name,
      price: Number(q.price),
      change: Number(q.change),
      changePercent: Number(q.changePercentage),
      open: Number(q.open),
      high: Number(q.dayHigh),
      low: Number(q.dayLow),
      previousClose: Number(q.previousClose),
      volume: Number(q.volume),
      latestTradingDay: q.timestamp
        ? new Date(q.timestamp * 1000).toISOString().substring(0, 10)
        : undefined,
      type: isCrypto ? 'Crypto' : 'Equity',
      currency: 'USD',
      region: q.exchange,
    };
  }

  /** Translate raw API/HTTP errors into user-friendly Spanish messages. */
  private friendlyError(err: any): Error {
    const raw: string =
      err instanceof Error
        ? err.message
        : err?.error?.['Error Message'] ||
          err?.error?.message ||
          err?.message ||
          String(err);

    if (/rate limit|limit.*reach|exceeded|too many requests|429/i.test(raw)) {
      return new Error(
        'La API ha limitado las consultas temporalmente. Los datos mostrados pueden no ser en tiempo real.',
      );
    }
    if (/invalid api key|unauthorized|forbidden/i.test(raw)) {
      return new Error('Clave de API no válida o no autorizada.');
    }
    return new Error(raw || 'Error al consultar la API.');
  }
}
