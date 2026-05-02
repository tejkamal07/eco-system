import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileWarning, CheckCircle, XCircle, Clock, Search, Filter,
  Eye, Ban, ChevronLeft, ChevronRight, Bell, X, Flag,
  Trash2, Heart, Bookmark, AlertTriangle, BookOpen, Star
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import AdminDashboardSidebar from "@/components/dashboard/AdminDashboardSidebar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";

type ContentItem = {
  id: string;
  title: string;
  description: string | null;
  content_body: string | null;
  tags: string[] | null;
  category_tags: string[] | null;
  media_url: string | null;
  cover_image_url: string | null;
  status: string | null;
  created_at: string;
  views_count: number | null;
  likes_count: number | null;
  saves_count: number | null;
  source: "startup_post" | "creator_article";
  author_name: string;
  author_type: "Startup" | "Creator";
};

const PAGE_SIZE = 10;
const contentTypeOptions = ["All", "Startup Posts", "Creator Articles"];
const categoryOptions = ["All", "AI", "SaaS", "Fintech", "HealthTech", "Marketing", "Web3", "Product Management"];

const AdminContentModeration = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [content, setContent] = useState<ContentItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [selectedContent, setSelectedContent] = useState<ContentItem | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<ContentItem | null>(null);
  const [rejectTarget, setRejectTarget] = useState<ContentItem | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [postCount, setPostCount] = useState(0);
  const [articleCount, setArticleCount] = useState(0);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate("/login"); return; }
    const checkAdmin = async () => {
      const { data } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      if (!data) { navigate("/"); return; }
      setIsAdmin(true);
    };
    checkAdmin();
  }, [user, authLoading]);

  useEffect(() => {
    if (!isAdmin) return;
    fetchContent();
  }, [isAdmin, page, typeFilter, categoryFilter, searchQuery]);

  const fetchContent = async () => {
    setLoading(true);
    const items: ContentItem[] = [];

    const shouldFetchPosts = typeFilter === "All" || typeFilter === "Startup Posts";
    const shouldFetchArticles = typeFilter === "All" || typeFilter === "Creator Articles";

    // Fetch startup posts
    if (shouldFetchPosts) {
      let q = supabase.from("startup_posts").select("id, title, description, media_url, tags, status, created_at, views_count, likes_count, saves_count, startup_id", { count: "exact" });
      if (searchQuery) q = q.ilike("title", `%${searchQuery}%`);
      const { data: posts, count: pc } = await q.order("created_at", { ascending: false }).limit(200);
      setPostCount(pc || 0);

      if (posts) {
        const startupIds = [...new Set(posts.map(p => p.startup_id))];
        const { data: startups } = await supabase.from("startup_profiles").select("id, startup_name").in("id", startupIds.length ? startupIds : ["__none__"]);
        const startupMap = new Map((startups || []).map(s => [s.id, s.startup_name]));

        for (const p of posts) {
          items.push({
            id: `post-${p.id}`,
            title: p.title,
            description: p.description,
            content_body: p.description,
            tags: p.tags,
            category_tags: p.tags,
            media_url: p.media_url,
            cover_image_url: p.media_url,
            status: p.status,
            created_at: p.created_at,
            views_count: p.views_count,
            likes_count: p.likes_count,
            saves_count: p.saves_count,
            source: "startup_post",
            author_name: startupMap.get(p.startup_id) || "Unknown Startup",
            author_type: "Startup",
          });
        }
      }
    }

    // Fetch creator content
    if (shouldFetchArticles) {
      let q = supabase.from("creator_content").select("id, title, subtitle, content_body, category_tags, keyword_tags, cover_image_url, status, created_at, views_count, likes_count, saves_count, creator_id, is_premium", { count: "exact" });
      if (searchQuery) q = q.ilike("title", `%${searchQuery}%`);
      const { data: articles, count: ac } = await q.order("created_at", { ascending: false }).limit(200);
      setArticleCount(ac || 0);

      if (articles) {
        const creatorIds = [...new Set(articles.map(a => a.creator_id))];
        const { data: creators } = await supabase.from("creator_profiles").select("id, full_name").in("id", creatorIds.length ? creatorIds : ["__none__"]);
        const creatorMap = new Map((creators || []).map(c => [c.id, c.full_name || "Unknown Creator"]));

        for (const a of articles) {
          const matchesCategory = categoryFilter === "All" || (a.category_tags || []).some(t => t.toLowerCase().includes(categoryFilter.toLowerCase()));
          if (!matchesCategory && categoryFilter !== "All") continue;
          items.push({
            id: `article-${a.id}`,
            title: a.title,
            description: a.subtitle,
            content_body: a.content_body,
            tags: a.keyword_tags,
            category_tags: a.category_tags,
            media_url: a.cover_image_url,
            cover_image_url: a.cover_image_url,
            status: a.status,
            created_at: a.created_at,
            views_count: a.views_count,
            likes_count: a.likes_count,
            saves_count: a.saves_count,
            source: "creator_article",
            author_name: creatorMap.get(a.creator_id) || "Unknown Creator",
            author_type: "Creator",
          });
        }
      }
    }

    // Filter by category for posts too
    const filtered = categoryFilter === "All" ? items : items.filter(i =>
      (i.category_tags || i.tags || []).some(t => t.toLowerCase().includes(categoryFilter.toLowerCase()))
    );

    filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    setTotalCount(filtered.length);
    setContent(filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE));
    setLoading(false);
  };

  // Apply admin actions on a single content item
  const applyAction = async (item: ContentItem, action: "approve" | "reject" | "flag" | "remove") => {
    const isPost = item.source === "startup_post";
    const realId = item.id.replace(/^post-|^article-/, "");
    const table = isPost ? "startup_posts" : "creator_content";
    let resp;
    if (action === "approve") resp = await supabase.from(table as any).update({ status: "published", is_flagged: false, flag_reason: null }).eq("id", realId);
    else if (action === "reject") resp = await supabase.from(table as any).update({ status: "draft", is_flagged: false }).eq("id", realId);
    else if (action === "flag") resp = await supabase.from(table as any).update({ is_flagged: true, status: "flagged", flag_reason: "Flagged by admin" }).eq("id", realId);
    else resp = await supabase.from(table as any).delete().eq("id", realId);
    if (resp?.error) { toast({ title: "Action failed", description: resp.error.message }); return; }
    const { data: u } = await supabase.auth.getUser();
    await supabase.from("audit_logs").insert({ actor_user_id: u.user?.id, action: `content_${action}`, target_type: table, target_id: realId, details: { title: item.title } });
    toast({ title: `Content ${action}d`, description: `"${item.title}" has been ${action}d.` });
    fetchContent();
  };

  const applyBulk = async (action: "approve" | "reject" | "remove") => {
    const targets = content.filter(c => selectedIds.has(c.id));
    for (const t of targets) await applyAction(t, action);
    setSelectedIds(new Set());
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };
  const toggleSelectAll = () => {
    if (selectedIds.size === content.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(content.map(c => c.id)));
  };

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const metrics = [
    { label: "Total Posts", value: postCount + articleCount, icon: FileWarning, gradient: "from-sphere-blue/20 to-sphere-blue/5" },
    { label: "Startup Posts", value: postCount, icon: BookOpen, gradient: "from-sphere-yellow/20 to-sphere-yellow/5" },
    { label: "Creator Articles", value: articleCount, icon: Star, gradient: "from-sphere-green/20 to-sphere-green/5" },
    { label: "Flagged", value: 0, icon: Flag, gradient: "from-sphere-pink/20 to-sphere-pink/5" },
  ];

  const statusBadge = (status: string | null) => {
    const map: Record<string, string> = {
      published: "bg-sphere-green/15 text-foreground",
      draft: "bg-sphere-yellow/15 text-foreground",
      flagged: "bg-sphere-pink/15 text-foreground",
      removed: "bg-destructive/15 text-destructive",
    };
    return map[status || ""] || "bg-muted text-muted-foreground";
  };

  if (authLoading || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center bg-muted/30"><div className="animate-pulse text-muted-foreground">Loading...</div></div>;
  }

  return (
    <div className="flex min-h-screen bg-muted/30">
      <AdminDashboardSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-14 flex items-center justify-between px-6 bg-white/70 backdrop-blur-xl border-b border-border/30">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(0); }}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-muted/50 border border-border/40 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="Search posts by title, keyword, creator, startup"
            />
          </div>
          <div className="flex items-center gap-3 ml-4">
            <button className="relative p-2 rounded-xl hover:bg-muted/50 transition-colors">
              <Bell className="w-5 h-5 text-muted-foreground" />
            </button>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sphere-blue to-sphere-pink flex items-center justify-center text-white text-xs font-bold">A</div>
          </div>
        </header>

        <main className="flex-1 p-6 space-y-6 overflow-y-auto">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Content Moderation</h1>
            <p className="text-sm text-muted-foreground mt-1">Review, approve, reject, and manage platform content.</p>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {metrics.map((m) => (
              <div key={m.label} className={`bg-gradient-to-br ${m.gradient} backdrop-blur-xl rounded-2xl border border-white/40 p-4 shadow-sm`}>
                <m.icon className="w-5 h-5 text-muted-foreground mb-2" />
                <p className="text-2xl font-display font-bold text-foreground">{m.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{m.label}</p>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="bg-white/60 backdrop-blur-xl rounded-2xl border border-white/40 p-4 shadow-sm flex flex-wrap items-center gap-3">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <select value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(0); }} className="px-3 py-1.5 rounded-xl bg-muted/50 border border-border/40 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
              {contentTypeOptions.map(o => <option key={o} value={o}>{o === "All" ? "All Content Types" : o}</option>)}
            </select>
            <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(0); }} className="px-3 py-1.5 rounded-xl bg-muted/50 border border-border/40 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
              {categoryOptions.map(o => <option key={o} value={o}>{o === "All" ? "All Categories" : o}</option>)}
            </select>
            {(typeFilter !== "All" || categoryFilter !== "All" || searchQuery) && (
              <button onClick={() => { setTypeFilter("All"); setCategoryFilter("All"); setSearchQuery(""); setPage(0); }} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                <X className="w-3 h-3" /> Reset
              </button>
            )}
          </div>

          {/* Content Cards */}
          <div className="space-y-4">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-white/60 backdrop-blur-xl rounded-2xl border border-white/40 p-5 shadow-sm">
                  <div className="space-y-3">
                    <div className="h-5 w-2/3 bg-muted/60 rounded animate-pulse" />
                    <div className="h-3 w-1/3 bg-muted/60 rounded animate-pulse" />
                    <div className="h-12 w-full bg-muted/40 rounded animate-pulse" />
                  </div>
                </div>
              ))
            ) : content.length === 0 ? (
              <div className="bg-white/60 backdrop-blur-xl rounded-2xl border border-white/40 p-12 shadow-sm text-center text-muted-foreground">
                No content found.
              </div>
            ) : (
              content.map((item) => (
                <div key={item.id} className="bg-white/60 backdrop-blur-xl rounded-2xl border border-white/40 p-5 shadow-sm hover:shadow-md transition-shadow group">
                  <div className="flex gap-4">
                    {/* Checkbox */}
                    <div className="pt-1">
                      <input type="checkbox" checked={selectedIds.has(item.id)} onChange={() => toggleSelect(item.id)} className="rounded" />
                    </div>

                    {/* Thumbnail */}
                    {item.cover_image_url && (
                      <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-sphere-blue/10 to-sphere-pink/10 overflow-hidden shrink-0">
                        <img src={item.cover_image_url} alt="" className="w-full h-full object-cover" />
                      </div>
                    )}

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-medium text-foreground truncate">{item.title || "Untitled"}</h3>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <span className="text-xs text-muted-foreground">{item.author_name}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${item.author_type === "Startup" ? "bg-sphere-blue/10 text-foreground" : "bg-sphere-pink/10 text-foreground"}`}>
                              {item.author_type}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${statusBadge(item.status)}`}>
                              {item.status || "draft"}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] text-muted-foreground shrink-0">{new Date(item.created_at).toLocaleDateString()}</span>
                      </div>

                      {/* Preview */}
                      {(item.description || item.content_body) && (
                        <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{item.description || item.content_body}</p>
                      )}

                      {/* Tags + Metrics */}
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex flex-wrap gap-1">
                          {(item.category_tags || item.tags || []).slice(0, 3).map(t => (
                            <span key={t} className="px-2 py-0.5 rounded-full bg-muted/60 text-[10px] font-medium text-foreground">{t}</span>
                          ))}
                        </div>
                        <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                          <span className="flex items-center gap-0.5"><Eye className="w-3 h-3" />{item.views_count || 0}</span>
                          <span className="flex items-center gap-0.5"><Heart className="w-3 h-3" />{item.likes_count || 0}</span>
                          <span className="flex items-center gap-0.5"><Bookmark className="w-3 h-3" />{item.saves_count || 0}</span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => { setSelectedContent(item); setShowDetailModal(true); }} className="px-3 py-1 rounded-lg bg-muted/50 text-xs font-medium text-foreground hover:bg-muted/80 transition-colors flex items-center gap-1">
                          <Eye className="w-3 h-3" /> View
                        </button>
                        <button onClick={() => applyAction(item, "approve")} className="px-3 py-1 rounded-lg bg-sphere-green/10 text-xs font-medium text-foreground hover:bg-sphere-green/20 transition-colors flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Approve
                        </button>
                        <button onClick={() => setRejectTarget(item)} className="px-3 py-1 rounded-lg bg-sphere-yellow/10 text-xs font-medium text-foreground hover:bg-sphere-yellow/20 transition-colors flex items-center gap-1">
                          <XCircle className="w-3 h-3" /> Reject
                        </button>
                        <button onClick={() => applyAction(item, "flag")} className="px-3 py-1 rounded-lg bg-sphere-pink/10 text-xs font-medium text-foreground hover:bg-sphere-pink/20 transition-colors flex items-center gap-1">
                          <Flag className="w-3 h-3" /> Flag
                        </button>
                        <button onClick={() => setRemoveTarget(item)} className="px-3 py-1 rounded-lg bg-destructive/10 text-xs font-medium text-destructive hover:bg-destructive/20 transition-colors flex items-center gap-1">
                          <Trash2 className="w-3 h-3" /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, totalCount)} of {totalCount}</p>
              <div className="flex items-center gap-1">
                <button disabled={page === 0} onClick={() => setPage(page - 1)} className="p-1.5 rounded-lg hover:bg-muted/50 disabled:opacity-40 transition-colors"><ChevronLeft className="w-4 h-4" /></button>
                {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => (
                  <button key={i} onClick={() => setPage(i)} className={`w-7 h-7 rounded-lg text-xs font-medium transition-colors ${page === i ? "bg-primary/15 text-foreground" : "text-muted-foreground hover:bg-muted/50"}`}>{i + 1}</button>
                ))}
                <button disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)} className="p-1.5 rounded-lg hover:bg-muted/50 disabled:opacity-40 transition-colors"><ChevronRight className="w-4 h-4" /></button>
              </div>
            </div>
          )}

          {/* Bulk Actions */}
          {selectedIds.size > 0 && (
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-xl rounded-2xl border border-border/40 shadow-lg px-5 py-3 flex items-center gap-4 z-40">
              <span className="text-sm font-medium text-foreground">{selectedIds.size} selected</span>
              <button onClick={() => applyBulk("approve")} className="px-3 py-1.5 rounded-xl bg-sphere-green/15 text-foreground text-xs font-medium hover:bg-sphere-green/25 transition-colors">Approve</button>
              <button onClick={() => applyBulk("reject")} className="px-3 py-1.5 rounded-xl bg-sphere-yellow/15 text-foreground text-xs font-medium hover:bg-sphere-yellow/25 transition-colors">Reject</button>
              <button onClick={() => applyBulk("remove")} className="px-3 py-1.5 rounded-xl bg-sphere-pink/15 text-foreground text-xs font-medium hover:bg-sphere-pink/25 transition-colors">Remove</button>
              <button onClick={() => setSelectedIds(new Set())} className="text-xs text-muted-foreground hover:text-foreground">Clear</button>
            </div>
          )}
        </main>
      </div>

      {/* Detail Modal */}
      <Dialog open={showDetailModal} onOpenChange={setShowDetailModal}>
        <DialogContent className="rounded-2xl max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Content Details</DialogTitle>
            <DialogDescription>Full content preview and metadata</DialogDescription>
          </DialogHeader>
          {selectedContent && (
            <div className="space-y-4">
              {selectedContent.cover_image_url && (
                <div className="h-40 rounded-xl overflow-hidden bg-gradient-to-r from-sphere-blue/10 to-sphere-pink/10">
                  <img src={selectedContent.cover_image_url} alt="" className="w-full h-full object-cover" />
                </div>
              )}
              <div>
                <h3 className="text-lg font-display font-bold text-foreground">{selectedContent.title}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm text-muted-foreground">{selectedContent.author_name}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${selectedContent.author_type === "Startup" ? "bg-sphere-blue/10 text-foreground" : "bg-sphere-pink/10 text-foreground"}`}>{selectedContent.author_type}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${statusBadge(selectedContent.status)}`}>{selectedContent.status}</span>
                </div>
              </div>
              {selectedContent.description && (
                <p className="text-sm text-muted-foreground italic">{selectedContent.description}</p>
              )}
              {selectedContent.content_body && (
                <div className="bg-muted/30 rounded-xl p-4">
                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{selectedContent.content_body}</p>
                </div>
              )}
              {(selectedContent.category_tags || selectedContent.tags || []).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {(selectedContent.category_tags || selectedContent.tags || []).map(t => (
                    <span key={t} className="px-2.5 py-1 rounded-full bg-sphere-blue/10 text-xs font-medium text-foreground">{t}</span>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{selectedContent.views_count || 0} views</span>
                <span className="flex items-center gap-1"><Heart className="w-3 h-3" />{selectedContent.likes_count || 0} likes</span>
                <span className="flex items-center gap-1"><Bookmark className="w-3 h-3" />{selectedContent.saves_count || 0} saves</span>
                <span>{new Date(selectedContent.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Confirmation */}
      <AlertDialog open={!!rejectTarget} onOpenChange={(o) => !o && setRejectTarget(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Reject Content</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to reject <strong>"{rejectTarget?.title}"</strong>? This content will not be publicly visible.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (rejectTarget) applyAction(rejectTarget, "reject"); setRejectTarget(null); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Reject</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Remove Confirmation */}
      <AlertDialog open={!!removeTarget} onOpenChange={(o) => !o && setRemoveTarget(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Content</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to permanently remove <strong>"{removeTarget?.title}"</strong>? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (removeTarget) applyAction(removeTarget, "remove"); setRemoveTarget(null); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminContentModeration;
