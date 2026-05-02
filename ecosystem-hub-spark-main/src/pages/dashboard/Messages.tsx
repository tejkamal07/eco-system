import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import StartupDashboardSidebar from "@/components/dashboard/StartupDashboardSidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  MessageSquare, Search, Send, Paperclip, Archive, User,
  Circle, ArrowLeft, FileText, ExternalLink
} from "lucide-react";

type Conversation = {
  id: string;
  participant_user_id: string;
  startup_id: string;
  last_message_at: string;
  subject: string;
  message_type: string;
  archived: boolean;
  participant_name?: string;
  participant_avatar?: string;
  last_message_preview?: string;
  unread_count?: number;
};

type Message = {
  id: string;
  conversation_id: string;
  sender_user_id: string;
  message_text: string;
  attachment_url: string | null;
  read_status: boolean;
  created_at: string;
};

const MESSAGE_TYPES = ["All Messages", "Project Inquiry", "Job Application", "Creator Message", "Partnership Request", "General"];

const typeColor: Record<string, string> = {
  "Project Inquiry": "bg-primary/20 text-primary-foreground",
  "Job Application": "bg-secondary/20 text-secondary-foreground",
  "Creator Message": "bg-accent/20 text-accent-foreground",
  "Partnership Request": "bg-[hsl(var(--sphere-green))]/20 text-foreground",
  "General": "bg-muted text-muted-foreground",
};

