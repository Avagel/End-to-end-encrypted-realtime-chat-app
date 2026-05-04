import { useAuth } from "@/context/AuthContext";
import { Message } from "@/types/message";
import React from "react";

const MessageBubble = ({ message }: { message: Message }) => {
  const { user } = useAuth();
  const id = user?.id;

  if (message.from_user_id === "bdcaa974-8e23-4fc9-823d-e060850bbef1") {
    return <MessageBubbleOut message={message} />;
  }
  return <MessageBubbleIn message={message} />;
};

const MessageBubbleOut = ({ message }: { message: Message }) => {
  return (
    <div className="p-3 rounded-l-xl w-fit place-self-end rounded-br-xs rounded-tr-xl bg-linear-to-br from-bubble-out-from/90  to-bubble-out-to/90 flex gap-3 max-w-[80%] ">
      <p className="text-sm w-full">{message.payload.text}</p>
      <p className="text-[10px] text-right font-light mt-1 shrink-0 place-self-end">
        3:50 PM
        {message.delivered ? " ✓✓" : "⏳"}
      </p>
    </div>
  );
};

const MessageBubbleIn = ({ message }: { message: Message }) => {
  return (
    <div className="p-3 rounded-l-xl w-fit  rounded-br-xs rounded-tr-xl bg-linear-to-br from-bubble-in-from/90 to-bubble-in-to/90 flex gap-3 max-w-[80%]">
      <p className="text-sm  ">{message.payload.text}</p>
      <p className="text-[10px] text-right font-light mt-1 shrink-0 place-self-end">
        3:50 PM
        {message.delivered ? " ✓✓" : "⏳"}
      </p>
    </div>
  );
};
export default MessageBubble;
