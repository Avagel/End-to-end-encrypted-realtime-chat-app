"use client";
import ConversationList from "@/components/ConversationList";
import Loader from "@/components/Loader";
import PasswordModal from "@/components/PasswordModal";
import { useAuth } from "@/context/AuthContext";
import { getConversations, searchForUser } from "@/lib/api";
import { debounce } from "@/lib/utils";
import { Conversation } from "@/types/conversation";
import { BaseUser } from "@/types/user";
import { LogOut, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const DashBoard = () => {
  const { accessToken, privateKey, isAuthenticated, isLoading, user } =
    useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoad, setIsLoading] = useState(true);
  const [searchResults, setSearchResults] = useState<BaseUser[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [activeChat, setActiveChat] = useState<Conversation | BaseUser | null>(
    null,
  );
  // instead of merging, just filter
  const existingUserIds = conversations.map((c) => c.user_id);
  const newUsers = searchResults.filter((u) => !existingUserIds.includes(u.id));

  const handleFirstMessage = (user: BaseUser) => {
    const newConversation: Conversation = {
      user_id: user.id,
      display_name: user.display_name,
      username: user.username,
      last_message_at: new Date().toISOString(),
    };
    setConversations((prev) => [newConversation, ...prev]);
    setSearchResults([]); // clear search
    setSearchQuery("");
    setActiveChat(newConversation);
  };

  const handleSearch = debounce(async (query: string) => {
    setIsSearching(true);
    setSearchQuery(query.trim());
    if (query.trim()) {
      const result = await searchForUser(accessToken, query);
      if (result.success) setSearchResults(result.data);
    } else {
      setSearchResults([]);
    }
    setIsSearching(false);
    console.log(query);
  }, 500);

  useEffect(() => {
    if (!accessToken || !privateKey || !user) return;

    const fetchConversations = async () => {
      setIsLoading(true);

      const result = await getConversations(accessToken);

      if (!result.success) {
        setError(result.error.message);
        setIsLoading(false);
        return;
      }

      setConversations(result.data);
      setIsLoading(false);
    };

    fetchConversations();
  }, [accessToken, privateKey, user]);

  console.log(accessToken, isLoad);
  console.log("conversations: ", conversations);

  return (
    <div className="flex flex-col w-full shrink-0 min-h-0 flex-1 overflow-auto relative">
      
      {isLoad ? (
        <div className="h-full flex items-center justify-center">
          <Loader />
        </div>
      ) : (
        <>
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
              onChange={(e) => {
                handleSearch(e.target.value);
              }}
              className="w-full bg-bg-tertiary/70  rounded-full p-4 px-6  text-sm my-4"
              placeholder="Search"
            />
          </div>
          <ConversationList
            onSelectConversation={setActiveChat}
            onSelectNewUser={handleFirstMessage}
            isSearching={isSearching}
            searchQuery={searchQuery}
            conversations={conversations}
            newUsers={newUsers}
          />
        </>
      )}
    </div>
  );
};

export default DashBoard;
