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

export interface AuthResponse {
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
  user: User | null;
  accessToken: string | null;
  privateKey: CryptoKey | null;
  publicKey: CryptoKey | null; // ← add this
  isLoading: boolean;
  isAuthenticated: boolean; // ← add this
}

export interface AuthContextValue extends AuthState {
  login: (
    username: string,
    password: string,
  ) => Promise<APIResult<AuthResponse>>;
  register: ({
    display_name,
    username,
    password,
  }: RegisterCredentials) => Promise<APIResult<AuthResponse>>;
  logout: () => void;
  unlockKeys: (password: string) => Promise<APIResult<null>>;
}
