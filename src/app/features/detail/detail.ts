import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { CommonModule, DecimalPipe, Location } from '@angular/common';
import { RouterLink } from '@angular/router';
import { catchError, finalize, of } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';

import { FinanceApiService } from '../../core/services/finance-api.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { SearchHistoryService } from '../../core/services/search-history.service';
import { Asset } from '../../core/models/asset';

@Component({
  selector: 'app-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    DecimalPipe,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTooltipModule,
  ],
  templateUrl: './detail.html',
  styleUrl: './detail.scss',
})
export class Detail implements OnInit {
  /** Route param bound via withComponentInputBinding(). */
  readonly symbol = input.required<string>();

  protected readonly api = inject(FinanceApiService);
  private readonly location = inject(Location);
  private readonly snack = inject(MatSnackBar);
  protected readonly favorites = inject(FavoritesService);
  private readonly historyService = inject(SearchHistoryService);

  protected readonly asset = signal<Asset | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly normalizedSymbol = computed(() =>
    (this.symbol() ?? '').toUpperCase(),
  );
  protected readonly isCrypto = computed(() =>
    this.api.isCrypto(this.normalizedSymbol()),
  );
  protected readonly isFavorite = computed(() =>
    this.favorites.isFavorite(this.normalizedSymbol()),
  );
  protected readonly changeClass = computed(() => {
    const a = this.asset();
    if (!a) return 'text-flat';
    if (a.change > 0) return 'text-up';
    if (a.change < 0) return 'text-down';
    return 'text-flat';
  });

  /**
   * Using ngOnInit (instead of an effect) means the fetch runs exactly once
   * per component instance. If the user navigates from /detail/AAPL to
   * /detail/MSFT the router creates a new Detail instance, so ngOnInit fires
   * again — which is exactly what we want, without re-entrant effect issues.
   */
  ngOnInit(): void {
    const sym = this.normalizedSymbol();
    if (!sym) return;
    this.historyService.setLastSearch(sym);
    this.fetch(sym);
  }

  fetch(symbol: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.asset.set(null);

    this.api
      .getQuote(symbol)
      .pipe(
        catchError((err) => {
          this.error.set(err?.message ?? 'No se pudo obtener la cotización.');
          return of(null);
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((asset) => {
        if (asset) this.asset.set(asset);
      });
  }

  reload(): void {
    this.api.clearCache();
    this.fetch(this.normalizedSymbol());
  }

  toggleFavorite(): void {
    const sym = this.normalizedSymbol();
    const added = this.favorites.toggle(sym);
    this.snack.open(
      added ? `${sym} añadido a favoritos` : `${sym} eliminado de favoritos`,
      'OK',
      { duration: 2000 },
    );
  }

  goBack(): void {
    this.location.back();
  }
}
