import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { authGuard, guestGuard } from './auth.guards';

@Component({ template: 'página' })
class Page {}

describe('auth guards', () => {
  let api: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'inicio', canActivate: [authGuard], component: Page },
          { path: 'entrar', canActivate: [guestGuard], component: Page },
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    api = TestBed.inject(HttpTestingController);
  });

  afterEach(() => api.verify());

  async function navigate(url: string, refresh: 'ok' | 'fail') {
    const harness = await RouterTestingHarness.create();
    const navigation = harness.navigateByUrl(url);
    // O guard roda depois de alguns ciclos do roteador; espera a chamada de refresh aparecer.
    const req = await vi.waitFor(() => api.expectOne('/api/auth/refresh'));
    if (refresh === 'ok') {
      req.flush({
        accessToken: 't',
        expiresAt: '2026-12-19T12:15:00Z',
        user: { id: '1', name: 'Ana', email: 'ana@example.com', pendingTermsVersion: null },
      });
    } else {
      req.flush(null, { status: 401, statusText: 'Unauthorized' });
    }
    await navigation;
    return TestBed.inject(Router).url;
  }

  it('sends a visitor to /entrar keeping where they wanted to go', async () => {
    expect(await navigate('/inicio', 'fail')).toBe('/entrar?voltar=%2Finicio');
  });

  it('lets a restored session into the logged area', async () => {
    expect(await navigate('/inicio', 'ok')).toBe('/inicio');
  });

  it('sends a logged-in person away from /entrar', async () => {
    expect(await navigate('/entrar', 'ok')).toBe('/inicio');
  });
});
