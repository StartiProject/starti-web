import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';

/** As rotas de /api/auth usam o cookie, não o Bearer, e um 401 delas não deve disparar outro refresh. */
const isAuthEndpoint = (url: string) => url.startsWith('/api/auth/');

/** A API .NET (/api) e o serviço de conteúdo (/cms-api) aceitam o mesmo token (ADR 0016). */
const isOurApi = (url: string) => url.startsWith('/api/') || url.startsWith('/cms-api/');

const withBearer = (req: HttpRequest<unknown>, token: string | null) =>
  token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

/**
 * Anexa o token de acesso às chamadas das APIs. Num 401, tenta um único refresh (compartilhado entre as
 * requisições que falharam juntas) e repete a chamada. Se o refresh falhar, a sessão acabou: vai para
 * a tela de entrar com `voltar` apontando para onde a pessoa estava.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!isOurApi(req.url) || isAuthEndpoint(req.url)) return next(req);

  const auth = inject(AuthService);
  const router = inject(Router);

  return next(withBearer(req, auth.accessToken())).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401)
        return throwError(() => error);

      return auth.refresh().pipe(
        switchMap((token) => {
          if (!token) {
            void router.navigate(['/entrar'], { queryParams: { voltar: router.url } });
            return throwError(() => error);
          }
          return next(withBearer(req, token));
        }),
      );
    }),
  );
};
