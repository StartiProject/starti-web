import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { UserRole } from './auth.models';
import { authGuard, curatorGuard, guestGuard } from './auth.guards';
import { AuthService } from './auth.service';
import { session } from './auth.testing';

@Component({ template: 'página' })
class Page {}

describe('auth guards', () => {
  let api: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'fila', canActivate: [authGuard, curatorGuard], component: Page },
          { path: 'entrar', canActivate: [guestGuard], component: Page },
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    api = TestBed.inject(HttpTestingController);
  });

  afterEach(() => api.verify());

  async function navigate(url: string, refresh: UserRole | 'fail') {
    const harness = await RouterTestingHarness.create();
    const navigation = harness.navigateByUrl(url);
    // O guard roda depois de alguns ciclos do roteador; espera a chamada de refresh aparecer.
    const req = await vi.waitFor(() => api.expectOne('/api/auth/refresh'));
    if (refresh === 'fail') {
      req.flush(null, { status: 401, statusText: 'Unauthorized' });
    } else {
      req.flush(session('t', refresh));
    }
    return navigation;
  }

  it('sends a visitor to /entrar keeping where they wanted to go', async () => {
    await navigate('/fila', 'fail');
    expect(TestBed.inject(Router).url).toBe('/entrar?voltar=%2Ffila');
  });

  it('lets a curator into the review queue', async () => {
    await navigate('/fila', 'curator');
    expect(TestBed.inject(Router).url).toBe('/fila');
  });

  it('ends the session of a common account and explains why', async () => {
    const navigation = navigate('/fila', 'member');
    const logout = await vi.waitFor(() => api.expectOne('/api/auth/logout'));
    logout.flush(null, { status: 204, statusText: 'No Content' });
    await navigation;

    expect(TestBed.inject(Router).url).toBe('/entrar?motivo=sem-acesso');
    expect(TestBed.inject(AuthService).isAuthenticated()).toBe(false);
  });

  it('sends a logged-in curator away from /entrar', async () => {
    await navigate('/entrar', 'curator');
    expect(TestBed.inject(Router).url).toBe('/fila');
  });
});
