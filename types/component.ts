// ═══════════════════════════════════════════════════════
// COMPONENT PROPS
// ═══════════════════════════════════════════════════════

import { Conversation, DecryptedMessage } from "./message";

export interface MessageBubbleProps {
  message: DecryptedMessage;
  isOwn: boolean;
}

export interface ConversationListProps {
  conversations: Conversation[];
  activeRecipient: string | null;
  onSelect: (username: string) => void;
}

export interface MessageInputProps {
  onSend: (text: string) => Promise<void>;
  disabled?: boolean;
}
