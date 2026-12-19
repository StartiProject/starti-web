import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of, throwError } from 'rxjs';
import { Answers, Diagnostic, Profile, Questionnaire } from './diagnostic.models';

/** 404 nestas rotas quer dizer "ainda não existe", não erro: vira `null`. */
const nullOnNotFound = <T>(source: Observable<T>): Observable<T | null> =>
  source.pipe(
    catchError((error: unknown) =>
      error instanceof HttpErrorResponse && error.status === 404
        ? of(null)
        : throwError(() => error),
    ),
  );

@Injectable({ providedIn: 'root' })
export class DiagnosticApi {
  private readonly http = inject(HttpClient);

  questionnaire(): Observable<Questionnaire> {
    return this.http.get<Questionnaire>('/api/diagnostic/questionnaire');
  }

  current(): Observable<Diagnostic | null> {
    return nullOnNotFound(this.http.get<Diagnostic>('/api/diagnostic/attempts/current'));
  }

  /** Começa um diagnóstico ou devolve o que já está em andamento. */
  start(): Observable<Diagnostic> {
    return this.http.post<Diagnostic>('/api/diagnostic/attempts', null);
  }

  saveAnswers(id: string, version: number, answers: Answers): Observable<Diagnostic> {
    return this.http.put<Diagnostic>(`/api/diagnostic/attempts/${id}/answers`, {
      version,
      answers,
    });
  }

  complete(id: string, version: number): Observable<Profile> {
    return this.http.post<Profile>(`/api/diagnostic/attempts/${id}/complete`, { version });
  }

  profile(): Observable<Profile | null> {
    return nullOnNotFound(this.http.get<Profile>('/api/profile'));
  }
}
