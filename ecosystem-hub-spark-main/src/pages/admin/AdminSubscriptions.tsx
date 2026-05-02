import { useState, useEffect, useMemo } from "react";
import AdminDashboardSidebar from "@/components/dashboard/AdminDashboardSidebar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useAdminGuard } from "@/hooks/useAdminGuard";
import { useRealtimeTable } from "@/hooks/useRealtimeTable";
import {
  Search, Bell, ChevronDown, DollarSign, CreditCard, TrendingUp, AlertTriangle,
  Eye, XCircle, RotateCcw, Receipt, Plus, Users, Star,
  Rocket, Crown, ArrowUpRight, ArrowDownRight, Check, Clock, CheckCircle2, Loader2
} from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts";

const planIcons: Record<string, any> = { free: Users, premium: Star, creator: Crown, startup: Rocket };
const planColors: Record<string, string> = {
  free: "from-[#B6F5C6]/40 to-[#B6F5C6]/10",
  premium: "from-[#B6C6F5]/40 to-[#B6C6F5]/10",
  creator: "from-[#F5B6E5]/40 to-[#F5B6E5]/10",
  startup: "from-[#F5E5B6]/40 to-[#F5E5B6]/10",
};

const statusColor = (s: string) => {
  switch (s) {
    case "active": return "bg-emerald-100 text-emerald-700";
    case "cancelled": return "bg-gray-100 text-gray-600";
    case "failed": return "bg-red-100 text-red-700 animate-pulse";
    case "expired": return "bg-yellow-100 text-yellow-700";
    default: return "bg-muted text-muted-foreground";
  }
};

