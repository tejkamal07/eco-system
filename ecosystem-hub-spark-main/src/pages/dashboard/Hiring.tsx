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
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import {
  Plus, UserPlus, MapPin, Pencil, Trash2, Loader2,
  Send, Save, X, ChevronLeft, ChevronRight, Eye, Clock,
  CheckCircle, XCircle, Star, CalendarDays
} from "lucide-react";
import { format } from "date-fns";

const ROLE_TYPES = ["Internship", "Full-time", "Part-time", "Contract", "Freelance", "Volunteer"];
const EXP_LEVELS = ["Fresher", "1–2 years", "3–5 years", "5+ years"];
const SKILLS = ["React", "Python", "UI UX", "Data Science", "Product Management", "Marketing", "DevOps", "Cloud", "Blockchain"];
const WORK_MODES = ["Remote", "Hybrid", "Onsite"];
const APP_METHODS = ["Apply via platform", "External link", "Email apply"];

type Role = {
  id: string; title: string; role_type: string; experience_level: string;
  skills_required: string[]; description: string | null; location: string | null;
  work_mode: string; salary_range: string | null; application_deadline: string | null;
  positions_available: number; application_method: string; external_link: string | null;
  culture_description: string | null; status: string; created_at: string;
};
type Applicant = { id: string; name: string; skills: string[]; experience_level: string | null; resume_url: string | null; portfolio_url: string | null; status: string; applied_at: string };

