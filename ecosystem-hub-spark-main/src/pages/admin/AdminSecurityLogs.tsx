import { useState, useMemo, useEffect } from "react";
import { ShieldCheck, AlertTriangle, UserCheck, Activity, Search, Download, Eye, Filter } from "lucide-react";
import AdminDashboardSidebar from "@/components/dashboard/AdminDashboardSidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { useAdminGuard } from "@/hooks/useAdminGuard";
import { useRealtimeTable, useRealtimeCount } from "@/hooks/useRealtimeTable";
import { supabase } from "@/integrations/supabase/client";

const glassCard = "rounded-[20px] bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg";

interface CombinedLog {
  id: string;
  source: "security" | "audit";
  email: string;
  role: string;
  action: string;
  ip: string;
  device: string;
  location: string;
  status: string;
  risk: string;
  time: string;
  description: string;
  raw: any;
}

const statusBadge = (s: string) => {
  const map: Record<string, string> = { success: "bg-emerald-100 text-emerald-700", failed: "bg-red-100 text-red-700", flagged: "bg-amber-100 text-amber-700" };
  return <Badge className={`${map[s] || "bg-muted text-muted-foreground"} rounded-full text-[11px] font-medium border-0`}>{s}</Badge>;
};
const riskBadge = (r: string) => {
  const map: Record<string, string> = { low: "bg-emerald-50 text-emerald-600 border-emerald-200", medium: "bg-amber-50 text-amber-600 border-amber-200", high: "bg-red-50 text-red-600 border-red-200 shadow-[0_0_8px_rgba(239,68,68,0.2)]" };
  return <Badge variant="outline" className={`${map[r] || ""} rounded-full text-[11px] font-medium`}>{r} risk</Badge>;
};

