import { EncryptedPayload } from "./crypto";

export interface SendMessageRequest {
  recipientUsername: string;
  payload: EncryptedPayload;
}

export interface MessageResponse {
  id: string;
  from_user_id: string;
  to_user_id: string;
  payload: EncryptedPayload;
  delivered: boolean;
  created_at: string;
}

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
