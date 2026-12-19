import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Login } from './login';

describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  let api: HttpTestingController;
  let el: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Login);
    el = fixture.nativeElement;
  });

  afterEach(() => api.verify());

  async function submit(email: string, password: string) {
    await fixture.whenStable();
    for (const [name, value] of [
      ['email', email],
      ['password', password],
    ]) {
      const input = el.querySelector<HTMLInputElement>(`input[formcontrolname=${name}]`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
  }

  it('does not call the API with empty fields', async () => {
    await submit('', '');
    api.expectNone('/api/auth/login');
    expect(el.textContent).toContain('Campo obrigatório.');
  });

  it('shows the generic message on wrong credentials', async () => {
    await submit('ana@example.com', 'errada123');
    api
      .expectOne('/api/auth/login')
      .flush(
        { title: 'E-mail ou senha incorretos.', code: 'auth.invalid_credentials' },
        { status: 401, statusText: 'Unauthorized' },
      );
    await fixture.whenStable();

    expect(el.querySelector('[role=alert]')?.textContent).toContain('E-mail ou senha incorretos.');
  });

  it('goes back to the page in `voltar` after logging in', async () => {
    fixture.componentRef.setInput('voltar', '/inicio?aba=plano');
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    await submit('ana@example.com', 'senha123');
    api.expectOne('/api/auth/login').flush({
      accessToken: 't',
      expiresAt: '2026-12-19T12:15:00Z',
      user: { id: '1', name: 'Ana', email: 'ana@example.com', pendingTermsVersion: null },
    });

    expect(navigate).toHaveBeenCalledWith('/inicio?aba=plano');
  });
});
