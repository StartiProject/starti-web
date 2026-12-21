import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { Header } from './header';

describe('Header', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('shows only the brand to visitors', async () => {
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Curadoria');
    expect(text).not.toContain('Sair');
  });

  it('greets the person by first name and offers Sair', async () => {
    const auth = TestBed.inject(AuthService);
    const api = TestBed.inject(HttpTestingController);
    const login = firstValueFrom(auth.login({ email: 'ana@example.com', password: 'senha123' }));
    api.expectOne('/api/auth/login').flush({
      accessToken: 't',
      expiresAt: '2026-12-19T12:15:00Z',
      user: { id: '1', name: 'Ana Souza', email: 'ana@example.com', role: 'curator' },
    });
    await login;

    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Olá, Ana');
    expect(text).toContain('Sair');
  });
});
