import { Routes } from '@angular/router';
import { authGuard, curatorGuard, guestGuard } from './core/auth/auth.guards';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'fila' },
  {
    path: 'entrar',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
    title: 'Entrar · StartTI Curadoria',
  },
  {
    path: 'fila',
    canActivate: [authGuard, curatorGuard],
    loadComponent: () => import('./pages/review-queue/review-queue').then((m) => m.ReviewQueue),
    title: 'Fila de revisão · StartTI Curadoria',
  },
  { path: '**', redirectTo: 'fila' },
];
