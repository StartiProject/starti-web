import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from './home';

describe('Home', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function status(fixture: { nativeElement: HTMLElement }): string {
    return fixture.nativeElement.querySelector('[role=status]')?.textContent?.trim() ?? '';
  }

  it('shows the API version when the API answers', async () => {
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();

    http
      .expectOne('/api/system/info')
      .flush({ name: 'StartTI', version: '0.1.0', environment: 'Development' });
    await fixture.whenStable();

    expect(status(fixture)).toContain('API online · v0.1.0');
  });

  it('shows the offline state when the API fails', async () => {
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();

    http
      .expectOne('/api/system/info')
      .flush('erro', { status: 503, statusText: 'Service Unavailable' });
    await fixture.whenStable();

    expect(status(fixture)).toContain('API indisponível');
  });
});
