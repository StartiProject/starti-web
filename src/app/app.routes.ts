import { Routes } from '@angular/router';
import { authGuard, guestGuard, termsGuard } from './core/auth/auth.guards';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
    title: 'StartTI',
  },
  {
    path: 'cadastro',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/register/register').then((m) => m.Register),
    title: 'Criar conta · StartTI',
  },
  {
    path: 'entrar',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
    title: 'Entrar · StartTI',
  },
  {
    path: 'inicio',
    canActivate: [authGuard, termsGuard],
    loadComponent: () => import('./pages/start/start').then((m) => m.Start),
    title: 'Início · StartTI',
  },
  {
    path: 'diagnostico',
    canActivate: [authGuard, termsGuard],
    loadComponent: () => import('./pages/diagnostic/diagnostic').then((m) => m.DiagnosticPage),
    title: 'Diagnóstico · StartTI',
  },
  {
    path: 'perfil',
    canActivate: [authGuard, termsGuard],
    loadComponent: () => import('./pages/profile/profile').then((m) => m.ProfilePage),
    title: 'Seu perfil · StartTI',
  },
  {
    path: 'termos/atualizacao',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/terms-update/terms-update').then((m) => m.TermsUpdate),
    title: 'Termos atualizados · StartTI',
  },
  {
    path: 'termos',
    loadComponent: () => import('./pages/terms/terms').then((m) => m.Terms),
    title: 'Termos · StartTI',
  },
  { path: '**', redirectTo: '' },
];
