import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';

import { SearchHistoryService } from '../../core/services/search-history.service';
import { FavoritesService } from '../../core/services/favorites.service';

/**
 * Popular tickers shown as quick-access chips.
 * Using a fixed list (instead of the SYMBOL_SEARCH autocomplete endpoint)
 * avoids spending API requests just for navigation.
 */
const POPULAR: { symbol: string; name: string }[] = [
  { symbol: 'AAPL', name: 'Apple Inc.' },
  { symbol: 'MSFT', name: 'Microsoft' },
  { symbol: 'GOOGL', name: 'Alphabet' },
  { symbol: 'AMZN', name: 'Amazon' },
  { symbol: 'TSLA', name: 'Tesla' },
  { symbol: 'NVDA', name: 'NVIDIA' },
  { symbol: 'META', name: 'Meta Platforms' },
  { symbol: 'IBM', name: 'IBM' },
];

const POPULAR_CRYPTO: { symbol: string; name: string }[] = [
  { symbol: 'BTC', name: 'Bitcoin' },
  { symbol: 'ETH', name: 'Ethereum' },
  { symbol: 'SOL', name: 'Solana' },
  { symbol: 'ADA', name: 'Cardano' },
];

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatListModule,
    MatDividerModule,
    MatTooltipModule,
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly router = inject(Router);
  protected readonly history = inject(SearchHistoryService);
  protected readonly favorites = inject(FavoritesService);

  protected readonly popular = POPULAR;
  protected readonly popularCrypto = POPULAR_CRYPTO;
  protected readonly searchCtrl = new FormControl<string>('', { nonNullable: true });

  /** Navigate to detail — called on Enter, button press, or chip click. */
  go(symbol?: string): void {
    const raw = symbol ?? this.searchCtrl.value;
    const sym = (raw ?? '').toString().trim().toUpperCase();
    if (!sym) return;
    this.router.navigate(['/detail', sym]);
  }
}
