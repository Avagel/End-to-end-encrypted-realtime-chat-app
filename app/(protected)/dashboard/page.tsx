"use client";
import ConversationList from "@/components/ConversationList";
import Loader from "@/components/Loader";
import Avatar from "@/components/Avatar";
import { useAuth } from "@/context/AuthContext";
import { getConversations, searchForUser } from "@/lib/api";
import { debounce } from "@/lib/utils";
import { Conversation } from "@/types/conversation";
import { BaseUser } from "@/types/user";
import { LogOut, Search, Shield } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const DashBoard = () => {
  const { accessToken, privateKey, user, logout } = useAuth();
  const router = useRouter();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoad, setIsLoading] = useState(true);
  const [searchResults, setSearchResults] = useState<BaseUser[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);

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
    setSearchResults([]);
    setSearchQuery("");
    setActiveId(user.id);
  };

  const handleSearch = debounce(async (query: string) => {
    setSearchQuery(query.trim());
    if (!query.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    const result = await searchForUser(accessToken, query);
    if (result.success) setSearchResults(result.data);
    setIsSearching(false);
  }, 500);

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  useEffect(() => {
    if (!accessToken || !user) return;

    const fetchConversations = async () => {
      setIsLoading(true);
      const result = await getConversations(accessToken);
      if (result.success) setConversations(result.data);
      setIsLoading(false);
    };

    fetchConversations();
  }, [accessToken, user]);

  return (
    <div className="flex flex-col w-full h-dvh bg-bg-primary">
      {/* header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-border bg-bg-secondary/80 backdrop-blur-xl shrink-0">
        {/* logo
        <div className="flex items-center gap-2.5 mr-2">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-sm shadow-accent">
            🔐
          </div>
          <span className="font-bold text-sm tracking-tight hidden sm:block">
            Whisper<span className="text-accent">Box</span>
          </span>
        </div> */}

        <p className="font-semibold text-base flex-1">Conversations</p>

        {/* e2ee badge */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-accent/10 border border-accent/20 rounded-full">
          <Shield size={10} className="text-accent" />
          <span className="text-[10px] text-accent font-mono font-medium">
            E2EE
          </span>
        </div>

        {/* user + logout */}
        <div className="flex items-center gap-2 ml-auto sm:ml-0">
          {user && (
            <div className="flex items-center gap-2">
              <Avatar displayName={user.display_name} size="md" />
              <span className="text-xs text-text-muted hidden sm:block">
                {user.username}
              </span>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="p-2 rounded-xl text-error hover:bg-error/10 transition-colors"
            title="Sign out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </header>

      {/* search */}
      <div className="px-4 py-3 border-b border-border shrink-0">
        <div className="relative">
          <Search
            size={14}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
          />
          <input
            type="text"
            onChange={(e) => handleSearch(e.target.value)}
            className="
              w-full bg-bg-tertiary border border-border
              rounded-xl pl-9 pr-4 py-2.5 text-sm
              text-text-primary placeholder:text-text-muted
              outline-none focus:border-accent focus:ring-2 focus:ring-accent/15
              transition-all duration-200
            "
            placeholder="Search users..."
          />
        </div>
      </div>

      {/* list */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {isLoad ? (
          <div className="h-full flex items-center justify-center">
            <Loader />
          </div>
        ) : (
          <ConversationList
            onSelectConversation={(c) => setActiveId(c.user_id)}
            onSelectNewUser={handleFirstMessage}
            isSearching={isSearching}
            searchQuery={searchQuery}
            conversations={conversations}
            newUsers={newUsers}
            activeId={activeId ?? undefined}
          />
        )}
      </div>
    </div>
  );
};

export default DashBoard;
