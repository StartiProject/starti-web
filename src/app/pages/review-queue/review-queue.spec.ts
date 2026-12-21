import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaginaDeRascunhos } from '../../core/drafts/drafts.models';
import { ReviewQueue } from './review-queue';

const URL = '/cms-api/api/rascunhos';

describe('ReviewQueue', () => {
  let fixture: ComponentFixture<ReviewQueue>;
  let api: HttpTestingController;
  let el: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ReviewQueue],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ReviewQueue);
    el = fixture.nativeElement;
    // Só dispara a requisição; whenStable esperaria a resposta, que cada teste dá.
    fixture.detectChanges();
  });

  afterEach(() => api.verify());

  async function respond(page: PaginaDeRascunhos) {
    api.expectOne(URL).flush(page);
    await fixture.whenStable();
  }

  it('says when there is nothing to review', async () => {
    await respond({ itens: [], pagina: 1, tamanho: 20, total: 0 });

    expect(el.textContent).toContain('Nenhum rascunho esperando revisão.');
  });

  it('lists the drafts waiting for review', async () => {
    await respond({
      itens: [
        {
          id: 'a',
          tipo: 'trilha',
          titulo: 'Primeiros passos em dados',
          status: 'pendente',
          criado_em: '2027-01-10T12:00:00Z',
        },
      ],
      pagina: 1,
      tamanho: 20,
      total: 1,
    });

    const items = el.querySelectorAll('li.draft');
    expect(items.length).toBe(1);
    expect(items[0].textContent).toContain('Primeiros passos em dados');
    expect(el.textContent).toContain('1 rascunho');
  });

  it('offers a retry when the service fails', async () => {
    api.expectOne(URL).flush(null, { status: 503, statusText: 'Unavailable' });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[role=alert]')?.textContent).toContain(
      'Não foi possível carregar a fila',
    );

    el.querySelector<HTMLButtonElement>('.notice button')!.click();
    fixture.detectChanges();
    await respond({ itens: [], pagina: 1, tamanho: 20, total: 0 });

    expect(el.textContent).toContain('Nenhum rascunho esperando revisão.');
  });
});
