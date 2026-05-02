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
  Crown, Plus, DollarSign, Users, TrendingUp, BarChart3,
  Edit3, Trash2, Eye, Save, Send, FileText, Lock
} from "lucide-react";
import MediaUpload from "@/components/dashboard/MediaUpload";

const contentTypes = ["Premium Article", "Paid Guide", "Webinar Recording", "Exclusive Research Report"];
const categoryOptions = ["AI Insights", "Startup Funding Strategy", "Product Scaling", "Investor Pitching", "Market Research"];

type PremiumItem = {
  id: string; title: string; subtitle: string | null; content_body: string | null;
  content_type: string; category_tags: string[]; visibility_type: string;
  is_premium: boolean; views_count: number; likes_count: number; saves_count: number;
  status: string; created_at: string;
};

const GlassCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-[20px] bg-white/40 backdrop-blur-xl border border-white/50 shadow-lg p-6 ${className}`}>{children}</div>
);

const CreatorPremiumContent = () => {
  const { user } = useAuth();
  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [contentList, setContentList] = useState<PremiumItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "", subtitle: "", content_body: "", content_type: "Premium Article",
    category_tags: [] as string[], is_subscription: false,
    cover_image_url: "", resource_file_url: "",
  });

  const fetchContent = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("creator_content" as any).select("*")
      .eq("user_id", user.id).eq("is_premium", true)
      .order("created_at", { ascending: false });
    setContentList((data as any as PremiumItem[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchContent();
    if (!user) return;
    const channel = supabase
      .channel(`creator-premium-content-${user.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "creator_content", filter: `user_id=eq.${user.id}` }, fetchContent)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const resetForm = () => {
    setForm({ title: "", subtitle: "", content_body: "", content_type: "Premium Article", category_tags: [], is_subscription: false, cover_image_url: "", resource_file_url: "" });
    setEditingId(null);
  };

  const toggleCat = (c: string) => setForm(p => ({
    ...p, category_tags: p.category_tags.includes(c) ? p.category_tags.filter(x => x !== c) : [...p.category_tags, c]
  }));

  const handleSave = async (status: "draft" | "published") => {
    if (!user || !form.title.trim()) { toast({ title: "Title required", variant: "destructive" }); return; }
    setSaving(true);
    const { data: cp } = await supabase.from("creator_profiles").select("id").eq("user_id", user.id).maybeSingle();
    const payload = {
      title: form.title, subtitle: form.subtitle || null, content_body: form.content_body || null,
      content_type: form.content_type, category_tags: form.category_tags, keyword_tags: [],
      visibility_type: "Premium Only", is_premium: true, status,
      cover_image_url: form.cover_image_url || null,
      resource_file_url: form.resource_file_url || null,
      user_id: user.id, creator_id: cp?.id || user.id,
    };
    let error;
    if (editingId) { const { error: e } = await supabase.from("creator_content" as any).update(payload as any).eq("id", editingId); error = e; }
    else { const { error: e } = await supabase.from("creator_content" as any).insert(payload as any); error = e; }
    setSaving(false);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); }
    else { toast({ title: status === "published" ? "Premium content published!" : "Draft saved" }); resetForm(); setShowEditor(false); fetchContent(); }
  };

  const handleEdit = (item: PremiumItem) => {
    setForm({
      title: item.title, subtitle: item.subtitle || "", content_body: item.content_body || "",
      content_type: item.content_type, category_tags: item.category_tags || [], is_subscription: false,
      cover_image_url: (item as any).cover_image_url || "",
      resource_file_url: (item as any).resource_file_url || "",
    });
    setEditingId(item.id);
    setShowEditor(true);
  };

  const handleDelete = async (id: string) => {
    await supabase.from("creator_content" as any).delete().eq("id", id);
    toast({ title: "Content deleted" }); fetchContent();
  };

  const metrics = [
    { icon: Crown, label: "Premium Articles", value: contentList.length, color: "from-[#F5E5B6] to-[#F5B6E5]" },
    { icon: Users, label: "Subscribers", value: "—", color: "from-[#B6C6F5] to-[#B6F5C6]" },
    { icon: DollarSign, label: "Monthly Revenue", value: "—", color: "from-[#B6F5C6] to-[#F5E5B6]" },
    { icon: TrendingUp, label: "Conversion Rate", value: "—", color: "from-[#F5B6E5] to-[#B6C6F5]" },
  ];

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-[#f0f4ff] via-[#fdf0fa] to-[#f0fdf4]">
      <CreatorDashboardSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-6 lg:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Premium Content</h1>
              <p className="text-muted-foreground text-sm">Manage subscriber-only content and monetization.</p>
            </div>
            <Button onClick={() => { resetForm(); setShowEditor(!showEditor); }} className="rounded-xl gap-2 bg-gradient-to-r from-[#F5E5B6] to-[#F5B6E5] text-white border-0 hover:opacity-90">
              <Plus className="w-4 h-4" /> Create Premium Content
            </Button>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {metrics.map(m => (
              <GlassCard key={m.label} className="p-4">
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${m.color} flex items-center justify-center mb-3`}>
                  <m.icon className="w-4 h-4 text-white" />
                </div>
                <p className="text-xs text-muted-foreground">{m.label}</p>
                <p className="text-xl font-bold text-foreground">{m.value}</p>
              </GlassCard>
            ))}
          </div>

          {/* Editor */}
          {showEditor && (
            <GlassCard>
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Crown className="w-4 h-4 text-[#F5E5B6]" /> {editingId ? "Edit Premium Content" : "New Premium Content"}
              </h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Content Type</Label>
                    <Select value={form.content_type} onValueChange={v => setForm(p => ({ ...p, content_type: v }))}>
                      <SelectTrigger className="rounded-xl bg-white/50 border-white/60"><SelectValue /></SelectTrigger>
                      <SelectContent>{contentTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Title</Label>
                    <Input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Enter premium content title" className="rounded-xl bg-white/50 border-white/60" />
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Description</Label>
                  <Textarea value={form.subtitle} onChange={e => setForm(p => ({ ...p, subtitle: e.target.value }))} placeholder="Explain the value of this premium content." className="rounded-xl bg-white/50 border-white/60" />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground mb-2 block">Categories</Label>
                  <div className="flex flex-wrap gap-2">
                    {categoryOptions.map(c => (
                      <button key={c} onClick={() => toggleCat(c)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${form.category_tags.includes(c) ? "bg-gradient-to-r from-[#F5E5B6] to-[#F5B6E5] text-white border-transparent shadow-md" : "bg-white/60 text-muted-foreground border-white/60 hover:bg-white/80"}`}>{c}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Content Body</Label>
                  <Textarea value={form.content_body} onChange={e => setForm(p => ({ ...p, content_body: e.target.value }))} placeholder="Write your premium content here..." className="rounded-xl bg-white/50 border-white/60 min-h-[180px]" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <MediaUpload
                    value={form.cover_image_url}
                    onChange={(url) => setForm(p => ({ ...p, cover_image_url: url }))}
                    folder="creator-content/premium-covers"
                    label="Cover Image"
                    accept="image"
                  />
                  <MediaUpload
                    value={form.resource_file_url}
                    onChange={(url) => setForm(p => ({ ...p, resource_file_url: url }))}
                    folder="creator-content/premium-resources"
                    label="Attach Resource (optional)"
                    accept="both"
                  />
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/30">
                  <Lock className="w-4 h-4 text-[#F5E5B6]" />
                  <Label className="text-sm">Allow subscription access</Label>
                  <Switch checked={form.is_subscription} onCheckedChange={v => setForm(p => ({ ...p, is_subscription: v }))} />
                </div>
                <div className="flex gap-3">
                  <Button onClick={() => handleSave("published")} disabled={saving} className="rounded-xl gap-2 bg-gradient-to-r from-[#F5E5B6] to-[#F5B6E5] text-white border-0 hover:opacity-90"><Send className="w-4 h-4" /> Publish</Button>
                  <Button onClick={() => handleSave("draft")} disabled={saving} variant="outline" className="rounded-xl gap-2"><Save className="w-4 h-4" /> Save Draft</Button>
                  <Button onClick={() => { resetForm(); setShowEditor(false); }} variant="ghost" className="rounded-xl">Cancel</Button>
                </div>
              </div>
            </GlassCard>
          )}

          {/* Library */}
          <GlassCard>
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><FileText className="w-4 h-4" /> Premium Library</h3>
            {loading ? (
              <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="h-16 rounded-2xl bg-white/30 animate-pulse" />)}</div>
            ) : contentList.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Crown className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No premium content yet. Create exclusive content to monetize your expertise!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {contentList.map(item => (
                  <div key={item.id} className="rounded-2xl bg-white/50 border border-white/40 p-4 hover:shadow-md transition-all group">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-sm text-foreground truncate">{item.title}</h4>
                          <Badge className="bg-gradient-to-r from-[#F5E5B6] to-[#F5B6E5] text-white text-[10px] rounded-full border-0 shrink-0"><Crown className="w-3 h-3 mr-0.5" /> Premium</Badge>
                          <Badge variant={item.status === "published" ? "default" : "secondary"} className="text-[10px] rounded-full shrink-0">{item.status}</Badge>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          {item.category_tags?.slice(0, 2).map(c => <Badge key={c} variant="outline" className="text-[10px] rounded-full">{c}</Badge>)}
                          <span>{new Date(item.created_at).toLocaleDateString()}</span>
                          <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {item.views_count}</span>
                        </div>
                      </div>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <Button size="sm" variant="ghost" onClick={() => handleEdit(item)} className="rounded-xl h-8 px-3 text-xs"><Edit3 className="w-3.5 h-3.5 mr-1" /> Edit</Button>
                        <Button size="sm" variant="ghost" onClick={() => handleDelete(item.id)} className="rounded-xl h-8 px-3 text-xs text-destructive hover:text-destructive"><Trash2 className="w-3.5 h-3.5 mr-1" /> Delete</Button>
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

export default CreatorPremiumContent;
