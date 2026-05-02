import { useState, useEffect } from "react";
import CreatorDashboardSidebar from "@/components/dashboard/CreatorDashboardSidebar";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Plus, FileText, Eye, Trash2, Edit3, BookOpen, Crown,
  Search, Filter, Image, Paperclip, Save, Send, Clock, Heart, Bookmark
} from "lucide-react";
import MediaUpload from "@/components/dashboard/MediaUpload";

const contentTypes = ["Article", "Insight Post", "Case Study", "Tutorial", "Guide", "Research Summary"];
const categoryOptions = [
  "AI Strategy", "Startup Funding", "Product Management", "UX Design",
  "Growth Marketing", "SaaS Strategy", "Venture Capital", "Data Science", "Innovation", "Web3"
];

type ContentItem = {
  id: string;
  title: string;
  subtitle: string | null;
  content_body: string | null;
  content_type: string;
  category_tags: string[];
  keyword_tags: string[];
  cover_image_url: string | null;
  visibility_type: string;
  is_premium: boolean;
  reading_time: number | null;
  views_count: number;
  likes_count: number;
  saves_count: number;
  status: string;
  created_at: string;
};

const CreatorContent = () => {
  const { user } = useAuth();
  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [contentList, setContentList] = useState<ContentItem[]>([]);
  const [filter, setFilter] = useState("All Content");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "", subtitle: "", content_body: "", content_type: "Article",
    category_tags: [] as string[], keyword_tags: "",
    visibility_type: "Public", is_premium: false, reading_time: "",
    cover_image_url: "", resource_file_url: "",
  });

  const fetchContent = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("creator_content" as any)
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setContentList((data as any as ContentItem[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchContent();
    if (!user) return;
    const channel = supabase
      .channel(`creator-content-live-${user.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "creator_content", filter: `user_id=eq.${user.id}` }, fetchContent)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const resetForm = () => {
    setForm({ title: "", subtitle: "", content_body: "", content_type: "Article", category_tags: [], keyword_tags: "", visibility_type: "Public", is_premium: false, reading_time: "", cover_image_url: "", resource_file_url: "" });
    setEditingId(null);
  };

  const toggleCategory = (cat: string) => {
    setForm(p => ({
      ...p,
      category_tags: p.category_tags.includes(cat) ? p.category_tags.filter(c => c !== cat) : [...p.category_tags, cat]
    }));
  };

  const handleSave = async (status: "draft" | "published") => {
    if (!user || !form.title.trim()) {
      toast({ title: "Title is required", variant: "destructive" });
      return;
    }
    setSaving(true);

    // Get creator profile id
    const { data: cp } = await supabase.from("creator_profiles").select("id").eq("user_id", user.id).single();

    const payload = {
      title: form.title,
      subtitle: form.subtitle || null,
      content_body: form.content_body || null,
      content_type: form.content_type,
      category_tags: form.category_tags,
      keyword_tags: form.keyword_tags.split(",").map(t => t.trim()).filter(Boolean),
      visibility_type: form.visibility_type,
      is_premium: form.is_premium,
      reading_time: form.reading_time ? parseInt(form.reading_time) : null,
      cover_image_url: form.cover_image_url || null,
      resource_file_url: form.resource_file_url || null,
      status,
      user_id: user.id,
      creator_id: cp?.id || user.id,
    };

    let error;
    if (editingId) {
      const { error: e } = await supabase.from("creator_content" as any).update(payload as any).eq("id", editingId);
      error = e;
    } else {
      const { error: e } = await supabase.from("creator_content" as any).insert(payload as any);
      error = e;
    }

    setSaving(false);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: status === "published" ? "Article published successfully!" : "Draft saved" });
      resetForm();
      setShowEditor(false);
      fetchContent();
    }
  };

  const handleEdit = (item: ContentItem) => {
    setForm({
      title: item.title, subtitle: item.subtitle || "", content_body: item.content_body || "",
      content_type: item.content_type, category_tags: item.category_tags || [],
      keyword_tags: (item.keyword_tags || []).join(", "), visibility_type: item.visibility_type || "Public",
      is_premium: item.is_premium || false, reading_time: item.reading_time?.toString() || "",
      cover_image_url: (item as any).cover_image_url || "",
      resource_file_url: (item as any).resource_file_url || "",
    });
    setEditingId(item.id);
    setShowEditor(true);
  };

  const handleDelete = async (id: string) => {
    await supabase.from("creator_content" as any).delete().eq("id", id);
    toast({ title: "Content deleted" });
    fetchContent();
  };

  const filteredContent = contentList.filter(c => {
    if (filter === "Drafts" && c.status !== "draft") return false;
    if (filter === "Published" && c.status !== "published") return false;
    if (filter === "Premium Content" && !c.is_premium) return false;
    if (searchQuery && !c.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const GlassCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
    <div className={`rounded-[20px] bg-white/40 backdrop-blur-xl border border-white/50 shadow-lg p-6 ${className}`}>
      {children}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-[#f0f4ff] via-[#fdf0fa] to-[#f0fdf4]">
      <CreatorDashboardSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-6 lg:p-8 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">My Content</h1>
              <p className="text-muted-foreground text-sm">Create, manage, and publish insights for the startup ecosystem.</p>
            </div>
            <Button
              onClick={() => { resetForm(); setShowEditor(!showEditor); }}
              className="rounded-xl gap-2 bg-gradient-to-r from-[#B6C6F5] to-[#F5B6E5] text-white border-0 hover:opacity-90"
            >
              <Plus className="w-4 h-4" /> Write New Article
            </Button>
          </div>

          {/* Editor Panel */}
          {showEditor && (
            <GlassCard>
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Edit3 className="w-4 h-4" /> {editingId ? "Edit Content" : "New Content"}
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Content Type</Label>
                    <Select value={form.content_type} onValueChange={v => setForm(p => ({ ...p, content_type: v }))}>
                      <SelectTrigger className="rounded-xl bg-white/50 border-white/60"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {contentTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Title</Label>
                    <Input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Enter article title" className="rounded-xl bg-white/50 border-white/60" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Subtitle (optional)</Label>
                    <Input value={form.subtitle} onChange={e => setForm(p => ({ ...p, subtitle: e.target.value }))} placeholder="Short summary of your content" className="rounded-xl bg-white/50 border-white/60" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground mb-2 block">Categories</Label>
                    <div className="flex flex-wrap gap-2">
                      {categoryOptions.map(cat => (
                        <button
                          key={cat}
                          onClick={() => toggleCategory(cat)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                            form.category_tags.includes(cat)
                              ? "bg-gradient-to-r from-[#B6C6F5] to-[#F5B6E5] text-white border-transparent shadow-md"
                              : "bg-white/60 text-muted-foreground border-white/60 hover:bg-white/80"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Tags (comma separated)</Label>
                    <Input value={form.keyword_tags} onChange={e => setForm(p => ({ ...p, keyword_tags: e.target.value }))} placeholder="AI startups, MVP development, growth" className="rounded-xl bg-white/50 border-white/60" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Content Body</Label>
                    <Textarea value={form.content_body} onChange={e => setForm(p => ({ ...p, content_body: e.target.value }))} placeholder="Write your content here..." className="rounded-xl bg-white/50 border-white/60 min-h-[200px]" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <MediaUpload
                      value={form.cover_image_url}
                      onChange={(url) => setForm(p => ({ ...p, cover_image_url: url }))}
                      folder="creator-content/covers"
                      label="Cover Image"
                      accept="image"
                    />
                    <MediaUpload
                      value={form.resource_file_url}
                      onChange={(url) => setForm(p => ({ ...p, resource_file_url: url }))}
                      folder="creator-content/resources"
                      label="Attach Image / Video (optional)"
                      accept="both"
                    />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-xs text-muted-foreground">Visibility</Label>
                      <Select value={form.visibility_type} onValueChange={v => setForm(p => ({ ...p, visibility_type: v }))}>
                        <SelectTrigger className="rounded-xl bg-white/50 border-white/60"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {["Public", "Followers Only", "Premium Only"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Reading Time (min)</Label>
                      <Input type="number" value={form.reading_time} onChange={e => setForm(p => ({ ...p, reading_time: e.target.value }))} placeholder="5" className="rounded-xl bg-white/50 border-white/60" />
                    </div>
                    <div className="flex items-end pb-1">
                      <div className="flex items-center gap-2 p-3 rounded-xl bg-white/30">
                        <Crown className="w-4 h-4 text-[#F5E5B6]" />
                        <Label className="text-xs">Premium</Label>
                        <Switch checked={form.is_premium} onCheckedChange={v => setForm(p => ({ ...p, is_premium: v }))} />
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <Button onClick={() => handleSave("published")} disabled={saving} className="rounded-xl gap-2 bg-gradient-to-r from-[#B6C6F5] to-[#F5B6E5] text-white border-0 hover:opacity-90">
                      <Send className="w-4 h-4" /> Publish Article
                    </Button>
                    <Button onClick={() => handleSave("draft")} disabled={saving} variant="outline" className="rounded-xl gap-2">
                      <Save className="w-4 h-4" /> Save Draft
                    </Button>
                    <Button onClick={() => { resetForm(); setShowEditor(false); }} variant="ghost" className="rounded-xl">Cancel</Button>
                  </div>
                </div>

                {/* Preview Panel */}
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Card Preview</h4>
                  <div className="rounded-2xl bg-white/60 border border-white/50 shadow-md overflow-hidden">
                    <div className="h-28 bg-gradient-to-r from-[#B6C6F5]/30 via-[#F5B6E5]/30 to-[#B6F5C6]/30 flex items-center justify-center overflow-hidden">
                      {form.cover_image_url ? (
                        <img src={form.cover_image_url} alt="cover" className="w-full h-full object-cover" />
                      ) : (
                        <BookOpen className="w-8 h-8 text-muted-foreground/40" />
                      )}
                    </div>
                    <div className="p-4 space-y-2">
                      <h4 className="font-semibold text-sm text-foreground line-clamp-2">{form.title || "Article Title"}</h4>
                      {form.category_tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {form.category_tags.slice(0, 3).map(c => (
                            <Badge key={c} variant="secondary" className="text-[10px] rounded-full bg-[#B6C6F5]/20 text-[#6b7db3]">{c}</Badge>
                          ))}
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground line-clamp-2">{form.subtitle || form.content_body?.slice(0, 100) || "Preview text..."}</p>
                      {form.is_premium && (
                        <Badge className="bg-gradient-to-r from-[#F5E5B6] to-[#F5B6E5] text-white text-[10px] rounded-full border-0">
                          <Crown className="w-3 h-3 mr-1" /> Premium
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </GlassCard>
          )}

          {/* Content Library */}
          <GlassCard>
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <FileText className="w-4 h-4" /> Content Library
              </h3>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search..." className="pl-9 rounded-xl bg-white/50 border-white/60 w-48" />
                </div>
                <Select value={filter} onValueChange={setFilter}>
                  <SelectTrigger className="rounded-xl bg-white/50 border-white/60 w-40">
                    <Filter className="w-3.5 h-3.5 mr-1.5" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["All Content", "Drafts", "Published", "Premium Content"].map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-20 rounded-2xl bg-white/30 animate-pulse" />
                ))}
              </div>
            ) : filteredContent.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No content yet. Start writing to share your knowledge!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredContent.map(item => (
                  <div key={item.id} className="rounded-2xl bg-white/50 border border-white/40 p-4 hover:shadow-md transition-all group">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-sm text-foreground truncate">{item.title}</h4>
                          {item.is_premium && (
                            <Badge className="bg-gradient-to-r from-[#F5E5B6] to-[#F5B6E5] text-white text-[10px] rounded-full border-0 shrink-0">
                              <Crown className="w-3 h-3 mr-0.5" /> Premium
                            </Badge>
                          )}
                          <Badge variant={item.status === "published" ? "default" : "secondary"} className="text-[10px] rounded-full shrink-0">
                            {item.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          {item.category_tags?.slice(0, 2).map(c => (
                            <Badge key={c} variant="outline" className="text-[10px] rounded-full">{c}</Badge>
                          ))}
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(item.created_at).toLocaleDateString()}</span>
                          <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {item.views_count}</span>
                          <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> {item.likes_count}</span>
                          <span className="flex items-center gap-1"><Bookmark className="w-3 h-3" /> {item.saves_count}</span>
                        </div>
                      </div>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <Button size="sm" variant="ghost" onClick={() => handleEdit(item)} className="rounded-xl h-8 px-3 text-xs">
                          <Edit3 className="w-3.5 h-3.5 mr-1" /> Edit
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => handleDelete(item.id)} className="rounded-xl h-8 px-3 text-xs text-destructive hover:text-destructive">
                          <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      </main>
    </div>
  );
};

export default CreatorContent;
