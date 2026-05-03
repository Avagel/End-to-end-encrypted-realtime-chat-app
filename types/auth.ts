// ═══════════════════════════════════════════════════════
// AUTH
// ═══════════════════════════════════════════════════════

import { APIResult } from "./api";
import { SessionUser, User } from "./user";

export interface RegisterCredentials {
  username: string;
  password: string;
  display_name: string;
}

export interface RegisterRequest {
  wrapped_private_key: string;
  pbkdf2_salt: string;
  username: string;
  password: string;
  display_name: string;
  public_key: string; // base64 encoded SPKI public key
}

export interface RegisterResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  id: string;
  username: string;
  token: string;
}

export interface AuthState {
  user: SessionUser | null;
  privateKey: CryptoKey | null; // lives in memory only, never persisted
  publicKey: CryptoKey | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface AuthContextValue extends AuthState {
  login: (
    username: string,
    password: string,
  ) => Promise<APIResult<SessionUser>>;
  register: (
    username: string,
    password: string,
  ) => Promise<APIResult<SessionUser>>;
  logout: () => void;
}
