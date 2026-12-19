import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { authGuard, termsGuard } from '../../core/auth/auth.guards';
import { AuthService } from '../../core/auth/auth.service';
import { TermsUpdate } from './terms-update';

@Component({ template: 'área logada' })
class LoggedArea {}

const user = (pendingTermsVersion: string | null) => ({
  id: '1',
  name: 'Ana',
  email: 'ana@example.com',
  pendingTermsVersion,
});

describe('terms update (US-13)', () => {
  let api: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'inicio', canActivate: [authGuard, termsGuard], component: LoggedArea },
            { path: 'termos/atualizacao', canActivate: [authGuard], component: TermsUpdate },
          ],
          withComponentInputBinding(),
        ),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    api = TestBed.inject(HttpTestingController);
  });

  afterEach(() => api.verify());

  async function enter(pending: string | null) {
    const harness = await RouterTestingHarness.create();
    const navigation = harness.navigateByUrl('/inicio');
    const req = await vi.waitFor(() => api.expectOne('/api/auth/refresh'));
    req.flush({ accessToken: 't', expiresAt: '2026-12-19T12:15:00Z', user: user(pending) });
    await navigation;
    return harness;
  }

  it('lets a person with the terms up to date into the logged area', async () => {
    await enter(null);
    expect(TestBed.inject(Router).url).toBe('/inicio');
  });

  it('blocks the logged area until the new version is accepted', async () => {
    const harness = await enter('2027-01');
    expect(TestBed.inject(Router).url).toBe('/termos/atualizacao?voltar=%2Finicio');
    expect(harness.routeNativeElement?.textContent).toContain('O que mudou');

    harness.routeNativeElement!.querySelector<HTMLButtonElement>('button')!.click();
    harness.detectChanges();
    api.expectNone('/api/me/consents');
    expect(harness.routeNativeElement?.textContent).toContain('aceite os termos');

    harness.routeNativeElement!.querySelector<HTMLInputElement>('input[type=checkbox]')!.click();
    harness.routeNativeElement!.querySelector<HTMLButtonElement>('button')!.click();
    const accept = api.expectOne('/api/me/consents');
    expect(accept.request.body).toEqual({ termsVersion: '2027-01' });
    accept.flush(user(null));
    await harness.fixture.whenStable();

    expect(TestBed.inject(AuthService).currentUser()?.pendingTermsVersion).toBeNull();
    expect(TestBed.inject(Router).url).toBe('/inicio');
  });
});
