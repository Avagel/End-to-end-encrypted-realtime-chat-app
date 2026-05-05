"use client";
import { Conversation } from "@/types/conversation";
import Avatar from "./Avatar";
import { useRouter } from "next/navigation";

const UserCard = ({
  data,
  onClick,
  active,
}: {
  data: Conversation;
  onClick?: () => void;
  active?: boolean;
}) => {
  const router = useRouter();

  const handleClick = () => {
    if (onClick) onClick();
    router.push(`/chat/${data.user_id}`);
  };

  const formatTime = (dateStr: string) => {
    if (!dateStr || dateStr === "0") return "";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "";
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <button
      onClick={handleClick}
      className={`
        w-full py-3 px-4 flex items-center gap-3
        transition-all duration-150 relative
        border-b border-border/40 last:border-0
        ${
          active
            ? "bg-accent/10 border-l-2 border-l-accent"
            : "hover:bg-bg-secondary/80 active:bg-bg-secondary"
        }
      `}
    >
      {/* avatar */}
      <Avatar displayName={data.display_name} size="md" />

      {/* content */}
      <div className="text-left flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-text-primary truncate">
            {data.display_name}
          </p>
          <p className="text-[10px] text-text-muted shrink-0 font-mono">
            {formatTime(data.last_message_at ?? "")}
          </p>
        </div>
        <p className="text-xs text-text-muted mt-0.5 truncate font-light">
          @{data.username}
        </p>
      </div>
    </button>
  );
};

export default UserCard;
