"use client";
import Avatar from "@/components/Avatar";
import MessageBubble from "@/components/MessageBubble";
import { useAuth } from "@/context/AuthContext";
import { fetchMessages, sendMessage } from "@/lib/api";
import { DecryptedMessage } from "@/types/message";
import { ChevronLeft, Lock, Send } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const ChatPage = () => {
  const { accessToken, privateKey, publicKey, user } = useAuth();
  const [message, setMessage] = useState("");
  const [allMessages, setAllMessages] = useState<DecryptedMessage[]>([]);
  const [recipientName, setRecipientName] = useState("User");
  const [recipientUsername, setRecipientUsername] = useState("");
  const [isSending, setIsSending] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const params = useParams();
  const router = useRouter();
  const recipientId = params.user_id as string;

  // scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [allMessages]);

  useEffect(() => {
    if (!accessToken || !privateKey || !user) return;
    loadMessages(accessToken);
  }, [accessToken, privateKey, user]);

  const autoResize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  async function loadMessages(token: string) {
    if (!privateKey || !user) return;
    const result = await fetchMessages(token, recipientId, privateKey, user.id);
    if (result.success) {
      const msgs = result.data.reverse();
      setAllMessages(msgs);
      // get recipient name from messages
      const incoming = msgs.find((m) => m.from_user_id === recipientId);
      if (incoming) {
        // name would come from conversation context ideally
      }
    }
  }

  async function handleSendMessage() {
    if (!accessToken || !message.trim() || isSending) return;

    const newMessage = message.trim();
    setMessage("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    textareaRef.current?.focus();
    setIsSending(true);

    const optimisticMessage: DecryptedMessage = {
      id: crypto.randomUUID(),
      from_user_id: user!.id,
      to_user_id: recipientId,
      text: newMessage,
      delivered: false,
      created_at: new Date().toISOString(),
      status: "sending",
    };
    setAllMessages((prev) => [...prev, optimisticMessage]);

    const result = await sendMessage(
      accessToken,
      recipientId,
      newMessage,
      publicKey,
    );

    setAllMessages((prev) =>
      prev.map((m) =>
        m.id === optimisticMessage.id
          ? {
              ...m,
              status: result.success ? "sent" : "failed",
              delivered: !!result.success,
            }
          : m,
      ),
    );
    setIsSending(false);
  }

  return (
    <div className="h-dvh flex flex-col bg-bg-primary topography">
      {/* header */}
      <header className="flex items-center gap-3 px-3 py-3 border-b border-border bg-bg-secondary/80 backdrop-blur-xl shrink-0">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-xl text-text-muted hover:text-text-primary hover:bg-bg-tertiary transition-all"
        >
          <ChevronLeft size={20} />
        </button>

        <Avatar displayName={recipientName} size="sm" />

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-text-primary truncate">
            {recipientName}
          </p>
          {recipientUsername && (
            <p className="text-xs text-text-muted truncate">
              @{recipientUsername}
            </p>
          )}
        </div>

        {/* e2ee indicator */}
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-accent/10 border border-accent/20 rounded-full shrink-0">
          <Lock size={10} className="text-accent" />
          <span className="text-[10px] text-accent font-mono hidden sm:block">
            End-to-end encrypted
          </span>
          <span className="text-[10px] text-accent font-mono sm:hidden">
            E2EE
          </span>
        </div>
      </header>

      {/* messages */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="flex flex-col gap-2 p-4 pb-2">
          {allMessages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 gap-3 opacity-50">
              <div className="w-12 h-12 rounded-2xl bg-bg-secondary flex items-center justify-center text-xl">
                🔐
              </div>
              <p className="text-xs text-text-muted text-center font-mono">
                Messages are end-to-end encrypted
              </p>
            </div>
          )}
          {allMessages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* input */}
      <div className="shrink-0 border-t border-border bg-bg-secondary/80 backdrop-blur-xl p-3 pb-safe">
        {/* enc notice */}
        <div className="flex items-center justify-center gap-1.5 mb-2">
          <Lock size={9} className="text-text-muted" />
          <p className="text-[10px] text-text-muted font-mono">
            Messages encrypted before sending
          </p>
        </div>

        <div className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={message}
            placeholder="Type a message..."
            rows={1}
            onKeyDown={handleKeyDown}
            onChange={(e) => {
              setMessage(e.target.value);
              autoResize();
            }}
            className="
              flex-1 bg-bg-tertiary border border-border rounded-2xl
              px-4 py-3 text-sm text-text-primary
              placeholder:text-text-muted
              resize-none overflow-hidden leading-relaxed
              outline-none focus:border-accent focus:ring-2 focus:ring-accent/15
              transition-all duration-200 max-h-40
            "
          />
          <button
            onClick={handleSendMessage}
            disabled={!message.trim() || isSending}
            className="
              w-11 h-11 rounded-2xl bg-accent hover:bg-accent-hover
              disabled:opacity-40 disabled:cursor-not-allowed
              flex items-center justify-center shrink-0
              transition-all duration-200 active:scale-95
              shadow-accent
            "
          >
            {isSending ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Send size={16} className="text-white" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
