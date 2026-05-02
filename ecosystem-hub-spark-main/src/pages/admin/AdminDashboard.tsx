import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users, Building2, Palette, FileText, CalendarCheck, FolderKanban,
  Briefcase, CreditCard, AlertTriangle, ShieldCheck, Activity,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import AdminDashboardSidebar from "@/components/dashboard/AdminDashboardSidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { useAdminGuard } from "@/hooks/useAdminGuard";
import { useRealtimeCount } from "@/hooks/useRealtimeTable";

const card = "bg-white/60 backdrop-blur-xl rounded-2xl border border-white/40 p-5 shadow-sm";

function bucketByDay(rows: { created_at: string }[], days = 7) {
  const buckets: Record<string, number> = {};
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    buckets[key] = 0;
  }
  rows.forEach((r) => {
    const key = new Date(r.created_at).toISOString().slice(0, 10);
    if (key in buckets) buckets[key]++;
  });
  return Object.entries(buckets).map(([k, v]) => ({
    day: new Date(k).toLocaleDateString("en", { weekday: "short" }),
    value: v,
  }));
}

function bucketByMonth(rows: { created_at: string }[], months = 6) {
  const buckets: Record<string, number> = {};
  const today = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    buckets[key] = 0;
  }
  rows.forEach((r) => {
    const d = new Date(r.created_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    if (key in buckets) buckets[key]++;
  });
  return Object.entries(buckets).map(([k, v]) => ({
    month: new Date(k + "-01").toLocaleDateString("en", { month: "short" }),
    value: v,
  }));
}

