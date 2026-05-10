import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./features/home/home').then((m) => m.Home),
    title: 'Home | Financial Tracker',
  },
  {
    path: 'detail/:symbol',
    loadComponent: () =>
      import('./features/detail/detail').then((m) => m.Detail),
    title: 'Detalle | Financial Tracker',
  },
  {
    path: 'favorites',
    loadComponent: () =>
      import('./features/favorites/favorites').then((m) => m.Favorites),
    title: 'Favoritos | Financial Tracker',
  },
  { path: '**', redirectTo: '' },
];
