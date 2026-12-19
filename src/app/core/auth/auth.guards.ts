import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Área logada: sem sessão, vai para /entrar e volta para cá depois do login. */
export const authGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.restore();
  return (
    auth.isAuthenticated() ||
    router.createUrlTree(['/entrar'], { queryParams: { voltar: state.url } })
  );
};

/** Telas de cadastro e de login: quem já está logado vai direto para a área logada. */
export const guestGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.restore();
  return !auth.isAuthenticated() || router.createUrlTree(['/inicio']);
};

/**
 * Área logada com termos em dia (US-13): quem aceitou uma versão anterior vê o que mudou e aceita a nova
 * antes de continuar. Vem depois do `authGuard` na rota.
 */
export const termsGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.restore();
  return (
    !auth.currentUser()?.pendingTermsVersion ||
    router.createUrlTree(['/termos/atualizacao'], { queryParams: { voltar: state.url } })
  );
};
