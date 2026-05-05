// ═══════════════════════════════════════════════════════
// COMPONENT PROPS
// ═══════════════════════════════════════════════════════

import {  DecryptedMessage } from "./message";

export interface MessageBubbleProps {
  message: DecryptedMessage;
  isOwn: boolean;

}