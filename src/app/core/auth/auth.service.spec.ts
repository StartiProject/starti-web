import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { AuthService, safeReturnUrl } from './auth.service';

describe('AuthService', () => {
  let api: HttpTestingController;
  let auth: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => api.verify());

  it('keeps the user and first name after login, and clears them on logout', async () => {
    const login = firstValueFrom(auth.login({ email: 'ana@example.com', password: 'senha123' }));
    api.expectOne('/api/auth/login').flush({
      accessToken: 't',
      expiresAt: '2026-12-19T12:15:00Z',
      user: { id: '1', name: 'Ana Souza', email: 'ana@example.com', role: 'curator' },
    });
    await login;

    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.firstName()).toBe('Ana');
    expect(auth.isCurator()).toBe(true);
    expect(auth.accessToken()).toBe('t');

    const logout = firstValueFrom(auth.logout(), { defaultValue: undefined });
    api.expectOne('/api/auth/logout').flush(null, { status: 204, statusText: 'No Content' });
    await logout;

    expect(auth.isAuthenticated()).toBe(false);
  });

  it('restores the session only once per app load', async () => {
    const first = auth.restore();
    const second = auth.restore();
    api.expectOne('/api/auth/refresh').flush(null, { status: 401, statusText: 'Unauthorized' });
    await Promise.all([first, second]);

    expect(auth.isAuthenticated()).toBe(false);
  });

  it('accepts only internal return URLs', () => {
    expect(safeReturnUrl('/fila?x=1')).toBe('/fila?x=1');
    expect(safeReturnUrl('//evil.example')).toBe('/fila');
    expect(safeReturnUrl('https://evil.example')).toBe('/fila');
    expect(safeReturnUrl('/\\evil.example')).toBe('/fila');
    expect(safeReturnUrl(undefined)).toBe('/fila');
  });
});
