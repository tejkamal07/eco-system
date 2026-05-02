import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Briefcase, Clock, AlertTriangle, XCircle, Search, Filter,
  Eye, Flag, Lock, Trash2, ChevronLeft, ChevronRight, Bell,
  Users as UsersIcon, MapPin, Globe, DollarSign, Calendar
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import AdminDashboardSidebar from "@/components/dashboard/AdminDashboardSidebar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";

type RoleItem = {
  id: string;
  startup_id: string;
  user_id: string;
  title: string;
  role_type: string | null;
  experience_level: string | null;
  skills_required: string[] | null;
  description: string | null;
  location: string | null;
  work_mode: string | null;
  salary_range: string | null;
  positions_available: number | null;
  application_deadline: string | null;
  banner_url: string | null;
  culture_description: string | null;
  status: string | null;
  created_at: string;
};

type Applicant = {
  id: string;
  user_id: string;
  name: string | null;
  skills: string[] | null;
  experience_level: string | null;
  resume_url: string | null;
  portfolio_url: string | null;
  applied_at: string;
  status: string | null;
};

const PAGE_SIZE = 10;
const roleTypes = ["All", "Internship", "Full-time", "Part-time", "Contract", "Freelance"];
const experienceLevels = ["All", "Fresher", "1-2 years", "3-5 years", "5+ years"];
const workModes = ["All", "Remote", "Hybrid", "Onsite"];
const skillFilters = ["All", "React", "Python", "UI/UX", "Data Science", "Marketing", "DevOps", "Blockchain"];
const statuses = ["All", "draft", "published", "closed", "flagged"];

