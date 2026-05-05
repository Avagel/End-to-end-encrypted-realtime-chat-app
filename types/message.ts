// ═══════════════════════════════════════════════════════
// MESSAGES
// ═══════════════════════════════════════════════════════
import { EncryptedPayload } from "./crypto";

// What you POST to the backend
export interface SendMessageRequest {
  recipientUsername: string;
  payload: EncryptedPayload;
}

// What the backend returns for a single message
export interface MessageResponse {
  id: string;
  from_user_id: string;
  to_user_id: string;
  payload: EncryptedPayload;
  delivered: boolean;
  created_at: string; // ISO date string
}

// After decryption — what you render in the UI
export interface DecryptedMessage {
  id: string;
  from_user_id: string;
  to_user_id: string;
  delivered: boolean;
  created_at: string;
  text: string;
  status: string;
}

export type MessageStatus =
  | "sending"
  | "sent"
  | "failed"
  | "decrypting"
  | "decrypted";

export interface Message {
  id: string;
  from_user_id: string;
  to_user_id: string;
  text: string;
  delivered: boolean;
  created_at: string;
}
