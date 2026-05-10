import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Observable, catchError, finalize, forkJoin, map, of } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';

import { FavoritesService } from '../../core/services/favorites.service';
import { FinanceApiService } from '../../core/services/finance-api.service';
import { Asset } from '../../core/models/asset';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';

interface FavoriteCard {
  symbol: string;
  asset: Asset | null;
  error?: string;
}

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    DecimalPipe,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDialogModule,
    MatTooltipModule,
    MatDividerModule,
  ],
  templateUrl: './favorites.html',
  styleUrl: './favorites.scss',
})
export class Favorites implements OnInit {
  protected readonly favorites = inject(FavoritesService);
  protected readonly api = inject(FinanceApiService);
  private readonly router = inject(Router);
  private readonly snack = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);

  protected readonly cards = signal<FavoriteCard[]>([]);
  protected readonly loading = signal(false);

  /**
   * Load the current favourites once when the component mounts.
   * We intentionally do NOT subscribe to favourites changes via an effect,
   * because `remove()` already updates the local `cards` signal synchronously.
   */
  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    const list = this.favorites.favorites();
    if (list.length === 0) {
      this.cards.set([]);
      return;
    }
    this.loading.set(true);

    // Each request emits a FavoriteCard (success or error) so forkJoin never fails.
    const requests: Observable<FavoriteCard>[] = list.map((sym) =>
      this.api.getQuote(sym).pipe(
        map((asset) => ({ symbol: sym, asset }) as FavoriteCard),
        catchError((err) =>
          of<FavoriteCard>({
            symbol: sym,
            asset: null,
            error: err?.message ?? 'Error al consultar',
          }),
        ),
      ),
    );

    forkJoin(requests)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe((cards) => this.cards.set(cards));
  }

  refreshFromButton(): void {
    this.api.clearCache();
    this.refresh();
  }

  open(symbol: string): void {
    this.router.navigate(['/detail', symbol]);
  }

  remove(symbol: string, event: MouseEvent): void {
    event.stopPropagation();
    this.favorites.remove(symbol);
    // Keep the local cards list in sync without a new network call.
    this.cards.update((cs) => cs.filter((c) => c.symbol !== symbol));
    this.snack
      .open(`${symbol} eliminado de favoritos`, 'Deshacer', { duration: 4000 })
      .onAction()
      .subscribe(() => {
        this.favorites.add(symbol);
        this.refresh();
      });
  }

  clearAll(): void {
    const ref = this.dialog.open(ConfirmDialog, {
      data: {
        title: 'Vaciar favoritos',
        message:
          '¿Seguro que quieres eliminar todos los favoritos? Esta acción no se puede deshacer.',
        confirmLabel: 'Vaciar',
        confirmColor: 'warn',
      },
    });
    ref.afterClosed().subscribe((ok) => {
      if (ok) {
        this.favorites.clear();
        this.cards.set([]);
        this.snack.open('Favoritos vaciados', 'OK', { duration: 2000 });
      }
    });
  }

  changeClass(a: Asset | null): string {
    if (!a) return 'text-flat';
    if (a.change > 0) return 'text-up';
    if (a.change < 0) return 'text-down';
    return 'text-flat';
  }

  isCrypto(symbol: string): boolean {
    return this.api.isCrypto(symbol);
  }
}
