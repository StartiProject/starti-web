import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, map, of, shareReplay } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest, User } from './auth.models';

interface Session {
  accessToken: string;
  user: User;
}

/**
 * Sessão do usuário. O token de acesso fica só em memória (nunca em localStorage); o token de renovação
 * vive no cookie HttpOnly que a API grava, e o JavaScript não consegue ler. Ao recarregar a página,
 * `restore()` usa esse cookie para recuperar a sessão (ADR 0005).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly session = signal<Session | null>(null);
  private refreshInFlight: Observable<string | null> | null = null;
  private restored: Promise<void> | null = null;

  readonly currentUser = computed(() => this.session()?.user ?? null);
  readonly isAuthenticated = computed(() => this.session() !== null);
  readonly firstName = computed(() => this.currentUser()?.name.split(' ')[0] ?? '');

  accessToken(): string | null {
    return this.session()?.accessToken ?? null;
  }

  /** Tenta recuperar a sessão uma vez por carregamento do app. Os guards esperam por ela. */
  restore(): Promise<void> {
    this.restored ??= new Promise((resolve) => {
      this.refresh().subscribe({ complete: () => resolve() });
    });
    return this.restored;
  }

  register(body: RegisterRequest): Observable<User> {
    return this.http.post<AuthResponse>('/api/auth/register', body).pipe(map((r) => this.start(r)));
  }

  login(body: LoginRequest): Observable<User> {
    return this.http.post<AuthResponse>('/api/auth/login', body).pipe(map((r) => this.start(r)));
  }

  logout(): Observable<void> {
    return this.http.post<void>('/api/auth/logout', null).pipe(
      catchError(() => of(undefined)),
      finalize(() => this.clear()),
    );
  }

  /**
   * Troca o cookie de renovação por um novo token de acesso. Chamadas simultâneas compartilham a mesma
   * requisição: a API gira o token a cada uso, então dois refreshes paralelos derrubariam a sessão.
   */
  refresh(): Observable<string | null> {
    this.refreshInFlight ??= this.http.post<AuthResponse>('/api/auth/refresh', null).pipe(
      map((r) => {
        this.start(r);
        return r.accessToken;
      }),
      catchError(() => {
        this.clear();
        return of(null);
      }),
      finalize(() => (this.refreshInFlight = null)),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    return this.refreshInFlight;
  }

  /** Aceita a versão atual dos termos (US-13). A API devolve o usuário já sem pendência. */
  acceptTerms(termsVersion: string): Observable<User> {
    return this.http.post<User>('/api/me/consents', { termsVersion }).pipe(
      map((user) => {
        this.session.update((s) => (s ? { ...s, user } : s));
        return user;
      }),
    );
  }

  clear(): void {
    this.session.set(null);
  }

  private start(response: AuthResponse): User {
    this.session.set({ accessToken: response.accessToken, user: response.user });
    return response.user;
  }
}

/** Aceita só caminhos internos em `voltar`, para o link de login não virar um redirecionamento aberto. */
export function safeReturnUrl(value: string | null | undefined, fallback = '/inicio'): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\'))
    return fallback;
  return value;
}