const Hiring = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [roles, setRoles] = useState<Role[]>([]);
  const [creating, setCreating] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [startupId, setStartupId] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [page, setPage] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [appModalOpen, setAppModalOpen] = useState(false);
  const [appRoleTitle, setAppRoleTitle] = useState("");
  const [applicantCounts, setApplicantCounts] = useState<Record<string, number>>({});
  const PAGE_SIZE = 5;

  const [form, setForm] = useState({
    title: "", role_type: "Full-time", experience_level: "Fresher",
    skills_required: [] as string[], description: "", location: "",
    work_mode: "Remote", salary_range: "", application_deadline: "",
    positions_available: "1", application_method: "Apply via platform",
    external_link: "", culture_description: "",
  });

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      const { data: sp } = await supabase.from("startup_profiles").select("id").eq("user_id", user.id).single();
      if (sp) {
        setStartupId(sp.id);
        const { data } = await supabase.from("startup_job_roles").select("*").eq("startup_id", sp.id).order("created_at", { ascending: false });
        if (data) {
          setRoles(data as any);
          const ids = data.map((d: any) => d.id);
          if (ids.length) {
            const { data: apps } = await supabase.from("job_applicants").select("role_id").in("role_id", ids);
            const counts: Record<string, number> = {};
            apps?.forEach((a: any) => { counts[a.role_id] = (counts[a.role_id] || 0) + 1; });
            setApplicantCounts(counts);
          }
        }
      }
      setLoading(false);
    };
    load();
  }, [user]);

  const toggleSkill = (s: string) => setForm(f => ({ ...f, skills_required: f.skills_required.includes(s) ? f.skills_required.filter(x => x !== s) : [...f.skills_required, s] }));

  const resetForm = () => {
    setForm({ title: "", role_type: "Full-time", experience_level: "Fresher", skills_required: [], description: "", location: "", work_mode: "Remote", salary_range: "", application_deadline: "", positions_available: "1", application_method: "Apply via platform", external_link: "", culture_description: "" });
    setEditingId(null);
    setCreating(false);
  };

  const handlePublish = async (status: string) => {
    if (!user || !startupId || !form.title.trim()) { toast.error("Title is required"); return; }
    setPublishing(true);
    const payload = {
      startup_id: startupId, user_id: user.id, title: form.title,
      role_type: form.role_type, experience_level: form.experience_level,
      skills_required: form.skills_required, description: form.description || null,
      location: form.location || null, work_mode: form.work_mode,
      salary_range: form.salary_range || null,
      application_deadline: form.application_deadline || null,
      positions_available: parseInt(form.positions_available) || 1,
      application_method: form.application_method,
      external_link: form.external_link || null,
      culture_description: form.culture_description || null, status,
    } as any;

    if (editingId) {
      const { error } = await supabase.from("startup_job_roles").update(payload).eq("id", editingId);
      if (error) toast.error("Update failed");
      else { toast.success("Role updated"); setRoles(r => r.map(x => x.id === editingId ? { ...x, ...payload } : x)); resetForm(); }
    } else {
      const { data, error } = await supabase.from("startup_job_roles").insert(payload).select().single();
      if (error) toast.error("Failed to create");
      else { toast.success(status === "draft" ? "Draft saved" : "Role published successfully"); setRoles(r => [data as any, ...r]); resetForm(); }
    }
    setPublishing(false);
  };

  const handleDelete = async (id: string) => {
    await supabase.from("startup_job_roles").delete().eq("id", id);
    setRoles(r => r.filter(x => x.id !== id));
    toast.success("Role deleted");
  };

  const handleEdit = (role: Role) => {
    setForm({
      title: role.title, role_type: role.role_type, experience_level: role.experience_level,
      skills_required: role.skills_required || [], description: role.description || "",
      location: role.location || "", work_mode: role.work_mode,
      salary_range: role.salary_range || "",
      application_deadline: role.application_deadline?.slice(0, 16) || "",
      positions_available: role.positions_available?.toString() || "1",
      application_method: role.application_method,
      external_link: role.external_link || "", culture_description: role.culture_description || "",
    });
    setEditingId(role.id);
    setCreating(true);
  };

  const handleCloseRole = async (id: string) => {
    await supabase.from("startup_job_roles").update({ status: "closed" } as any).eq("id", id);
    setRoles(r => r.map(x => x.id === id ? { ...x, status: "closed" } : x));
    toast.success("Role closed");
  };

  const viewApplicants = async (roleId: string, title: string) => {
    setAppRoleTitle(title);
    const { data } = await supabase.from("job_applicants").select("*").eq("role_id", roleId).order("applied_at", { ascending: false });
    setApplicants((data as any) || []);
    setAppModalOpen(true);
  };

  const updateApplicantStatus = async (id: string, status: string) => {
    await supabase.from("job_applicants").update({ status } as any).eq("id", id);
    setApplicants(a => a.map(x => x.id === id ? { ...x, status } : x));
    toast.success(`Applicant ${status.toLowerCase()}`);
  };

  const filtered = filterStatus === "all" ? roles : roles.filter(r => {
    if (filterStatus === "active") return r.status === "active" || r.status === "published";
    if (filterStatus === "expired") return r.application_deadline && new Date(r.application_deadline) < new Date() && r.status !== "closed";
    return r.status === filterStatus;
  });
  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  return (
    <div className="flex min-h-screen bg-muted/40">
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-24 left-16 w-72 h-72 rounded-full bg-[hsl(var(--sphere-blue)/0.08)] blur-3xl animate-float-slow" />
        <div className="absolute top-72 right-16 w-60 h-60 rounded-full bg-[hsl(var(--sphere-pink)/0.06)] blur-3xl animate-float" />
        <div className="absolute bottom-32 left-1/4 w-80 h-80 rounded-full bg-[hsl(var(--sphere-green)/0.05)] blur-3xl animate-float-slow" />
      </div>

      <StartupDashboardSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopBar />
        <main className="flex-1 px-6 py-6 overflow-y-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-xl font-bold text-foreground">Hiring & Job Roles</h1>
              <p className="text-sm text-muted-foreground">Find talented individuals to join your startup journey.</p>
            </div>
            {!creating && (
              <Button onClick={() => setCreating(true)} className="rounded-xl gap-2 bg-gradient-to-r from-primary to-secondary text-foreground hover:opacity-90 shadow-md">
                <Plus className="w-4 h-4" /> Post New Role
              </Button>
            )}
          </div>

          {creating && (
            <div className="glass-card rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-semibold text-base">{editingId ? "Edit Role" : "Post New Role"}</h2>
                <Button size="icon" variant="ghost" onClick={resetForm} className="rounded-xl"><X className="w-4 h-4" /></Button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Role Title</Label>
                    <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Enter job role title" className="rounded-xl" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Role Type</Label>
                      <Select value={form.role_type} onValueChange={v => setForm({ ...form, role_type: v })}>
                        <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>{ROLE_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Experience Level</Label>
                      <Select value={form.experience_level} onValueChange={v => setForm({ ...form, experience_level: v })}>
                        <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>{EXP_LEVELS.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Work Mode</Label>
                      <Select value={form.work_mode} onValueChange={v => setForm({ ...form, work_mode: v })}>
                        <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>{WORK_MODES.map(w => <SelectItem key={w} value={w}>{w}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Job Description</Label>
                    <Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Explain responsibilities and expectations clearly" rows={4} className="rounded-xl resize-none" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Skills Required</Label>
                    <div className="flex flex-wrap gap-2">
                      {SKILLS.map(s => (
                        <button key={s} onClick={() => toggleSkill(s)} className={`pill-tag text-xs ${form.skills_required.includes(s) ? "bg-primary/20 text-foreground border border-primary/30" : "bg-muted/60 text-muted-foreground border border-border/30"}`}>{s}</button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs flex items-center gap-1"><MapPin className="w-3 h-3" /> Location</Label>
                      <Input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="City or Remote" className="rounded-xl" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Salary Range (optional)</Label>
                      <Input value={form.salary_range} onChange={e => setForm({ ...form, salary_range: e.target.value })} placeholder="e.g. $50k-$80k" className="rounded-xl" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Positions</Label>
                      <Input type="number" value={form.positions_available} onChange={e => setForm({ ...form, positions_available: e.target.value })} min={1} className="rounded-xl" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs flex items-center gap-1"><CalendarDays className="w-3 h-3" /> Application Deadline</Label>
                      <Input type="datetime-local" value={form.application_deadline} onChange={e => setForm({ ...form, application_deadline: e.target.value })} className="rounded-xl" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Application Method</Label>
                      <Select value={form.application_method} onValueChange={v => setForm({ ...form, application_method: v })}>
                        <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>{APP_METHODS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>
                  {form.application_method === "External link" && (
                    <div className="space-y-1.5">
                      <Label className="text-xs">External Application Link</Label>
                      <Input value={form.external_link} onChange={e => setForm({ ...form, external_link: e.target.value })} placeholder="https://..." className="rounded-xl" />
                    </div>
                  )}
                  <div className="space-y-1.5">
                    <Label className="text-xs">Company Culture (optional)</Label>
                    <Textarea value={form.culture_description} onChange={e => setForm({ ...form, culture_description: e.target.value })} placeholder="Describe your work culture" rows={2} className="rounded-xl resize-none" />
                  </div>
                  <div className="flex gap-3 pt-2">
                    <Button onClick={() => handlePublish("active")} disabled={publishing} className="rounded-xl gap-2 bg-gradient-to-r from-primary to-secondary text-foreground hover:opacity-90 shadow-md">
                      {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} {editingId ? "Update" : "Publish"} Role
                    </Button>
                    {!editingId && (
                      <Button variant="outline" onClick={() => handlePublish("draft")} disabled={publishing} className="rounded-xl gap-2"><Save className="w-4 h-4" /> Save Draft</Button>
                    )}
                  </div>
                </div>

                {/* Preview */}
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Preview</Label>
                  <div className="glass-card rounded-2xl p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[hsl(var(--sphere-green)/0.2)] to-[hsl(var(--sphere-blue)/0.15)] flex items-center justify-center">
                        <UserPlus className="w-5 h-5 text-foreground/60" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold">Your Startup</p>
                        <p className="text-[9px] text-muted-foreground">Just now</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="pill-tag text-[10px] bg-[hsl(var(--sphere-green)/0.15)] text-foreground border border-[hsl(var(--sphere-green)/0.2)]">{form.role_type}</span>
                      <span className="pill-tag text-[10px] bg-muted/50 text-muted-foreground">{form.experience_level}</span>
                    </div>
                    <h4 className="font-display font-semibold text-sm">{form.title || "Role title"}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-2">{form.description || "Job description..."}</p>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                      <MapPin className="w-3 h-3" /> {form.location || "Location"} · {form.work_mode}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Roles List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-base">Your Roles</h2>
              <Select value={filterStatus} onValueChange={v => { setFilterStatus(v); setPage(0); }}>
                <SelectTrigger className="w-48 rounded-xl text-xs"><SelectValue placeholder="Filter" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="draft">Drafts</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {loading ? (
              <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-28 w-full rounded-2xl" />)}</div>
            ) : paged.length === 0 ? (
              <div className="glass-card rounded-2xl p-10 text-center space-y-2">
                <UserPlus className="w-10 h-10 text-muted-foreground/30 mx-auto" />
                <p className="text-sm text-muted-foreground">No roles posted yet. Start hiring!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {paged.map(role => (
                  <div key={role.id} className="glass-card-hover rounded-2xl p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="pill-tag text-[10px] bg-[hsl(var(--sphere-green)/0.15)] text-foreground border border-[hsl(var(--sphere-green)/0.2)]">{role.role_type}</span>
                          <span className="pill-tag text-[10px] bg-muted/50 text-muted-foreground">{role.experience_level}</span>
                          {role.status === "draft" && <span className="pill-tag text-[10px] bg-muted text-muted-foreground border border-border/30">Draft</span>}
                          {role.status === "closed" && <span className="pill-tag text-[10px] bg-destructive/10 text-destructive border border-destructive/20">Closed</span>}
                        </div>
                        <h3 className="font-display font-semibold text-sm truncate">{role.title}</h3>
                        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                          {role.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {role.location}</span>}
                          <span>{role.positions_available} position{role.positions_available > 1 ? "s" : ""}</span>
                          <span className="flex items-center gap-1"><UserPlus className="w-3 h-3" /> {applicantCounts[role.id] || 0} applicants</span>
                          {role.application_deadline && <span className="flex items-center gap-1"><CalendarDays className="w-3 h-3" /> {format(new Date(role.application_deadline), "MMM d, yyyy")}</span>}
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-1.5 shrink-0">
                        <Button size="sm" variant="outline" onClick={() => viewApplicants(role.id, role.title)} className="rounded-xl text-xs h-8 gap-1"><Eye className="w-3 h-3" /> Applicants</Button>
                        <Button size="sm" variant="ghost" onClick={() => handleEdit(role)} className="rounded-xl text-xs h-8 gap-1"><Pencil className="w-3 h-3" /> Edit</Button>
                        {role.status !== "closed" && (
                          <Button size="sm" variant="ghost" onClick={() => handleCloseRole(role.id)} className="rounded-xl text-xs h-8 gap-1"><Clock className="w-3 h-3" /> Close</Button>
                        )}
                        <Button size="sm" variant="ghost" onClick={() => handleDelete(role.id)} className="rounded-xl text-xs h-8 gap-1 text-destructive hover:bg-destructive/10"><Trash2 className="w-3 h-3" /></Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-2">
                <Button size="sm" variant="outline" onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0} className="rounded-xl h-8"><ChevronLeft className="w-3 h-3" /></Button>
                <span className="text-xs text-muted-foreground">Page {page + 1} of {totalPages}</span>
                <Button size="sm" variant="outline" onClick={() => setPage(Math.min(totalPages - 1, page + 1))} disabled={page >= totalPages - 1} className="rounded-xl h-8"><ChevronRight className="w-3 h-3" /></Button>
              </div>
            )}
          </div>

          {/* Applicants Modal */}
          <Dialog open={appModalOpen} onOpenChange={setAppModalOpen}>
            <DialogContent className="max-w-2xl rounded-2xl">
              <DialogHeader>
                <DialogTitle className="font-display">Applicants — {appRoleTitle}</DialogTitle>
                <DialogDescription>{applicants.length} applicants</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {applicants.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">No applicants yet.</p>
                ) : applicants.map(a => (
                  <div key={a.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/30">
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold">{a.name || "—"}</p>
                      {a.experience_level && <p className="text-[10px] text-muted-foreground">{a.experience_level}</p>}
                      {a.skills?.length > 0 && <div className="flex flex-wrap gap-1">{a.skills.map(s => <span key={s} className="text-[9px] px-2 py-0.5 rounded-full bg-primary/10">{s}</span>)}</div>}
                      <div className="flex gap-3 text-[10px] text-muted-foreground">
                        {a.portfolio_url && <a href={a.portfolio_url} target="_blank" className="hover:underline">Portfolio</a>}
                        {a.resume_url && <a href={a.resume_url} target="_blank" className="hover:underline">Resume</a>}
                        <span>{new Date(a.applied_at).toLocaleDateString()}</span>
                      </div>
                      <span className={`text-[10px] font-medium ${a.status === "Accepted" ? "text-[hsl(var(--sphere-green))]" : a.status === "Rejected" ? "text-destructive" : a.status === "Shortlisted" ? "text-primary-foreground" : "text-muted-foreground"}`}>{a.status}</span>
                    </div>
                    {a.status === "Pending" && (
                      <div className="flex gap-1.5">
                        <Button size="sm" onClick={() => updateApplicantStatus(a.id, "Shortlisted")} variant="outline" className="rounded-xl h-7 text-xs gap-1"><Star className="w-3 h-3" /> Shortlist</Button>
                        <Button size="sm" onClick={() => updateApplicantStatus(a.id, "Accepted")} className="rounded-xl h-7 text-xs gap-1 bg-[hsl(var(--sphere-green))] text-foreground hover:opacity-90"><CheckCircle className="w-3 h-3" /> Accept</Button>
                        <Button size="sm" variant="outline" onClick={() => updateApplicantStatus(a.id, "Rejected")} className="rounded-xl h-7 text-xs gap-1 text-destructive border-destructive/30"><XCircle className="w-3 h-3" /> Reject</Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  );
};

export default Hiring;
