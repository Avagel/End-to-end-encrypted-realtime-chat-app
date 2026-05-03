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
  senderId: string;
  senderUsername: string;
  recipientId: string;
  recipientUsername: string;
  payload: EncryptedPayload;
  createdAt: string; // ISO date string
}

// After decryption — what you render in the UI
export interface DecryptedMessage {
  id: string;
  senderUsername: string;
  recipientUsername: string;
  text: string;
  createdAt: string;
  status: MessageStatus;
}

export type MessageStatus =
  | "sending"
  | "sent"
  | "failed"
  | "decrypting"
  | "decrypted";

// A full conversation between two users
export interface Conversation {
  recipientUsername: string;
  recipientPublicKey: string; // cached base64 public key
  messages: DecryptedMessage[];
  lastUpdated: string;
}

