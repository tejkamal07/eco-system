import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import StartupDashboardSidebar from "@/components/dashboard/StartupDashboardSidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Plus, FileText, Eye, Heart, Bookmark, Pencil, Trash2, Loader2,
  Upload, ExternalLink, Send, Save, X, ChevronLeft, ChevronRight
} from "lucide-react";
import MediaUpload, { isVideo } from "@/components/dashboard/MediaUpload";

const POST_TYPES = ["Product Launch", "Funding Announcement", "Hiring Update", "Partnership News", "Feature Release", "Milestone Achievement"];
const TAG_OPTIONS = ["AI", "SaaS", "Fintech", "ClimateTech", "Hiring", "Funding", "Launch", "Partnership"];
const VISIBILITY_OPTIONS = ["Public", "Followers Only"];

type Post = {
  id: string; post_type: string; title: string; description: string;
  media_url: string | null; tags: string[]; external_link_url: string | null;
  visibility_type: string; status: string; views_count: number;
  likes_count: number; saves_count: number; created_at: string;
};

const Posts = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<Post[]>([]);
  const [creating, setCreating] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [startupId, setStartupId] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 5;

  const [form, setForm] = useState({
    post_type: "Product Launch", title: "", description: "",
    media_url: "", tags: [] as string[], external_link_url: "",
    visibility_type: "Public", status: "published",
  });

  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      const { data: sp } = await supabase.from("startup_profiles").select("id").eq("user_id", user.id).single();
      if (sp) {
        setStartupId(sp.id);
        const { data } = await supabase.from("startup_posts").select("*").eq("startup_id", sp.id).order("created_at", { ascending: false });
        if (data) setPosts(data as any);
      }
      setLoading(false);
    };
    load();
  }, [user]);

  const toggleTag = (tag: string) => {
    setForm((f) => ({
      ...f,
      tags: f.tags.includes(tag) ? f.tags.filter((t) => t !== tag) : [...f.tags, tag],
    }));
  };

  const resetForm = () => {
    setForm({ post_type: "Product Launch", title: "", description: "", media_url: "", tags: [], external_link_url: "", visibility_type: "Public", status: "published" });
    setEditingId(null);
    setCreating(false);
  };

  const handlePublish = async (status: string) => {
    if (!user || !startupId || !form.title.trim()) { toast.error("Title is required"); return; }
    setPublishing(true);

    const payload = {
      startup_id: startupId,
      user_id: user.id,
      post_type: form.post_type,
      title: form.title,
      description: form.description,
      media_url: form.media_url || null,
      tags: form.tags,
      external_link_url: form.external_link_url || null,
      visibility_type: form.visibility_type,
      status,
    };

    if (editingId) {
      const { error } = await supabase.from("startup_posts").update(payload as any).eq("id", editingId);
      if (error) toast.error("Update failed");
      else { toast.success("Post updated successfully"); setPosts((p) => p.map((x) => x.id === editingId ? { ...x, ...payload } as any : x)); resetForm(); }
    } else {
      const { data, error } = await supabase.from("startup_posts").insert(payload as any).select().single();
      if (error) toast.error("Failed to create post");
      else { toast.success(status === "draft" ? "Draft saved" : "Post published successfully"); setPosts((p) => [data as any, ...p]); resetForm(); }
    }
    setPublishing(false);
  };

  const handleDelete = async (id: string) => {
    await supabase.from("startup_posts").delete().eq("id", id);
    setPosts((p) => p.filter((x) => x.id !== id));
    toast.success("Post deleted");
  };

  const handleEdit = (post: Post) => {
    setForm({
      post_type: post.post_type, title: post.title, description: post.description || "",
      media_url: post.media_url || "", tags: post.tags || [],
      external_link_url: post.external_link_url || "", visibility_type: post.visibility_type,
      status: post.status,
    });
    setEditingId(post.id);
    setCreating(true);
  };

  const filteredPosts = filterType === "all" ? posts : posts.filter((p) => p.post_type === filterType);
  const pagedPosts = filteredPosts.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(filteredPosts.length / PAGE_SIZE);

  return (
    <div className="flex min-h-screen bg-muted/40">
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-24 left-16 w-72 h-72 rounded-full bg-[hsl(var(--sphere-blue)/0.08)] blur-3xl animate-float-slow" />
        <div className="absolute top-72 right-16 w-60 h-60 rounded-full bg-[hsl(var(--sphere-pink)/0.06)] blur-3xl animate-float" />
      </div>

      <StartupDashboardSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopBar />

        <main className="flex-1 px-6 py-6 overflow-y-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-xl font-bold text-foreground">Posts & Updates</h1>
              <p className="text-sm text-muted-foreground">Share news, milestones, launches, and insights with the ecosystem.</p>
            </div>
            {!creating && (
              <Button onClick={() => setCreating(true)} className="rounded-xl gap-2 bg-gradient-to-r from-primary to-secondary text-foreground hover:opacity-90 shadow-md">
                <Plus className="w-4 h-4" /> Create New Post
              </Button>
            )}
          </div>

          {/* Creation Panel */}
          {creating && (
            <div className="glass-card rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-semibold text-base">{editingId ? "Edit Post" : "Create New Post"}</h2>
                <Button size="icon" variant="ghost" onClick={resetForm} className="rounded-xl"><X className="w-4 h-4" /></Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Post Type</Label>
                      <Select value={form.post_type} onValueChange={(v) => setForm({ ...form, post_type: v })}>
                        <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>{POST_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Visibility</Label>
                      <Select value={form.visibility_type} onValueChange={(v) => setForm({ ...form, visibility_type: v })}>
                        <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>{VISIBILITY_OPTIONS.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Title</Label>
                    <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Enter post headline" className="rounded-xl" />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Description</Label>
                    <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe the update clearly and concisely" rows={5} className="rounded-xl resize-none" />
                  </div>

                  <MediaUpload
                    value={form.media_url}
                    onChange={(url) => setForm({ ...form, media_url: url })}
                    folder="posts"
                    label="Media (image or video)"
                    helperText="Optional. Add a photo or short video to make your post stand out."
                  />

                  <div className="space-y-1.5">
                    <Label className="text-xs">Tags</Label>
                    <div className="flex flex-wrap gap-2">
                      {TAG_OPTIONS.map((tag) => (
                        <button key={tag} onClick={() => toggleTag(tag)} className={`pill-tag text-xs ${form.tags.includes(tag) ? "bg-primary/20 text-foreground border border-primary/30" : "bg-muted/60 text-muted-foreground border border-border/30"}`}>
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs flex items-center gap-1"><ExternalLink className="w-3 h-3" /> External Link (optional)</Label>
                    <Input value={form.external_link_url} onChange={(e) => setForm({ ...form, external_link_url: e.target.value })} placeholder="https://..." className="rounded-xl" />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button onClick={() => handlePublish("published")} disabled={publishing} className="rounded-xl gap-2 bg-gradient-to-r from-primary to-secondary text-foreground hover:opacity-90 shadow-md">
                      {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} {editingId ? "Update" : "Publish"} Post
                    </Button>
                    {!editingId && (
                      <Button variant="outline" onClick={() => handlePublish("draft")} disabled={publishing} className="rounded-xl gap-2">
                        <Save className="w-4 h-4" /> Save Draft
                      </Button>
                    )}
                  </div>
                </div>

                {/* Preview */}
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Preview</Label>
                  <div className="glass-card rounded-2xl p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/30 to-secondary/20 flex items-center justify-center shrink-0">
                        <span className="text-xs font-bold">S</span>
                      </div>
                      <div>
                        <p className="text-xs font-semibold">Your Startup</p>
                        <p className="text-[9px] text-muted-foreground">Just now</p>
                      </div>
                    </div>
                    {form.post_type && <span className="inline-block pill-tag text-[10px] bg-primary/15 text-foreground border border-primary/20">{form.post_type}</span>}
                    <h4 className="font-display font-semibold text-sm">{form.title || "Post title"}</h4>
                    {form.media_url && (
                      isVideo(form.media_url)
                        ? <video src={form.media_url} className="w-full rounded-xl max-h-32 object-cover bg-black" muted />
                        : <img src={form.media_url} alt="" className="w-full rounded-xl max-h-32 object-cover" />
                    )}
                    <p className="text-xs text-muted-foreground line-clamp-3">{form.description || "Post description will appear here..."}</p>
                    {form.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {form.tags.map((t) => <span key={t} className="text-[9px] px-2 py-0.5 rounded-full bg-muted/60 text-muted-foreground">{t}</span>)}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Published Posts */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-base">Published Posts</h2>
              <Select value={filterType} onValueChange={(v) => { setFilterType(v); setPage(0); }}>
                <SelectTrigger className="w-48 rounded-xl text-xs"><SelectValue placeholder="Filter by type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {POST_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {loading ? (
              <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-28 w-full rounded-2xl" />)}</div>
            ) : pagedPosts.length === 0 ? (
              <div className="glass-card rounded-2xl p-10 text-center space-y-2">
                <FileText className="w-10 h-10 text-muted-foreground/30 mx-auto" />
                <p className="text-sm text-muted-foreground">No posts yet. Create your first update!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pagedPosts.map((post) => (
                  <div key={post.id} className="glass-card-hover rounded-2xl p-5 space-y-3">
                    <div className="flex items-start gap-4">
                      {post.media_url && (
                        <div className="shrink-0 w-24 h-24 rounded-xl overflow-hidden bg-muted">
                          {isVideo(post.media_url)
                            ? <video src={post.media_url} className="w-full h-full object-cover bg-black" muted />
                            : <img src={post.media_url} alt="" className="w-full h-full object-cover" />}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="pill-tag text-[10px] bg-primary/15 text-foreground border border-primary/20">{post.post_type}</span>
                          {post.status === "draft" && <span className="pill-tag text-[10px] bg-accent/30 text-accent-foreground border border-accent/20">Draft</span>}
                          <span className="text-[10px] text-muted-foreground">{new Date(post.created_at).toLocaleDateString()}</span>
                        </div>
                        <h3 className="font-display font-semibold text-sm truncate">{post.title}</h3>
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{post.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
                        <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {post.views_count}</span>
                        <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> {post.likes_count}</span>
                        <span className="flex items-center gap-1"><Bookmark className="w-3 h-3" /> {post.saves_count}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button size="sm" variant="ghost" onClick={() => handleEdit(post)} className="rounded-xl text-xs h-8 gap-1"><Pencil className="w-3 h-3" /> Edit</Button>
                        <Button size="sm" variant="ghost" onClick={() => handleDelete(post.id)} className="rounded-xl text-xs h-8 gap-1 text-destructive hover:bg-destructive/10"><Trash2 className="w-3 h-3" /> Delete</Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-2">
                <Button size="sm" variant="outline" onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0} className="rounded-xl h-8"><ChevronLeft className="w-3 h-3" /></Button>
                <span className="text-xs text-muted-foreground">Page {page + 1} of {totalPages}</span>
                <Button size="sm" variant="outline" onClick={() => setPage(Math.min(totalPages - 1, page + 1))} disabled={page >= totalPages - 1} className="rounded-xl h-8"><ChevronRight className="w-3 h-3" /></Button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Posts;
