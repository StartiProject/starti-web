import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Diagnostic } from '../../core/diagnostic/diagnostic.models';
import { diagnostic, profile, questionnaire } from '../../core/diagnostic/diagnostic.testing';
import { DiagnosticPage } from './diagnostic';

describe('DiagnosticPage', () => {
  let fixture: ComponentFixture<DiagnosticPage>;
  let api: HttpTestingController;
  let el: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(HttpTestingController);
  });

  afterEach(() => api.verify());

  async function open(current: Diagnostic | null) {
    fixture = TestBed.createComponent(DiagnosticPage);
    el = fixture.nativeElement;
    api.expectOne('/api/diagnostic/questionnaire').flush(questionnaire);
    const cur = api.expectOne('/api/diagnostic/attempts/current');
    if (current) cur.flush(current);
    else cur.flush(null, { status: 404, statusText: 'Not Found' });
    api.expectOne('/api/profile').flush(null, { status: 404, statusText: 'Not Found' });
    await settle();
  }

  async function settle() {
    await fixture.whenStable();
    fixture.detectChanges();
  }

  const visibleStep = () =>
    Array.from(el.querySelectorAll<HTMLElement>('[role="tabpanel"]')).find(
      (p) => !p.hasAttribute('inert') && p.getAttribute('aria-expanded') !== 'false',
    )!;
  const button = (text: string) =>
    Array.from(visibleStep().querySelectorAll('button')).find((b) =>
      b.textContent?.includes(text),
    )!;
  function choose(value: string | number) {
    visibleStep().querySelector<HTMLInputElement>(`[data-value="${value}"] input`)!.click();
    fixture.detectChanges();
  }

  it('shows the introduction with the size of the questionnaire, then starts', async () => {
    await open(null);
    expect(el.textContent).toContain('São 2 perguntas rápidas, em 2 etapas');

    el.querySelector<HTMLButtonElement>('.intro button')!.click();
    api.expectOne('/api/diagnostic/attempts').flush(diagnostic(1));
    await settle();

    expect(el.querySelector('mat-stepper')).not.toBeNull();
    expect(visibleStep().textContent).toContain('Quantas horas?');
  });

  it('does not move on while a question is unanswered', async () => {
    await open(diagnostic(1));

    button('Continuar').click();
    await settle();

    api.expectNone('/api/diagnostic/attempts/d1/answers');
    expect(visibleStep().textContent).toContain('Responda todas as perguntas deste bloco');
    expect(visibleStep().textContent).toContain('Escolha uma opção.');
  });

  it('saves the block, goes forward and back keeping the answer', async () => {
    await open(diagnostic(1));

    choose('ate-5');
    button('Continuar').click();
    const req = api.expectOne('/api/diagnostic/attempts/d1/answers');
    expect(req.request.body.answers).toEqual({ horas: { optionId: 'ate-5', scale: null } });
    req.flush(diagnostic(2, { horas: { optionId: 'ate-5', scale: null } }));
    await settle();
    expect(visibleStep().textContent).toContain('Gosto de lógica');

    button('Voltar').click();
    await settle();
    expect(visibleStep().textContent).toContain('Quantas horas?');
    expect(
      visibleStep().querySelector<HTMLInputElement>('[data-value="ate-5"] input')!.checked,
    ).toBe(true);
  });

  it('resumes at the first block with a missing answer', async () => {
    await open(diagnostic(2, { horas: { optionId: 'ate-5', scale: null } }));
    expect(visibleStep().textContent).toContain('Gosto de lógica');
  });

  it('completes on the last block and opens the profile', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    await open(diagnostic(2, { horas: { optionId: 'ate-5', scale: null } }));

    choose(4);
    button('Concluir').click();
    const save = api.expectOne('/api/diagnostic/attempts/d1/answers');
    expect(save.request.body.answers).toEqual({ logica: { optionId: null, scale: 4 } });
    save.flush(
      diagnostic(3, {
        horas: { optionId: 'ate-5', scale: null },
        logica: { optionId: null, scale: 4 },
      }),
    );
    await vi.waitFor(() => api.expectOne('/api/diagnostic/attempts/d1/complete').flush(profile));
    await settle();

    expect(navigate).toHaveBeenCalledWith(['/perfil']);
  });

  it('warns about the other tab and shows the answers saved there', async () => {
    await open(diagnostic(1));

    choose('ate-5');
    button('Continuar').click();
    api
      .expectOne('/api/diagnostic/attempts/d1/answers')
      .flush({ title: 'Alterado em outra aba.' }, { status: 409, statusText: 'Conflict' });
    await vi.waitFor(() =>
      api
        .expectOne('/api/diagnostic/attempts/current')
        .flush(diagnostic(5, { horas: { optionId: 'mais-5', scale: null } })),
    );
    await settle();

    expect(el.querySelector('.notice')?.textContent).toContain('alterado em outra aba');
    expect(
      visibleStep().querySelector<HTMLInputElement>('[data-value="mais-5"] input')!.checked,
    ).toBe(true);
  });
});
