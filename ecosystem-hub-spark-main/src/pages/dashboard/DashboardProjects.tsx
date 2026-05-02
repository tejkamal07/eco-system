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
import { Progress } from "@/components/ui/progress";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import {
  Plus, FolderKanban, Users, Pencil, Trash2, Loader2,
  Send, Save, X, ChevronLeft, ChevronRight, Eye,
  CheckCircle, XCircle, Clock
} from "lucide-react";
import MediaUpload, { isVideo } from "@/components/dashboard/MediaUpload";

const COLLAB_TYPES = ["Freelance Task", "Research Collaboration", "Cofounder Search", "Internship Project", "Hackathon Idea", "Startup Pilot Project", "Mentorship Project", "Open Innovation Challenge"];
const SKILLS = ["AI", "React", "Python", "UI UX", "Product Management", "Data Science", "Blockchain", "Marketing", "Cloud Computing"];
const EXP_LEVELS = ["Beginner Friendly", "Intermediate", "Advanced"];
const DURATIONS = ["1 week", "1 month", "3 months", "6 months", "Flexible"];
const COMP_TYPES = ["Paid", "Unpaid", "Equity Based", "Revenue Share", "Negotiable"];
const WORK_MODES = ["Remote", "Hybrid", "Onsite"];

type RoleReq = { role: string; count: number };
type Project = {
  id: string; title: string; problem_statement: string | null; expected_outcome: string | null;
  collaboration_type: string; skills_required: string[]; experience_level: string;
  duration: string; compensation_type: string; work_mode: string;
  roles_required: RoleReq[]; status: string; created_at: string;
};
type Applicant = { id: string; name: string; skills: string[]; portfolio_url: string | null; resume_url: string | null; message_text: string | null; status: string; applied_at: string };

