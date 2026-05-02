import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarCheck, Clock, AlertTriangle, XCircle, Search, Filter,
  Eye, Ban, Trash2, ChevronLeft, ChevronRight, Bell, X, Globe,
  Users as UsersIcon, MapPin, Download, Edit, CalendarDays
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import AdminDashboardSidebar from "@/components/dashboard/AdminDashboardSidebar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";

type EventItem = {
  id: string;
  startup_id: string;
  user_id: string;
  title: string;
  description: string | null;
  event_type: string | null;
  mode: string | null;
  location: string | null;
  start_datetime: string | null;
  end_datetime: string | null;
  capacity: number | null;
  category_tags: string[] | null;
  banner_url: string | null;
  status: string | null;
  waitlist_enabled: boolean | null;
  created_at: string;
};

type Registration = {
  id: string;
  user_id: string;
  name: string | null;
  email: string | null;
  registered_at: string;
  attendance_mode: string | null;
};

const PAGE_SIZE = 10;
const eventTypes = ["All", "Webinar", "Workshop", "Hackathon", "Networking", "Demo Day", "Pitch Event"];
const modes = ["All", "Online", "Offline", "Hybrid"];
const statuses = ["All", "draft", "published", "cancelled"];

const AdminEventsMonitoring = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [startupNames, setStartupNames] = useState<Record<string, string>>({});
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [modeFilter, setModeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showRegsModal, setShowRegsModal] = useState(false);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [regCount, setRegCount] = useState<Record<string, number>>({});
  const [cancelTarget, setCancelTarget] = useState<EventItem | null>(null);
  const [removeTarget, setRemoveTarget] = useState<EventItem | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [metrics, setMetrics] = useState({ total: 0, upcoming: 0, flagged: 0, cancelled: 0 });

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
    fetchEvents();
    fetchMetrics();
  }, [isAdmin, page, searchQuery, typeFilter, modeFilter, statusFilter]);

  const fetchMetrics = async () => {
    const { count: total } = await supabase.from("startup_events").select("*", { count: "exact", head: true });
    const { count: upcoming } = await supabase.from("startup_events").select("*", { count: "exact", head: true }).gte("start_datetime", new Date().toISOString());
    const { count: cancelled } = await supabase.from("startup_events").select("*", { count: "exact", head: true }).eq("status", "cancelled");
    setMetrics({ total: total || 0, upcoming: upcoming || 0, flagged: 0, cancelled: cancelled || 0 });
  };

  const fetchEvents = async () => {
    setLoading(true);
    let query = supabase.from("startup_events").select("*", { count: "exact" });
    if (searchQuery) query = query.ilike("title", `%${searchQuery}%`);
    if (typeFilter !== "All") query = query.eq("event_type", typeFilter);
    if (modeFilter !== "All") query = query.eq("mode", modeFilter);
    if (statusFilter !== "All") query = query.eq("status", statusFilter);
    query = query.order("created_at", { ascending: false }).range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
    const { data, count } = await query;
    const evts = (data || []) as EventItem[];
    setEvents(evts);
    setTotalCount(count || 0);

    // Fetch startup names
    const startupIds = [...new Set(evts.map(e => e.startup_id))];
    if (startupIds.length > 0) {
      const { data: sps } = await supabase.from("startup_profiles").select("id, startup_name").in("id", startupIds);
      const map: Record<string, string> = {};
      (sps || []).forEach((s: any) => { map[s.id] = s.startup_name; });
      setStartupNames(map);
    }

    // Fetch registration counts
    const eventIds = evts.map(e => e.id);
    if (eventIds.length > 0) {
      const { data: regs } = await supabase.from("event_registrations").select("event_id").in("event_id", eventIds);
      const counts: Record<string, number> = {};
      (regs || []).forEach((r: any) => { counts[r.event_id] = (counts[r.event_id] || 0) + 1; });
      setRegCount(counts);
    }
    setLoading(false);
  };

  const openDetail = (evt: EventItem) => {
    setSelectedEvent(evt);
    setShowDetailModal(true);
  };

  const openRegistrations = async (evt: EventItem) => {
    setSelectedEvent(evt);
    const { data } = await supabase.from("event_registrations").select("*").eq("event_id", evt.id).order("registered_at", { ascending: false });
    setRegistrations((data || []) as Registration[]);
    setShowRegsModal(true);
  };

  const handleCancel = async () => {
    if (!cancelTarget) return;
    await supabase.from("startup_events").update({ status: "cancelled" }).eq("id", cancelTarget.id);
    toast({ title: "Event cancelled successfully" });
    setCancelTarget(null);
    fetchEvents();
    fetchMetrics();
  };

  const handleRemove = async () => {
    if (!removeTarget) return;
    await supabase.from("startup_events").delete().eq("id", removeTarget.id);
    toast({ title: "Event removed from platform" });
    setRemoveTarget(null);
    fetchEvents();
    fetchMetrics();
  };

  const handleBulkCancel = async () => {
    const ids = Array.from(selectedIds);
    for (const id of ids) {
      await supabase.from("startup_events").update({ status: "cancelled" }).eq("id", id);
    }
    toast({ title: `${ids.length} events cancelled` });
    setSelectedIds(new Set());
    fetchEvents();
    fetchMetrics();
  };

  const handleBulkRemove = async () => {
    const ids = Array.from(selectedIds);
    for (const id of ids) {
      await supabase.from("startup_events").delete().eq("id", id);
    }
    toast({ title: `${ids.length} events removed` });
    setSelectedIds(new Set());
    fetchEvents();
    fetchMetrics();
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === events.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(events.map(e => e.id)));
  };

  const exportCsv = () => {
    const headers = ["Name", "Email", "Registered At", "Attendance Mode"];
    const rows = registrations.map(r => [r.name || "", r.email || "", r.registered_at, r.attendance_mode || ""]);
    const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `registrations-${selectedEvent?.id}.csv`;
    a.click();
  };

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  const statusColor = (s: string | null) => {
    if (s === "published") return "bg-[#B6F5C6]/60 text-green-800";
    if (s === "cancelled") return "bg-[#F5B6E5]/60 text-pink-800";
    if (s === "draft") return "bg-[#F5E5B6]/60 text-yellow-800";
    return "bg-muted text-muted-foreground";
  };

  const glass = "bg-white/40 backdrop-blur-xl border border-white/30 shadow-lg";

  if (authLoading || !isAdmin) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-[#B6C6F5]/30 via-white to-[#F5B6E5]/20">
        <AdminDashboardSidebar />
        <main className="flex-1 p-8">
          <div className="space-y-4">{[...Array(5)].map((_, i) => <div key={i} className={`${glass} rounded-2xl h-16 animate-pulse`} />)}</div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[#B6C6F5]/30 via-white to-[#F5B6E5]/20">
      <AdminDashboardSidebar />
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <div className={`${glass} rounded-b-2xl px-8 py-4 flex items-center justify-between gap-4 sticky top-0 z-30`}>
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <Search className="w-5 h-5 text-muted-foreground" />
            <input className="bg-transparent outline-none w-full text-sm placeholder:text-muted-foreground" placeholder="Search events by title, startup name, category" value={searchQuery} onChange={e => { setSearchQuery(e.target.value); setPage(0); }} />
          </div>
          <div className="flex items-center gap-4">
            <button className="relative p-2 rounded-full hover:bg-white/40 transition"><Bell className="w-5 h-5 text-muted-foreground" /><span className="absolute top-1 right-1 w-2 h-2 bg-pink-400 rounded-full" /></button>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#B6C6F5] to-[#F5B6E5] flex items-center justify-center text-sm font-bold text-white">A</div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-[#B6C6F5] via-[#F5B6E5] to-[#F5E5B6] bg-clip-text text-transparent">Events Monitoring</h1>
            <p className="text-muted-foreground text-sm mt-1">Monitor and control events created across the platform.</p>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Total Events", value: metrics.total, icon: CalendarCheck, color: "from-[#B6C6F5] to-[#B6C6F5]/40" },
              { label: "Upcoming", value: metrics.upcoming, icon: Clock, color: "from-[#B6F5C6] to-[#B6F5C6]/40" },
              { label: "Flagged", value: metrics.flagged, icon: AlertTriangle, color: "from-[#F5E5B6] to-[#F5E5B6]/40" },
              { label: "Cancelled", value: metrics.cancelled, icon: XCircle, color: "from-[#F5B6E5] to-[#F5B6E5]/40" },
            ].map(m => (
              <div key={m.label} className={`${glass} rounded-2xl p-5 flex items-center gap-4`}>
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${m.color} flex items-center justify-center`}><m.icon className="w-5 h-5 text-white" /></div>
                <div><div className="text-2xl font-bold">{m.value}</div><div className="text-xs text-muted-foreground">{m.label}</div></div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className={`${glass} rounded-2xl p-5 flex flex-wrap items-end gap-4`}>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">Status</label>
              <select className="bg-white/60 border border-white/40 rounded-xl px-3 py-2 text-sm outline-none" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(0); }}>
                {statuses.map(s => <option key={s} value={s}>{s === "All" ? "All Statuses" : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">Event Type</label>
              <select className="bg-white/60 border border-white/40 rounded-xl px-3 py-2 text-sm outline-none" value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(0); }}>
                {eventTypes.map(t => <option key={t} value={t}>{t === "All" ? "All Types" : t}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">Mode</label>
              <select className="bg-white/60 border border-white/40 rounded-xl px-3 py-2 text-sm outline-none" value={modeFilter} onChange={e => { setModeFilter(e.target.value); setPage(0); }}>
                {modes.map(m => <option key={m} value={m}>{m === "All" ? "All Modes" : m}</option>)}
              </select>
            </div>
            <button onClick={() => { setSearchQuery(""); setTypeFilter("All"); setModeFilter("All"); setStatusFilter("All"); setPage(0); }} className="px-4 py-2 text-sm rounded-xl border border-white/40 hover:bg-white/40 transition">Reset</button>
          </div>

          {/* Bulk Actions */}
          {selectedIds.size > 0 && (
            <div className={`${glass} rounded-2xl p-4 flex items-center gap-4`}>
              <span className="text-sm font-medium">{selectedIds.size} selected</span>
              <button onClick={handleBulkCancel} className="px-4 py-2 text-sm rounded-xl bg-[#F5E5B6]/60 hover:bg-[#F5E5B6] transition">Cancel Selected</button>
              <button onClick={handleBulkRemove} className="px-4 py-2 text-sm rounded-xl bg-[#F5B6E5]/60 hover:bg-[#F5B6E5] transition">Remove Selected</button>
            </div>
          )}

          {/* Table */}
          <div className={`${glass} rounded-2xl overflow-hidden`}>
            {loading ? (
              <div className="p-6 space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-white/30 rounded-xl animate-pulse" />)}</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/20 text-left">
                      <th className="p-4"><input type="checkbox" checked={selectedIds.size === events.length && events.length > 0} onChange={toggleAll} className="rounded" /></th>
                      <th className="p-4 font-medium text-muted-foreground">Event Title</th>
                      <th className="p-4 font-medium text-muted-foreground">Organizer</th>
                      <th className="p-4 font-medium text-muted-foreground">Type</th>
                      <th className="p-4 font-medium text-muted-foreground">Mode</th>
                      <th className="p-4 font-medium text-muted-foreground">Date</th>
                      <th className="p-4 font-medium text-muted-foreground">Regs</th>
                      <th className="p-4 font-medium text-muted-foreground">Status</th>
                      <th className="p-4 font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map(evt => (
                      <tr key={evt.id} className="border-b border-white/10 hover:bg-white/20 transition group">
                        <td className="p-4"><input type="checkbox" checked={selectedIds.has(evt.id)} onChange={() => toggleSelect(evt.id)} className="rounded" /></td>
                        <td className="p-4 font-medium max-w-[200px] truncate">{evt.title}</td>
                        <td className="p-4 text-muted-foreground">{startupNames[evt.startup_id] || "—"}</td>
                        <td className="p-4"><span className="px-2 py-1 rounded-full text-xs bg-[#B6C6F5]/30">{evt.event_type}</span></td>
                        <td className="p-4 text-muted-foreground">{evt.mode}</td>
                        <td className="p-4 text-muted-foreground">{evt.start_datetime ? format(new Date(evt.start_datetime), "MMM d, yyyy") : "—"}</td>
                        <td className="p-4 text-center">{regCount[evt.id] || 0}</td>
                        <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(evt.status)}`}>{evt.status}</span></td>
                        <td className="p-4">
                          <div className="flex items-center gap-2 opacity-70 group-hover:opacity-100 transition">
                            <button onClick={() => openDetail(evt)} className="p-1.5 rounded-lg hover:bg-[#B6C6F5]/30 transition" title="View Details"><Eye className="w-4 h-4" /></button>
                            <button onClick={() => openRegistrations(evt)} className="p-1.5 rounded-lg hover:bg-[#B6F5C6]/30 transition" title="Registrations"><UsersIcon className="w-4 h-4" /></button>
                            <button onClick={() => setCancelTarget(evt)} className="p-1.5 rounded-lg hover:bg-[#F5E5B6]/30 transition" title="Cancel"><Ban className="w-4 h-4" /></button>
                            <button onClick={() => setRemoveTarget(evt)} className="p-1.5 rounded-lg hover:bg-[#F5B6E5]/30 transition" title="Remove"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {events.length === 0 && (
                      <tr><td colSpan={9} className="p-8 text-center text-muted-foreground">No events found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 border-t border-white/20">
                <span className="text-xs text-muted-foreground">Page {page + 1} of {totalPages}</span>
                <div className="flex gap-2">
                  <button disabled={page === 0} onClick={() => setPage(p => p - 1)} className="p-2 rounded-xl hover:bg-white/30 disabled:opacity-30 transition"><ChevronLeft className="w-4 h-4" /></button>
                  <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)} className="p-2 rounded-xl hover:bg-white/30 disabled:opacity-30 transition"><ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Detail Modal */}
      <Dialog open={showDetailModal} onOpenChange={setShowDetailModal}>
        <DialogContent className={`${glass} rounded-2xl max-w-2xl max-h-[85vh] overflow-y-auto border-white/30`}>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">{selectedEvent?.title}</DialogTitle>
            <DialogDescription>Event details and information</DialogDescription>
          </DialogHeader>
          {selectedEvent && (
            <div className="space-y-5">
              {selectedEvent.banner_url && <img src={selectedEvent.banner_url} className="w-full h-40 object-cover rounded-xl" alt="Banner" />}
              <div className="grid grid-cols-2 gap-4">
                <div className={`${glass} rounded-xl p-4`}>
                  <div className="text-xs text-muted-foreground mb-1">Organizer</div>
                  <div className="font-medium">{startupNames[selectedEvent.startup_id] || "—"}</div>
                </div>
                <div className={`${glass} rounded-xl p-4`}>
                  <div className="text-xs text-muted-foreground mb-1">Type</div>
                  <div className="font-medium">{selectedEvent.event_type}</div>
                </div>
                <div className={`${glass} rounded-xl p-4`}>
                  <div className="text-xs text-muted-foreground mb-1">Mode</div>
                  <div className="font-medium flex items-center gap-1">{selectedEvent.mode === "Online" ? <Globe className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}{selectedEvent.mode}</div>
                </div>
                <div className={`${glass} rounded-xl p-4`}>
                  <div className="text-xs text-muted-foreground mb-1">Capacity</div>
                  <div className="font-medium">{selectedEvent.capacity || "Unlimited"}</div>
                </div>
                <div className={`${glass} rounded-xl p-4`}>
                  <div className="text-xs text-muted-foreground mb-1">Start</div>
                  <div className="font-medium">{selectedEvent.start_datetime ? format(new Date(selectedEvent.start_datetime), "PPp") : "TBD"}</div>
                </div>
                <div className={`${glass} rounded-xl p-4`}>
                  <div className="text-xs text-muted-foreground mb-1">Location</div>
                  <div className="font-medium">{selectedEvent.location || "Online"}</div>
                </div>
              </div>
              {selectedEvent.description && (
                <div className={`${glass} rounded-xl p-4`}>
                  <div className="text-xs text-muted-foreground mb-2">Description</div>
                  <p className="text-sm leading-relaxed">{selectedEvent.description}</p>
                </div>
              )}
              {selectedEvent.category_tags && selectedEvent.category_tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedEvent.category_tags.map(t => <span key={t} className="px-3 py-1 rounded-full text-xs bg-[#B6C6F5]/30">{t}</span>)}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Registrations Modal */}
      <Dialog open={showRegsModal} onOpenChange={setShowRegsModal}>
        <DialogContent className={`${glass} rounded-2xl max-w-2xl max-h-[85vh] overflow-y-auto border-white/30`}>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Registrations — {selectedEvent?.title}</DialogTitle>
            <DialogDescription>{registrations.length} registered attendees</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end">
            <button onClick={exportCsv} className="flex items-center gap-2 px-4 py-2 text-sm rounded-xl bg-[#B6F5C6]/40 hover:bg-[#B6F5C6]/60 transition"><Download className="w-4 h-4" />Export CSV</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/20 text-left">
                  <th className="p-3 font-medium text-muted-foreground">Name</th>
                  <th className="p-3 font-medium text-muted-foreground">Email</th>
                  <th className="p-3 font-medium text-muted-foreground">Registered</th>
                  <th className="p-3 font-medium text-muted-foreground">Mode</th>
                </tr>
              </thead>
              <tbody>
                {registrations.map(r => (
                  <tr key={r.id} className="border-b border-white/10">
                    <td className="p-3">{r.name || "—"}</td>
                    <td className="p-3 text-muted-foreground">{r.email || "—"}</td>
                    <td className="p-3 text-muted-foreground">{format(new Date(r.registered_at), "MMM d, yyyy")}</td>
                    <td className="p-3">{r.attendance_mode}</td>
                  </tr>
                ))}
                {registrations.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-muted-foreground">No registrations yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </DialogContent>
      </Dialog>

      {/* Cancel Confirmation */}
      <AlertDialog open={!!cancelTarget} onOpenChange={v => !v && setCancelTarget(null)}>
        <AlertDialogContent className={`${glass} rounded-2xl border-white/30`}>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Event</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to cancel "{cancelTarget?.title}"? This will update the status to cancelled.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">No, keep it</AlertDialogCancel>
            <AlertDialogAction onClick={handleCancel} className="rounded-xl bg-[#F5E5B6] hover:bg-[#F5E5B6]/80 text-yellow-900">Yes, cancel event</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Remove Confirmation */}
      <AlertDialog open={!!removeTarget} onOpenChange={v => !v && setRemoveTarget(null)}>
        <AlertDialogContent className={`${glass} rounded-2xl border-white/30`}>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Event</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to permanently remove "{removeTarget?.title}" from the platform?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">No, keep it</AlertDialogCancel>
            <AlertDialogAction onClick={handleRemove} className="rounded-xl bg-[#F5B6E5] hover:bg-[#F5B6E5]/80 text-pink-900">Yes, remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminEventsMonitoring;
