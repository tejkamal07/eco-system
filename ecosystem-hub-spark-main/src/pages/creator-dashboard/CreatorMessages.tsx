import { useState, useEffect, useCallback } from "react";
import CreatorDashboardSidebar from "@/components/dashboard/CreatorDashboardSidebar";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Search, Send, Paperclip, User, Archive, ExternalLink, MessageSquare, Loader2
} from "lucide-react";

type Conversation = {
  id: string;
  participant_user_id: string;
  startup_id: string;
  subject: string;
  message_type: string;
  archived: boolean;
  last_message_at: string;
  // Computed
  otherUserId: string;
  otherUserName: string;
  otherUserAvatar: string | null;
  otherProfilePath: string;
  preview: string;
  unread: boolean;
};

type Message = {
  id: string;
  sender_user_id: string;
  message_text: string;
  created_at: string;
  read_status: boolean;
};

const GlassCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-[20px] bg-white/40 backdrop-blur-xl border border-white/50 shadow-lg ${className}`}>{children}</div>
);

const typeColors: Record<string, string> = {
  "Mentorship Request": "bg-[#B6C6F5]/20 text-[#6b7db3]",
  "Collaboration Request": "bg-[#B6F5C6]/20 text-[#5da06b]",
  "Consultation Inquiry": "bg-[#F5E5B6]/20 text-[#b39a4d]",
  "General": "bg-muted",
};

const CreatorMessages = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [filter, setFilter] = useState("All Messages");
  const [searchQuery, setSearchQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [replyText, setReplyText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const loadConversations = useCallback(async () => {
    if (!user) return;
    // Get conversations where user is participant OR owner of the startup
    const { data: convs } = await supabase
      .from("conversations")
      .select("id, participant_user_id, startup_id, subject, message_type, archived, last_message_at")
      .order("last_message_at", { ascending: false });

    if (!convs) { setConversations([]); setLoading(false); return; }

    // Get profile/startup info for each conversation's "other party"
    const userIds = new Set<string>();
    const startupIds = new Set<string>();
    convs.forEach(c => { userIds.add(c.participant_user_id); startupIds.add(c.startup_id); });

    const { data: profilesData } = await supabase
      .from("profiles").select("user_id, full_name, avatar_url").in("user_id", Array.from(userIds));
    const profileMap = new Map((profilesData || []).map(p => [p.user_id, p]));

    const { data: startupsData } = await supabase
      .from("startup_profiles").select("id, user_id, startup_name, logo_url").in("id", Array.from(startupIds));
    const startupMap = new Map((startupsData || []).map(s => [s.id, s]));

    // Get last message + unread counts
    const convIds = convs.map(c => c.id);
    const { data: msgs } = await supabase
      .from("messages")
      .select("conversation_id, message_text, sender_user_id, read_status, created_at")
      .in("conversation_id", convIds)
      .order("created_at", { ascending: false });

    const previewMap = new Map<string, { preview: string; unread: boolean }>();
    (msgs || []).forEach(m => {
      const existing = previewMap.get(m.conversation_id);
      if (!existing) {
        previewMap.set(m.conversation_id, {
          preview: m.message_text,
          unread: !m.read_status && m.sender_user_id !== user.id,
        });
      } else if (!m.read_status && m.sender_user_id !== user.id) {
        previewMap.set(m.conversation_id, { ...existing, unread: true });
      }
    });

    const enriched: Conversation[] = convs.map(c => {
      const startup = startupMap.get(c.startup_id);
      const isStartupOwner = startup?.user_id === user.id;
      const otherUserId = isStartupOwner ? c.participant_user_id : (startup?.user_id || c.participant_user_id);
      const otherProfile = profileMap.get(otherUserId);
      const otherName = isStartupOwner
        ? (otherProfile?.full_name || "User")
        : (startup?.startup_name || otherProfile?.full_name || "User");
      const otherAvatar = isStartupOwner ? otherProfile?.avatar_url || null : startup?.logo_url || null;
      const pv = previewMap.get(c.id);
      return {
        ...c,
        otherUserId,
        otherUserName: otherName,
        otherUserAvatar: otherAvatar,
        otherProfilePath: isStartupOwner ? `/creator/${otherUserId}` : `/startup/${c.startup_id}`,
        preview: pv?.preview || "No messages yet",
        unread: pv?.unread || false,
      };
    });

    // Filter to only those visible to this user (RLS already does this, but double-check)
    const visible = enriched.filter(c => {
      const startup = startupMap.get(c.startup_id);
      return c.participant_user_id === user.id || startup?.user_id === user.id;
    });

    setConversations(visible);
    setLoading(false);
  }, [user]);

  const loadMessages = useCallback(async (convId: string) => {
    const { data } = await supabase
      .from("messages")
      .select("id, sender_user_id, message_text, created_at, read_status")
      .eq("conversation_id", convId)
      .order("created_at", { ascending: true });
    setMessages((data as Message[]) || []);

    // Mark received messages as read
    if (user) {
      await supabase
        .from("messages")
        .update({ read_status: true })
        .eq("conversation_id", convId)
        .neq("sender_user_id", user.id)
        .eq("read_status", false);
    }
  }, [user]);

  useEffect(() => { loadConversations(); }, [loadConversations]);

  useEffect(() => {
    if (selectedId) loadMessages(selectedId);
  }, [selectedId, loadMessages]);

  // Realtime
  useEffect(() => {
    if (!user) return;
    const ch = supabase
      .channel(`creator-msgs-${user.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, () => {
        loadConversations();
        if (selectedId) loadMessages(selectedId);
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "conversations" }, loadConversations)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user, selectedId, loadConversations, loadMessages]);

  const handleSend = async () => {
    if (!replyText.trim() || !selectedId || !user) return;
    setSending(true);
    const { error } = await supabase.from("messages").insert({
      conversation_id: selectedId,
      sender_user_id: user.id,
      message_text: replyText.trim(),
    });
    if (error) { toast.error("Failed to send"); }
    else {
      setReplyText("");
      // Update last_message_at
      await supabase.from("conversations").update({ last_message_at: new Date().toISOString() }).eq("id", selectedId);
      loadMessages(selectedId);
    }
    setSending(false);
  };

  const handleArchive = async () => {
    if (!selectedId) return;
    const conv = conversations.find(c => c.id === selectedId);
    const { error } = await supabase
      .from("conversations")
      .update({ archived: !conv?.archived })
      .eq("id", selectedId);
    if (error) toast.error("Failed to update"); 
    else { toast.success(conv?.archived ? "Conversation unarchived" : "Conversation archived"); loadConversations(); }
  };

  const handleViewProfile = () => {
    const conv = conversations.find(c => c.id === selectedId);
    if (conv?.otherProfilePath) navigate(conv.otherProfilePath);
  };

  const filtered = conversations.filter(c => {
    if (showArchived ? !c.archived : c.archived) return false;
    if (filter !== "All Messages" && c.message_type !== filter) return false;
    if (searchQuery && !c.otherUserName.toLowerCase().includes(searchQuery.toLowerCase()) && !c.subject.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const selected = conversations.find(c => c.id === selectedId);

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const hours = diff / (1000 * 60 * 60);
    if (hours < 1) return `${Math.floor(diff / 60000)}m ago`;
    if (hours < 24) return `${Math.floor(hours)}h ago`;
    if (hours < 48) return "Yesterday";
    return d.toLocaleDateString();
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-[#f0f4ff] via-[#fdf0fa] to-[#f0fdf4]">
      <CreatorDashboardSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-6 lg:p-8 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Messages</h1>
              <p className="text-muted-foreground text-sm">Communicate with followers, startups, and collaborators.</p>
            </div>
            <Button
              onClick={() => setShowArchived(!showArchived)}
              variant="outline"
              className="rounded-xl gap-2"
            >
              <Archive className="w-4 h-4" /> {showArchived ? "Show Inbox" : "Show Archived"}
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 min-h-[65vh]">
            {/* Conversations List */}
            <div className="lg:col-span-2">
              <GlassCard className="p-4 h-full flex flex-col">
                <div className="flex items-center gap-2 mb-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search conversations" className="pl-9 rounded-xl bg-white/50 border-white/60 text-sm" />
                  </div>
                  <Select value={filter} onValueChange={setFilter}>
                    <SelectTrigger className="rounded-xl bg-white/50 border-white/60 w-36 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["All Messages", "Mentorship Request", "Collaboration Request", "Consultation Inquiry", "General"].map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1 overflow-y-auto space-y-2">
                  {loading ? (
                    [1, 2, 3].map(i => <Skeleton key={i} className="h-16 rounded-2xl" />)
                  ) : filtered.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground text-sm">
                      <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      No data available yet
                    </div>
                  ) : filtered.map(c => (
                    <button
                      key={c.id}
                      onClick={() => setSelectedId(c.id)}
                      className={`w-full text-left p-3 rounded-2xl transition-all ${selectedId === c.id ? "bg-gradient-to-r from-[#B6C6F5]/20 to-[#F5B6E5]/20 shadow-sm border border-[#B6C6F5]/30" : "bg-white/30 hover:bg-white/50 border border-transparent"}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#B6C6F5] to-[#F5B6E5] flex items-center justify-center shrink-0 overflow-hidden">
                          {c.otherUserAvatar ? (
                            <img src={c.otherUserAvatar} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-4 h-4 text-white" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-foreground truncate">{c.otherUserName}</span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {c.unread && <div className="w-2 h-2 rounded-full bg-[#F5B6E5]" />}
                              <span className="text-[10px] text-muted-foreground">{formatTime(c.last_message_at)}</span>
                            </div>
                          </div>
                          <Badge className={`${typeColors[c.message_type] || "bg-muted"} text-[10px] rounded-full border-0 mt-0.5`}>{c.message_type}</Badge>
                          <p className="text-xs text-muted-foreground truncate mt-1">{c.preview}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </GlassCard>
            </div>

            {/* Chat Thread */}
            <div className="lg:col-span-3">
              <GlassCard className="h-full flex flex-col">
                {selected ? (
                  <>
                    {/* Thread Header */}
                    <div className="p-4 border-b border-white/30 flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#B6C6F5] to-[#F5B6E5] flex items-center justify-center overflow-hidden">
                          {selected.otherUserAvatar ? (
                            <img src={selected.otherUserAvatar} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-5 h-5 text-white" />
                          )}
                        </div>
                        <div>
                          <h3 className="font-semibold text-sm text-foreground">{selected.otherUserName}</h3>
                          <p className="text-xs text-muted-foreground">{selected.subject || selected.message_type}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={handleViewProfile} className="rounded-xl text-xs h-8">
                          <ExternalLink className="w-3.5 h-3.5 mr-1" /> View Profile
                        </Button>
                        <Button size="sm" variant="ghost" onClick={handleArchive} className="rounded-xl text-xs h-8">
                          <Archive className="w-3.5 h-3.5 mr-1" /> {selected.archived ? "Unarchive" : "Archive"}
                        </Button>
                      </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[50vh]">
                      {messages.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground text-sm">No messages yet. Say hello!</div>
                      ) : messages.map(msg => {
                        const fromMe = msg.sender_user_id === user?.id;
                        return (
                          <div key={msg.id} className={`flex ${fromMe ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[75%] p-3 rounded-2xl text-sm ${fromMe ? "bg-gradient-to-r from-[#B6C6F5] to-[#F5B6E5] text-white" : "bg-white/50 text-foreground"}`}>
                              <p className="whitespace-pre-wrap break-words">{msg.message_text}</p>
                              <p className={`text-[10px] mt-1 ${fromMe ? "text-white/70" : "text-muted-foreground"}`}>
                                {new Date(msg.created_at).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Reply */}
                    <div className="p-4 border-t border-white/30">
                      <div className="flex items-end gap-2">
                        <Button size="icon" variant="ghost" className="rounded-xl shrink-0" disabled>
                          <Paperclip className="w-4 h-4" />
                        </Button>
                        <Textarea
                          value={replyText}
                          onChange={e => setReplyText(e.target.value)}
                          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                          placeholder="Type your message..."
                          className="rounded-xl bg-white/50 border-white/60 min-h-[44px] max-h-[120px] text-sm"
                        />
                        <Button
                          size="icon"
                          onClick={handleSend}
                          disabled={sending || !replyText.trim()}
                          className="rounded-xl shrink-0 bg-gradient-to-r from-[#B6C6F5] to-[#F5B6E5] text-white border-0 hover:opacity-90"
                        >
                          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
                    <div className="text-center">
                      <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-30" />
                      <p>Select a conversation</p>
                    </div>
                  </div>
                )}
              </GlassCard>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CreatorMessages;
