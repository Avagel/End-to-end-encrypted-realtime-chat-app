import { useAuth } from "@/context/AuthContext";
import { DecryptedMessage } from "@/types/message";

const formatTime = (dateStr: string) => {
  return new Date(dateStr).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const StatusIcon = ({ status }: { status: string }) => {
  if (status === "sending") return <span className="opacity-50">⏳</span>;
  if (status === "failed") return <span className="text-error">✕</span>;
  
  return <span className="opacity-70">✓✓</span>;
};

const MessageBubble = ({ message }: { message: DecryptedMessage }) => {
  const { user } = useAuth();
  if (!user) return null;

  const isOwn = message.from_user_id === user.id;
  const isFailed = message.status === "failed";

  if (isOwn) {
    return (
      <div className="flex justify-end px-1">
        <div
          className={`
            relative max-w-[75%] sm:max-w-[65%]
            px-4 py-2.5 rounded-2xl rounded-br-sm
            bg-linear-to-br from-[#ff6347] to-bubble-out-to
            shadow-sm
            ${isFailed ? "opacity-60" : ""}
          `}
        >
          <div className="flex items-end justify-end gap-3 mt-1">
            <p className="text-sm text-white leading-relaxed wrap-break-word">
              {message.text}
            </p>
            <p className="text-[10px] text-white/60 font-mono">
              {formatTime(message.created_at)}
            </p>
            <span className="text-[10px] text-white/60">
              <StatusIcon status={message.status} />
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start px-1">
      <div
        className={`
          relative max-w-[75%] sm:max-w-[65%]
          px-4 py-2.5 rounded-2xl rounded-bl-sm
          bg-linear-to-br from-bubble-in-from to-[#1e1e1e]
          border border-border/50 shadow-sm
        `}
      >
        <div className="flex items-end gap-3">
          <p className="text-sm text-text-primary leading-relaxed wrap-break-word">
            {message.text}
          </p>
          <p className="text-[10px] text-text-muted font-mono mt-1 text-right">
            {formatTime(message.created_at)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
