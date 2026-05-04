import React from "react";
import UserCard from "./UserCard";
import { Conversation } from "@/types/conversation";

const ConversationList = () => {
  // lib/dummy-data.ts

  const dummyConversations = [
    {
      user_id: "a169451c-8525-4352-b8ca-070dd449a1a5",
      display_name: "Alice Morgan",
      username: "alice_morgan",
      last_message_at: "2026-05-04T10:32:00Z",
    },
    {
      user_id: "b2c3d4e5-1234-5678-abcd-ef0123456789",
      display_name: "James Okafor",
      username: "james_ok",
      last_message_at: "2026-05-04T09:15:00Z",
    },
    {
      user_id: "c3d4e5f6-2345-6789-bcde-f01234567890",
      display_name: "Sara Nguyen",
      username: "sara_ng",
      last_message_at: "2026-05-03T22:47:00Z",
    },
    {
      user_id: "d4e5f6a7-3456-789a-cdef-012345678901",
      display_name: "Tunde Bello",
      username: "tunde_b",
      last_message_at: "2026-05-03T18:05:00Z",
    },
    {
      user_id: "e5f6a7b8-4567-89ab-def0-123456789012",
      display_name: "Mei Zhang",
      username: "mei_zh",
      last_message_at: "2026-05-02T14:30:00Z",
    },
  ];
  return (
    <div className="flex flex-col  min-h-0 flex-1 shrink-0 overflow-scroll">
      {dummyConversations.map((conversation: Conversation) => {
        return <UserCard key={conversation.user_id} data={conversation} />;
      })}
    </div>
  );
};

export default ConversationList;
