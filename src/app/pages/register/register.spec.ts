import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Register } from './register';

describe('Register', () => {
  let fixture: ComponentFixture<Register>;
  let api: HttpTestingController;
  let el: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [Register],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Register);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  afterEach(() => api.verify());

  function type(name: string, value: string) {
    const input = el.querySelector<HTMLInputElement>(`input[formcontrolname=${name}]`)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
  }

  function check(name: string) {
    el.querySelector<HTMLInputElement>(`mat-checkbox[formcontrolname=${name}] input`)!.click();
  }

  const submitButton = () => el.querySelector<HTMLButtonElement>('button[type=submit]')!;

  async function fillValid() {
    type('name', 'Ana Souza');
    type('email', 'ana@example.com');
    type('password', 'senha123');
    check('isAdult');
    check('acceptedTerms');
    await fixture.whenStable();
  }

  it('keeps the button disabled until 18+ and the terms are checked', async () => {
    expect(submitButton().disabled).toBe(true);
    check('isAdult');
    await fixture.whenStable();
    expect(submitButton().disabled).toBe(true);
    check('acceptedTerms');
    await fixture.whenStable();
    expect(submitButton().disabled).toBe(false);
  });

  it('shows the password rule on the field', async () => {
    type('password', 'somenteletras');
    await fixture.whenStable();
    expect(el.textContent).toContain('Use letras e números na senha.');

    type('password', 'abc1');
    await fixture.whenStable();
    expect(el.textContent).toContain('Use pelo menos 8 caracteres.');
  });

  it('links to the full terms', () => {
    expect(el.querySelector('a[href="/termos"]')?.textContent).toContain('versão 2027-01');
  });

  it('sends the current terms version and goes to /inicio', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    await fillValid();
    submitButton().click();

    const req = api.expectOne('/api/auth/register');
    expect(req.request.body).toEqual({
      name: 'Ana Souza',
      email: 'ana@example.com',
      password: 'senha123',
      isAdult: true,
      acceptedTermsVersion: '2027-01',
    });
    req.flush({
      accessToken: 't',
      expiresAt: '2026-12-19T12:15:00Z',
      user: { id: '1', name: 'Ana Souza', email: 'ana@example.com', pendingTermsVersion: null },
    });

    expect(navigate).toHaveBeenCalledWith('/inicio');
  });

  it('shows the generic message when the account cannot be created', async () => {
    await fillValid();
    submitButton().click();

    api.expectOne('/api/auth/register').flush(
      {
        title: 'Não foi possível criar a conta com esses dados.',
        code: 'auth.registration_rejected',
      },
      { status: 409, statusText: 'Conflict' },
    );
    await fixture.whenStable();

    expect(el.querySelector('[role=alert]')?.textContent).toContain(
      'Não foi possível criar a conta com esses dados.',
    );
  });

  it('puts API field errors on the matching field', async () => {
    await fillValid();
    submitButton().click();

    api
      .expectOne('/api/auth/register')
      .flush(
        { title: 'Dados inválidos.', errors: { email: ['Informe um e-mail válido.'] } },
        { status: 400, statusText: 'Bad Request' },
      );
    await fixture.whenStable();

    expect(el.querySelector('mat-error')?.textContent).toContain('Informe um e-mail válido.');
    expect(el.querySelector('[role=alert]')).toBeNull();
  });
});
