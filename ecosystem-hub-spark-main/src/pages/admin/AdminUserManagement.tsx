import { useEffect, useState } from "react";
import {
  Users, UserCheck, UserX, UserPlus, Search, Filter,
  Eye, Ban, Trash2, ChevronLeft, ChevronRight, X, ShieldOff, ShieldCheck
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import AdminDashboardSidebar from "@/components/dashboard/AdminDashboardSidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { useAdminGuard } from "@/hooks/useAdminGuard";

type UserProfile = {
  id: string;
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  role: "free_user" | "creator" | "startup";
  onboarding_completed: boolean;
  country: string | null;
  created_at: string;
  status?: { status: string; reason: string | null } | null;
};

const PAGE_SIZE = 10;

const AdminUserManagement = () => {
  const { isAdmin, checking, user } = useAdminGuard();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [statusMap, setStatusMap] = useState<Record<string, { status: string; reason: string | null }>>({});
  const [totalCount, setTotalCount] = useState(0);
  const [bannedCount, setBannedCount] = useState(0);
  const [newCount, setNewCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [banTarget, setBanTarget] = useState<UserProfile | null>(null);
  const [banReason, setBanReason] = useState("");

  useEffect(() => {
    if (!isAdmin) return;
    fetchUsers();
    fetchAggregates();
    const ch = supabase
      .channel("admin-users")
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, () => { fetchUsers(); fetchAggregates(); })
      .on("postgres_changes", { event: "*", schema: "public", table: "user_status" }, () => { fetchUsers(); fetchAggregates(); })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, page, roleFilter, searchQuery]);

  const fetchAggregates = async () => {
    const since = new Date(Date.now() - 30 * 86400000).toISOString();
    const [{ count: banned }, { count: news }] = await Promise.all([
      supabase.from("user_status").select("id", { count: "exact", head: true }).in("status", ["banned", "suspended"]),
      supabase.from("profiles").select("id", { count: "exact", head: true }).gte("created_at", since),
    ]);
    setBannedCount(banned || 0);
    setNewCount(news || 0);
  };

  const fetchUsers = async () => {
    setLoading(true);
    let query = supabase.from("profiles").select("*", { count: "exact" });
    if (roleFilter !== "all") query = query.eq("role", roleFilter as any);
    if (searchQuery) query = query.ilike("full_name", `%${searchQuery}%`);
    query = query.order("created_at", { ascending: false }).range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
    const { data, count } = await query;
    const list = (data as UserProfile[]) || [];
    setUsers(list);
    setTotalCount(count || 0);
    if (list.length) {
      const ids = list.map((u) => u.user_id);
      const { data: statuses } = await supabase.from("user_status").select("user_id,status,reason").in("user_id", ids);
      const m: Record<string, any> = {};
      (statuses || []).forEach((s) => { m[s.user_id] = { status: s.status, reason: s.reason }; });
      setStatusMap(m);
    } else {
      setStatusMap({});
    }
    setLoading(false);
  };

  const handleRoleChange = async (uid: string, newRole: "free_user" | "creator" | "startup") => {
    const { error } = await supabase.from("profiles").update({ role: newRole }).eq("user_id", uid);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    await supabase.from("audit_logs").insert({ actor_user_id: user!.id, action: "role_change", target_type: "profile", target_id: uid, details: { new_role: newRole } });
    toast({ title: "Role updated" });
  };

  const handleBan = async () => {
    if (!banTarget) return;
    const status = statusMap[banTarget.user_id]?.status === "banned" ? "active" : "banned";
    const { error } = await supabase.from("user_status").upsert({
      user_id: banTarget.user_id, status, reason: banReason || null, updated_by: user!.id,
    }, { onConflict: "user_id" });
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    await supabase.from("audit_logs").insert({ actor_user_id: user!.id, action: status === "banned" ? "user_banned" : "user_unbanned", target_type: "profile", target_id: banTarget.user_id, details: { reason: banReason } });
    toast({ title: status === "banned" ? "User banned" : "User reinstated" });
    setBanTarget(null); setBanReason("");
  };

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const metrics = [
    { label: "Total Users", value: totalCount, icon: Users, gradient: "from-sphere-blue/20 to-sphere-blue/5" },
    { label: "Active Users", value: Math.max(totalCount - bannedCount, 0), icon: UserCheck, gradient: "from-sphere-green/20 to-sphere-green/5" },
    { label: "Suspended/Banned", value: bannedCount, icon: UserX, gradient: "from-sphere-pink/20 to-sphere-pink/5" },
    { label: "New This Month", value: newCount, icon: UserPlus, gradient: "from-sphere-yellow/20 to-sphere-yellow/5" },
  ];

  if (checking) return <div className="min-h-screen flex items-center justify-center bg-muted/30"><div className="animate-pulse text-muted-foreground">Loading...</div></div>;

  return (
    <div className="flex min-h-screen bg-muted/30">
      <AdminDashboardSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopBar />
        <main className="flex-1 p-6 space-y-6 overflow-y-auto">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">User Management</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage platform users, roles, and account activity in real time.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {metrics.map((m) => (
              <div key={m.label} className={`bg-gradient-to-br ${m.gradient} backdrop-blur-xl rounded-2xl border border-white/40 p-4 shadow-sm`}>
                <m.icon className="w-5 h-5 text-muted-foreground mb-2" />
                <p className="text-2xl font-display font-bold text-foreground">{m.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{m.label}</p>
              </div>
            ))}
          </div>

          <div className="bg-white/60 backdrop-blur-xl rounded-2xl border border-white/40 p-4 shadow-sm flex flex-wrap items-center gap-3">
            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setPage(0); }} className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-muted/50 border border-border/40 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="Search by name" />
            </div>
            <Filter className="w-4 h-4 text-muted-foreground" />
            <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(0); }} className="px-3 py-1.5 rounded-xl bg-muted/50 border border-border/40 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
              <option value="all">All Roles</option>
              <option value="free_user">Free User</option>
              <option value="creator">Creator</option>
              <option value="startup">Startup</option>
            </select>
            {(roleFilter !== "all" || searchQuery) && (
              <button onClick={() => { setRoleFilter("all"); setSearchQuery(""); setPage(0); }} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"><X className="w-3 h-3" /> Reset</button>
            )}
          </div>

          <div className="bg-white/60 backdrop-blur-xl rounded-2xl border border-white/40 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/30">
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Name</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Role</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Country</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Joined</th>
                    <th className="p-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b border-border/20">
                      {Array.from({ length: 6 }).map((_, j) => <td key={j} className="p-3"><div className="h-4 bg-muted/60 rounded animate-pulse" /></td>)}
                    </tr>
                  )) : users.length === 0 ? (
                    <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No users found.</td></tr>
                  ) : users.map((u) => {
                    const st = statusMap[u.user_id]?.status || "active";
                    return (
                      <tr key={u.id} className="border-b border-border/20 hover:bg-muted/30 transition-colors">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sphere-blue to-sphere-pink flex items-center justify-center text-white text-[10px] font-bold shrink-0">{(u.full_name || "U")[0].toUpperCase()}</div>
                            <span className="font-medium text-foreground truncate max-w-[140px]">{u.full_name || "Unnamed"}</span>
                          </div>
                        </td>
                        <td className="p-3">
                          <select value={u.role} onChange={(e) => handleRoleChange(u.user_id, e.target.value as any)} className="px-2 py-1 rounded-lg text-xs font-medium border border-border/40 bg-white/80 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30">
                            <option value="free_user">Free User</option>
                            <option value="creator">Creator</option>
                            <option value="startup">Startup</option>
                          </select>
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${st === "banned" ? "bg-destructive/15 text-destructive" : st === "suspended" ? "bg-sphere-yellow/30 text-foreground" : "bg-sphere-green/20 text-foreground"}`}>{st}</span>
                        </td>
                        <td className="p-3 text-muted-foreground text-xs">{u.country || "—"}</td>
                        <td className="p-3 text-muted-foreground text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
                        <td className="p-3">
                          <div className="flex items-center justify-end gap-1">
                            <button onClick={() => { setSelectedUser(u); setShowViewModal(true); }} className="p-1.5 rounded-lg hover:bg-muted/50" title="View"><Eye className="w-4 h-4 text-muted-foreground" /></button>
                            <button onClick={() => { setBanTarget(u); setBanReason(statusMap[u.user_id]?.reason || ""); }} className="p-1.5 rounded-lg hover:bg-destructive/10" title={st === "banned" ? "Reinstate" : "Ban"}>
                              {st === "banned" ? <ShieldCheck className="w-4 h-4 text-sphere-green" /> : <Ban className="w-4 h-4 text-muted-foreground hover:text-destructive" />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-border/30">
                <p className="text-xs text-muted-foreground">Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, totalCount)} of {totalCount}</p>
                <div className="flex items-center gap-1">
                  <button disabled={page === 0} onClick={() => setPage(page - 1)} className="p-1.5 rounded-lg hover:bg-muted/50 disabled:opacity-40"><ChevronLeft className="w-4 h-4" /></button>
                  <span className="px-2 text-xs">{page + 1} / {totalPages}</span>
                  <button disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)} className="p-1.5 rounded-lg hover:bg-muted/50 disabled:opacity-40"><ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      <Dialog open={showViewModal} onOpenChange={setShowViewModal}>
        <DialogContent className="rounded-2xl">
          <DialogHeader><DialogTitle>User Profile</DialogTitle><DialogDescription>Detailed user information</DialogDescription></DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sphere-blue to-sphere-pink flex items-center justify-center text-white font-bold text-lg">{(selectedUser.full_name || "U")[0].toUpperCase()}</div>
                <div><p className="font-semibold text-foreground">{selectedUser.full_name || "Unnamed"}</p><p className="text-xs text-muted-foreground">{selectedUser.role}</p></div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground text-xs">User ID</span><p className="font-mono text-xs truncate">{selectedUser.user_id}</p></div>
                <div><span className="text-muted-foreground text-xs">Country</span><p>{selectedUser.country || "—"}</p></div>
                <div><span className="text-muted-foreground text-xs">Joined</span><p>{new Date(selectedUser.created_at).toLocaleDateString()}</p></div>
                <div><span className="text-muted-foreground text-xs">Onboarding</span><p>{selectedUser.onboarding_completed ? "Completed" : "Pending"}</p></div>
                <div><span className="text-muted-foreground text-xs">Status</span><p>{statusMap[selectedUser.user_id]?.status || "active"}</p></div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!banTarget} onOpenChange={(o) => !o && setBanTarget(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>{statusMap[banTarget?.user_id || ""]?.status === "banned" ? "Reinstate user?" : "Ban this user?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {statusMap[banTarget?.user_id || ""]?.status === "banned"
                ? "The user will regain access immediately."
                : "The user will be marked as banned. Provide a reason for the audit log."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {statusMap[banTarget?.user_id || ""]?.status !== "banned" && (
            <textarea value={banReason} onChange={(e) => setBanReason(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-border/40 text-sm" placeholder="Reason (optional)" rows={3} />
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleBan} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Confirm</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminUserManagement;
