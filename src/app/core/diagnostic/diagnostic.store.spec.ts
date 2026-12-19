import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Diagnostic, Profile } from './diagnostic.models';
import { diagnostic, profile, questionnaire } from './diagnostic.testing';
import { AuthService } from '../auth/auth.service';
import { DiagnosticStore } from './diagnostic.store';

describe('DiagnosticStore', () => {
  let store: InstanceType<typeof DiagnosticStore>;
  let api: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(DiagnosticStore);
    api = TestBed.inject(HttpTestingController);
  });

  afterEach(() => api.verify());

  async function load(current: Diagnostic | null, done: Profile | null) {
    const loading = store.load();
    api.expectOne('/api/diagnostic/questionnaire').flush(questionnaire);
    const notFound = { status: 404, statusText: 'Not Found' };
    const cur = api.expectOne('/api/diagnostic/attempts/current');
    if (current) cur.flush(current);
    else cur.flush(null, notFound);
    const prof = api.expectOne('/api/profile');
    if (done) prof.flush(done);
    else prof.flush(null, notFound);
    await loading;
  }

  it('starts as not-started when there is nothing yet', async () => {
    await load(null, null);
    expect(store.loaded()).toBe(true);
    expect(store.stage()).toBe('not-started');
  });

  it('resumes the diagnostic in progress with its saved answers', async () => {
    await load(diagnostic(7, { horas: { optionId: 'ate-5', scale: null } }), null);
    expect(store.stage()).toBe('in-progress');
    expect(store.answers()['horas'].optionId).toBe('ate-5');
  });

  it('shows the profile when the last diagnostic is completed', async () => {
    await load(null, profile);
    expect(store.stage()).toBe('completed');
  });

  it('saves a block sending the row version and keeps the new one', async () => {
    await load(diagnostic(7), null);

    const saving = store.saveAnswers({ horas: { optionId: 'ate-5', scale: null } });
    const req = api.expectOne('/api/diagnostic/attempts/d1/answers');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({
      version: 7,
      answers: { horas: { optionId: 'ate-5', scale: null } },
    });
    req.flush(diagnostic(8, { horas: { optionId: 'ate-5', scale: null } }));

    expect(await saving).toBe(true);
    expect(store.diagnostic()?.version).toBe(8);
    expect(store.busy()).toBe(false);
  });

  it('reloads from the server and flags the conflict on 409', async () => {
    await load(diagnostic(7), null);

    const saving = store.saveAnswers({ horas: { optionId: 'ate-5', scale: null } });
    api.expectOne('/api/diagnostic/attempts/d1/answers').flush(
      {
        title: 'Este diagnóstico foi alterado em outra aba.',
        code: 'diagnostic.changed_elsewhere',
      },
      { status: 409, statusText: 'Conflict' },
    );
    await vi.waitFor(() =>
      api
        .expectOne('/api/diagnostic/attempts/current')
        .flush(diagnostic(9, { horas: { optionId: 'mais-5', scale: null } })),
    );

    expect(await saving).toBe(false);
    expect(store.conflict()).toBe(true);
    expect(store.diagnostic()?.version).toBe(9);
    expect(store.answers()['horas'].optionId).toBe('mais-5');
  });

  it('keeps the API message on other errors', async () => {
    await load(diagnostic(7), null);

    const saving = store.saveAnswers({});
    api
      .expectOne('/api/diagnostic/attempts/d1/answers')
      .flush(
        { title: 'Responda ao menos uma pergunta.' },
        { status: 400, statusText: 'Bad Request' },
      );

    expect(await saving).toBe(false);
    expect(store.error()).toBe('Responda ao menos uma pergunta.');
    expect(store.conflict()).toBe(false);
  });

  it('completes and switches to the profile', async () => {
    await load(diagnostic(8), null);

    const completing = store.complete();
    const req = api.expectOne('/api/diagnostic/attempts/d1/complete');
    expect(req.request.body).toEqual({ version: 8 });
    req.flush(profile);

    expect(await completing).toBe(true);
    expect(store.stage()).toBe('completed');
    expect(store.profile()?.strongest).toEqual(['logica', 'visual']);
  });

  it('starts a new diagnostic to redo it, keeping the last profile until it is completed', async () => {
    await load(null, profile);

    const starting = store.start();
    api
      .expectOne('/api/diagnostic/attempts')
      .flush(diagnostic(1), { status: 201, statusText: 'Created' });

    expect(await starting).toBe(true);
    expect(store.stage()).toBe('in-progress');
    expect(store.profile()).toEqual(profile);
  });

  it('forgets everything when the person logs out', async () => {
    const auth = TestBed.inject(AuthService);
    const login = auth.login({ email: 'ana@example.com', password: 'senha123' }).subscribe();
    api.expectOne('/api/auth/login').flush({
      accessToken: 't',
      expiresAt: '2026-12-19T12:15:00Z',
      user: { id: 'u1', name: 'Ana', email: 'ana@example.com', pendingTermsVersion: null },
    });
    login.unsubscribe();
    TestBed.tick();
    await load(null, profile);

    auth.clear();
    TestBed.tick();

    expect(store.profile()).toBeNull();
    expect(store.loaded()).toBe(false);
  });
});
