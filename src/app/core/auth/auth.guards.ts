import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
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

/** Tela de login: quem já está logado vai direto para a fila. */
export const guestGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.restore();
  return !auth.isAuthenticated() || router.createUrlTree(['/fila']);
};

/**
 * O CMS é só da curadoria (US-18, ADR 0016). Uma conta comum que entra aqui tem a sessão encerrada e volta para
 * /entrar com o motivo, para não ficar logada num lugar onde não pode fazer nada. Vem depois do `authGuard`.
 */
export const curatorGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.restore();
  // O Angular roda os guards da rota juntos. Sem sessão, quem decide é o authGuard (vem antes e tem prioridade).
  if (!auth.isAuthenticated() || auth.isCurator()) return true;
  await firstValueFrom(auth.logout(), { defaultValue: undefined });
  return router.createUrlTree(['/entrar'], { queryParams: { motivo: 'sem-acesso' } });
};