const AdminDashboard = () => {
  const { isAdmin, checking } = useAdminGuard();
  const navigate = useNavigate();

  const users = useRealtimeCount("profiles");
  const startups = useRealtimeCount("startup_profiles");
  const creators = useRealtimeCount("creator_profiles");
  const posts = useRealtimeCount("startup_posts");
  const events = useRealtimeCount("startup_events");
  const projects = useRealtimeCount("startup_projects");
  const jobs = useRealtimeCount("startup_job_roles");
  const subs = useRealtimeCount("user_subscriptions", (q) => q.eq("status", "active"));
  const reports = useRealtimeCount("content_reports", (q) => q.eq("status", "pending"));
  const pendingSubs = useRealtimeCount("subscription_requests", (q) => q.eq("status", "pending"));

  const [userGrowth, setUserGrowth] = useState<any[]>([]);
  const [contentTrend, setContentTrend] = useState<any[]>([]);
  const [revenueTrend, setRevenueTrend] = useState<any[]>([]);
  const [engagement, setEngagement] = useState<any[]>([]);
  const [activity, setActivity] = useState<any[]>([]);
  const [distribution, setDistribution] = useState<{ label: string; pct: number }[]>([]);

  const loadCharts = async () => {
    const [profilesRes, postsRes, contentRes, subsRes, followersRes, applicantsRes, startupsRes] = await Promise.all([
      supabase.from("profiles").select("created_at").order("created_at", { ascending: false }).limit(2000),
      supabase.from("startup_posts").select("created_at").order("created_at", { ascending: false }).limit(500),
      supabase.from("creator_content").select("created_at").order("created_at", { ascending: false }).limit(500),
      supabase.from("user_subscriptions").select("created_at, plan_id, plans:subscription_plans(price)").order("created_at", { ascending: false }).limit(500),
      supabase.from("startup_followers").select("created_at").order("created_at", { ascending: false }).limit(2000),
      supabase.from("job_applicants").select("applied_at").order("applied_at", { ascending: false }).limit(2000),
      supabase.from("startup_profiles").select("industry").limit(500),
    ]);

    setUserGrowth(bucketByMonth(profilesRes.data || []).map((d) => ({ month: d.month, users: d.value })));
    setContentTrend(bucketByDay([...(postsRes.data || []), ...(contentRes.data || [])]).map((d) => ({ day: d.day, posts: d.value })));

    // revenue per month
    const revBuckets: Record<string, number> = {};
    const today = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      revBuckets[`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`] = 0;
    }
    (subsRes.data || []).forEach((s: any) => {
      const d = new Date(s.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (key in revBuckets) revBuckets[key] += Number(s.plans?.price || 0);
    });
    setRevenueTrend(Object.entries(revBuckets).map(([k, v]) => ({
      month: new Date(k + "-01").toLocaleDateString("en", { month: "short" }), revenue: v,
    })));

    const followsByMonth = bucketByMonth((followersRes.data || []) as any);
    const appsByMonth = bucketByMonth((applicantsRes.data || []).map((r: any) => ({ created_at: r.applied_at })));
    setEngagement(followsByMonth.map((f, i) => ({
      month: f.month,
      follows: f.value,
      applications: appsByMonth[i]?.value || 0,
    })));

    // industry distribution
    const counts: Record<string, number> = {};
    (startupsRes.data || []).forEach((r: any) => {
      const k = r.industry || "Other";
      counts[k] = (counts[k] || 0) + 1;
    });
    const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
    setDistribution(
      Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([label, n]) => ({ label, pct: Math.round((n / total) * 100) }))
    );

    // recent activity feed: combine recent profiles + posts + content + subs
    const recent: { text: string; time: string; ts: number }[] = [];
    (profilesRes.data || []).slice(0, 3).forEach((p: any) => recent.push({
      text: "New user signed up", time: timeAgo(p.created_at), ts: new Date(p.created_at).getTime(),
    }));
    (postsRes.data || []).slice(0, 3).forEach((p: any) => recent.push({
      text: "New startup post published", time: timeAgo(p.created_at), ts: new Date(p.created_at).getTime(),
    }));
    (contentRes.data || []).slice(0, 3).forEach((p: any) => recent.push({
      text: "New creator content published", time: timeAgo(p.created_at), ts: new Date(p.created_at).getTime(),
    }));
    (subsRes.data || []).slice(0, 3).forEach((p: any) => recent.push({
      text: "New subscription started", time: timeAgo(p.created_at), ts: new Date(p.created_at).getTime(),
    }));
    setActivity(recent.sort((a, b) => b.ts - a.ts).slice(0, 8));
  };

  useEffect(() => {
    if (!isAdmin) return;
    loadCharts();
    // realtime invalidation
    const channels = ["profiles", "startup_posts", "creator_content", "user_subscriptions", "startup_followers", "job_applicants", "startup_profiles"]
      .map((t) =>
        supabase.channel(`dash-${t}`).on("postgres_changes", { event: "*", schema: "public", table: t }, () => loadCharts()).subscribe()
      );
    return () => { channels.forEach((c) => supabase.removeChannel(c)); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  if (checking) {
    return <div className="min-h-screen flex items-center justify-center bg-muted/30"><div className="animate-pulse text-muted-foreground">Loading admin panel...</div></div>;
  }

  const topMetrics = [
    { label: "Total Users", value: users.count, icon: Users, gradient: "from-sphere-blue/20 to-sphere-blue/5" },
    { label: "Total Startups", value: startups.count, icon: Building2, gradient: "from-sphere-pink/20 to-sphere-pink/5" },
    { label: "Total Creators", value: creators.count, icon: Palette, gradient: "from-sphere-yellow/20 to-sphere-yellow/5" },
    { label: "Active Subscriptions", value: subs.count, icon: CreditCard, gradient: "from-sphere-green/20 to-sphere-green/5" },
    { label: "Total Posts", value: posts.count, icon: FileText, gradient: "from-sphere-blue/20 to-sphere-pink/5" },
    { label: "Total Events", value: events.count, icon: CalendarCheck, gradient: "from-sphere-pink/20 to-sphere-yellow/5" },
    { label: "Total Projects", value: projects.count, icon: FolderKanban, gradient: "from-sphere-yellow/20 to-sphere-green/5" },
    { label: "Total Job Roles", value: jobs.count, icon: Briefcase, gradient: "from-sphere-green/20 to-sphere-blue/5" },
  ];

  const healthIndicators = [
    { label: "Pending Subscriptions", value: pendingSubs.count, icon: CreditCard, to: "/admin/subscriptions" },
    { label: "Flagged Content", value: reports.count, icon: FileText, to: "/admin/content" },
    { label: "Total Creators", value: creators.count, icon: Palette, to: "/admin/creators" },
    { label: "Total Startups", value: startups.count, icon: Building2, to: "/admin/startups" },
    { label: "Total Users", value: users.count, icon: AlertTriangle, to: "/admin/users" },
    { label: "Security Logs", value: "View", icon: ShieldCheck, to: "/admin/security" },
  ];

  return (
    <div className="flex min-h-screen bg-muted/30">
      <AdminDashboardSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopBar />
        <main className="flex-1 p-6 space-y-6 overflow-y-auto">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Platform Control Center</h1>
            <p className="text-sm text-muted-foreground mt-1">Monitor ecosystem performance and manage all platform entities in real time.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {topMetrics.map((m) => (
              <div key={m.label} className={`bg-gradient-to-br ${m.gradient} backdrop-blur-xl rounded-2xl border border-white/40 p-4 shadow-sm`}>
                <div className="flex items-center justify-between mb-2">
                  <m.icon className="w-5 h-5 text-muted-foreground" />
                  <Activity className="w-3 h-3 text-sphere-green animate-pulse" />
                </div>
                <p className="text-2xl font-display font-bold text-foreground">{m.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{m.label}</p>
              </div>
            ))}
          </div>

          <div>
            <h2 className="text-lg font-display font-semibold text-foreground mb-3">Platform Health</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {healthIndicators.map((h) => (
                <div key={h.label} className="bg-white/60 backdrop-blur-xl rounded-2xl border border-white/40 p-4 shadow-sm text-center">
                  <h.icon className="w-5 h-5 mx-auto text-muted-foreground mb-2" />
                  <p className="text-xl font-bold text-foreground">{h.value}</p>
                  <p className="text-[11px] text-muted-foreground mt-1 leading-tight">{h.label}</p>
                  <button onClick={() => navigate(h.to)} className="mt-2 text-[11px] font-medium text-primary hover:underline">Open</button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className={card}>
              <h3 className="text-sm font-semibold text-foreground mb-3">User Growth Trend (last 6 months)</h3>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={userGrowth}>
                  <defs><linearGradient id="ug" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(225,82%,83%)" stopOpacity={0.4} /><stop offset="100%" stopColor="hsl(225,82%,83%)" stopOpacity={0} /></linearGradient></defs>
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="users" stroke="hsl(225,82%,83%)" fill="url(#ug)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className={card}>
              <h3 className="text-sm font-semibold text-foreground mb-3">Content Publishing (last 7 days)</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={contentTrend}>
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="posts" fill="hsl(318,72%,85%)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className={card}>
              <h3 className="text-sm font-semibold text-foreground mb-3">Subscription Revenue</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={revenueTrend}>
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="revenue" stroke="hsl(138,72%,83%)" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className={card}>
              <h3 className="text-sm font-semibold text-foreground mb-3">Engagement Activity</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={engagement}>
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="follows" stroke="hsl(318,72%,85%)" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="applications" stroke="hsl(45,80%,85%)" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 space-y-5">
              <div className={card}>
                <h3 className="text-sm font-semibold text-foreground mb-3">Industry Distribution</h3>
                <div className="flex flex-wrap gap-2">
                  {distribution.length === 0 && <p className="text-xs text-muted-foreground">No startup data yet.</p>}
                  {distribution.map((c) => (
                    <span key={c.label} className="px-3 py-1.5 rounded-full bg-muted/60 text-xs font-medium text-foreground border border-border/30">
                      {c.label} <span className="text-muted-foreground ml-1">{c.pct}%</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className={card}>
              <h3 className="text-sm font-semibold text-foreground mb-3">Recent Activity</h3>
              <div className="space-y-3">
                {activity.length === 0 && <p className="text-xs text-muted-foreground">No recent activity.</p>}
                {activity.map((a, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-foreground leading-tight">{a.text}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{a.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  return `${Math.floor(h / 24)} d ago`;
}

export default AdminDashboard;
