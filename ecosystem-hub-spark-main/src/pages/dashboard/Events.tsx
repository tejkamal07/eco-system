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
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import {
  Plus, Calendar, Users, MapPin, Pencil, Trash2, Loader2,
  Send, Save, X, ChevronLeft, ChevronRight, Download, Eye
} from "lucide-react";
import MediaUpload, { isVideo } from "@/components/dashboard/MediaUpload";
import { format } from "date-fns";

const EVENT_TYPES = ["Webinar", "Hackathon", "Workshop", "Networking Session", "Demo Day", "Pitch Event", "Conference"];
const MODES = ["Online", "Offline", "Hybrid"];
const CATEGORIES = ["AI", "SaaS", "Fintech", "ClimateTech", "HealthTech", "EdTech", "Web3"];

type Event = {
  id: string; title: string; description: string | null; event_type: string;
  category_tags: string[]; mode: string; start_datetime: string | null;
  end_datetime: string | null; location: string | null; banner_url: string | null;
  capacity: number; registration_deadline: string | null; waitlist_enabled: boolean;
  status: string; created_at: string;
};

type Registration = { id: string; name: string; email: string; attendance_mode: string; registered_at: string };

const DashboardEvents = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<Event[]>([]);
  const [creating, setCreating] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [startupId, setStartupId] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [page, setPage] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [regModalOpen, setRegModalOpen] = useState(false);
  const [regEventTitle, setRegEventTitle] = useState("");
  const PAGE_SIZE = 5;

  const [form, setForm] = useState({
    title: "", description: "", event_type: "Webinar", category_tags: [] as string[],
    mode: "Online", start_datetime: "", end_datetime: "", location: "",
    banner_url: "", capacity: "100", registration_deadline: "", waitlist_enabled: false,
  });

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      const { data: sp } = await supabase.from("startup_profiles").select("id").eq("user_id", user.id).single();
      if (sp) {
        setStartupId(sp.id);
        const { data } = await supabase.from("startup_events").select("*").eq("startup_id", sp.id).order("created_at", { ascending: false });
        if (data) setEvents(data as any);
      }
      setLoading(false);
    };
    load();
  }, [user]);

  const toggleCategory = (cat: string) => {
    setForm((f) => ({
      ...f,
      category_tags: f.category_tags.includes(cat) ? f.category_tags.filter((c) => c !== cat) : [...f.category_tags, cat],
    }));
  };

  const resetForm = () => {
    setForm({ title: "", description: "", event_type: "Webinar", category_tags: [], mode: "Online", start_datetime: "", end_datetime: "", location: "", banner_url: "", capacity: "100", registration_deadline: "", waitlist_enabled: false });
    setEditingId(null);
    setCreating(false);
  };

  const handlePublish = async (status: string) => {
    if (!user || !startupId || !form.title.trim()) { toast.error("Title is required"); return; }
    setPublishing(true);

    const payload = {
      startup_id: startupId,
      user_id: user.id,
      title: form.title,
      description: form.description || null,
      event_type: form.event_type,
      category_tags: form.category_tags,
      mode: form.mode,
      start_datetime: form.start_datetime || null,
      end_datetime: form.end_datetime || null,
      location: form.location || null,
      banner_url: form.banner_url || null,
      capacity: parseInt(form.capacity) || 100,
      registration_deadline: form.registration_deadline || null,
      waitlist_enabled: form.waitlist_enabled,
      status,
    };

    if (editingId) {
      const { error } = await supabase.from("startup_events").update(payload as any).eq("id", editingId);
      if (error) toast.error("Update failed");
      else { toast.success("Event updated successfully"); setEvents((e) => e.map((x) => x.id === editingId ? { ...x, ...payload } as any : x)); resetForm(); }
    } else {
      const { data, error } = await supabase.from("startup_events").insert(payload as any).select().single();
      if (error) toast.error("Failed to create event");
      else { toast.success(status === "draft" ? "Draft saved" : "Event published successfully"); setEvents((e) => [data as any, ...e]); resetForm(); }
    }
    setPublishing(false);
  };

  const handleDelete = async (id: string) => {
    await supabase.from("startup_events").delete().eq("id", id);
    setEvents((e) => e.filter((x) => x.id !== id));
    toast.success("Event deleted");
  };

  const handleEdit = (event: Event) => {
    setForm({
      title: event.title, description: event.description || "",
      event_type: event.event_type, category_tags: event.category_tags || [],
      mode: event.mode, start_datetime: event.start_datetime?.slice(0, 16) || "",
      end_datetime: event.end_datetime?.slice(0, 16) || "",
      location: event.location || "", banner_url: event.banner_url || "",
      capacity: event.capacity?.toString() || "100",
      registration_deadline: event.registration_deadline?.slice(0, 16) || "",
      waitlist_enabled: event.waitlist_enabled,
    });
    setEditingId(event.id);
    setCreating(true);
  };

  const viewRegistrations = async (eventId: string, title: string) => {
    setRegEventTitle(title);
    const { data } = await supabase.from("event_registrations").select("*").eq("event_id", eventId).order("registered_at", { ascending: false });
    setRegistrations((data as any) || []);
    setRegModalOpen(true);
  };

  const exportCSV = () => {
    const csv = ["Name,Email,Mode,Date", ...registrations.map((r) => `${r.name},${r.email},${r.attendance_mode},${new Date(r.registered_at).toLocaleDateString()}`)].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `registrations-${regEventTitle}.csv`;
    a.click();
  };

  const filteredEvents = filterStatus === "all" ? events : events.filter((e) => {
    if (filterStatus === "upcoming") return e.status === "published" && (!e.start_datetime || new Date(e.start_datetime) > new Date());
    if (filterStatus === "past") return e.start_datetime && new Date(e.start_datetime) < new Date();
    if (filterStatus === "draft") return e.status === "draft";
    return true;
  });
  const pagedEvents = filteredEvents.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(filteredEvents.length / PAGE_SIZE);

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
              <h1 className="font-display text-xl font-bold text-foreground">Events</h1>
              <p className="text-sm text-muted-foreground">Create and manage events to engage with founders, users, and collaborators.</p>
            </div>
            {!creating && (
              <Button onClick={() => setCreating(true)} className="rounded-xl gap-2 bg-gradient-to-r from-primary to-secondary text-foreground hover:opacity-90 shadow-md">
                <Plus className="w-4 h-4" /> Create New Event
              </Button>
            )}
          </div>

          {/* Creation Panel */}
          {creating && (
            <div className="glass-card rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-semibold text-base">{editingId ? "Edit Event" : "Create New Event"}</h2>
                <Button size="icon" variant="ghost" onClick={resetForm} className="rounded-xl"><X className="w-4 h-4" /></Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Event Title</Label>
                    <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Enter event title" className="rounded-xl" />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Description</Label>
                    <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Explain what participants will learn or experience" rows={4} className="rounded-xl resize-none" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Event Type</Label>
                      <Select value={form.event_type} onValueChange={(v) => setForm({ ...form, event_type: v })}>
                        <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>{EVENT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Mode</Label>
                      <Select value={form.mode} onValueChange={(v) => setForm({ ...form, mode: v })}>
                        <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>{MODES.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Capacity</Label>
                      <Input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="rounded-xl" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Start Date & Time</Label>
                      <Input type="datetime-local" value={form.start_datetime} onChange={(e) => setForm({ ...form, start_datetime: e.target.value })} className="rounded-xl" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">End Date & Time</Label>
                      <Input type="datetime-local" value={form.end_datetime} onChange={(e) => setForm({ ...form, end_datetime: e.target.value })} className="rounded-xl" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs flex items-center gap-1"><MapPin className="w-3 h-3" /> Location / Meeting Link</Label>
                      <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Enter location or meeting link" className="rounded-xl" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Registration Deadline</Label>
                      <Input type="datetime-local" value={form.registration_deadline} onChange={(e) => setForm({ ...form, registration_deadline: e.target.value })} className="rounded-xl" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Categories</Label>
                    <div className="flex flex-wrap gap-2">
                      {CATEGORIES.map((cat) => (
                        <button key={cat} onClick={() => toggleCategory(cat)} className={`pill-tag text-xs ${form.category_tags.includes(cat) ? "bg-primary/20 text-foreground border border-primary/30" : "bg-muted/60 text-muted-foreground border border-border/30"}`}>
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <MediaUpload
                    value={form.banner_url}
                    onChange={(url) => setForm({ ...form, banner_url: url })}
                    folder="events"
                    label="Event Banner (image or video)"
                    helperText="Optional. Banners help your event stand out in feeds."
                  />

                  <div className="flex items-center gap-2">
                    <Checkbox checked={form.waitlist_enabled} onCheckedChange={(v) => setForm({ ...form, waitlist_enabled: !!v })} />
                    <Label className="text-xs">Enable waitlist when capacity is full</Label>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button onClick={() => handlePublish("published")} disabled={publishing} className="rounded-xl gap-2 bg-gradient-to-r from-primary to-secondary text-foreground hover:opacity-90 shadow-md">
                      {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} {editingId ? "Update" : "Publish"} Event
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
                  <div className="glass-card rounded-2xl overflow-hidden">
                    {form.banner_url ? (
                      isVideo(form.banner_url)
                        ? <video src={form.banner_url} className="w-full h-28 object-cover bg-black" muted />
                        : <img src={form.banner_url} alt="" className="w-full h-28 object-cover" />
                    ) : (
                      <div className="h-28 bg-gradient-to-br from-[hsl(var(--sphere-pink)/0.2)] via-[hsl(var(--sphere-blue)/0.15)] to-[hsl(var(--sphere-yellow)/0.1)]" />
                    )}
                    <div className="p-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="pill-tag text-[10px] bg-secondary/15 text-foreground border border-secondary/20">{form.event_type}</span>
                        <span className="pill-tag text-[10px] bg-muted/50 text-muted-foreground">{form.mode}</span>
                      </div>
                      <h4 className="font-display font-semibold text-sm">{form.title || "Event title"}</h4>
                      {form.start_datetime && <p className="text-[10px] text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" /> {format(new Date(form.start_datetime), "MMM d, yyyy h:mm a")}</p>}
                      <p className="text-xs text-muted-foreground line-clamp-2">{form.description || "Event description..."}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Events List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-base">Your Events</h2>
              <Select value={filterStatus} onValueChange={(v) => { setFilterStatus(v); setPage(0); }}>
                <SelectTrigger className="w-48 rounded-xl text-xs"><SelectValue placeholder="Filter" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Events</SelectItem>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="past">Past</SelectItem>
                  <SelectItem value="draft">Drafts</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {loading ? (
              <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-28 w-full rounded-2xl" />)}</div>
            ) : pagedEvents.length === 0 ? (
              <div className="glass-card rounded-2xl p-10 text-center space-y-2">
                <Calendar className="w-10 h-10 text-muted-foreground/30 mx-auto" />
                <p className="text-sm text-muted-foreground">No events yet. Create your first event!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pagedEvents.map((event) => (
                  <div key={event.id} className="glass-card-hover rounded-2xl p-5">
                    <div className="flex items-start gap-4">
                      {/* Date badge */}
                      <div className="shrink-0 w-14 h-14 rounded-xl bg-gradient-to-br from-[hsl(var(--sphere-pink)/0.15)] to-[hsl(var(--sphere-blue)/0.1)] flex flex-col items-center justify-center">
                        {event.start_datetime ? (
                          <>
                            <span className="text-[9px] text-muted-foreground uppercase">{format(new Date(event.start_datetime), "MMM")}</span>
                            <span className="font-display font-bold text-lg leading-none">{format(new Date(event.start_datetime), "d")}</span>
                          </>
                        ) : (
                          <Calendar className="w-5 h-5 text-muted-foreground" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="pill-tag text-[10px] bg-secondary/15 text-foreground border border-secondary/20">{event.event_type}</span>
                          <span className="pill-tag text-[10px] bg-muted/50 text-muted-foreground">{event.mode}</span>
                          {event.status === "draft" && <span className="pill-tag text-[10px] bg-accent/30 text-accent-foreground border border-accent/20">Draft</span>}
                        </div>
                        <h3 className="font-display font-semibold text-sm truncate">{event.title}</h3>
                        {event.location && <p className="text-[10px] text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" /> {event.location}</p>}
                        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                          <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {event.capacity} capacity</span>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-1.5 shrink-0">
                        <Button size="sm" variant="outline" onClick={() => viewRegistrations(event.id, event.title)} className="rounded-xl text-xs h-8 gap-1"><Eye className="w-3 h-3" /> Registrations</Button>
                        <Button size="sm" variant="ghost" onClick={() => handleEdit(event)} className="rounded-xl text-xs h-8 gap-1"><Pencil className="w-3 h-3" /> Edit</Button>
                        <Button size="sm" variant="ghost" onClick={() => handleDelete(event.id)} className="rounded-xl text-xs h-8 gap-1 text-destructive hover:bg-destructive/10"><Trash2 className="w-3 h-3" /></Button>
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

          {/* Registrations Modal */}
          <Dialog open={regModalOpen} onOpenChange={setRegModalOpen}>
            <DialogContent className="max-w-2xl rounded-2xl">
              <DialogHeader>
                <DialogTitle className="font-display">Registrations — {regEventTitle}</DialogTitle>
                <DialogDescription>{registrations.length} registered</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {registrations.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">No registrations yet.</p>
                ) : (
                  <table className="w-full text-sm">
                    <thead><tr className="text-left text-xs text-muted-foreground border-b">
                      <th className="pb-2">Name</th><th className="pb-2">Email</th><th className="pb-2">Mode</th><th className="pb-2">Date</th>
                    </tr></thead>
                    <tbody>
                      {registrations.map((r) => (
                        <tr key={r.id} className="border-b border-border/30">
                          <td className="py-2">{r.name || "—"}</td>
                          <td className="py-2 text-muted-foreground">{r.email || "—"}</td>
                          <td className="py-2">{r.attendance_mode}</td>
                          <td className="py-2 text-muted-foreground text-xs">{new Date(r.registered_at).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
              {registrations.length > 0 && (
                <Button variant="outline" onClick={exportCSV} className="rounded-xl gap-2"><Download className="w-4 h-4" /> Download CSV</Button>
              )}
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  );
};

export default DashboardEvents;
