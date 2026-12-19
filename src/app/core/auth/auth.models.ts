/** Contratos de /api/auth e /api/me (UserResponse e AuthResponse na API). */
export interface User {
  id: string;
  name: string;
  email: string;
  /** Versão dos termos que a pessoa ainda precisa aceitar; `null` quando está em dia. */
  pendingTermsVersion: string | null;
}

export interface AuthResponse {
  accessToken: string;
  expiresAt: string;
  user: User;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  isAdult: boolean;
  acceptedTermsVersion: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

/** Versão dos termos exibida em /termos. Precisa ser igual a `Terms:CurrentVersion` da API. */
export const TERMS_VERSION = '2027-01';
