import { HttpErrorResponse } from '@angular/common/http';

/** Erro da API no formato ProblemDetails (RFC 9457), com `code` e erros por campo. */
export interface Problem {
  title: string;
  code?: string;
  fieldErrors: Record<string, string>;
}

export function readProblem(error: unknown): Problem {
  const fallback = 'Não foi possível concluir agora. Tente de novo em instantes.';
  if (
    !(error instanceof HttpErrorResponse) ||
    typeof error.error !== 'object' ||
    error.error === null
  ) {
    return { title: fallback, fieldErrors: {} };
  }

  const body = error.error as { title?: string; code?: string; errors?: Record<string, string[]> };
  const fieldErrors: Record<string, string> = {};
  for (const [field, messages] of Object.entries(body.errors ?? {})) {
    if (messages.length) fieldErrors[field] = messages[0];
  }
  return { title: body.title ?? fallback, code: body.code, fieldErrors };
}
