/** Contratos de /api/auth e /api/me (UserResponse e AuthResponse na API). */
export type UserRole = 'member' | 'curator';

export interface User {
  id: string;
  name: string;
  email: string;
  /** Perfil da conta (ADR 0016). Só `curator` entra no CMS. */
  role: UserRole;
}

export interface AuthResponse {
  accessToken: string;
  expiresAt: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}