const DashboardProjects = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [creating, setCreating] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [startupId, setStartupId] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [page, setPage] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [appModalOpen, setAppModalOpen] = useState(false);
  const [appProjectTitle, setAppProjectTitle] = useState("");
  const [applicantCounts, setApplicantCounts] = useState<Record<string, number>>({});
  const PAGE_SIZE = 5;

  const [form, setForm] = useState({
    title: "", problem_statement: "", expected_outcome: "",
    collaboration_type: "Freelance Task", skills_required: [] as string[],
    experience_level: "Intermediate", duration: "Flexible",
    compensation_type: "Negotiable", work_mode: "Remote",
    roles_required: [] as RoleReq[], image_url: "",
  });

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      const { data: sp } = await supabase.from("startup_profiles").select("id").eq("user_id", user.id).single();
      if (sp) {
        setStartupId(sp.id);
        const { data } = await supabase.from("startup_projects").select("*").eq("startup_id", sp.id).order("created_at", { ascending: false });
        if (data) {
          const mapped = data.map((d: any) => ({ ...d, roles_required: (d.roles_required as RoleReq[]) || [] }));
          setProjects(mapped);
          // fetch applicant counts
          const ids = mapped.map((p: any) => p.id);
          if (ids.length) {
            const { data: apps } = await supabase.from("project_applicants").select("project_id").in("project_id", ids);
            const counts: Record<string, number> = {};
            apps?.forEach((a: any) => { counts[a.project_id] = (counts[a.project_id] || 0) + 1; });
            setApplicantCounts(counts);
          }
        }
      }
      setLoading(false);
    };
    load();
  }, [user]);

  const toggleSkill = (s: string) => setForm(f => ({ ...f, skills_required: f.skills_required.includes(s) ? f.skills_required.filter(x => x !== s) : [...f.skills_required, s] }));

  const addRole = () => setForm(f => ({ ...f, roles_required: [...f.roles_required, { role: "", count: 1 }] }));
  const updateRole = (i: number, key: keyof RoleReq, val: string | number) => {
    const updated = [...form.roles_required];
    (updated[i] as any)[key] = val;
    setForm(f => ({ ...f, roles_required: updated }));
  };
  const removeRole = (i: number) => setForm(f => ({ ...f, roles_required: f.roles_required.filter((_, idx) => idx !== i) }));

  const resetForm = () => {
    setForm({ title: "", problem_statement: "", expected_outcome: "", collaboration_type: "Freelance Task", skills_required: [], experience_level: "Intermediate", duration: "Flexible", compensation_type: "Negotiable", work_mode: "Remote", roles_required: [], image_url: "" });
    setEditingId(null);
    setCreating(false);
  };

  const handlePublish = async (status: string) => {
    if (!user || !startupId || !form.title.trim()) { toast.error("Title is required"); return; }
    setPublishing(true);
    const payload = { startup_id: startupId, user_id: user.id, ...form, status } as any;

    if (editingId) {
      const { error } = await supabase.from("startup_projects").update(payload).eq("id", editingId);
      if (error) toast.error("Update failed");
      else { toast.success("Project updated"); setProjects(p => p.map(x => x.id === editingId ? { ...x, ...payload } : x)); resetForm(); }
    } else {
      const { data, error } = await supabase.from("startup_projects").insert(payload).select().single();
      if (error) toast.error("Failed to create");
      else { toast.success(status === "draft" ? "Draft saved" : "Project published successfully"); setProjects(p => [{ ...(data as any), roles_required: form.roles_required }, ...p]); resetForm(); }
    }
    setPublishing(false);
  };

  const handleDelete = async (id: string) => {
    await supabase.from("startup_projects").delete().eq("id", id);
    setProjects(p => p.filter(x => x.id !== id));
    toast.success("Project deleted");
  };

  const handleEdit = (proj: Project) => {
    setForm({
      title: proj.title, problem_statement: proj.problem_statement || "",
      expected_outcome: proj.expected_outcome || "",
      collaboration_type: proj.collaboration_type, skills_required: proj.skills_required || [],
      experience_level: proj.experience_level, duration: proj.duration,
      compensation_type: proj.compensation_type, work_mode: proj.work_mode,
      roles_required: proj.roles_required || [],
      image_url: (proj as any).image_url || "",
    });
    setEditingId(proj.id);
    setCreating(true);
  };

  const handleCloseProject = async (id: string) => {
    await supabase.from("startup_projects").update({ status: "closed" } as any).eq("id", id);
    setProjects(p => p.map(x => x.id === id ? { ...x, status: "closed" } : x));
    toast.success("Project closed");
  };

  const viewApplicants = async (projectId: string, title: string) => {
    setAppProjectTitle(title);
    const { data } = await supabase.from("project_applicants").select("*").eq("project_id", projectId).order("applied_at", { ascending: false });
    setApplicants((data as any) || []);
    setAppModalOpen(true);
  };

  const updateApplicantStatus = async (id: string, status: string) => {
    await supabase.from("project_applicants").update({ status } as any).eq("id", id);
    setApplicants(a => a.map(x => x.id === id ? { ...x, status } : x));
    toast.success(`Applicant ${status.toLowerCase()}`);
  };

  const filtered = filterStatus === "all" ? projects : projects.filter(p => {
    if (filterStatus === "active") return p.status === "active" || p.status === "published";
    return p.status === filterStatus;
  });
  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  const totalRoles = (roles: RoleReq[]) => roles.reduce((s, r) => s + r.count, 0);

  return (
    <div className="flex min-h-screen bg-muted/40">
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-24 left-16 w-72 h-72 rounded-full bg-[hsl(var(--sphere-blue)/0.08)] blur-3xl animate-float-slow" />
        <div className="absolute top-72 right-16 w-60 h-60 rounded-full bg-[hsl(var(--sphere-pink)/0.06)] blur-3xl animate-float" />
        <div className="absolute bottom-32 left-1/4 w-80 h-80 rounded-full bg-[hsl(var(--sphere-yellow)/0.05)] blur-3xl animate-float-slow" />
      </div>

      <StartupDashboardSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopBar />
        <main className="flex-1 px-6 py-6 overflow-y-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-xl font-bold text-foreground">Projects & Collaborations</h1>
              <p className="text-sm text-muted-foreground">Post real-world problems and find skilled collaborators to build solutions.</p>
            </div>
            {!creating && (
              <Button onClick={() => setCreating(true)} className="rounded-xl gap-2 bg-gradient-to-r from-primary to-secondary text-foreground hover:opacity-90 shadow-md">
                <Plus className="w-4 h-4" /> Create New Project
              </Button>
            )}
          </div>

          {/* Creation Panel */}
          {creating && (
            <div className="glass-card rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-semibold text-base">{editingId ? "Edit Project" : "Create New Project"}</h2>
                <Button size="icon" variant="ghost" onClick={resetForm} className="rounded-xl"><X className="w-4 h-4" /></Button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Project Title</Label>
                    <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Enter project title" className="rounded-xl" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Problem Statement</Label>
                    <Textarea value={form.problem_statement} onChange={e => setForm({ ...form, problem_statement: e.target.value })} placeholder="Describe the problem your startup is trying to solve" rows={3} className="rounded-xl resize-none" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Expected Outcome</Label>
                    <Textarea value={form.expected_outcome} onChange={e => setForm({ ...form, expected_outcome: e.target.value })} placeholder="Explain what a successful solution looks like" rows={3} className="rounded-xl resize-none" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Collaboration Type</Label>
                      <Select value={form.collaboration_type} onValueChange={v => setForm({ ...form, collaboration_type: v })}>
                        <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>{COLLAB_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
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
                      <Label className="text-xs">Duration</Label>
                      <Select value={form.duration} onValueChange={v => setForm({ ...form, duration: v })}>
                        <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>{DURATIONS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Compensation</Label>
                      <Select value={form.compensation_type} onValueChange={v => setForm({ ...form, compensation_type: v })}>
                        <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>{COMP_TYPES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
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
                    <Label className="text-xs">Skills Required</Label>
                    <div className="flex flex-wrap gap-2">
                      {SKILLS.map(s => (
                        <button key={s} onClick={() => toggleSkill(s)} className={`pill-tag text-xs ${form.skills_required.includes(s) ? "bg-primary/20 text-foreground border border-primary/30" : "bg-muted/60 text-muted-foreground border border-border/30"}`}>{s}</button>
                      ))}
                    </div>
                  </div>

                  <MediaUpload
                    value={form.image_url}
                    onChange={(url) => setForm({ ...form, image_url: url })}
                    folder="projects"
                    label="Project Image or Video"
                    helperText="Optional. Visuals improve discovery in the collaboration board."
                  />

                  {/* Team Roles */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">Team Roles Needed</Label>
                      <Button size="sm" variant="outline" onClick={addRole} className="rounded-xl gap-1 text-xs h-7"><Plus className="w-3 h-3" /> Add Role</Button>
                    </div>
                    {form.roles_required.map((r, i) => (
                      <div key={i} className="flex gap-2 items-center">
                        <Input value={r.role} onChange={e => updateRole(i, "role", e.target.value)} placeholder="Role name" className="rounded-xl text-sm h-9 flex-1" />
                        <Input type="number" value={r.count} onChange={e => updateRole(i, "count", parseInt(e.target.value) || 1)} className="rounded-xl text-sm h-9 w-20" min={1} />
                        <Button size="icon" variant="ghost" onClick={() => removeRole(i)} className="h-9 w-9 text-destructive"><Trash2 className="w-3 h-3" /></Button>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button onClick={() => handlePublish("active")} disabled={publishing} className="rounded-xl gap-2 bg-gradient-to-r from-primary to-secondary text-foreground hover:opacity-90 shadow-md">
                      {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} {editingId ? "Update" : "Publish"} Project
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
                    <div className="h-20 rounded-xl bg-gradient-to-br from-[hsl(var(--sphere-yellow)/0.2)] via-[hsl(var(--sphere-blue)/0.15)] to-[hsl(var(--sphere-green)/0.1)]" />
                    <span className="inline-block pill-tag text-[10px] bg-accent/20 text-foreground border border-accent/20">{form.collaboration_type}</span>
                    <h4 className="font-display font-semibold text-sm">{form.title || "Project title"}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-2">{form.problem_statement || "Problem statement..."}</p>
                    {form.skills_required.length > 0 && (
                      <div className="flex flex-wrap gap-1">{form.skills_required.slice(0, 4).map(s => <span key={s} className="text-[9px] px-2 py-0.5 rounded-full bg-muted/60 text-muted-foreground">{s}</span>)}</div>
                    )}
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                      <span>{form.duration}</span>
                      <span>{form.compensation_type}</span>
                      <span>{form.work_mode}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Projects List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-base">Your Projects</h2>
              <Select value={filterStatus} onValueChange={v => { setFilterStatus(v); setPage(0); }}>
                <SelectTrigger className="w-48 rounded-xl text-xs"><SelectValue placeholder="Filter" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Projects</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="draft">Drafts</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {loading ? (
              <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full rounded-2xl" />)}</div>
            ) : paged.length === 0 ? (
              <div className="glass-card rounded-2xl p-10 text-center space-y-2">
                <FolderKanban className="w-10 h-10 text-muted-foreground/30 mx-auto" />
                <p className="text-sm text-muted-foreground">No projects yet. Create your first collaboration opportunity!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {paged.map(proj => (
                  <div key={proj.id} className="glass-card-hover rounded-2xl p-5 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="pill-tag text-[10px] bg-accent/20 text-foreground border border-accent/20">{proj.collaboration_type}</span>
                          {proj.status === "draft" && <span className="pill-tag text-[10px] bg-muted text-muted-foreground border border-border/30">Draft</span>}
                          {proj.status === "closed" && <span className="pill-tag text-[10px] bg-destructive/10 text-destructive border border-destructive/20">Closed</span>}
                          <span className="text-[10px] text-muted-foreground">{proj.duration} · {proj.compensation_type}</span>
                        </div>
                        <h3 className="font-display font-semibold text-sm truncate">{proj.title}</h3>
                        {proj.skills_required?.length > 0 && (
                          <div className="flex flex-wrap gap-1">{proj.skills_required.slice(0, 5).map(s => <span key={s} className="text-[9px] px-2 py-0.5 rounded-full bg-primary/10 text-foreground">{s}</span>)}</div>
                        )}
                        <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
                          {proj.roles_required.length > 0 && (
                            <div className="flex items-center gap-2">
                              <span>{totalRoles(proj.roles_required)} roles needed</span>
                              <Progress value={0} className="h-1.5 w-16" />
                            </div>
                          )}
                          <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {applicantCounts[proj.id] || 0} applicants</span>
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-1.5 shrink-0">
                        <Button size="sm" variant="outline" onClick={() => viewApplicants(proj.id, proj.title)} className="rounded-xl text-xs h-8 gap-1"><Eye className="w-3 h-3" /> Applicants</Button>
                        <Button size="sm" variant="ghost" onClick={() => handleEdit(proj)} className="rounded-xl text-xs h-8 gap-1"><Pencil className="w-3 h-3" /> Edit</Button>
                        {proj.status !== "closed" && (
                          <Button size="sm" variant="ghost" onClick={() => handleCloseProject(proj.id)} className="rounded-xl text-xs h-8 gap-1 text-accent-foreground"><Clock className="w-3 h-3" /> Close</Button>
                        )}
                        <Button size="sm" variant="ghost" onClick={() => handleDelete(proj.id)} className="rounded-xl text-xs h-8 gap-1 text-destructive hover:bg-destructive/10"><Trash2 className="w-3 h-3" /></Button>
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
                <DialogTitle className="font-display">Applicants — {appProjectTitle}</DialogTitle>
                <DialogDescription>{applicants.length} applicants</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {applicants.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">No applicants yet.</p>
                ) : applicants.map(a => (
                  <div key={a.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/30">
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold">{a.name || "—"}</p>
                      {a.skills?.length > 0 && <div className="flex flex-wrap gap-1">{a.skills.map(s => <span key={s} className="text-[9px] px-2 py-0.5 rounded-full bg-primary/10">{s}</span>)}</div>}
                      <div className="flex gap-3 text-[10px] text-muted-foreground">
                        {a.portfolio_url && <a href={a.portfolio_url} target="_blank" className="hover:underline">Portfolio</a>}
                        {a.resume_url && <a href={a.resume_url} target="_blank" className="hover:underline">Resume</a>}
                        <span>{new Date(a.applied_at).toLocaleDateString()}</span>
                      </div>
                      <span className={`text-[10px] font-medium ${a.status === "Accepted" ? "text-[hsl(var(--sphere-green))]" : a.status === "Rejected" ? "text-destructive" : "text-muted-foreground"}`}>{a.status}</span>
                    </div>
                    {a.status === "Pending" && (
                      <div className="flex gap-1.5">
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

export default DashboardProjects;
