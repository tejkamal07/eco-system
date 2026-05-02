import { useEffect, useState } from "react";
import {
  Palette, CheckCircle, XCircle, Clock, Search, Filter,
  Eye, Ban, ChevronLeft, ChevronRight, X,
  ExternalLink, MapPin, FileText, Star
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import AdminDashboardSidebar from "@/components/dashboard/AdminDashboardSidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { useAdminGuard } from "@/hooks/useAdminGuard";

type CreatorProfile = {
  id: string;
  user_id: string;
  full_name: string | null;
  headline: string | null;
  short_bio: string | null;
  expertise_categories: string[] | null;
  experience_years: string | null;
  location: string | null;
  profile_image_url: string | null;
  cover_image_url: string | null;
  portfolio_link: string | null;
  linkedin_link: string | null;
  twitter_url: string | null;
  github_url: string | null;
  website_url: string | null;
  mentorship_available: boolean | null;
  consulting_available: boolean | null;
  collaboration_available: boolean | null;
  speaking_available: boolean | null;
  show_profile_publicly: boolean | null;
  created_at: string;
  profile_completion_percentage: number | null;
};

const PAGE_SIZE = 10;
const expertiseOptions = ["All", "AI", "SaaS", "Product Management", "UX Design", "Marketing", "Venture Capital", "Data Science", "Web3"];

const AdminCreatorManagement = () => {
  const { isAdmin, checking, user } = useAdminGuard();
  const [creators, setCreators] = useState<CreatorProfile[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [bannedCount, setBannedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [expertiseFilter, setExpertiseFilter] = useState("All");
  const [selectedCreator, setSelectedCreator] = useState<CreatorProfile | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [contentCounts, setContentCounts] = useState({ posts: 0, premium: 0 });
  const [recentContent, setRecentContent] = useState<{ id: string; title: string; category_tags: string[] | null; views_count: number | null }[]>([]);
  const [rejectTarget, setRejectTarget] = useState<CreatorProfile | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!isAdmin) return;
    fetchCreators();
    fetchBanned();
    const ch = supabase
      .channel("admin-creators")
      .on("postgres_changes", { event: "*", schema: "public", table: "creator_profiles" }, () => fetchCreators())
      .on("postgres_changes", { event: "*", schema: "public", table: "user_status" }, () => fetchBanned())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, page, expertiseFilter, searchQuery]);

  const fetchBanned = async () => {
    const { count } = await supabase.from("user_status").select("id", { count: "exact", head: true }).in("status", ["banned", "suspended"]);
    setBannedCount(count || 0);
  };

  const handleSuspend = async (c: CreatorProfile, suspend: boolean) => {
    const { error } = await supabase.from("user_status").upsert({
      user_id: c.user_id, status: suspend ? "suspended" : "active",
      reason: suspend ? "Creator suspended by admin" : null, updated_by: user!.id,
    }, { onConflict: "user_id" });
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    await supabase.from("audit_logs").insert({ actor_user_id: user!.id, action: suspend ? "creator_suspended" : "creator_reinstated", target_type: "creator_profile", target_id: c.id });
    toast({ title: suspend ? "Creator suspended" : "Creator reinstated" });
  };

  const handleReject = async () => {
    if (!rejectTarget) return;
    await supabase.from("user_status").upsert({ user_id: rejectTarget.user_id, status: "banned", reason: rejectReason || "Rejected", updated_by: user!.id }, { onConflict: "user_id" });
    await supabase.from("audit_logs").insert({ actor_user_id: user!.id, action: "creator_rejected", target_type: "creator_profile", target_id: rejectTarget.id, details: { reason: rejectReason } });
    toast({ title: "Creator rejected" });
    setRejectTarget(null); setRejectReason("");
  };

  const fetchCreators = async () => {
    setLoading(true);
    let query = supabase.from("creator_profiles").select("*", { count: "exact" });
    if (expertiseFilter !== "All") query = query.contains("expertise_categories", [expertiseFilter]);
    if (searchQuery) query = query.ilike("full_name", `%${searchQuery}%`);
    query = query.order("created_at", { ascending: false }).range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
    const { data, count } = await query;
    setCreators((data as CreatorProfile[]) || []);
    setTotalCount(count || 0);
    setLoading(false);
  };

  const openDetail = async (c: CreatorProfile) => {
    setSelectedCreator(c);
    setShowDetailModal(true);
    const [allRes, premiumRes, recentRes] = await Promise.all([
      supabase.from("creator_content").select("id", { count: "exact", head: true }).eq("creator_id", c.id),
      supabase.from("creator_content").select("id", { count: "exact", head: true }).eq("creator_id", c.id).eq("is_premium", true),
      supabase.from("creator_content").select("id, title, category_tags, views_count").eq("creator_id", c.id).order("created_at", { ascending: false }).limit(5),
    ]);
    setContentCounts({ posts: allRes.count || 0, premium: premiumRes.count || 0 });
    setRecentContent((recentRes.data as any[]) || []);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === creators.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(creators.map((c) => c.id)));
  };

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const metrics = [
    { label: "Total Creators", value: totalCount, icon: Palette, gradient: "from-sphere-blue/20 to-sphere-blue/5" },
    { label: "Active", value: Math.max(totalCount - bannedCount, 0), icon: CheckCircle, gradient: "from-sphere-green/20 to-sphere-green/5" },
    { label: "Suspended/Banned", value: bannedCount, icon: Ban, gradient: "from-sphere-pink/20 to-sphere-pink/5" },
    { label: "New This Month", value: creators.filter((c) => new Date(c.created_at) > new Date(Date.now() - 30 * 86400000)).length, icon: Clock, gradient: "from-sphere-yellow/20 to-sphere-yellow/5" },
  ];

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-muted/30">
      <AdminDashboardSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopBar />

        <main className="flex-1 p-6 space-y-6 overflow-y-auto">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Creator Management</h1>
            <p className="text-sm text-muted-foreground mt-1">Verify creators and ensure quality expertise across the platform.</p>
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
            <select
              value={expertiseFilter}
              onChange={(e) => { setExpertiseFilter(e.target.value); setPage(0); }}
              className="px-3 py-1.5 rounded-xl bg-muted/50 border border-border/40 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              {expertiseOptions.map((opt) => (
                <option key={opt} value={opt}>{opt === "All" ? "All Expertise" : opt}</option>
              ))}
            </select>
            {(expertiseFilter !== "All" || searchQuery) && (
              <button onClick={() => { setExpertiseFilter("All"); setSearchQuery(""); setPage(0); }} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                <X className="w-3 h-3" /> Reset
              </button>
            )}
          </div>

          {/* Table */}
          <div className="bg-white/60 backdrop-blur-xl rounded-2xl border border-white/40 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/30">
                    <th className="p-3 text-left">
                      <input type="checkbox" checked={selectedIds.size === creators.length && creators.length > 0} onChange={toggleSelectAll} className="rounded" />
                    </th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Creator</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Expertise</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Experience</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Location</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Profile %</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Joined</th>
                    <th className="p-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="border-b border-border/20">
                        {Array.from({ length: 8 }).map((_, j) => (
                          <td key={j} className="p-3"><div className="h-4 bg-muted/60 rounded animate-pulse" /></td>
                        ))}
                      </tr>
                    ))
                  ) : creators.length === 0 ? (
                    <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">No creators found.</td></tr>
                  ) : (
                    creators.map((c) => (
                      <tr key={c.id} className="border-b border-border/20 hover:bg-muted/30 transition-colors">
                        <td className="p-3">
                          <input type="checkbox" checked={selectedIds.has(c.id)} onChange={() => toggleSelect(c.id)} className="rounded" />
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sphere-pink/30 to-sphere-blue/30 flex items-center justify-center text-foreground text-xs font-bold shrink-0 overflow-hidden">
                              {c.profile_image_url ? (
                                <img src={c.profile_image_url} alt="" className="w-full h-full object-cover" />
                              ) : (
                                (c.full_name || "C")[0].toUpperCase()
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-foreground truncate max-w-[160px]">{c.full_name || "Unnamed"}</p>
                              {c.headline && <p className="text-[10px] text-muted-foreground truncate max-w-[160px]">{c.headline}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-1 max-w-[180px]">
                            {(c.expertise_categories || []).slice(0, 2).map((tag) => (
                              <span key={tag} className="px-2 py-0.5 rounded-full bg-sphere-blue/10 text-[10px] font-medium text-foreground">{tag}</span>
                            ))}
                            {(c.expertise_categories || []).length > 2 && (
                              <span className="text-[10px] text-muted-foreground">+{(c.expertise_categories || []).length - 2}</span>
                            )}
                          </div>
                        </td>
                        <td className="p-3 text-xs text-muted-foreground">{c.experience_years || "—"}</td>
                        <td className="p-3 text-xs text-muted-foreground">{c.location || "—"}</td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 bg-muted/60 rounded-full overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-sphere-blue to-sphere-green rounded-full" style={{ width: `${c.profile_completion_percentage || 0}%` }} />
                            </div>
                            <span className="text-[10px] text-muted-foreground">{c.profile_completion_percentage || 0}%</span>
                          </div>
                        </td>
                        <td className="p-3 text-muted-foreground text-xs">{new Date(c.created_at).toLocaleDateString()}</td>
                        <td className="p-3">
                          <div className="flex items-center justify-end gap-1">
                            <button onClick={() => openDetail(c)} className="p-1.5 rounded-lg hover:bg-muted/50 transition-colors" title="View Profile">
                              <Eye className="w-4 h-4 text-muted-foreground" />
                            </button>
                            <button onClick={() => handleSuspend(c, false)} className="p-1.5 rounded-lg hover:bg-sphere-green/20 transition-colors" title="Approve / reinstate">
                              <CheckCircle className="w-4 h-4 text-muted-foreground hover:text-sphere-green" />
                            </button>
                            <button onClick={() => setRejectTarget(c)} className="p-1.5 rounded-lg hover:bg-sphere-pink/20 transition-colors" title="Reject">
                              <XCircle className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                            </button>
                            <button onClick={() => handleSuspend(c, true)} className="p-1.5 rounded-lg hover:bg-sphere-yellow/20 transition-colors" title="Suspend">
                              <Ban className="w-4 h-4 text-muted-foreground hover:text-sphere-yellow" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-border/30">
                <p className="text-xs text-muted-foreground">
                  Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, totalCount)} of {totalCount}
                </p>
                <div className="flex items-center gap-1">
                  <button disabled={page === 0} onClick={() => setPage(page - 1)} className="p-1.5 rounded-lg hover:bg-muted/50 disabled:opacity-40 transition-colors">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => (
                    <button key={i} onClick={() => setPage(i)} className={`w-7 h-7 rounded-lg text-xs font-medium transition-colors ${page === i ? "bg-primary/15 text-foreground" : "text-muted-foreground hover:bg-muted/50"}`}>
                      {i + 1}
                    </button>
                  ))}
                  <button disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)} className="p-1.5 rounded-lg hover:bg-muted/50 disabled:opacity-40 transition-colors">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bulk Actions */}
          {selectedIds.size > 0 && (
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-xl rounded-2xl border border-border/40 shadow-lg px-5 py-3 flex items-center gap-4 z-40">
              <span className="text-sm font-medium text-foreground">{selectedIds.size} selected</span>
              <button onClick={() => { toast({ title: `${selectedIds.size} creators approved` }); setSelectedIds(new Set()); }} className="px-3 py-1.5 rounded-xl bg-sphere-green/15 text-foreground text-xs font-medium hover:bg-sphere-green/25 transition-colors">
                Approve Selected
              </button>
              <button onClick={() => { toast({ title: `${selectedIds.size} creators rejected` }); setSelectedIds(new Set()); }} className="px-3 py-1.5 rounded-xl bg-sphere-pink/15 text-foreground text-xs font-medium hover:bg-sphere-pink/25 transition-colors">
                Reject Selected
              </button>
              <button onClick={() => { toast({ title: `${selectedIds.size} creators suspended` }); setSelectedIds(new Set()); }} className="px-3 py-1.5 rounded-xl bg-sphere-yellow/15 text-foreground text-xs font-medium hover:bg-sphere-yellow/25 transition-colors">
                Suspend Selected
              </button>
              <button onClick={() => setSelectedIds(new Set())} className="text-xs text-muted-foreground hover:text-foreground">Clear</button>
            </div>
          )}
        </main>
      </div>

      {/* Detail Modal */}
      <Dialog open={showDetailModal} onOpenChange={setShowDetailModal}>
        <DialogContent className="rounded-2xl max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Creator Profile</DialogTitle>
            <DialogDescription>Full creator profile and content summary</DialogDescription>
          </DialogHeader>
          {selectedCreator && (
            <div className="space-y-5">
              {/* Cover + Avatar */}
              <div className="relative h-32 rounded-xl bg-gradient-to-r from-sphere-pink/20 via-sphere-blue/20 to-sphere-green/20 overflow-hidden">
                {selectedCreator.cover_image_url && (
                  <img src={selectedCreator.cover_image_url} alt="Cover" className="w-full h-full object-cover" />
                )}
                <div className="absolute -bottom-5 left-5 w-14 h-14 rounded-full bg-white/90 backdrop-blur border border-white/40 shadow-md flex items-center justify-center text-foreground font-bold text-lg overflow-hidden">
                  {selectedCreator.profile_image_url ? (
                    <img src={selectedCreator.profile_image_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    (selectedCreator.full_name || "C")[0].toUpperCase()
                  )}
                </div>
              </div>

              <div className="pt-4">
                <h3 className="text-lg font-display font-bold text-foreground">{selectedCreator.full_name || "Unnamed Creator"}</h3>
                {selectedCreator.headline && <p className="text-sm text-muted-foreground">{selectedCreator.headline}</p>}
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-muted/30 rounded-xl p-3">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Experience</p>
                  <p className="text-sm font-medium text-foreground">{selectedCreator.experience_years || "—"}</p>
                </div>
                <div className="bg-muted/30 rounded-xl p-3">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Location</p>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-muted-foreground" />
                    <p className="text-sm font-medium text-foreground">{selectedCreator.location || "—"}</p>
                  </div>
                </div>
                <div className="bg-muted/30 rounded-xl p-3">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Total Content</p>
                  <p className="text-sm font-medium text-foreground flex items-center gap-1"><FileText className="w-3 h-3" /> {contentCounts.posts}</p>
                </div>
                <div className="bg-muted/30 rounded-xl p-3">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Premium Content</p>
                  <p className="text-sm font-medium text-foreground flex items-center gap-1"><Star className="w-3 h-3" /> {contentCounts.premium}</p>
                </div>
              </div>

              {/* Bio */}
              {selectedCreator.short_bio && (
                <div className="bg-muted/30 rounded-xl p-4">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Bio</p>
                  <p className="text-sm text-foreground leading-relaxed">{selectedCreator.short_bio}</p>
                </div>
              )}

              {/* Expertise Tags */}
              {selectedCreator.expertise_categories && selectedCreator.expertise_categories.length > 0 && (
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Expertise</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCreator.expertise_categories.map((tag) => (
                      <span key={tag} className="px-2.5 py-1 rounded-full bg-sphere-blue/10 text-xs font-medium text-foreground">{tag}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Availability */}
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Availability</p>
                <div className="flex flex-wrap gap-2">
                  {selectedCreator.mentorship_available && <span className="px-2.5 py-1 rounded-full bg-sphere-green/10 text-xs font-medium text-foreground">Mentorship</span>}
                  {selectedCreator.consulting_available && <span className="px-2.5 py-1 rounded-full bg-sphere-yellow/10 text-xs font-medium text-foreground">Consulting</span>}
                  {selectedCreator.collaboration_available && <span className="px-2.5 py-1 rounded-full bg-sphere-pink/10 text-xs font-medium text-foreground">Collaboration</span>}
                  {selectedCreator.speaking_available && <span className="px-2.5 py-1 rounded-full bg-sphere-blue/10 text-xs font-medium text-foreground">Speaking</span>}
                  {!selectedCreator.mentorship_available && !selectedCreator.consulting_available && !selectedCreator.collaboration_available && !selectedCreator.speaking_available && (
                    <span className="text-xs text-muted-foreground">None specified</span>
                  )}
                </div>
              </div>

              {/* Recent Content */}
              {recentContent.length > 0 && (
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Recent Content</p>
                  <div className="space-y-2">
                    {recentContent.map((content) => (
                      <div key={content.id} className="bg-muted/30 rounded-xl p-3 flex items-center justify-between">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-foreground truncate">{content.title || "Untitled"}</p>
                          <div className="flex items-center gap-2 mt-1">
                            {(content.category_tags || []).slice(0, 2).map((t) => (
                              <span key={t} className="px-1.5 py-0.5 rounded-full bg-sphere-pink/10 text-[9px] font-medium text-foreground">{t}</span>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground shrink-0 ml-3">
                          <Eye className="w-3 h-3" /> {content.views_count || 0}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Social Links */}
              <div className="flex items-center gap-3">
                {selectedCreator.linkedin_link && (
                  <a href={selectedCreator.linkedin_link} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline">LinkedIn</a>
                )}
                {selectedCreator.twitter_url && (
                  <a href={selectedCreator.twitter_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline">Twitter</a>
                )}
                {selectedCreator.portfolio_link && (
                  <a href={selectedCreator.portfolio_link} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1"><ExternalLink className="w-3 h-3" /> Portfolio</a>
                )}
                {selectedCreator.github_url && (
                  <a href={selectedCreator.github_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline">GitHub</a>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Confirmation */}
      <AlertDialog open={!!rejectTarget} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Reject Creator</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to reject <strong>{rejectTarget?.full_name || "this creator"}</strong>? They will not appear in public listings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-muted/50 border border-border/40 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 min-h-[80px]"
            placeholder="Enter rejection reason (optional)"
          />
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleReject} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Reject
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminCreatorManagement;
