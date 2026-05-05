// ═══════════════════════════════════════════════════════
// USER
// ═══════════════════════════════════════════════════════

export interface User {
  id: string;
  username: string;
  display_name: string;
  public_key: string;
  wrapped_private_key: string;
  pbkdf2_salt: string;
  created_at: string;
}

export interface BaseUser {
  id: string;
  username: string;
  display_name: string;
}
export interface SessionUser {
  id: string;
  username: string;
  token: string;
}