const AdminSecurityLogs = () => {
  const { isAdmin, checking } = useAdminGuard();
  const [logType, setLogType] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLog, setSelectedLog] = useState<CombinedLog | null>(null);

  const { rows: securityRows } = useRealtimeTable<any>({ table: "security_events", orderBy: { column: "created_at" }, limit: 200, enabled: isAdmin });
  const { rows: auditRows } = useRealtimeTable<any>({ table: "audit_logs", orderBy: { column: "created_at" }, limit: 200, enabled: isAdmin });
  const { count: totalSecurity } = useRealtimeCount("security_events", undefined, isAdmin);
  const { count: failedSecurity } = useRealtimeCount("security_events", q => q.eq("event_type", "login_failed"), isAdmin);
  const { count: highRiskCount } = useRealtimeCount("security_events", q => q.eq("risk_level", "high"), isAdmin);
  const { count: adminActions } = useRealtimeCount("audit_logs", undefined, isAdmin);

  // Resolve user emails
  const [emailMap, setEmailMap] = useState<Map<string, { name: string; role: string }>>(new Map());
  useEffect(() => {
    const ids = [...new Set([
      ...securityRows.map(r => r.user_id).filter(Boolean),
      ...auditRows.map(r => r.actor_user_id).filter(Boolean),
    ])];
    if (ids.length === 0) return;
    (async () => {
      const { data } = await supabase.from("profiles").select("user_id, full_name, role").in("user_id", ids);
      const m = new Map<string, { name: string; role: string }>();
      for (const p of data || []) m.set(p.user_id, { name: p.full_name || "Unknown", role: p.role || "user" });
      setEmailMap(m);
    })();
  }, [securityRows, auditRows]);

  const combinedLogs: CombinedLog[] = useMemo(() => {
    const logs: CombinedLog[] = [];
    for (const r of securityRows) {
      const u = emailMap.get(r.user_id);
      const isFailed = (r.event_type || "").includes("failed");
      logs.push({
        id: `sec-${r.id}`, source: "security",
        email: u?.name || r.user_id?.slice(0, 8) || "anonymous",
        role: u?.role || "—",
        action: r.event_type || "event",
        ip: r.ip_address || "—",
        device: r.user_agent?.slice(0, 40) || "—",
        location: r.country || "—",
        status: isFailed ? "failed" : "success",
        risk: r.risk_level || "low",
        time: new Date(r.created_at).toLocaleString(),
        description: JSON.stringify(r.details || {}),
        raw: r,
      });
    }
    for (const r of auditRows) {
      const u = emailMap.get(r.actor_user_id);
      logs.push({
        id: `aud-${r.id}`, source: "audit",
        email: u?.name || r.actor_user_id?.slice(0, 8) || "system",
        role: u?.role || "admin",
        action: r.action,
        ip: "—", device: "—", location: "—",
        status: "success", risk: "medium",
        time: new Date(r.created_at).toLocaleString(),
        description: `${r.target_type || ""}${r.target_id ? " • " + r.target_id.slice(0, 8) : ""} — ${JSON.stringify(r.details || {})}`,
        raw: r,
      });
    }
    return logs.sort((a, b) => new Date(b.raw.created_at).getTime() - new Date(a.raw.created_at).getTime());
  }, [securityRows, auditRows, emailMap]);

  const filtered = combinedLogs.filter(l => {
    if (logType === "login" && !l.action.toLowerCase().includes("login") && !l.action.toLowerCase().includes("signup")) return false;
    if (logType === "role" && !l.action.toLowerCase().includes("role")) return false;
    if (logType === "data" && l.source !== "audit") return false;
    if (statusFilter !== "all" && l.status !== statusFilter) return false;
    if (searchQuery && !l.email.toLowerCase().includes(searchQuery.toLowerCase()) && !l.ip.includes(searchQuery)) return false;
    return true;
  });

  const suspiciousLogs = combinedLogs.filter(l => l.risk === "high").slice(0, 5);

  const exportCsv = () => {
    const headers = ["id", "source", "user", "role", "action", "ip", "location", "status", "risk", "time"];
    const rows = filtered.map(l => [l.id, l.source, l.email, l.role, l.action, l.ip, l.location, l.status, l.risk, l.time]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = `security-logs-${Date.now()}.csv`; a.click(); URL.revokeObjectURL(url);
    toast.success("Logs exported as CSV");
  };

  const metrics = [
    { label: "Total Security Events", value: totalSecurity, icon: UserCheck, color: "from-[#B6C6F5] to-[#93A8F0]" },
    { label: "Failed Logins", value: failedSecurity, icon: AlertTriangle, color: "from-[#F5B6E5] to-[#E893D0]" },
    { label: "High-Risk Events", value: highRiskCount, icon: ShieldCheck, color: "from-[#F5E5B6] to-[#E8D093]" },
    { label: "Admin Actions", value: adminActions, icon: Activity, color: "from-[#B6F5C6] to-[#93E8A8]" },
  ];

  if (checking || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center bg-muted/30"><div className="animate-pulse text-muted-foreground">Loading…</div></div>;
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
      <AdminDashboardSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopBar />
        <main className="flex-1 p-4 md:p-6 space-y-6 overflow-y-auto">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Security Logs</h1>
            <p className="text-sm text-muted-foreground mt-1">Monitor access activity and admin actions in real-time.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {metrics.map(m => (
              <div key={m.label} className={`${glassCard} p-5`}>
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${m.color} flex items-center justify-center shadow-md`}>
                    <m.icon className="w-5 h-5 text-white" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-foreground">{m.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{m.label}</p>
              </div>
            ))}
          </div>

          {suspiciousLogs.length > 0 && (
            <div className={`${glassCard} p-5 border-l-4 border-red-400`}>
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <h3 className="text-sm font-semibold text-foreground">Suspicious Activity Detected</h3>
                <Badge className="bg-red-100 text-red-700 border-0 rounded-full text-[11px]">{suspiciousLogs.length} alerts</Badge>
              </div>
              <div className="space-y-2">
                {suspiciousLogs.map(l => (
                  <div key={l.id} className="flex items-center justify-between bg-red-50/50 rounded-xl p-3">
                    <div>
                      <p className="text-sm font-medium text-foreground">{l.email} — {l.action}</p>
                      <p className="text-xs text-muted-foreground">IP: {l.ip} · {l.location} · {l.time}</p>
                    </div>
                    <Button size="sm" variant="outline" className="rounded-xl text-xs" onClick={() => setSelectedLog(l)}>
                      <Eye className="w-3.5 h-3.5 mr-1" /> View
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className={`${glassCard} p-5`}>
            <div className="flex items-center gap-2 mb-4"><Filter className="w-4 h-4 text-muted-foreground" />
              <h3 className="text-sm font-semibold text-foreground">Filters</h3></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <Select value={logType} onValueChange={setLogType}>
                <SelectTrigger className="rounded-xl bg-white/70"><SelectValue placeholder="Log Type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="login">Login Activity</SelectItem>
                  <SelectItem value="role">Permission Changes</SelectItem>
                  <SelectItem value="data">Admin Actions</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="rounded-xl bg-white/70"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="success">Success</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search by user or IP" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-9 rounded-xl bg-white/70" />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="rounded-xl flex-1" onClick={() => { setLogType("all"); setStatusFilter("all"); setSearchQuery(""); }}>Reset</Button>
                <Button variant="outline" className="rounded-xl" onClick={exportCsv}><Download className="w-4 h-4" /></Button>
              </div>
            </div>
          </div>

          <div className={`${glassCard} overflow-hidden`}>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="text-xs font-semibold">Source</TableHead>
                    <TableHead className="text-xs font-semibold">User</TableHead>
                    <TableHead className="text-xs font-semibold">Action</TableHead>
                    <TableHead className="text-xs font-semibold">IP</TableHead>
                    <TableHead className="text-xs font-semibold">Location</TableHead>
                    <TableHead className="text-xs font-semibold">Status</TableHead>
                    <TableHead className="text-xs font-semibold">Risk</TableHead>
                    <TableHead className="text-xs font-semibold">Timestamp</TableHead>
                    <TableHead className="text-xs font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow><TableCell colSpan={9} className="text-center text-muted-foreground py-12 text-xs">No logs match your filters yet.</TableCell></TableRow>
                  ) : filtered.slice(0, 100).map(l => (
                    <TableRow key={l.id} className="hover:bg-muted/20 transition-colors">
                      <TableCell><Badge variant="outline" className="text-[10px]">{l.source}</Badge></TableCell>
                      <TableCell className="text-xs font-medium">{l.email}</TableCell>
                      <TableCell className="text-xs">{l.action}</TableCell>
                      <TableCell className="text-xs font-mono">{l.ip}</TableCell>
                      <TableCell className="text-xs">{l.location}</TableCell>
                      <TableCell>{statusBadge(l.status)}</TableCell>
                      <TableCell>{riskBadge(l.risk)}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{l.time}</TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost" className="rounded-xl text-xs h-7" onClick={() => setSelectedLog(l)}>
                          <Eye className="w-3.5 h-3.5 mr-1" /> Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
            <DialogContent className="rounded-[20px] bg-white/95 backdrop-blur-xl border-white/40 max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-lg font-display">Log Details</DialogTitle>
              </DialogHeader>
              {selectedLog && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#B6C6F5] to-[#F5B6E5] flex items-center justify-center text-white font-bold text-lg">
                      {selectedLog.email[0]?.toUpperCase() || "?"}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{selectedLog.email}</p>
                      <p className="text-xs text-muted-foreground">{selectedLog.role}</p>
                    </div>
                    <div className="ml-auto">{riskBadge(selectedLog.risk)}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[["Action", selectedLog.action], ["Status", selectedLog.status], ["IP Address", selectedLog.ip], ["Device", selectedLog.device], ["Location", selectedLog.location], ["Timestamp", selectedLog.time]].map(([k, v]) => (
                      <div key={k} className="bg-muted/30 rounded-xl p-3">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{k}</p>
                        <p className="text-sm font-medium text-foreground mt-0.5 break-all">{v}</p>
                      </div>
                    ))}
                  </div>
                  <div className="bg-muted/30 rounded-xl p-3">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Details</p>
                    <pre className="text-xs text-foreground mt-0.5 whitespace-pre-wrap break-all">{selectedLog.description}</pre>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  );
};

export default AdminSecurityLogs;
