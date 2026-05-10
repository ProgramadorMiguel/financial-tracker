import { Injectable, signal, effect } from '@angular/core';

const THEME_KEY = 'ft_theme_v1';
export type Theme = 'light' | 'dark';

/**
 * Tracks the user's preferred theme in LocalStorage.
 * Applies `.dark-theme` class on <body> so SCSS can react.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly _theme = signal<Theme>(this.load());
  readonly theme = this._theme.asReadonly();

  constructor() {
    effect(() => {
      const t = this._theme();
      document.body.classList.toggle('dark-theme', t === 'dark');
      try {
        localStorage.setItem(THEME_KEY, t);
      } catch {}
    });
  }

  toggle(): void {
    this._theme.set(this._theme() === 'dark' ? 'light' : 'dark');
  }

  set(theme: Theme): void {
    this._theme.set(theme);
  }

  private load(): Theme {
    try {
      const saved = localStorage.getItem(THEME_KEY) as Theme | null;
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {}
    // Fall back to OS preference.
    const prefersDark =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  }
}