const AdminSubscriptions = () => {
  const { user } = useAuth();
  const { isAdmin, checking } = useAdminGuard();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Live data
  const { rows: plans } = useRealtimeTable<any>({ table: "subscription_plans", orderBy: { column: "sort_order", ascending: true }, enabled: isAdmin });
  const { rows: subscriptions, refetch: refetchSubs } = useRealtimeTable<any>({ table: "user_subscriptions", orderBy: { column: "created_at" }, limit: 200, enabled: isAdmin });
  const { rows: requests, refetch: refetchReqs } = useRealtimeTable<any>({ table: "subscription_requests", orderBy: { column: "created_at" }, limit: 100, enabled: isAdmin });
  const { rows: coupons, refetch: refetchCoupons } = useRealtimeTable<any>({ table: "discount_coupons", orderBy: { column: "created_at" }, enabled: isAdmin });

  // Resolve user profiles for subscriptions/requests
  const [profiles, setProfiles] = useState<Record<string, any>>({});
  useEffect(() => {
    const ids = [...new Set([...subscriptions.map(s => s.user_id), ...requests.map(r => r.user_id)].filter(Boolean))];
    if (ids.length === 0) return;
    (async () => {
      const { data } = await supabase.from("profiles").select("user_id, full_name, avatar_url, role").in("user_id", ids);
      const m: Record<string, any> = {};
      for (const p of data || []) m[p.user_id] = p;
      setProfiles(m);
    })();
  }, [subscriptions, requests]);

  const planMap = useMemo(() => Object.fromEntries(plans.map(p => [p.id, p])), [plans]);

  const enrichedSubs = useMemo(() => subscriptions.map(s => {
    const p = planMap[s.plan_id] || {};
    const prof = profiles[s.user_id] || {};
    return {
      id: s.id, raw: s,
      user_name: prof.full_name || "Unknown",
      role: prof.role || "—",
      plan_name: p.name || "—",
      cycle: p.billing_cycle || "monthly",
      amount: Number(p.price || 0),
      status: s.status,
      renewal: s.end_date ? new Date(s.end_date).toLocaleDateString() : "—",
    };
  }), [subscriptions, planMap, profiles]);

  const filtered = enrichedSubs.filter(s => {
    const q = search.toLowerCase();
    const matchSearch = !q || s.user_name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.plan_name.toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || s.status === statusFilter;
    return matchSearch && matchStatus;
  });

  // Metrics
  const metrics = useMemo(() => {
    const active = subscriptions.filter(s => s.status === "active");
    const failed = subscriptions.filter(s => s.status === "failed").length;
    const totalRevenue = active.reduce((sum, s) => sum + Number(planMap[s.plan_id]?.price || 0), 0);
    const monthlyRevenue = active.filter(s => (planMap[s.plan_id]?.billing_cycle || "") === "monthly").reduce((sum, s) => sum + Number(planMap[s.plan_id]?.price || 0), 0);
    return { active: active.length, totalRevenue, monthlyRevenue, failed };
  }, [subscriptions, planMap]);

  // Real revenue trend (last 6 months by created_at)
  const revenueData = useMemo(() => {
    const buckets: Record<string, number> = {};
    const months: { key: string; label: string }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      months.push({ key, label: d.toLocaleString("en-US", { month: "short" }) });
      buckets[key] = 0;
    }
    for (const s of subscriptions) {
      const d = new Date(s.created_at);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (key in buckets) buckets[key] += Number(planMap[s.plan_id]?.price || 0);
    }
    return months.map(m => ({ month: m.label, revenue: buckets[m.key] }));
  }, [subscriptions, planMap]);

  // Process requests
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [cancelSubId, setCancelSubId] = useState<string | null>(null);
  const [detailSub, setDetailSub] = useState<any | null>(null);

  const approveRequest = async (req: any) => {
    setProcessingId(req.id);
    const { error: updErr } = await supabase.from("subscription_requests").update({ status: "approved", processed_by: user?.id, processed_at: new Date().toISOString() }).eq("id", req.id);
    if (updErr) { toast.error(updErr.message); setProcessingId(null); return; }
    const { error: insErr } = await supabase.from("user_subscriptions").insert({
      user_id: req.user_id, plan_id: req.plan_id, request_id: req.id,
      status: "active", start_date: new Date().toISOString(),
    });
    setProcessingId(null);
    if (insErr) { toast.error(insErr.message); return; }
    await supabase.from("audit_logs").insert({ actor_user_id: user?.id, action: "approve_subscription_request", target_type: "subscription_request", target_id: req.id });
    toast.success("Request approved");
    refetchReqs(); refetchSubs();
  };

  const rejectRequest = async (id: string) => {
    setProcessingId(id);
    const { error } = await supabase.from("subscription_requests").update({ status: "rejected", processed_by: user?.id, processed_at: new Date().toISOString() }).eq("id", id);
    setProcessingId(null); setRejectId(null);
    if (error) { toast.error(error.message); return; }
    await supabase.from("audit_logs").insert({ actor_user_id: user?.id, action: "reject_subscription_request", target_type: "subscription_request", target_id: id });
    toast.success("Request rejected");
    refetchReqs();
  };

  const cancelSubscription = async () => {
    if (!cancelSubId) return;
    const { error } = await supabase.from("user_subscriptions").update({ status: "cancelled", end_date: new Date().toISOString() }).eq("id", cancelSubId);
    setCancelSubId(null);
    if (error) { toast.error(error.message); return; }
    await supabase.from("audit_logs").insert({ actor_user_id: user?.id, action: "cancel_subscription", target_type: "user_subscription", target_id: cancelSubId });
    toast.success("Subscription cancelled");
    refetchSubs();
  };

  // Coupons
  const [couponModal, setCouponModal] = useState(false);
  const [couponForm, setCouponForm] = useState({ code: "", discount: "", expiry: "", limit: "" });
  const [creatingCoupon, setCreatingCoupon] = useState(false);
  const createCoupon = async () => {
    if (!couponForm.code.trim() || !couponForm.discount) { toast.error("Code and discount required"); return; }
    setCreatingCoupon(true);
    const { error } = await supabase.from("discount_coupons").insert({
      code: couponForm.code.toUpperCase(),
      discount_percent: Number(couponForm.discount),
      expires_at: couponForm.expiry || null,
      usage_limit: couponForm.limit ? Number(couponForm.limit) : null,
      created_by: user?.id,
    });
    setCreatingCoupon(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Coupon created"); setCouponModal(false); setCouponForm({ code: "", discount: "", expiry: "", limit: "" });
    refetchCoupons();
  };
  const deleteCoupon = async (id: string) => {
    const { error } = await supabase.from("discount_coupons").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Coupon deleted"); refetchCoupons();
  };

  const togglePlan = async (id: string, enabled: boolean) => {
    const { error } = await supabase.from("subscription_plans").update({ is_active: enabled }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success(`Plan ${enabled ? "enabled" : "disabled"}`);
  };

  const pendingCount = requests.filter(r => r.status === "pending").length;

  if (checking || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center bg-muted/30"><div className="animate-pulse text-muted-foreground">Loading…</div></div>;
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[#f0f4ff] via-[#fdf0fa] to-[#f0fdf4]">
      <AdminDashboardSidebar />
      <main className="flex-1 overflow-y-auto">
        <header className="sticky top-0 z-30 flex items-center gap-4 px-8 h-16 bg-white/60 backdrop-blur-xl border-b border-white/40">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder='Search by user, plan, subscription ID' className="pl-10 bg-white/50 border-white/40 rounded-xl" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="ml-auto flex items-center gap-3">
            <button className="relative p-2 rounded-xl hover:bg-white/60 transition"><Bell className="w-5 h-5 text-muted-foreground" /></button>
            <button className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-white/60 transition"><div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#B6C6F5] to-[#F5B6E5]" /><span className="text-sm font-medium">Admin</span><ChevronDown className="w-4 h-4" /></button>
          </div>
        </header>

        <div className="px-8 py-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Subscriptions & Payments</h1>
            <p className="text-muted-foreground text-sm mt-1">Manage premium plans, subscriptions, requests, and discount codes — all in real-time.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Revenue (snapshot)", value: `$${metrics.totalRevenue.toFixed(2)}`, icon: DollarSign, grad: "from-[#B6F5C6]/30" },
              { label: "Active Subscriptions", value: metrics.active.toLocaleString(), icon: CreditCard, grad: "from-[#B6C6F5]/30" },
              { label: "Monthly Recurring Revenue", value: `$${metrics.monthlyRevenue.toFixed(2)}`, icon: TrendingUp, grad: "from-[#F5B6E5]/30" },
              { label: "Failed Payments", value: metrics.failed.toString(), icon: AlertTriangle, grad: "from-[#F5E5B6]/30" },
            ].map(m => (
              <div key={m.label} className={`rounded-2xl bg-gradient-to-br ${m.grad} to-white/40 backdrop-blur-md border border-white/40 p-5 shadow-sm`}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-muted-foreground">{m.label}</span>
                  <m.icon className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="text-2xl font-bold text-foreground">{m.value}</div>
              </div>
            ))}
          </div>

          <Tabs defaultValue="requests" className="space-y-4">
            <TabsList className="bg-white/50 backdrop-blur-md border border-white/40 rounded-xl p-1 flex-wrap h-auto">
              <TabsTrigger value="requests" className="rounded-lg text-xs gap-1.5">
                <Clock className="w-3 h-3" />Pending Requests
                {pendingCount > 0 && <Badge className="bg-amber-500 text-white border-0 h-4 min-w-4 px-1 text-[9px]">{pendingCount}</Badge>}
              </TabsTrigger>
              <TabsTrigger value="plans" className="rounded-lg text-xs">Plan Configuration</TabsTrigger>
              <TabsTrigger value="subscriptions" className="rounded-lg text-xs">Subscriptions</TabsTrigger>
              <TabsTrigger value="revenue" className="rounded-lg text-xs">Revenue Trend</TabsTrigger>
              <TabsTrigger value="coupons" className="rounded-lg text-xs">Discount Codes</TabsTrigger>
            </TabsList>

            <TabsContent value="requests">
              <div className="rounded-2xl bg-white/40 backdrop-blur-md border border-white/40 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-foreground">Subscription Upgrade Requests</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Approve or reject pending plan upgrade requests from users.</p>
                  </div>
                </div>
                {requests.length === 0 ? (
                  <div className="text-center py-12">
                    <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No subscription requests yet.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead><tr className="border-b border-border/30 text-muted-foreground">{["User", "Requested Plan", "Price", "Submitted", "Status", "Actions"].map(h => <th key={h} className="text-left py-2 px-3 font-medium">{h}</th>)}</tr></thead>
                      <tbody>
                        {requests.map(r => {
                          const p = planMap[r.plan_id];
                          const prof = profiles[r.user_id];
                          return (
                            <tr key={r.id} className="border-b border-border/20 hover:bg-white/40 transition">
                              <td className="py-3 px-3">
                                <div className="flex items-center gap-2">
                                  {prof?.avatar_url ? <img src={prof.avatar_url} alt="" className="w-7 h-7 rounded-full object-cover" /> : <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#B6C6F5] to-[#F5B6E5]" />}
                                  <span className="font-medium">{prof?.full_name || "Unknown"}</span>
                                </div>
                              </td>
                              <td className="py-3 px-3 font-medium">{p?.name || "—"}</td>
                              <td className="py-3 px-3">{Number(p?.price) === 0 ? "Free" : `$${p?.price}/${p?.billing_cycle}`}</td>
                              <td className="py-3 px-3 text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</td>
                              <td className="py-3 px-3">
                                <Badge className={`border-0 text-[10px] ${r.status === "pending" ? "bg-amber-100 text-amber-700" : r.status === "approved" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>{r.status}</Badge>
                              </td>
                              <td className="py-3 px-3">
                                {r.status === "pending" ? (
                                  <div className="flex gap-1.5">
                                    <Button size="sm" className="h-7 text-[10px] px-2 bg-emerald-500 hover:bg-emerald-600 rounded-lg" disabled={processingId === r.id} onClick={() => approveRequest(r)}>
                                      {processingId === r.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <><Check className="w-3 h-3 mr-1" />Approve</>}
                                    </Button>
                                    <Button size="sm" variant="outline" className="h-7 text-[10px] px-2 rounded-lg text-red-500 hover:text-red-600 border-red-200" disabled={processingId === r.id} onClick={() => setRejectId(r.id)}>
                                      <XCircle className="w-3 h-3 mr-1" />Reject
                                    </Button>
                                  </div>
                                ) : <span className="text-muted-foreground text-[11px]">Processed</span>}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="plans">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {plans.map(p => {
                  const Icon = planIcons[p.slug] || Star;
                  return (
                    <div key={p.id} className={`rounded-2xl bg-gradient-to-br ${planColors[p.slug] || "from-[#B6C6F5]/40 to-[#B6C6F5]/10"} backdrop-blur-md border border-white/40 p-5 shadow-sm`}>
                      <div className="flex items-center justify-between mb-4">
                        <Icon className="w-6 h-6 text-foreground/70" />
                        <Switch checked={!!p.is_active} onCheckedChange={v => togglePlan(p.id, v)} />
                      </div>
                      <h3 className="font-semibold text-foreground">{p.name}</h3>
                      <div className="text-2xl font-bold text-foreground mt-1">{Number(p.price) === 0 ? "Free" : `$${p.price}`}<span className="text-xs font-normal text-muted-foreground">/{p.billing_cycle}</span></div>
                      <ul className="mt-4 space-y-2">
                        {(p.features || []).slice(0, 5).map((f: string) => (
                          <li key={f} className="flex items-start gap-2 text-xs text-muted-foreground"><Check className="w-3 h-3 text-emerald-500 mt-0.5 shrink-0" />{f}</li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="subscriptions">
              <div className="rounded-2xl bg-white/40 backdrop-blur-md border border-white/40 p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-4 flex-wrap">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[160px] rounded-xl bg-white/50 border-white/40 text-xs"><SelectValue placeholder="Status" /></SelectTrigger>
                    <SelectContent><SelectItem value="all">All Status</SelectItem><SelectItem value="active">Active</SelectItem><SelectItem value="cancelled">Cancelled</SelectItem><SelectItem value="failed">Failed</SelectItem><SelectItem value="expired">Expired</SelectItem></SelectContent>
                  </Select>
                </div>
                {filtered.length === 0 ? (
                  <div className="text-center py-12 text-sm text-muted-foreground">No subscriptions found.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead><tr className="border-b border-border/30 text-muted-foreground">{["ID","User","Role","Plan","Cycle","Amount","Status","Renewal","Actions"].map(h => <th key={h} className="text-left py-2 px-3 font-medium">{h}</th>)}</tr></thead>
                      <tbody>
                        {filtered.map(s => (
                          <tr key={s.id} className={`border-b border-border/20 hover:bg-white/40 transition ${s.status === "failed" ? "bg-red-50/30" : ""}`}>
                            <td className="py-3 px-3 font-mono">{s.id.slice(0, 8)}</td>
                            <td className="py-3 px-3 font-medium">{s.user_name}</td>
                            <td className="py-3 px-3 text-muted-foreground">{s.role}</td>
                            <td className="py-3 px-3">{s.plan_name}</td>
                            <td className="py-3 px-3">{s.cycle}</td>
                            <td className="py-3 px-3 font-semibold">${s.amount}</td>
                            <td className="py-3 px-3"><Badge className={`${statusColor(s.status)} border-0 text-[10px]`}>{s.status}</Badge></td>
                            <td className="py-3 px-3">{s.renewal}</td>
                            <td className="py-3 px-3">
                              <div className="flex gap-1 flex-wrap">
                                <Button variant="ghost" size="sm" className="h-7 text-[10px] px-2" onClick={() => setDetailSub(s)}><Eye className="w-3 h-3 mr-1" />Details</Button>
                                {s.status === "active" && <Button variant="ghost" size="sm" className="h-7 text-[10px] px-2 text-red-500" onClick={() => setCancelSubId(s.id)}><XCircle className="w-3 h-3 mr-1" />Cancel</Button>}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="revenue">
              <div className="rounded-2xl bg-white/40 backdrop-blur-md border border-white/40 p-6 shadow-sm">
                <h3 className="font-semibold text-foreground mb-4">Revenue Trend (last 6 months)</h3>
                <ChartContainer config={{ revenue: { label: "Revenue", color: "#B6C6F5" } }} className="h-[300px] w-full">
                  <LineChart data={revenueData}><CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" /><XAxis dataKey="month" /><YAxis /><ChartTooltip content={<ChartTooltipContent />} /><Line type="monotone" dataKey="revenue" stroke="#B6C6F5" strokeWidth={3} dot={{ fill: "#B6C6F5", r: 5 }} /></LineChart>
                </ChartContainer>
              </div>
            </TabsContent>

            <TabsContent value="coupons">
              <div className="rounded-2xl bg-white/40 backdrop-blur-md border border-white/40 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-foreground">Discount Codes</h3>
                  <Button size="sm" className="rounded-xl text-xs" onClick={() => setCouponModal(true)}><Plus className="w-3 h-3 mr-1" />Create Coupon</Button>
                </div>
                {coupons.length === 0 ? (
                  <div className="text-center py-12 text-sm text-muted-foreground">No coupons yet.</div>
                ) : (
                  <table className="w-full text-xs">
                    <thead><tr className="border-b border-border/30 text-muted-foreground">{["Code","Discount","Expiry","Limit","Used","Actions"].map(h => <th key={h} className="text-left py-2 px-3 font-medium">{h}</th>)}</tr></thead>
                    <tbody>
                      {coupons.map(c => (
                        <tr key={c.id} className="border-b border-border/20 hover:bg-white/40 transition">
                          <td className="py-3 px-3 font-mono font-semibold">{c.code}</td>
                          <td className="py-3 px-3"><Badge className="bg-[#F5B6E5]/20 text-[#c060a0] border-0">{c.discount_percent}%</Badge></td>
                          <td className="py-3 px-3">{c.expires_at ? new Date(c.expires_at).toLocaleDateString() : "—"}</td>
                          <td className="py-3 px-3">{c.usage_limit ?? "∞"}</td>
                          <td className="py-3 px-3">{c.used_count}</td>
                          <td className="py-3 px-3"><Button variant="ghost" size="sm" className="h-7 text-[10px]" onClick={() => deleteCoupon(c.id)}>Delete</Button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <Dialog open={!!detailSub} onOpenChange={() => setDetailSub(null)}>
          <DialogContent className="max-w-lg rounded-2xl bg-white/95 backdrop-blur-xl border-white/40">
            <DialogHeader><DialogTitle>Subscription Details</DialogTitle></DialogHeader>
            {detailSub && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div><span className="text-muted-foreground">User</span><p className="font-medium">{detailSub.user_name}</p></div>
                  <div><span className="text-muted-foreground">Role</span><p className="font-medium">{detailSub.role}</p></div>
                  <div><span className="text-muted-foreground">Plan</span><p className="font-medium">{detailSub.plan_name}</p></div>
                  <div><span className="text-muted-foreground">Status</span><Badge className={`${statusColor(detailSub.status)} border-0 text-[10px]`}>{detailSub.status}</Badge></div>
                  <div><span className="text-muted-foreground">Billing</span><p className="font-medium">{detailSub.cycle} · ${detailSub.amount}</p></div>
                  <div><span className="text-muted-foreground">Renewal</span><p className="font-medium">{detailSub.renewal}</p></div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <AlertDialog open={!!cancelSubId} onOpenChange={() => setCancelSubId(null)}>
          <AlertDialogContent className="rounded-2xl bg-white/95 backdrop-blur-xl border-white/40">
            <AlertDialogHeader><AlertDialogTitle>Cancel Subscription?</AlertDialogTitle><AlertDialogDescription>This will immediately stop the subscription. The user will lose premium access at the end of their billing period.</AlertDialogDescription></AlertDialogHeader>
            <AlertDialogFooter><AlertDialogCancel className="rounded-xl">Keep Active</AlertDialogCancel><AlertDialogAction className="rounded-xl bg-red-500 hover:bg-red-600" onClick={cancelSubscription}>Cancel Subscription</AlertDialogAction></AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog open={!!rejectId} onOpenChange={() => setRejectId(null)}>
          <AlertDialogContent className="rounded-2xl bg-white/95 backdrop-blur-xl border-white/40">
            <AlertDialogHeader><AlertDialogTitle>Reject upgrade request?</AlertDialogTitle><AlertDialogDescription>The user will be notified that their upgrade request was not approved.</AlertDialogDescription></AlertDialogHeader>
            <AlertDialogFooter><AlertDialogCancel className="rounded-xl">Keep Pending</AlertDialogCancel><AlertDialogAction className="rounded-xl bg-red-500 hover:bg-red-600" onClick={() => rejectId && rejectRequest(rejectId)}>Reject Request</AlertDialogAction></AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Dialog open={couponModal} onOpenChange={setCouponModal}>
          <DialogContent className="max-w-sm rounded-2xl bg-white/95 backdrop-blur-xl border-white/40">
            <DialogHeader><DialogTitle>Create Discount Code</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <Input placeholder="Coupon code (e.g. SAVE20)" className="rounded-xl bg-white/50" value={couponForm.code} onChange={e => setCouponForm(p => ({ ...p, code: e.target.value }))} />
              <Input placeholder="Discount %" type="number" className="rounded-xl bg-white/50" value={couponForm.discount} onChange={e => setCouponForm(p => ({ ...p, discount: e.target.value }))} />
              <Input placeholder="Expiry date (optional)" type="date" className="rounded-xl bg-white/50" value={couponForm.expiry} onChange={e => setCouponForm(p => ({ ...p, expiry: e.target.value }))} />
              <Input placeholder="Usage limit (optional)" type="number" className="rounded-xl bg-white/50" value={couponForm.limit} onChange={e => setCouponForm(p => ({ ...p, limit: e.target.value }))} />
              <Button className="w-full rounded-xl" disabled={creatingCoupon} onClick={createCoupon}>
                {creatingCoupon ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create Coupon"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
};

export default AdminSubscriptions;
