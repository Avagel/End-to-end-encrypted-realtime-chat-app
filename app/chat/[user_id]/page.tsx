"use client";
import Avatar from "@/components/Avatar";
import MessageBubble from "@/components/MessageBubble";
import { Message } from "@/types/message";
import { ChevronLeft, Send } from "lucide-react";
import { useRouter } from "next/dist/client/components/navigation";
// lib/dummy-messages.ts

export const dummyMessages = [
  {
    id: "497f6eca-6276-4993-bfeb-53cbbbba6f08",
    from_user_id: "472d9673-1636-45ab-85c7-530f7aa9e49c",
    to_user_id: "bdcaa974-8e23-4fc9-823d-e060850bbef1",
    payload: { text: "Hey, are you there?" },
    delivered: true,
    created_at: "2026-05-04T08:00:00Z",
  },
  {
    id: "5a8b9cda-7387-4104-cg8c-64dccccb7g19",
    from_user_id: "bdcaa974-8e23-4fc9-823d-e060850bbef1",
    to_user_id: "472d9673-1636-45ab-85c7-530f7aa9e49c",
    payload: { text: "Yeah I'm here, what's up?" },
    delivered: true,
    created_at: "2026-05-04T08:01:00Z",
  },
  {
    id: "6b9c0deb-8498-5215-dh9d-75eddddc8h20",
    from_user_id: "472d9673-1636-45ab-85c7-530f7aa9e49c",
    to_user_id: "bdcaa974-8e23-4fc9-823d-e060850bbef1",
    payload: { text: "Did you finish the encryption module?" },
    delivered: true,
    created_at: "2026-05-04T08:02:00Z",
  },
  {
    id: "7c0d1efc-9509-6326-ei0e-86feeeee9i31",
    from_user_id: "bdcaa974-8e23-4fc9-823d-e060850bbef1",
    to_user_id: "472d9673-1636-45ab-85c7-530f7aa9e49c",
    payload: { text: "Almost, just fixing the unwrapKey issue" },
    delivered: true,
    created_at: "2026-05-04T08:03:00Z",
  },
  {
    id: "8d1e2fgd-0610-7437-fj1f-97gfffff0j42",
    from_user_id: "472d9673-1636-45ab-85c7-530f7aa9e49c",
    to_user_id: "bdcaa974-8e23-4fc9-823d-e060850bbef1",
    payload: { text: "Make sure the IV is stored alongside the ciphertext" },
    delivered: true,
    created_at: "2026-05-04T08:04:00Z",
  },
  {
    id: "9e2f3ghe-1721-8548-gk2g-08hggggg1k53",
    from_user_id: "bdcaa974-8e23-4fc9-823d-e060850bbef1",
    to_user_id: "472d9673-1636-45ab-85c7-530f7aa9e49c",
    payload: { text: "Good call, already on it 👍" },
    delivered: true,
    created_at: "2026-05-04T08:05:00Z",
  },
  {
    id: "0f3g4hif-2832-9659-hl3h-19ihhhhh2l64",
    from_user_id: "472d9673-1636-45ab-85c7-530f7aa9e49c",
    to_user_id: "bdcaa974-8e23-4fc9-823d-e060850bbef1",
    payload: {
      text: "Let me know when you're done, we need to test the full flow",
    },
    delivered: false,
    created_at: "2026-05-04T08:06:00Z",
  },
];
const ChatPage = () => {
  const router = useRouter();
  const handleBack = () => {
    router.back();
  };
  return (
    <div className="min-h-0 shrink-0 flex-1 flex flex-col ">
      <header className="border-b border-border z-10 px-3 py-4 flex items-center gap-3 pl-0">
        <button
          onClick={handleBack}
          className=" h-fit p-3 rounded-full  text-accent"
        >
          <ChevronLeft size={16} />
        </button>

        <div className="flex items-center gap-3 flex-1">
          <Avatar displayName={"Raymond"} size="md" />
          <div className="text-left flex-1 ">
            <p className="text-sm text-orange-50 line-clamp-1 max-w-[70%] font-regular">
              {"Raymond"}
            </p>
            <p className="text-xs text-text-muted mt-1 line-clamp-1 max-w-[70%] font-light">
              hey, how are you?
            </p>
          </div>
        </div>
      </header>

      <div className="p-6 topography min-h-0 shrink-0 flex-1 overflow-auto flex flex-col gap-3 pt-6">
        {dummyMessages.map((message: Message) => {
          return <MessageBubble key={message.id} message={message} />;
        })}
      </div>

      <footer className="flex w-full gap-1 p-3">
        <input
          type="text"
          placeholder="Type a message"
          className="pl-6 text-sm bg-bg-secondary flex-1 rounded-full p-3"
        />
        <button className="h-full aspect-square rounded-full bg-accent p-3">
          <Send size={24} />
        </button>
      </footer>
    </div>
  );
};

export default ChatPage;
