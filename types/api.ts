// ═══════════════════════════════════════════════════════
// API
// ═══════════════════════════════════════════════════════

// Generic API error shape
export interface APIError {
  status: number;
  message: string;
}

// Generic API result — wrap all api.js return values in this
export type APIResult<T> =
  | { success: true; data: T }
  | { success: false; error: APIError };