const AdminHiringMonitoring = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [startupNames, setStartupNames] = useState<Record<string, string>>({});
  const [applicantCounts, setApplicantCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);

  const [filterRoleType, setFilterRoleType] = useState("All");
  const [filterExperience, setFilterExperience] = useState("All");
  const [filterWorkMode, setFilterWorkMode] = useState("All");
  const [filterSkill, setFilterSkill] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [search, setSearch] = useState("");

  const [selectedRole, setSelectedRole] = useState<RoleItem | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [applicantsOpen, setApplicantsOpen] = useState(false);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [confirmAction, setConfirmAction] = useState<{ type: "close" | "remove"; id: string } | null>(null);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!authLoading && !user) navigate("/login");
  }, [authLoading, user]);

  const fetchRoles = async () => {
    setLoading(true);
    let query = supabase.from("startup_job_roles").select("*", { count: "exact" });

    if (filterStatus !== "All") query = query.eq("status", filterStatus);
    if (filterRoleType !== "All") query = query.eq("role_type", filterRoleType);
    if (filterExperience !== "All") query = query.eq("experience_level", filterExperience);
    if (filterWorkMode !== "All") query = query.eq("work_mode", filterWorkMode);
    if (filterSkill !== "All") query = query.contains("skills_required", [filterSkill]);
    if (search.trim()) query = query.ilike("title", `%${search.trim()}%`);

    query = query.order("created_at", { ascending: false }).range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);

    const { data, count } = await query;
    setRoles((data as RoleItem[]) || []);
    setTotal(count || 0);

    if (data && data.length > 0) {
      const startupIds = [...new Set(data.map((r: any) => r.startup_id))];
      const { data: sps } = await supabase.from("startup_profiles").select("id, startup_name").in("id", startupIds);
      const names: Record<string, string> = {};
      sps?.forEach((sp: any) => { names[sp.id] = sp.startup_name; });
      setStartupNames(names);

      const roleIds = data.map((r: any) => r.id);
      const { data: apps } = await supabase.from("job_applicants").select("role_id").in("role_id", roleIds);
      const counts: Record<string, number> = {};
      apps?.forEach((a: any) => { counts[a.role_id] = (counts[a.role_id] || 0) + 1; });
      setApplicantCounts(counts);
    }

    setLoading(false);
  };

  useEffect(() => { fetchRoles(); }, [page, filterRoleType, filterExperience, filterWorkMode, filterSkill, filterStatus]);

  const handleSearch = () => { setPage(0); fetchRoles(); };

  const openDetails = (role: RoleItem) => { setSelectedRole(role); setDetailOpen(true); };

  const openApplicants = async (role: RoleItem) => {
    setSelectedRole(role);
    const { data } = await supabase.from("job_applicants").select("*").eq("role_id", role.id);
    setApplicants((data as Applicant[]) || []);
    setApplicantsOpen(true);
  };

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    await supabase.from("startup_job_roles").update({ status: newStatus }).eq("id", id);
    toast({ title: `Role ${newStatus}`, description: `Role status updated to ${newStatus}.` });
    fetchRoles();
    setConfirmAction(null);
  };

  const handleBulk = async (action: "close" | "remove") => {
    const ids = Array.from(selectedIds);
    if (!ids.length) return;
    const status = action === "close" ? "closed" : "removed";
    for (const id of ids) {
      await supabase.from("startup_job_roles").update({ status }).eq("id", id);
    }
    toast({ title: `Bulk ${action}`, description: `${ids.length} roles ${status}.` });
    setSelectedIds(new Set());
    fetchRoles();
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === roles.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(roles.map(r => r.id)));
  };

  const exportApplicantsCSV = () => {
    if (!applicants.length) return;
    const headers = ["Name", "Skills", "Experience", "Resume", "Portfolio", "Applied", "Status"];
    const rows = applicants.map(a => [
      a.name || "", (a.skills || []).join("; "), a.experience_level || "",
      a.resume_url || "", a.portfolio_url || "",
      format(new Date(a.applied_at), "yyyy-MM-dd"), a.status || ""
    ]);
    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `applicants_${selectedRole?.id?.slice(0, 8)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);
  const metrics = {
    total,
    active: roles.filter(r => r.status === "published").length,
    flagged: roles.filter(r => r.status === "flagged").length,
    closed: roles.filter(r => r.status === "closed").length,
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
              placeholder="Search roles by title, startup name, skill"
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
            <h1 className="text-2xl font-bold text-foreground">Hiring Monitoring</h1>
            <p className="text-sm text-muted-foreground mt-1">Review and control job opportunities posted by startups.</p>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Roles", value: total, icon: Briefcase, color: "from-[#B6C6F5] to-[#d0dcff]" },
              { label: "Active Roles", value: metrics.active, icon: Clock, color: "from-[#B6F5C6] to-[#d0ffd9]" },
              { label: "Flagged Roles", value: metrics.flagged, icon: AlertTriangle, color: "from-[#F5E5B6] to-[#ffedcc]" },
              { label: "Closed Roles", value: metrics.closed, icon: XCircle, color: "from-[#F5B6E5] to-[#ffd0f0]" },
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
              <label className="text-xs font-medium text-muted-foreground">Role Type</label>
              <select className="h-9 px-3 rounded-xl bg-white/60 border border-white/60 text-sm" value={filterRoleType} onChange={e => { setFilterRoleType(e.target.value); setPage(0); }}>
                {roleTypes.map(t => <option key={t} value={t}>{t === "All" ? "All Types" : t}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">Experience</label>
              <select className="h-9 px-3 rounded-xl bg-white/60 border border-white/60 text-sm" value={filterExperience} onChange={e => { setFilterExperience(e.target.value); setPage(0); }}>
                {experienceLevels.map(e => <option key={e} value={e}>{e === "All" ? "All Levels" : e}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">Work Mode</label>
              <select className="h-9 px-3 rounded-xl bg-white/60 border border-white/60 text-sm" value={filterWorkMode} onChange={e => { setFilterWorkMode(e.target.value); setPage(0); }}>
                {workModes.map(w => <option key={w} value={w}>{w === "All" ? "All Modes" : w}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">Skill</label>
              <select className="h-9 px-3 rounded-xl bg-white/60 border border-white/60 text-sm" value={filterSkill} onChange={e => { setFilterSkill(e.target.value); setPage(0); }}>
                {skillFilters.map(s => <option key={s} value={s}>{s === "All" ? "All Skills" : s}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">Status</label>
              <select className="h-9 px-3 rounded-xl bg-white/60 border border-white/60 text-sm" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(0); }}>
                {statuses.map(s => <option key={s} value={s}>{s === "All" ? "All Statuses" : s}</option>)}
              </select>
            </div>
            <button onClick={handleSearch} className="h-9 px-4 rounded-xl bg-gradient-to-r from-[#B6C6F5] to-[#F5B6E5] text-white text-sm font-medium shadow hover:shadow-md transition-all flex items-center gap-2">
              <Filter className="w-4 h-4" /> Apply
            </button>
            <button onClick={() => { setFilterRoleType("All"); setFilterExperience("All"); setFilterWorkMode("All"); setFilterSkill("All"); setFilterStatus("All"); setSearch(""); setPage(0); setTimeout(fetchRoles, 0); }} className="h-9 px-4 rounded-xl bg-white/60 border border-white/60 text-sm font-medium text-muted-foreground hover:bg-white/80 transition-all">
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
                      <th className="p-4 w-10"><input type="checkbox" checked={selectedIds.size === roles.length && roles.length > 0} onChange={toggleAll} className="rounded" /></th>
                      <th className="p-4 font-medium text-muted-foreground">Role Title</th>
                      <th className="p-4 font-medium text-muted-foreground">Startup</th>
                      <th className="p-4 font-medium text-muted-foreground">Type</th>
                      <th className="p-4 font-medium text-muted-foreground">Experience</th>
                      <th className="p-4 font-medium text-muted-foreground">Location</th>
                      <th className="p-4 font-medium text-muted-foreground">Applicants</th>
                      <th className="p-4 font-medium text-muted-foreground">Posted</th>
                      <th className="p-4 font-medium text-muted-foreground">Status</th>
                      <th className="p-4 font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {roles.map(r => (
                      <tr key={r.id} className={`border-b border-white/30 hover:bg-white/30 transition-colors ${r.status === "flagged" ? "bg-[#F5E5B6]/20 shadow-[inset_0_0_20px_rgba(245,229,182,0.3)]" : ""}`}>
                        <td className="p-4"><input type="checkbox" checked={selectedIds.has(r.id)} onChange={() => toggleSelect(r.id)} className="rounded" /></td>
                        <td className="p-4 font-medium text-foreground max-w-[180px] truncate">{r.title}</td>
                        <td className="p-4 text-muted-foreground">{startupNames[r.startup_id] || "—"}</td>
                        <td className="p-4"><span className="px-2 py-1 rounded-full bg-[#B6C6F5]/30 text-xs font-medium">{r.role_type || "—"}</span></td>
                        <td className="p-4 text-xs text-muted-foreground">{r.experience_level || "—"}</td>
                        <td className="p-4 text-xs text-muted-foreground">{r.location || "—"}</td>
                        <td className="p-4 text-center">{applicantCounts[r.id] || 0}</td>
                        <td className="p-4 text-muted-foreground text-xs">{format(new Date(r.created_at), "MMM d, yyyy")}</td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            r.status === "published" ? "bg-[#B6F5C6]/40 text-green-700" :
                            r.status === "flagged" ? "bg-[#F5E5B6]/40 text-yellow-700" :
                            r.status === "closed" ? "bg-[#F5B6E5]/40 text-pink-700" :
                            "bg-white/40 text-muted-foreground"
                          }`}>{r.status}</span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1">
                            <button onClick={() => openDetails(r)} className="p-1.5 rounded-lg hover:bg-[#B6C6F5]/30 transition-colors" title="View Details"><Eye className="w-4 h-4" /></button>
                            <button onClick={() => openApplicants(r)} className="p-1.5 rounded-lg hover:bg-[#B6F5C6]/30 transition-colors" title="View Applicants"><UsersIcon className="w-4 h-4" /></button>
                            <button onClick={() => handleStatusUpdate(r.id, "flagged")} className="p-1.5 rounded-lg hover:bg-[#F5E5B6]/30 transition-colors" title="Flag"><Flag className="w-4 h-4" /></button>
                            <button onClick={() => setConfirmAction({ type: "close", id: r.id })} className="p-1.5 rounded-lg hover:bg-[#F5E5B6]/30 transition-colors" title="Close"><Lock className="w-4 h-4" /></button>
                            <button onClick={() => setConfirmAction({ type: "remove", id: r.id })} className="p-1.5 rounded-lg hover:bg-[#F5B6E5]/30 transition-colors" title="Remove"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {roles.length === 0 && (
                      <tr><td colSpan={10} className="p-8 text-center text-muted-foreground">No roles found.</td></tr>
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
            <DialogTitle className="text-xl">{selectedRole?.title}</DialogTitle>
            <DialogDescription>Job role details and requirements</DialogDescription>
          </DialogHeader>
          {selectedRole && (
            <div className="space-y-4 mt-2">
              <div className={`${glassCard} p-4 space-y-3`}>
                <h3 className="font-semibold text-sm">Job Description</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{selectedRole.description || "No description provided."}</p>
              </div>
              {selectedRole.culture_description && (
                <div className={`${glassCard} p-4 space-y-3`}>
                  <h3 className="font-semibold text-sm">Culture & Environment</h3>
                  <p className="text-sm text-muted-foreground">{selectedRole.culture_description}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Role Type", value: selectedRole.role_type, icon: Briefcase },
                  { label: "Experience Level", value: selectedRole.experience_level, icon: Clock },
                  { label: "Salary Range", value: selectedRole.salary_range, icon: DollarSign },
                  { label: "Location", value: selectedRole.location, icon: MapPin },
                  { label: "Work Mode", value: selectedRole.work_mode, icon: Globe },
                  { label: "Positions", value: selectedRole.positions_available?.toString(), icon: UsersIcon },
                  { label: "Deadline", value: selectedRole.application_deadline ? format(new Date(selectedRole.application_deadline), "MMM d, yyyy") : null, icon: Calendar },
                  { label: "Status", value: selectedRole.status, icon: Flag },
                ].map(item => (
                  <div key={item.label} className={`${glassCard} p-3 flex items-center gap-3`}>
                    <item.icon className="w-4 h-4 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                      <p className="text-sm font-medium mt-0.5">{item.value || "—"}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className={`${glassCard} p-4`}>
                <p className="text-xs text-muted-foreground mb-2">Skills Required</p>
                <div className="flex flex-wrap gap-2">
                  {(selectedRole.skills_required || []).map(s => (
                    <span key={s} className="px-3 py-1 rounded-full bg-[#B6F5C6]/30 text-xs font-medium">{s}</span>
                  ))}
                  {!(selectedRole.skills_required || []).length && <span className="text-sm text-muted-foreground">None specified</span>}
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
            <DialogTitle>Applicants — {selectedRole?.title}</DialogTitle>
            <DialogDescription>{applicants.length} applicant(s)</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end">
            <button onClick={exportApplicantsCSV} className="h-8 px-3 rounded-lg bg-gradient-to-r from-[#B6C6F5] to-[#F5B6E5] text-white text-xs font-medium shadow hover:shadow-md transition-all">
              Export CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/40 text-left">
                  <th className="p-3 font-medium text-muted-foreground">Name</th>
                  <th className="p-3 font-medium text-muted-foreground">Skills</th>
                  <th className="p-3 font-medium text-muted-foreground">Experience</th>
                  <th className="p-3 font-medium text-muted-foreground">Resume</th>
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
                        {(a.skills || []).slice(0, 3).map(s => <span key={s} className="px-2 py-0.5 rounded-full bg-[#B6F5C6]/30 text-xs">{s}</span>)}
                      </div>
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">{a.experience_level || "—"}</td>
                    <td className="p-3">
                      {a.resume_url ? <a href={a.resume_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline">View</a> : "—"}
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">{format(new Date(a.applied_at), "MMM d, yyyy")}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        a.status === "accepted" ? "bg-[#B6F5C6]/40 text-green-700" :
                        a.status === "rejected" ? "bg-[#F5B6E5]/40 text-pink-700" :
                        "bg-white/40 text-muted-foreground"
                      }`}>{a.status}</span>
                    </td>
                  </tr>
                ))}
                {applicants.length === 0 && (
                  <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">No applicants yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirm Action */}
      <AlertDialog open={!!confirmAction} onOpenChange={open => !open && setConfirmAction(null)}>
        <AlertDialogContent className="bg-white/90 backdrop-blur-xl border-white/50 rounded-[20px]">
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmAction?.type === "close" ? "Close Role" : "Remove Role"}</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction?.type === "close"
                ? "This will stop the role from accepting new applicants. Continue?"
                : "This will hide the role from the platform. Continue?"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-xl bg-gradient-to-r from-[#F5B6E5] to-[#B6C6F5] text-white"
              onClick={() => confirmAction && handleStatusUpdate(confirmAction.id, confirmAction.type === "close" ? "closed" : "removed")}
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminHiringMonitoring;
