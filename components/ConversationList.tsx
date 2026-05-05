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
  activeId,
}: {
  conversations: Conversation[];
  newUsers: BaseUser[];
  onSelectConversation: (conversation: Conversation) => void;
  onSelectNewUser: (user: BaseUser) => void;
  isSearching: boolean;
  searchQuery: string;
  activeId?: string;
}) => {
  const isSearchActive = searchQuery.trim().length > 0;
  const noConversations = conversations.length === 0 && !isSearchActive;
  const noUsersFound = isSearchActive && !isSearching && newUsers.length === 0;

  return (
    <div className="flex flex-col min-h-0 flex-1 overflow-y-auto">
      {/* search loading bar */}
      {isSearching && (
        <div className="w-full h-0.5 bg-bg-tertiary overflow-hidden shrink-0">
          <div className="h-full bg-accent animate-[loading_1s_ease-in-out_infinite]" />
        </div>
      )}

      {/* existing conversations */}
      {!isSearchActive &&
        conversations.map((conversation) => (
          <UserCard
            key={conversation.user_id}
            data={conversation}
            active={activeId === conversation.user_id}
            onClick={() => onSelectConversation(conversation)}
          />
        ))}

      {/* new users from search */}
      {isSearchActive && !isSearching && newUsers.length > 0 && (
        <>
          <div className="px-4 py-2 flex items-center gap-2">
            <div className="h-px flex-1 bg-border" />
            <p className="text-[10px] text-text-muted uppercase tracking-widest font-mono">
              New conversation
            </p>
            <div className="h-px flex-1 bg-border" />
          </div>
          {newUsers.map((user) => (
            <UserCard
              key={user.id}
              data={{
                display_name: user.display_name,
                //------check last m
                last_message_at: "0",
                user_id: user.id,
                username: user.username,
              }}
              onClick={() => onSelectNewUser(user)}
            />
          ))}
        </>
      )}

      {/* no conversations empty state */}
      {noConversations && (
        <div className="flex flex-col gap-4 items-center justify-center flex-1 px-8 text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-bg-tertiary flex items-center justify-center text-2xl">
            💬
          </div>
          <div>
            <p className="text-sm font-semibold text-text-secondary mb-1">
              No conversations yet
            </p>
            <p className="text-xs text-text-muted leading-relaxed">
              Search for someone above to start an encrypted conversation
            </p>
          </div>
        </div>
      )}

      {/* no users found */}
      {noUsersFound && (
        <div className="flex flex-col gap-4 items-center justify-center flex-1 px-8 text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-bg-tertiary flex items-center justify-center text-2xl">
            🔍
          </div>
          <div>
            <p className="text-sm font-semibold text-text-secondary mb-1">
              No users found
            </p>
            <p className="text-xs text-text-muted">
              No results for{" "}
              <span className="text-text-primary font-mono">
                &quot;{searchQuery}&quot;
              </span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConversationList;