const Messages = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [msgLoading, setMsgLoading] = useState(false);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [filter, setFilter] = useState("All Messages");
  const [search, setSearch] = useState("");
  const [startupId, setStartupId] = useState("");
  const [mobileShowThread, setMobileShowThread] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) fetchConversations();
  }, [user]);

  const fetchConversations = async () => {
    setLoading(true);
    const { data: sp } = await supabase.from("startup_profiles").select("id").eq("user_id", user!.id).single();
    if (sp) setStartupId(sp.id);

    const { data: convs } = await supabase
      .from("conversations")
      .select("*")
      .order("last_message_at", { ascending: false });

    if (convs) {
      const enriched = await Promise.all(convs.map(async (c: any) => {
        const { data: profile } = await supabase.from("profiles").select("full_name, avatar_url").eq("user_id", c.participant_user_id).single();
        const { data: lastMsg } = await supabase.from("messages").select("message_text").eq("conversation_id", c.id).order("created_at", { ascending: false }).limit(1).single();
        const { count } = await supabase.from("messages").select("*", { count: "exact", head: true }).eq("conversation_id", c.id).eq("read_status", false).neq("sender_user_id", user!.id);
        return {
          ...c,
          participant_name: profile?.full_name || "Unknown User",
          participant_avatar: profile?.avatar_url || "",
          last_message_preview: lastMsg?.message_text || "",
          unread_count: count || 0,
        };
      }));
      setConversations(enriched);
    }
    setLoading(false);
  };

  const openThread = async (conv: Conversation) => {
    setActiveConv(conv);
    setMsgLoading(true);
    setMobileShowThread(true);
    const { data } = await supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", conv.id)
      .order("created_at", { ascending: true });
    if (data) setMessages(data as Message[]);

    // Mark as read
    await supabase.from("messages").update({ read_status: true }).eq("conversation_id", conv.id).neq("sender_user_id", user!.id);
    setConversations(prev => prev.map(c => c.id === conv.id ? { ...c, unread_count: 0 } : c));
    setMsgLoading(false);
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  const sendReply = async () => {
    if (!reply.trim() || !activeConv) return;
    setSending(true);
    const { error } = await supabase.from("messages").insert({
      conversation_id: activeConv.id,
      sender_user_id: user!.id,
      message_text: reply.trim(),
    });
    if (error) { toast.error("Failed to send"); setSending(false); return; }
    await supabase.from("conversations").update({ last_message_at: new Date().toISOString() }).eq("id", activeConv.id);
    setReply("");
    await openThread(activeConv);
    setSending(false);
  };

  const archiveConversation = async () => {
    if (!activeConv) return;
    await supabase.from("conversations").update({ archived: true }).eq("id", activeConv.id);
    setActiveConv(null);
    setMobileShowThread(false);
    fetchConversations();
    toast.success("Conversation archived");
  };

  const filtered = conversations.filter(c => {
    if (c.archived) return false;
    if (filter !== "All Messages" && c.message_type !== filter) return false;
    if (search && !c.participant_name?.toLowerCase().includes(search.toLowerCase()) && !c.subject.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const formatTime = (d: string) => {
    const date = new Date(d);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[hsl(var(--sphere-blue)/0.15)] via-background to-[hsl(var(--sphere-pink)/0.1)]">
      <StartupDashboardSidebar />
      <main className="flex-1 flex flex-col min-w-0">
        <DashboardTopBar />
        <div className="flex-1 p-4 lg:p-8 overflow-hidden">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl lg:text-3xl font-bold font-display text-foreground">Messages & Requests</h1>
            <p className="text-muted-foreground mt-1">Communicate with collaborators, applicants, and interested users.</p>
          </div>

          {/* Two-panel layout */}
          <div className="flex gap-4 h-[calc(100vh-220px)] min-h-[500px]">
            {/* Conversations list */}
            <div className={`w-full md:w-[360px] lg:w-[400px] shrink-0 flex flex-col rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-[0_8px_32px_hsl(var(--glass-shadow))] overflow-hidden ${mobileShowThread ? "hidden md:flex" : "flex"}`}>
              <div className="p-4 border-b border-border/30 space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Search messages" value={search} onChange={e => setSearch(e.target.value)} className="pl-9 rounded-xl bg-muted/30 border-white/40" />
                </div>
                <Select value={filter} onValueChange={setFilter}>
                  <SelectTrigger className="rounded-xl bg-muted/30 border-white/40"><SelectValue /></SelectTrigger>
                  <SelectContent>{MESSAGE_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>

              <div className="flex-1 overflow-y-auto">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="p-4 border-b border-border/20"><Skeleton className="h-14 rounded-xl" /></div>
                  ))
                ) : filtered.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-12">
                    <MessageSquare className="w-12 h-12 mb-3 opacity-30" />
                    <p className="text-sm">No conversations yet</p>
                  </div>
                ) : (
                  filtered.map(conv => (
                    <button
                      key={conv.id}
                      onClick={() => openThread(conv)}
                      className={`w-full text-left p-4 border-b border-border/20 hover:bg-primary/5 transition-all duration-200 ${activeConv?.id === conv.id ? "bg-primary/10" : ""}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center shrink-0">
                          {conv.participant_avatar ? (
                            <img src={conv.participant_avatar} className="w-10 h-10 rounded-full object-cover" />
                          ) : (
                            <User className="w-5 h-5 text-muted-foreground" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-sm text-foreground truncate">{conv.participant_name}</span>
                            <span className="text-xs text-muted-foreground shrink-0">{formatTime(conv.last_message_at)}</span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5 truncate">{conv.subject || "No subject"}</p>
                          <p className="text-xs text-muted-foreground/70 mt-0.5 truncate">{conv.last_message_preview}</p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <Badge className={`text-[10px] px-2 py-0 ${typeColor[conv.message_type] || typeColor["General"]}`}>{conv.message_type}</Badge>
                            {(conv.unread_count ?? 0) > 0 && (
                              <span className="flex items-center gap-1">
                                <Circle className="w-2 h-2 fill-primary text-primary" />
                                <span className="text-[10px] font-medium text-primary">{conv.unread_count}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Message thread */}
            <div className={`flex-1 flex flex-col rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-[0_8px_32px_hsl(var(--glass-shadow))] overflow-hidden ${!mobileShowThread && !activeConv ? "hidden md:flex" : ""} ${mobileShowThread ? "flex" : "hidden md:flex"}`}>
              {!activeConv ? (
                <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
                  <MessageSquare className="w-16 h-16 mb-4 opacity-20" />
                  <p className="text-lg font-medium">Select a conversation</p>
                  <p className="text-sm mt-1">Choose a message from the list to view the thread</p>
                </div>
              ) : (
                <>
                  {/* Thread header */}
                  <div className="p-4 border-b border-border/30 flex items-center gap-3">
                    <button onClick={() => { setActiveConv(null); setMobileShowThread(false); }} className="md:hidden p-1 rounded-lg hover:bg-muted/50">
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center">
                      <User className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-foreground">{activeConv.participant_name}</p>
                      <Badge className={`text-[10px] px-2 py-0 ${typeColor[activeConv.message_type] || typeColor["General"]}`}>{activeConv.message_type}</Badge>
                    </div>
                    <Button variant="ghost" size="sm" onClick={archiveConversation} className="text-muted-foreground hover:text-destructive">
                      <Archive className="w-4 h-4 mr-1" /> Archive
                    </Button>
                  </div>

                  {/* Contact summary */}
                  {activeConv.subject && (
                    <div className="mx-4 mt-3 p-3 rounded-xl bg-muted/30 border border-white/30">
                      <p className="text-xs font-medium text-muted-foreground">Subject</p>
                      <p className="text-sm text-foreground">{activeConv.subject}</p>
                    </div>
                  )}

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {msgLoading ? (
                      Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-xl" />)
                    ) : messages.length === 0 ? (
                      <p className="text-center text-muted-foreground text-sm py-8">No messages yet. Start the conversation!</p>
                    ) : (
                      messages.map(msg => {
                        const isMine = msg.sender_user_id === user?.id;
                        return (
                          <div key={msg.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${isMine ? "bg-primary/20 text-foreground" : "bg-white/80 border border-white/40 text-foreground"}`}>
                              <p className="text-sm whitespace-pre-wrap">{msg.message_text}</p>
                              {msg.attachment_url && (
                                <a href={msg.attachment_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary mt-1 hover:underline">
                                  <FileText className="w-3 h-3" /> Attachment <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                              <p className="text-[10px] text-muted-foreground mt-1">{formatTime(msg.created_at)}</p>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Reply input */}
                  <div className="p-4 border-t border-border/30">
                    <div className="flex items-end gap-2">
                      <div className="flex-1 relative">
                        <textarea
                          value={reply}
                          onChange={e => setReply(e.target.value)}
                          onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendReply(); } }}
                          placeholder="Type your reply..."
                          rows={2}
                          className="w-full rounded-xl border border-white/40 bg-muted/20 px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring placeholder:text-muted-foreground"
                        />
                      </div>
                      <Button onClick={sendReply} disabled={sending || !reply.trim()} className="rounded-xl bg-gradient-to-r from-primary to-secondary text-primary-foreground h-11 px-4 shadow-md">
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Messages;
