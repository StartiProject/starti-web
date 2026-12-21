import { AuthResponse, UserRole } from './auth.models';

/** Resposta de login/refresh da API para os testes. */
export function session(token = 't', role: UserRole = 'curator', name = 'Ana Souza'): AuthResponse {
  return {
    accessToken: token,
    expiresAt: '2026-12-19T12:15:00Z',
    user: { id: '1', name, email: 'ana@example.com', role },
  };
}
