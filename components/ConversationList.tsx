import React from "react";
import UserCard from "./UserCard";
import { Conversation } from "@/types/conversation";
import { BaseUser } from "@/types/user";

const ConversationList = ({
  conversations,
  newUsers,
  onSelectConversation,
  onSelectNewUser,
  isSearching,
  searchQuery,
}: {
  conversations: Conversation[];
  newUsers: BaseUser[];
  onSelectConversation: (conversation: Conversation) => void;
  onSelectNewUser: (user: BaseUser) => void;
  isSearching: boolean;
  searchQuery: string;
}) => {
  console.log(newUsers);
  const isSearchActive = searchQuery.trim().length > 0;
  const noConversations = conversations.length === 0 && !isSearchActive;
  const noUsersFound = isSearchActive && !isSearching && newUsers.length === 0;

  return (
    <div className="flex flex-col min-h-0 flex-1 shrink-0 overflow-y-scroll">
      {/* loading bar */}
      {isSearching && (
        <div className="w-full h-0.5 bg-bg-tertiary overflow-hidden">
          <div className="h-full bg-accent animate-[loading_1s_ease-in-out_infinite]" />
        </div>
      )}

      {/* existing conversations — hide when searching */}
      {!isSearchActive &&
        conversations.map((conversation) => (
          <UserCard
            key={conversation.user_id}
            data={conversation}
            onClick={() => onSelectConversation(conversation)}
          />
        ))}

      {/* new users from search */}
      {isSearchActive && !isSearching && newUsers.length > 0 && (
        <>
          <p className="text-text-muted text-xs px-4 py-2 font-mono">
            New conversation
          </p>
          {newUsers.map((user) => (
            <UserCard
              key={user.id}
              data={{
                display_name: user.display_name,
                last_message_at: "0",
                user_id: user.id,
                username: user.username,
              }}
              onClick={() => onSelectNewUser(user)}
            />
          ))}
        </>
      )}

      {/* no conversations */}
      {noConversations && (
        <div className="flex flex-col gap-3 items-center justify-center flex-1 px-6 text-center py-12">
          <img src="/sadtear.svg" alt="" className="w-12 opacity-40" />
          <p className="text-text-muted text-sm max-w-[70%]">
            No conversations yet.{" "}
            <span className="text-accent cursor-pointer">Search</span> for a
            user to start chatting.
          </p>
        </div>
      )}

      {/* no users found */}
      {noUsersFound && (
        <div className="flex flex-col gap-3 items-center justify-center flex-1 px-6 text-center py-12">
          <p className="text-2xl">🔍</p>
          <p className="text-text-muted text-sm">
            No user found for{" "}
            <span className="text-text-primary font-mono">"{searchQuery}"</span>
          </p>
        </div>
      )}
    </div>
  );
};

export default ConversationList;
