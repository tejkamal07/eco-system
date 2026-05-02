import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FolderKanban, Clock, AlertTriangle, XCircle, Search, Filter,
  Eye, Flag, Lock, Trash2, ChevronLeft, ChevronRight, Bell,
  X, Users as UsersIcon, Briefcase, Globe, MapPin, Link as LinkIcon
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import AdminDashboardSidebar from "@/components/dashboard/AdminDashboardSidebar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";

type ProjectItem = {
  id: string;
  startup_id: string;
  user_id: string;
  title: string;
  problem_statement: string | null;
  expected_outcome: string | null;
  collaboration_type: string | null;
  skills_required: string[] | null;
  duration: string | null;
  compensation_type: string | null;
  work_mode: string | null;
  roles_required: any;
  image_url: string | null;
  status: string | null;
  experience_level: string | null;
  created_at: string;
};

type Applicant = {
  id: string;
  user_id: string;
  name: string | null;
  skills: string[] | null;
  portfolio_url: string | null;
  applied_at: string;
  status: string | null;
};

const PAGE_SIZE = 10;
const collabTypes = ["All", "Freelance Task", "Research Collaboration", "Cofounder Search", "Internship Project", "Hackathon Idea", "Mentorship Project"];
const statuses = ["All", "draft", "published", "closed", "flagged"];
const skillFilters = ["All", "AI", "React", "Python", "UI/UX", "Marketing", "Blockchain"];

