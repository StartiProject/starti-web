import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { authInterceptor } from './auth.interceptor';
import { AuthResponse } from './auth.models';
import { AuthService } from './auth.service';

const session = (token: string): AuthResponse => ({
  accessToken: token,
  expiresAt: '2026-12-19T12:15:00Z',
  user: { id: '1', name: 'Ana Souza', email: 'ana@example.com', role: 'curator' },
});

describe('authInterceptor', () => {
  let http: HttpClient;
  let api: HttpTestingController;
  let auth: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    api = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => api.verify());

  async function logIn(token: string) {
    const done = firstValueFrom(auth.login({ email: 'ana@example.com', password: 'senha123' }));
    api.expectOne('/api/auth/login').flush(session(token));
    await done;
  }

  it('sends the access token as Bearer', async () => {
    await logIn('token-1');

    const call = firstValueFrom(http.get('/api/me'));
    const req = api.expectOne('/api/me');
    expect(req.request.headers.get('Authorization')).toBe('Bearer token-1');
    req.flush({});
    await call;
  });

  it('sends the same token to the content service under /cms-api', async () => {
    await logIn('token-1');

    const call = firstValueFrom(http.get('/cms-api/api/rascunhos'));
    const req = api.expectOne('/cms-api/api/rascunhos');
    expect(req.request.headers.get('Authorization')).toBe('Bearer token-1');
    req.flush({});
    await call;
  });

  it('does not send the token to other hosts', async () => {
    await logIn('token-1');

    const call = firstValueFrom(http.get('https://example.com/api/x'));
    const req = api.expectOne('https://example.com/api/x');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
    await call;
  });

  it('runs a single refresh for two simultaneous 401s and retries both', async () => {
    await logIn('expired');

    const first = firstValueFrom(http.get<{ n: number }>('/api/a'));
    const second = firstValueFrom(http.get<{ n: number }>('/api/b'));

    api.expectOne('/api/a').flush(null, { status: 401, statusText: 'Unauthorized' });
    api.expectOne('/api/b').flush(null, { status: 401, statusText: 'Unauthorized' });

    const refreshes = api.match('/api/auth/refresh');
    expect(refreshes.length).toBe(1);
    refreshes[0].flush(session('fresh'));

    const retryA = api.expectOne('/api/a');
    const retryB = api.expectOne('/api/b');
    expect(retryA.request.headers.get('Authorization')).toBe('Bearer fresh');
    expect(retryB.request.headers.get('Authorization')).toBe('Bearer fresh');
    retryA.flush({ n: 1 });
    retryB.flush({ n: 2 });

    expect(await first).toEqual({ n: 1 });
    expect(await second).toEqual({ n: 2 });
  });

  it('clears the session and goes to /entrar when the refresh fails', async () => {
    await logIn('expired');
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    const call = firstValueFrom(http.get('/api/me'));
    api.expectOne('/api/me').flush(null, { status: 401, statusText: 'Unauthorized' });
    api.expectOne('/api/auth/refresh').flush(null, { status: 401, statusText: 'Unauthorized' });

    await expect(call).rejects.toMatchObject({ status: 401 });
    expect(auth.isAuthenticated()).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/entrar'], { queryParams: { voltar: '/' } });
  });

  it('does not attach the token or retry on /api/auth routes', async () => {
    await logIn('token-1');

    const call = firstValueFrom(http.post('/api/auth/logout', null));
    const req = api.expectOne('/api/auth/logout');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush(null, { status: 401, statusText: 'Unauthorized' });

    await expect(call).rejects.toMatchObject({ status: 401 });
    api.expectNone('/api/auth/refresh');
  });
});
