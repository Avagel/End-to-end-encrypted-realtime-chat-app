import ConversationList from "@/components/ConversationList";
import Input from "@/components/Input";
import { LogOut, User } from "lucide-react";
import React from "react";

const DashBoard = () => {
  return (
    <div className="flex flex-col w-full shrink-0 min-h-0 flex-1 overflow-auto relative">
      <header className=" flex gap-3 items-center sticky top-0 bg-bg-primary/70 backdrop-blur-2xl border-b border-border z-10 px-3 py-4">
        <p className="font-semibold text-lg">Conversations</p>

        <div className="ml-auto">
          <button className=" h-fit p-3 rounded-full bg-error/10  text-error">
            <LogOut size={16} />
          </button>
          <button className=" h-fit p-3 rounded-full ml-2 hover:bg-bg-tertiary">
            <User size={16} />
          </button>
        </div>
      </header>
      <div className="w-full px-3">
        <input
          type="text"
          className="w-full bg-bg-tertiary/70  rounded-full p-3 px-6 text-sm my-4"
          placeholder="Search"
        />
      </div>
      <ConversationList />
    </div>
  );
};

export default DashBoard;