const AdminProjectMonitoring = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [startupNames, setStartupNames] = useState<Record<string, string>>({});
  const [applicantCounts, setApplicantCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);

  const [filterCollab, setFilterCollab] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterSkill, setFilterSkill] = useState("All");
  const [search, setSearch] = useState("");

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [applicantsOpen, setApplicantsOpen] = useState(false);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [confirmAction, setConfirmAction] = useState<{ type: "close" | "remove"; id: string } | null>(null);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!authLoading && !user) navigate("/login");
  }, [authLoading, user]);

  const fetchProjects = async () => {
    setLoading(true);
    let query = supabase.from("startup_projects").select("*", { count: "exact" });

    if (filterStatus !== "All") query = query.eq("status", filterStatus);
    if (filterCollab !== "All") query = query.eq("collaboration_type", filterCollab);
    if (filterSkill !== "All") query = query.contains("skills_required", [filterSkill]);
    if (search.trim()) query = query.ilike("title", `%${search.trim()}%`);

    query = query.order("created_at", { ascending: false }).range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);

    const { data, count } = await query;
    setProjects((data as ProjectItem[]) || []);
    setTotal(count || 0);

    // Fetch startup names
    if (data && data.length > 0) {
      const startupIds = [...new Set(data.map((p: any) => p.startup_id))];
      const { data: sps } = await supabase.from("startup_profiles").select("id, startup_name").in("id", startupIds);
      const names: Record<string, string> = {};
      sps?.forEach((sp: any) => { names[sp.id] = sp.startup_name; });
      setStartupNames(names);

      // Fetch applicant counts
      const projectIds = data.map((p: any) => p.id);
      const { data: apps } = await supabase.from("project_applicants").select("project_id").in("project_id", projectIds);
      const counts: Record<string, number> = {};
      apps?.forEach((a: any) => { counts[a.project_id] = (counts[a.project_id] || 0) + 1; });
      setApplicantCounts(counts);
    }

    setLoading(false);
  };

  useEffect(() => { fetchProjects(); }, [page, filterCollab, filterStatus, filterSkill]);

  const handleSearch = () => { setPage(0); fetchProjects(); };

  const openDetails = (project: ProjectItem) => { setSelectedProject(project); setDetailOpen(true); };

  const openApplicants = async (project: ProjectItem) => {
    setSelectedProject(project);
    const { data } = await supabase.from("project_applicants").select("*").eq("project_id", project.id);
    setApplicants((data as Applicant[]) || []);
    setApplicantsOpen(true);
  };

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    await supabase.from("startup_projects").update({ status: newStatus }).eq("id", id);
    toast({ title: `Project ${newStatus}`, description: `Project status updated to ${newStatus}.` });
    fetchProjects();
    setConfirmAction(null);
  };

  const handleBulk = async (action: "close" | "remove") => {
    const ids = Array.from(selectedIds);
    if (!ids.length) return;
    const status = action === "close" ? "closed" : "removed";
    for (const id of ids) {
      await supabase.from("startup_projects").update({ status }).eq("id", id);
    }
    toast({ title: `Bulk ${action}`, description: `${ids.length} projects ${status}.` });
    setSelectedIds(new Set());
    fetchProjects();
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === projects.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(projects.map(p => p.id)));
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);
  const metrics = {
    total,
    active: projects.filter(p => p.status === "published").length,
    flagged: projects.filter(p => p.status === "flagged").length,
    closed: projects.filter(p => p.status === "closed").length,
  };

  const glassCard = "bg-white/40 backdrop-blur-xl border border-white/50 rounded-[20px] shadow-lg";

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[#F0F4FF] via-[#FFF0FB] to-[#F0FFF4]">
      <AdminDashboardSidebar />
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex items-center gap-4 px-6 h-14 bg-white/60 backdrop-blur-xl border-b border-white/40">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              className="w-full h-9 pl-9 pr-3 rounded-xl bg-white/50 border border-white/60 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="Search projects by title, startup name, skill"
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSearch()}
            />
          </div>
          <button className="relative p-2 rounded-xl hover:bg-white/50 transition-colors">
            <Bell className="w-5 h-5 text-muted-foreground" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-400 rounded-full" />
          </button>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#B6C6F5] to-[#F5B6E5] flex items-center justify-center text-xs font-bold text-white shadow">A</div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Page header */}
          <div>
            <h1 className="text-2xl font-bold text-foreground">Project Monitoring</h1>
            <p className="text-sm text-muted-foreground mt-1">Review and control collaboration opportunities posted by startups.</p>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Projects", value: total, icon: FolderKanban, color: "from-[#B6C6F5] to-[#d0dcff]" },
              { label: "Active Projects", value: metrics.active, icon: Clock, color: "from-[#B6F5C6] to-[#d0ffd9]" },
              { label: "Flagged Projects", value: metrics.flagged, icon: AlertTriangle, color: "from-[#F5E5B6] to-[#ffedcc]" },
              { label: "Closed Projects", value: metrics.closed, icon: XCircle, color: "from-[#F5B6E5] to-[#ffd0f0]" },
            ].map(m => (
              <div key={m.label} className={`${glassCard} p-5 flex items-center gap-4`}>
                <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${m.color} flex items-center justify-center shadow-sm`}>
                  <m.icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{m.value}</p>
                  <p className="text-xs text-muted-foreground">{m.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className={`${glassCard} p-5 flex flex-wrap items-end gap-3`}>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">Status</label>
              <select className="h-9 px-3 rounded-xl bg-white/60 border border-white/60 text-sm" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(0); }}>
                {statuses.map(s => <option key={s} value={s}>{s === "All" ? "All Statuses" : s}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">Collaboration Type</label>
              <select className="h-9 px-3 rounded-xl bg-white/60 border border-white/60 text-sm" value={filterCollab} onChange={e => { setFilterCollab(e.target.value); setPage(0); }}>
                {collabTypes.map(c => <option key={c} value={c}>{c === "All" ? "All Types" : c}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">Skill</label>
              <select className="h-9 px-3 rounded-xl bg-white/60 border border-white/60 text-sm" value={filterSkill} onChange={e => { setFilterSkill(e.target.value); setPage(0); }}>
                {skillFilters.map(s => <option key={s} value={s}>{s === "All" ? "All Skills" : s}</option>)}
              </select>
            </div>
            <button onClick={handleSearch} className="h-9 px-4 rounded-xl bg-gradient-to-r from-[#B6C6F5] to-[#F5B6E5] text-white text-sm font-medium shadow hover:shadow-md transition-all flex items-center gap-2">
              <Filter className="w-4 h-4" /> Apply
            </button>
            <button onClick={() => { setFilterStatus("All"); setFilterCollab("All"); setFilterSkill("All"); setSearch(""); setPage(0); setTimeout(fetchProjects, 0); }} className="h-9 px-4 rounded-xl bg-white/60 border border-white/60 text-sm font-medium text-muted-foreground hover:bg-white/80 transition-all">
              Reset
            </button>
          </div>

          {/* Bulk actions */}
          {selectedIds.size > 0 && (
            <div className={`${glassCard} p-3 flex items-center gap-3`}>
              <span className="text-sm font-medium">{selectedIds.size} selected</span>
              <button onClick={() => handleBulk("close")} className="h-8 px-3 rounded-lg bg-[#F5E5B6]/60 text-sm font-medium hover:bg-[#F5E5B6] transition-colors">Close Selected</button>
              <button onClick={() => handleBulk("remove")} className="h-8 px-3 rounded-lg bg-[#F5B6E5]/60 text-sm font-medium hover:bg-[#F5B6E5] transition-colors">Remove Selected</button>
            </div>
          )}

          {/* Table */}
          <div className={`${glassCard} overflow-hidden`}>
            {loading ? (
              <div className="p-6 space-y-3">
                {[...Array(5)].map((_, i) => <div key={i} className="h-12 rounded-xl bg-white/40 animate-pulse" />)}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/40 text-left">
                      <th className="p-4 w-10"><input type="checkbox" checked={selectedIds.size === projects.length && projects.length > 0} onChange={toggleAll} className="rounded" /></th>
                      <th className="p-4 font-medium text-muted-foreground">Project Title</th>
                      <th className="p-4 font-medium text-muted-foreground">Startup</th>
                      <th className="p-4 font-medium text-muted-foreground">Collaboration</th>
                      <th className="p-4 font-medium text-muted-foreground">Skills</th>
                      <th className="p-4 font-medium text-muted-foreground">Applicants</th>
                      <th className="p-4 font-medium text-muted-foreground">Created</th>
                      <th className="p-4 font-medium text-muted-foreground">Status</th>
                      <th className="p-4 font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map(p => (
                      <tr key={p.id} className={`border-b border-white/30 hover:bg-white/30 transition-colors ${p.status === "flagged" ? "bg-[#F5E5B6]/20 shadow-[inset_0_0_20px_rgba(245,229,182,0.3)]" : ""}`}>
                        <td className="p-4"><input type="checkbox" checked={selectedIds.has(p.id)} onChange={() => toggleSelect(p.id)} className="rounded" /></td>
                        <td className="p-4 font-medium text-foreground max-w-[200px] truncate">{p.title}</td>
                        <td className="p-4 text-muted-foreground">{startupNames[p.startup_id] || "—"}</td>
                        <td className="p-4"><span className="px-2 py-1 rounded-full bg-[#B6C6F5]/30 text-xs font-medium">{p.collaboration_type || "—"}</span></td>
                        <td className="p-4">
                          <div className="flex flex-wrap gap-1">
                            {(p.skills_required || []).slice(0, 2).map(s => <span key={s} className="px-2 py-0.5 rounded-full bg-[#B6F5C6]/30 text-xs">{s}</span>)}
                            {(p.skills_required || []).length > 2 && <span className="text-xs text-muted-foreground">+{(p.skills_required!.length - 2)}</span>}
                          </div>
                        </td>
                        <td className="p-4 text-center">{applicantCounts[p.id] || 0}</td>
                        <td className="p-4 text-muted-foreground text-xs">{format(new Date(p.created_at), "MMM d, yyyy")}</td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            p.status === "published" ? "bg-[#B6F5C6]/40 text-green-700" :
                            p.status === "flagged" ? "bg-[#F5E5B6]/40 text-yellow-700" :
                            p.status === "closed" ? "bg-[#F5B6E5]/40 text-pink-700" :
                            "bg-white/40 text-muted-foreground"
                          }`}>{p.status}</span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1">
                            <button onClick={() => openDetails(p)} className="p-1.5 rounded-lg hover:bg-[#B6C6F5]/30 transition-colors" title="View Details"><Eye className="w-4 h-4" /></button>
                            <button onClick={() => openApplicants(p)} className="p-1.5 rounded-lg hover:bg-[#B6F5C6]/30 transition-colors" title="View Applicants"><UsersIcon className="w-4 h-4" /></button>
                            <button onClick={() => handleStatusUpdate(p.id, "flagged")} className="p-1.5 rounded-lg hover:bg-[#F5E5B6]/30 transition-colors" title="Flag"><Flag className="w-4 h-4" /></button>
                            <button onClick={() => setConfirmAction({ type: "close", id: p.id })} className="p-1.5 rounded-lg hover:bg-[#F5E5B6]/30 transition-colors" title="Close"><Lock className="w-4 h-4" /></button>
                            <button onClick={() => setConfirmAction({ type: "remove", id: p.id })} className="p-1.5 rounded-lg hover:bg-[#F5B6E5]/30 transition-colors" title="Remove"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {projects.length === 0 && (
                      <tr><td colSpan={9} className="p-8 text-center text-muted-foreground">No projects found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 border-t border-white/40">
                <span className="text-xs text-muted-foreground">Page {page + 1} of {totalPages}</span>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} className="p-2 rounded-xl hover:bg-white/50 disabled:opacity-40"><ChevronLeft className="w-4 h-4" /></button>
                  <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1} className="p-2 rounded-xl hover:bg-white/50 disabled:opacity-40"><ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Detail Modal */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-white/80 backdrop-blur-xl border-white/50 rounded-[20px]">
          <DialogHeader>
            <DialogTitle className="text-xl">{selectedProject?.title}</DialogTitle>
            <DialogDescription>Project details and collaboration information</DialogDescription>
          </DialogHeader>
          {selectedProject && (
            <div className="space-y-4 mt-2">
              <div className={`${glassCard} p-4 space-y-3`}>
                <h3 className="font-semibold text-sm">Problem Statement</h3>
                <p className="text-sm text-muted-foreground">{selectedProject.problem_statement || "No description provided."}</p>
              </div>
              <div className={`${glassCard} p-4 space-y-3`}>
                <h3 className="font-semibold text-sm">Expected Outcome</h3>
                <p className="text-sm text-muted-foreground">{selectedProject.expected_outcome || "—"}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Collaboration Type", value: selectedProject.collaboration_type },
                  { label: "Duration", value: selectedProject.duration },
                  { label: "Compensation", value: selectedProject.compensation_type },
                  { label: "Work Mode", value: selectedProject.work_mode },
                  { label: "Experience Level", value: selectedProject.experience_level },
                  { label: "Status", value: selectedProject.status },
                ].map(item => (
                  <div key={item.label} className={`${glassCard} p-3`}>
                    <p className="text-xs text-muted-foreground">{item.label}</p>
                    <p className="text-sm font-medium mt-1">{item.value || "—"}</p>
                  </div>
                ))}
              </div>
              <div className={`${glassCard} p-4`}>
                <p className="text-xs text-muted-foreground mb-2">Skills Required</p>
                <div className="flex flex-wrap gap-2">
                  {(selectedProject.skills_required || []).map(s => (
                    <span key={s} className="px-3 py-1 rounded-full bg-[#B6F5C6]/30 text-xs font-medium">{s}</span>
                  ))}
                  {!(selectedProject.skills_required || []).length && <span className="text-sm text-muted-foreground">None specified</span>}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Applicants Modal */}
      <Dialog open={applicantsOpen} onOpenChange={setApplicantsOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-white/80 backdrop-blur-xl border-white/50 rounded-[20px]">
          <DialogHeader>
            <DialogTitle>Applicants — {selectedProject?.title}</DialogTitle>
            <DialogDescription>{applicants.length} applicant(s)</DialogDescription>
          </DialogHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/40 text-left">
                  <th className="p-3 font-medium text-muted-foreground">Name</th>
                  <th className="p-3 font-medium text-muted-foreground">Skills</th>
                  <th className="p-3 font-medium text-muted-foreground">Portfolio</th>
                  <th className="p-3 font-medium text-muted-foreground">Applied</th>
                  <th className="p-3 font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {applicants.map(a => (
                  <tr key={a.id} className="border-b border-white/30 hover:bg-white/30 transition-colors">
                    <td className="p-3 font-medium">{a.name || "—"}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {(a.skills || []).slice(0, 3).map(s => <span key={s} className="px-2 py-0.5 rounded-full bg-[#B6C6F5]/30 text-xs">{s}</span>)}
                      </div>
                    </td>
                    <td className="p-3">{a.portfolio_url ? <a href={a.portfolio_url} target="_blank" rel="noreferrer" className="text-primary underline text-xs">View</a> : "—"}</td>
                    <td className="p-3 text-xs text-muted-foreground">{format(new Date(a.applied_at), "MMM d, yyyy")}</td>
                    <td className="p-3"><span className="px-2 py-1 rounded-full bg-white/40 text-xs font-medium">{a.status}</span></td>
                  </tr>
                ))}
                {applicants.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">No applicants yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirm Dialog */}
      <AlertDialog open={!!confirmAction} onOpenChange={() => setConfirmAction(null)}>
        <AlertDialogContent className="bg-white/80 backdrop-blur-xl border-white/50 rounded-[20px]">
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmAction?.type === "close" ? "Close Project" : "Remove Project"}</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction?.type === "close"
                ? "This will close the project and prevent new applicants. Continue?"
                : "This will remove the project from platform visibility. This action cannot be easily undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => confirmAction && handleStatusUpdate(confirmAction.id, confirmAction.type === "close" ? "closed" : "removed")}>
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminProjectMonitoring;
