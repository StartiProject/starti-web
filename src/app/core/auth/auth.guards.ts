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
