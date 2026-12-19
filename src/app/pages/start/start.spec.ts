import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Diagnostic, Profile } from '../../core/diagnostic/diagnostic.models';
import { diagnostic, profile, questionnaire } from '../../core/diagnostic/diagnostic.testing';
import { Start } from './start';

describe('Start', () => {
  let api: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(HttpTestingController);
  });

  afterEach(() => api.verify());

  async function nextStep(current: Diagnostic | null, done: Profile | null) {
    const fixture = TestBed.createComponent(Start);
    const notFound = { status: 404, statusText: 'Not Found' };
    api.expectOne('/api/diagnostic/questionnaire').flush(questionnaire);
    const cur = api.expectOne('/api/diagnostic/attempts/current');
    if (current) cur.flush(current);
    else cur.flush(null, notFound);
    const prof = api.expectOne('/api/profile');
    if (done) prof.flush(done);
    else prof.flush(null, notFound);
    await fixture.whenStable();
    fixture.detectChanges();
    const link: HTMLAnchorElement = fixture.nativeElement.querySelector('.next-step a');
    return { text: link.textContent?.trim(), href: link.getAttribute('href') };
  }

  it('invites to start when there is no diagnostic', async () => {
    expect(await nextStep(null, null)).toEqual({
      text: 'Fazer meu diagnóstico',
      href: '/diagnostico',
    });
  });

  it('offers to continue a diagnostic in progress', async () => {
    expect(await nextStep(diagnostic(2), null)).toEqual({
      text: 'Continuar o diagnóstico',
      href: '/diagnostico',
    });
  });

  it('links to the profile once it is completed', async () => {
    expect(await nextStep(null, profile)).toEqual({ text: 'Ver meu perfil', href: '/perfil' });
  });
});
