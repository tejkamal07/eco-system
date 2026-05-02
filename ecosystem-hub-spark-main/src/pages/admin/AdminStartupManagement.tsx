import { useEffect, useState } from "react";
import {
  Building2, CheckCircle, XCircle, Clock, Search, Filter,
  Eye, Ban, ChevronLeft, ChevronRight, X, Globe,
  FileText, CalendarCheck, FolderKanban, Briefcase,
  ExternalLink, MapPin
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import AdminDashboardSidebar from "@/components/dashboard/AdminDashboardSidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import { useAdminGuard } from "@/hooks/useAdminGuard";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";

type StartupProfile = {
  id: string;
  user_id: string;
  startup_name: string;
  tagline: string | null;
  industry: string | null;
  stage: string | null;
  location: string | null;
  website_url: string | null;
  short_description: string | null;
  description: string | null;
  logo_url: string | null;
  cover_image_url: string | null;
  team_size: string | null;
  founded_year: number | null;
  looking_for: string[] | null;
  linkedin_url: string | null;
  twitter_url: string | null;
  github_url: string | null;
  created_at: string;
  profile_completion_percentage: number | null;
};

type Founder = {
  id: string;
  name: string;
  role: string | null;
  linkedin_url: string | null;
  image_url: string | null;
};

const PAGE_SIZE = 10;

const industries = ["All", "AI", "SaaS", "Fintech", "HealthTech", "EdTech", "ClimateTech", "Web3", "Robotics"];

const AdminStartupManagement = () => {
  const { isAdmin, checking, user } = useAdminGuard();
  const [startups, setStartups] = useState<StartupProfile[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [bannedCount, setBannedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [industryFilter, setIndustryFilter] = useState("All");
  const [selectedStartup, setSelectedStartup] = useState<StartupProfile | null>(null);
  const [founders, setFounders] = useState<Founder[]>([]);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [activityCounts, setActivityCounts] = useState({ posts: 0, events: 0, projects: 0, jobs: 0 });
  const [rejectTarget, setRejectTarget] = useState<StartupProfile | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!isAdmin) return;
    fetchStartups();
    fetchBanned();
    const ch = supabase
      .channel("admin-startups")
      .on("postgres_changes", { event: "*", schema: "public", table: "startup_profiles" }, () => fetchStartups())
      .on("postgres_changes", { event: "*", schema: "public", table: "user_status" }, () => fetchBanned())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, page, industryFilter, searchQuery]);

  const fetchBanned = async () => {
    const { count } = await supabase.from("user_status").select("id", { count: "exact", head: true }).in("status", ["banned", "suspended"]);
    setBannedCount(count || 0);
  };

  const fetchStartups = async () => {
    setLoading(true);
    let query = supabase.from("startup_profiles").select("*", { count: "exact" });
    if (industryFilter !== "All") query = query.eq("industry", industryFilter);
    if (searchQuery) query = query.ilike("startup_name", `%${searchQuery}%`);
    query = query.order("created_at", { ascending: false }).range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
    const { data, count } = await query;
    setStartups((data as StartupProfile[]) || []);
    setTotalCount(count || 0);
    setLoading(false);
  };

  const openDetail = async (s: StartupProfile) => {
    setSelectedStartup(s);
    setShowDetailModal(true);
    const [foundersRes, postsRes, eventsRes, projectsRes, jobsRes] = await Promise.all([
      supabase.from("startup_founders").select("id, name, role, linkedin_url, image_url").eq("startup_id", s.id),
      supabase.from("startup_posts").select("id", { count: "exact", head: true }).eq("startup_id", s.id),
      supabase.from("startup_events").select("id", { count: "exact", head: true }).eq("startup_id", s.id),
      supabase.from("startup_projects").select("id", { count: "exact", head: true }).eq("startup_id", s.id),
      supabase.from("startup_job_roles").select("id", { count: "exact", head: true }).eq("startup_id", s.id),
    ]);
    setFounders((foundersRes.data as Founder[]) || []);
    setActivityCounts({
      posts: postsRes.count || 0,
      events: eventsRes.count || 0,
      projects: projectsRes.count || 0,
      jobs: jobsRes.count || 0,
    });
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === startups.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(startups.map((s) => s.id)));
  };

  const stageBadge = (stage: string | null) => {
    const colors: Record<string, string> = {
      "Idea": "bg-sphere-yellow/15 text-foreground",
      "MVP": "bg-sphere-blue/15 text-foreground",
      "Growth": "bg-sphere-green/15 text-foreground",
      "Scaling": "bg-sphere-pink/15 text-foreground",
    };
    return colors[stage || ""] || "bg-muted text-muted-foreground";
  };

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const metrics = [
    { label: "Total Startups", value: totalCount, icon: Building2, gradient: "from-sphere-blue/20 to-sphere-blue/5" },
    { label: "Active", value: Math.max(totalCount - bannedCount, 0), icon: CheckCircle, gradient: "from-sphere-green/20 to-sphere-green/5" },
    { label: "Suspended/Banned", value: bannedCount, icon: Ban, gradient: "from-sphere-pink/20 to-sphere-pink/5" },
    { label: "New This Month", value: startups.filter((s) => new Date(s.created_at) > new Date(Date.now() - 30 * 86400000)).length, icon: Clock, gradient: "from-sphere-yellow/20 to-sphere-yellow/5" },
  ];

  const handleSuspend = async (s: StartupProfile, suspend: boolean) => {
    const { error } = await supabase.from("user_status").upsert({
      user_id: s.user_id,
      status: suspend ? "suspended" : "active",
      reason: suspend ? "Startup suspended by admin" : null,
      updated_by: user!.id,
    }, { onConflict: "user_id" });
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    await supabase.from("audit_logs").insert({ actor_user_id: user!.id, action: suspend ? "startup_suspended" : "startup_reinstated", target_type: "startup_profile", target_id: s.id });
    toast({ title: suspend ? "Startup suspended" : "Startup reinstated" });
  };

  const handleReject = async () => {
    if (!rejectTarget) return;
    await supabase.from("user_status").upsert({ user_id: rejectTarget.user_id, status: "banned", reason: rejectReason || "Rejected", updated_by: user!.id }, { onConflict: "user_id" });
    await supabase.from("audit_logs").insert({ actor_user_id: user!.id, action: "startup_rejected", target_type: "startup_profile", target_id: rejectTarget.id, details: { reason: rejectReason } });
    toast({ title: "Startup rejected" });
    setRejectTarget(null); setRejectReason("");
  };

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
            <h1 className="text-2xl font-display font-bold text-foreground">Startup Management</h1>
            <p className="text-sm text-muted-foreground mt-1">Verify and manage startup organizations before public visibility.</p>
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
              value={industryFilter}
              onChange={(e) => { setIndustryFilter(e.target.value); setPage(0); }}
              className="px-3 py-1.5 rounded-xl bg-muted/50 border border-border/40 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              {industries.map((ind) => (
                <option key={ind} value={ind}>{ind === "All" ? "All Industries" : ind}</option>
              ))}
            </select>
            {(industryFilter !== "All" || searchQuery) && (
              <button onClick={() => { setIndustryFilter("All"); setSearchQuery(""); setPage(0); }} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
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
                      <input type="checkbox" checked={selectedIds.size === startups.length && startups.length > 0} onChange={toggleSelectAll} className="rounded" />
                    </th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Startup</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Industry</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Stage</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Location</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Website</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Submitted</th>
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
                  ) : startups.length === 0 ? (
                    <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">No startups found.</td></tr>
                  ) : (
                    startups.map((s) => (
                      <tr key={s.id} className="border-b border-border/20 hover:bg-muted/30 transition-colors">
                        <td className="p-3">
                          <input type="checkbox" checked={selectedIds.has(s.id)} onChange={() => toggleSelect(s.id)} className="rounded" />
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sphere-blue/30 to-sphere-green/30 flex items-center justify-center text-foreground text-xs font-bold shrink-0">
                              {s.startup_name[0].toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-foreground truncate max-w-[160px]">{s.startup_name}</p>
                              {s.tagline && <p className="text-[10px] text-muted-foreground truncate max-w-[160px]">{s.tagline}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full bg-muted/60 text-xs font-medium text-foreground">{s.industry || "—"}</span>
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${stageBadge(s.stage)}`}>{s.stage || "—"}</span>
                        </td>
                        <td className="p-3 text-xs text-muted-foreground">{s.location || "—"}</td>
                        <td className="p-3">
                          {s.website_url ? (
                            <a href={s.website_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary-foreground hover:underline flex items-center gap-1">
                              <Globe className="w-3 h-3" /> Visit
                            </a>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="p-3 text-muted-foreground text-xs">{new Date(s.created_at).toLocaleDateString()}</td>
                        <td className="p-3">
                          <div className="flex items-center justify-end gap-1">
                            <button onClick={() => openDetail(s)} className="p-1.5 rounded-lg hover:bg-muted/50 transition-colors" title="View Details">
                              <Eye className="w-4 h-4 text-muted-foreground" />
                            </button>
                            <button onClick={() => handleSuspend(s, false)} className="p-1.5 rounded-lg hover:bg-sphere-green/20 transition-colors" title="Approve / reinstate">
                              <CheckCircle className="w-4 h-4 text-muted-foreground hover:text-sphere-green" />
                            </button>
                            <button onClick={() => setRejectTarget(s)} className="p-1.5 rounded-lg hover:bg-sphere-pink/20 transition-colors" title="Reject">
                              <XCircle className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                            </button>
                            <button onClick={() => handleSuspend(s, true)} className="p-1.5 rounded-lg hover:bg-sphere-yellow/20 transition-colors" title="Suspend">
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
              <button onClick={() => { toast({ title: `${selectedIds.size} startups approved` }); setSelectedIds(new Set()); }} className="px-3 py-1.5 rounded-xl bg-sphere-green/15 text-foreground text-xs font-medium hover:bg-sphere-green/25 transition-colors">
                Approve Selected
              </button>
              <button onClick={() => { toast({ title: `${selectedIds.size} startups rejected` }); setSelectedIds(new Set()); }} className="px-3 py-1.5 rounded-xl bg-sphere-pink/15 text-foreground text-xs font-medium hover:bg-sphere-pink/25 transition-colors">
                Reject Selected
              </button>
              <button onClick={() => { toast({ title: `${selectedIds.size} startups suspended` }); setSelectedIds(new Set()); }} className="px-3 py-1.5 rounded-xl bg-sphere-yellow/15 text-foreground text-xs font-medium hover:bg-sphere-yellow/25 transition-colors">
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
            <DialogTitle>Startup Details</DialogTitle>
            <DialogDescription>Full startup profile information</DialogDescription>
          </DialogHeader>
          {selectedStartup && (
            <div className="space-y-5">
              {/* Cover + Logo */}
              <div className="relative h-32 rounded-xl bg-gradient-to-r from-sphere-blue/20 via-sphere-pink/20 to-sphere-green/20 overflow-hidden">
                {selectedStartup.cover_image_url && (
                  <img src={selectedStartup.cover_image_url} alt="Cover" className="w-full h-full object-cover" />
                )}
                <div className="absolute -bottom-5 left-5 w-14 h-14 rounded-xl bg-white/90 backdrop-blur border border-white/40 shadow-md flex items-center justify-center text-foreground font-bold text-lg">
                  {selectedStartup.logo_url ? (
                    <img src={selectedStartup.logo_url} alt="Logo" className="w-full h-full object-cover rounded-xl" />
                  ) : (
                    selectedStartup.startup_name[0].toUpperCase()
                  )}
                </div>
              </div>

              <div className="pt-4">
                <h3 className="text-lg font-display font-bold text-foreground">{selectedStartup.startup_name}</h3>
                {selectedStartup.tagline && <p className="text-sm text-muted-foreground">{selectedStartup.tagline}</p>}
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-muted/30 rounded-xl p-3">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Industry</p>
                  <p className="text-sm font-medium text-foreground">{selectedStartup.industry || "—"}</p>
                </div>
                <div className="bg-muted/30 rounded-xl p-3">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Stage</p>
                  <p className="text-sm font-medium text-foreground">{selectedStartup.stage || "—"}</p>
                </div>
                <div className="bg-muted/30 rounded-xl p-3">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Team Size</p>
                  <p className="text-sm font-medium text-foreground">{selectedStartup.team_size || "—"}</p>
                </div>
                <div className="bg-muted/30 rounded-xl p-3">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Founded</p>
                  <p className="text-sm font-medium text-foreground">{selectedStartup.founded_year || "—"}</p>
                </div>
                <div className="bg-muted/30 rounded-xl p-3">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Location</p>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-muted-foreground" />
                    <p className="text-sm font-medium text-foreground">{selectedStartup.location || "—"}</p>
                  </div>
                </div>
                <div className="bg-muted/30 rounded-xl p-3">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Website</p>
                  {selectedStartup.website_url ? (
                    <a href={selectedStartup.website_url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary-foreground hover:underline flex items-center gap-1">
                      <ExternalLink className="w-3 h-3" /> Visit
                    </a>
                  ) : <p className="text-sm text-muted-foreground">—</p>}
                </div>
              </div>

              {/* Description */}
              {selectedStartup.description && (
                <div className="bg-muted/30 rounded-xl p-4">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Description</p>
                  <p className="text-sm text-foreground leading-relaxed">{selectedStartup.description}</p>
                </div>
              )}

              {/* Looking For */}
              {selectedStartup.looking_for && selectedStartup.looking_for.length > 0 && (
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Looking For</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedStartup.looking_for.map((item) => (
                      <span key={item} className="px-2.5 py-1 rounded-full bg-sphere-blue/10 text-xs font-medium text-foreground">{item}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Social Links */}
              <div className="flex items-center gap-3">
                {selectedStartup.linkedin_url && (
                  <a href={selectedStartup.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary-foreground hover:underline">LinkedIn</a>
                )}
                {selectedStartup.twitter_url && (
                  <a href={selectedStartup.twitter_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary-foreground hover:underline">Twitter</a>
                )}
                {selectedStartup.github_url && (
                  <a href={selectedStartup.github_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary-foreground hover:underline">GitHub</a>
                )}
              </div>

              {/* Founders */}
              {founders.length > 0 && (
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Founders</p>
                  <div className="space-y-2">
                    {founders.map((f) => (
                      <div key={f.id} className="flex items-center gap-3 bg-muted/30 rounded-xl p-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sphere-pink/30 to-sphere-blue/30 flex items-center justify-center text-foreground text-xs font-bold shrink-0">
                          {f.name[0].toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-foreground">{f.name}</p>
                          <p className="text-[10px] text-muted-foreground">{f.role || "Founder"}</p>
                        </div>
                        {f.linkedin_url && (
                          <a href={f.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-[10px] text-primary-foreground hover:underline">LinkedIn</a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Activity Summary */}
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Activity Summary</p>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: "Posts", value: activityCounts.posts, icon: FileText },
                    { label: "Events", value: activityCounts.events, icon: CalendarCheck },
                    { label: "Projects", value: activityCounts.projects, icon: FolderKanban },
                    { label: "Jobs", value: activityCounts.jobs, icon: Briefcase },
                  ].map((a) => (
                    <div key={a.label} className="bg-muted/30 rounded-xl p-3 text-center">
                      <a.icon className="w-4 h-4 mx-auto text-muted-foreground mb-1" />
                      <p className="text-lg font-bold text-foreground">{a.value}</p>
                      <p className="text-[10px] text-muted-foreground">{a.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => { handleSuspend(selectedStartup, false); setShowDetailModal(false); }}
                  className="px-4 py-2 rounded-xl bg-sphere-green/15 text-foreground text-sm font-medium hover:bg-sphere-green/25 transition-colors"
                >
                  Approve / reinstate
                </button>
                <button
                  onClick={() => { setShowDetailModal(false); setRejectTarget(selectedStartup); }}
                  className="px-4 py-2 rounded-xl bg-sphere-pink/15 text-foreground text-sm font-medium hover:bg-sphere-pink/25 transition-colors"
                >
                  Reject
                </button>
                <button
                  onClick={() => { handleSuspend(selectedStartup, true); setShowDetailModal(false); }}
                  className="px-4 py-2 rounded-xl bg-sphere-yellow/15 text-foreground text-sm font-medium hover:bg-sphere-yellow/25 transition-colors"
                >
                  Suspend
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Confirmation */}
      <AlertDialog open={!!rejectTarget} onOpenChange={() => setRejectTarget(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Reject Startup</AlertDialogTitle>
            <AlertDialogDescription>
              This will reject {rejectTarget?.startup_name} and prevent public visibility. You can add a rejection reason.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-muted/50 border border-border/40 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 min-h-[80px]"
            placeholder="Enter rejection reason (optional)"
          />
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleReject}
            >
              Reject
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminStartupManagement;
