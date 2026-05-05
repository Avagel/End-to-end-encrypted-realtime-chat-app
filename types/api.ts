export interface APIError {
  status: number;
  message: string;
}

export type APIResult<T> =
  | { success: true; data: T }
  | { success: false; error: APIError };
