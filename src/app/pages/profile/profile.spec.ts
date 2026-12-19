import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Profile } from '../../core/diagnostic/diagnostic.models';
import { diagnostic, profile, questionnaire } from '../../core/diagnostic/diagnostic.testing';
import { ProfilePage } from './profile';

describe('ProfilePage', () => {
  let api: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(HttpTestingController);
  });

  afterEach(() => api.verify());

  async function open(done: Profile | null) {
    const fixture = TestBed.createComponent(ProfilePage);
    api.expectOne('/api/diagnostic/questionnaire').flush(questionnaire);
    api
      .expectOne('/api/diagnostic/attempts/current')
      .flush(null, { status: 404, statusText: 'Not Found' });
    const req = api.expectOne('/api/profile');
    if (done) req.flush(done);
    else req.flush(null, { status: 404, statusText: 'Not Found' });
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('draws one bar per dimension with the value as text', async () => {
    const el: HTMLElement = (await open(profile)).nativeElement;

    const logica = el.querySelector<HTMLElement>('[data-dimension="logica"]')!;
    expect(logica.querySelector('.value')!.textContent).toBe('80 de 100');
    expect(logica.querySelector<HTMLElement>('.bar span')!.style.width).toBe('80%');
    expect(el.querySelector('.bar')!.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelectorAll('.scores li').length).toBe(2);
  });

  it('explains the two strongest dimensions and shows the context', async () => {
    const el: HTMLElement = (await open(profile)).nativeElement;

    const strong = Array.from(el.querySelectorAll('.strong h3')).map((h) => h.textContent);
    expect(strong).toEqual(['Lógica', 'Visual']);
    expect(el.querySelector('.context')!.textContent).toContain('Horas por semana');
  });

  it('redoes the diagnostic and goes to it', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = await open(profile);

    fixture.nativeElement.querySelector('.actions button').click();
    api.expectOne('/api/diagnostic/attempts').flush(diagnostic(1));
    await fixture.whenStable();

    expect(navigate).toHaveBeenCalledWith(['/diagnostico']);
  });

  it('points to the diagnostic when there is no profile yet', async () => {
    const el: HTMLElement = (await open(null)).nativeElement;
    expect(el.textContent).toContain('depois que você concluir o diagnóstico');
    expect(el.querySelector('a')!.getAttribute('href')).toBe('/diagnostico');
  });
});
