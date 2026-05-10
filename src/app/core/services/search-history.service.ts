import { Injectable, signal } from '@angular/core';

const LAST_SEARCH_KEY = 'ft_last_search_v1';
const HISTORY_KEY = 'ft_history_v1';
const MAX_HISTORY = 10;

/**
 * Persists user's latest search and a short history list.
 * Covers the "última búsqueda" and "preferencias básicas" requirement.
 */
@Injectable({ providedIn: 'root' })
export class SearchHistoryService {
  private readonly _last = signal<string>(this.readString(LAST_SEARCH_KEY));
  private readonly _history = signal<string[]>(this.readList(HISTORY_KEY));

  readonly last = this._last.asReadonly();
  readonly history = this._history.asReadonly();

  setLastSearch(symbol: string): void {
    const sym = symbol.toUpperCase().trim();
    if (!sym) return;
    this._last.set(sym);
    try {
      localStorage.setItem(LAST_SEARCH_KEY, sym);
    } catch {}
    // Push to history (dedup, keep last MAX_HISTORY).
    const next = [sym, ...this._history().filter((s) => s !== sym)].slice(0, MAX_HISTORY);
    this._history.set(next);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {}
  }

  clearHistory(): void {
    this._history.set([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {}
  }

  private readString(key: string): string {
    try {
      return localStorage.getItem(key) ?? '';
    } catch {
      return '';
    }
  }

  private readList(key: string): string[] {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
}
