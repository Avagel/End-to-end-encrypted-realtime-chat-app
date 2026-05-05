"use client";
import { Conversation } from "@/types/conversation";
import Avatar from "./Avatar";
import { useRouter } from "next/navigation";

const UserCard = ({
  data,
  onClick,
}: {
  data: Conversation;
  onClick: () => void;
}) => {
  const router = useRouter();

  const handleClick = () => {
    router.push(`/chat/${data.user_id}`);
  };
  const now = new Date(data.last_message_at);
  

  return (
    <button
      onClick={handleClick}
      className="w-full py-4 px-3  flex items-center gap-3 hover:bg-bg-secondary"
    >
      <Avatar displayName={data.display_name} size="md" />
      <div className="text-left flex-1 ">
        <div className="flex items-center justify-between w-full">
          <p className="text-sm text-orange-50 line-clamp-1 max-w-[70%] font-regular">
            {data.display_name}
          </p>
          <p className="text-xs text-text-muted">{now.toLocaleTimeString()}</p>
        </div>
        <p className="text-xs text-text-muted mt-1 line-clamp-1 max-w-[70%] font-light">
          hey, how are you?
        </p>
      </div>
    </button>
  );
};

export default UserCard;
