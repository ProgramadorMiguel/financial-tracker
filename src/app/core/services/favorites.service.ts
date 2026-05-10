import { Injectable, signal, computed } from '@angular/core';

const STORAGE_KEY = 'ft_favorites_v1';

/**
 * Manages favourite tickers via LocalStorage.
 * Exposes reactive state with Angular Signals.
 */
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly _favorites = signal<string[]>(this.load());
  readonly favorites = this._favorites.asReadonly();
  readonly count = computed(() => this._favorites().length);

  isFavorite(symbol: string): boolean {
    return this._favorites().includes(symbol.toUpperCase());
  }

  add(symbol: string): void {
    const sym = symbol.toUpperCase().trim();
    if (!sym || this.isFavorite(sym)) return;
    const next = [...this._favorites(), sym];
    this._favorites.set(next);
    this.persist(next);
  }

  remove(symbol: string): void {
    const sym = symbol.toUpperCase();
    const next = this._favorites().filter((s) => s !== sym);
    this._favorites.set(next);
    this.persist(next);
  }

  toggle(symbol: string): boolean {
    if (this.isFavorite(symbol)) {
      this.remove(symbol);
      return false;
    }
    this.add(symbol);
    return true;
  }

  clear(): void {
    this._favorites.set([]);
    this.persist([]);
  }

  private load(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private persist(list: string[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Quota exceeded or storage disabled (private mode).
    }
  }
}
