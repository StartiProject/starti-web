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
    fixture.componentRef.setInput('voltar', '/fila?pagina=2');
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    await submit('ana@example.com', 'senha123');
    api.expectOne('/api/auth/login').flush({
      accessToken: 't',
      expiresAt: '2026-12-19T12:15:00Z',
      user: { id: '1', name: 'Ana', email: 'ana@example.com', role: 'curator' },
    });

    expect(navigate).toHaveBeenCalledWith('/fila?pagina=2');
  });

  it('explains why a common account was sent back', async () => {
    fixture.componentRef.setInput('motivo', 'sem-acesso');
    await fixture.whenStable();

    expect(el.querySelector('[role=alert]')?.textContent).toContain(
      'Esta conta não tem acesso à curadoria.',
    );
  });

  it('does not offer account creation in the CMS', async () => {
    await fixture.whenStable();
    expect(el.textContent).not.toContain('Criar conta');
  });

  it('is ready again when the guard sends the person back here', async () => {
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(false);

    await submit('ana@example.com', 'senha123');
    api.expectOne('/api/auth/login').flush({
      accessToken: 't',
      expiresAt: '2026-12-19T12:15:00Z',
      user: { id: '1', name: 'Ana', email: 'ana@example.com', role: 'member' },
    });
    // A navegação termina numa promessa; espera ela e a próxima detecção de mudanças.
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();

    const button = el.querySelector<HTMLButtonElement>('button[type=submit]')!;
    expect(button.disabled).toBe(false);
    expect(button.textContent).toContain('Entrar');
    expect(el.querySelector<HTMLInputElement>('input[formcontrolname=password]')!.value).toBe('');
  });
});
