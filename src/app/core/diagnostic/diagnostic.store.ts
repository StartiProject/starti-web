import { HttpErrorResponse } from '@angular/common/http';
import { computed, effect, inject, untracked } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { readProblem } from '../http/problem';
import { DiagnosticApi } from './diagnostic.api';
import { Answers, Diagnostic, Profile, Questionnaire } from './diagnostic.models';

export type DiagnosticStage = 'not-started' | 'in-progress' | 'completed';

interface DiagnosticState {
  questionnaire: Questionnaire | null;
  /** Diagnóstico em andamento, se houver. */
  diagnostic: Diagnostic | null;
  /** Perfil do diagnóstico concluído mais recente, se houver. */
  profile: Profile | null;
  loaded: boolean;
  busy: boolean;
  /** Outra aba gravou antes desta: as respostas foram recarregadas do servidor. */
  conflict: boolean;
  error: string | null;
}

const initialState: DiagnosticState = {
  questionnaire: null,
  diagnostic: null,
  profile: null,
  loaded: false,
  busy: false,
  conflict: false,
  error: null,
};

const isConflict = (error: unknown) => error instanceof HttpErrorResponse && error.status === 409;

/**
 * Estado do diagnóstico (ADR 0012). Fala com a API pelo `DiagnosticApi` e guarda a versão da linha que
 * cada gravação devolve. Num 409, recarrega o diagnóstico do servidor e marca `conflict` para a tela avisar.
 */
export const DiagnosticStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(({ diagnostic, profile }) => ({
    stage: computed<DiagnosticStage>(() =>
      diagnostic() ? 'in-progress' : profile() ? 'completed' : 'not-started',
    ),
    answers: computed<Answers>(() => diagnostic()?.answers ?? {}),
  })),
  withMethods((store, api = inject(DiagnosticApi)) => {
    async function run<T>(work: () => Promise<T>): Promise<T | undefined> {
      patchState(store, { busy: true, error: null });
      try {
        return await work();
      } catch (error) {
        if (isConflict(error)) {
          const diagnostic = await firstValueFrom(api.current());
          patchState(store, { diagnostic, conflict: true });
        } else {
          patchState(store, { error: readProblem(error).title });
        }
        return undefined;
      } finally {
        patchState(store, { busy: false });
      }
    }

    return {
      /** Questionário, diagnóstico em andamento e perfil, em paralelo. */
      async load(): Promise<void> {
        await run(async () => {
          const [questionnaire, diagnostic, profile] = await Promise.all([
            firstValueFrom(api.questionnaire()),
            firstValueFrom(api.current()),
            firstValueFrom(api.profile()),
          ]);
          patchState(store, { questionnaire, diagnostic, profile, loaded: true });
        });
      },

      /** Começa um diagnóstico novo, ou retoma o que estiver em andamento. Também serve para refazer. */
      async start(): Promise<boolean> {
        const diagnostic = await run(() => firstValueFrom(api.start()));
        if (diagnostic) patchState(store, { diagnostic, conflict: false });
        return !!diagnostic;
      },

      /** Grava as respostas de um bloco. Devolve `false` se não gravou (conflito ou erro). */
      async saveAnswers(answers: Answers): Promise<boolean> {
        const current = store.diagnostic();
        if (!current) return false;
        const saved = await run(() =>
          firstValueFrom(api.saveAnswers(current.id, current.version, answers)),
        );
        if (saved) patchState(store, { diagnostic: saved, conflict: false });
        return !!saved;
      },

      async complete(): Promise<boolean> {
        const current = store.diagnostic();
        if (!current) return false;
        const profile = await run(() => firstValueFrom(api.complete(current.id, current.version)));
        if (profile) patchState(store, { profile, diagnostic: null, conflict: false });
        return !!profile;
      },

      dismissConflict(): void {
        patchState(store, { conflict: false });
      },

      reset(): void {
        patchState(store, initialState);
      },
    };
  }),
  withHooks({
    /** Ao sair ou trocar de conta, esquece tudo: a próxima pessoa não pode ver o diagnóstico desta. */
    onInit(store, auth = inject(AuthService)) {
      let last: string | null | undefined;
      effect(() => {
        const userId = auth.currentUser()?.id ?? null;
        untracked(() => {
          if (last !== undefined && userId !== last) store.reset();
          last = userId;
        });
      });
    },
  }),
);
