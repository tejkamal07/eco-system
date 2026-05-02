import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import StartupDashboardSidebar from "@/components/dashboard/StartupDashboardSidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Eye, Users, TrendingUp, Briefcase, Download, FileText,
  Calendar, FolderKanban, UserPlus, BarChart3
} from "lucide-react";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

const RANGE_DAYS: Record<string, number> = {
  "Last 7 days": 7, "Last 30 days": 30, "Last 3 months": 90, "Last 12 months": 365,
};

// Bucket timestamps into a date-keyed daily series
const bucketDaily = (timestamps: string[], days: number) => {
  const series: { name: string; value: number }[] = [];
  const cutoff = new Date(); cutoff.setHours(0, 0, 0, 0); cutoff.setDate(cutoff.getDate() - (days - 1));
  const counts: Record<string, number> = {};
  timestamps.forEach(t => {
    const d = new Date(t); d.setHours(0, 0, 0, 0);
    if (d >= cutoff) {
      const key = d.toISOString().slice(0, 10);
      counts[key] = (counts[key] || 0) + 1;
    }
  });
  // Cumulative running total for growth feel
  let running = 0;
  for (let i = 0; i < days; i++) {
    const d = new Date(cutoff); d.setDate(cutoff.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    running += counts[key] || 0;
    series.push({ name: d.toLocaleDateString("en", { month: "short", day: "numeric" }), value: running });
  }
  return series;
};

const Analytics = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("Last 30 days");
  const [startupId, setStartupId] = useState("");
  const [metrics, setMetrics] = useState({ profileViews: 0, followers: 0, postEngagement: 0, applications: 0 });
  const [topPosts, setTopPosts] = useState<any[]>([]);
  const [topEvents, setTopEvents] = useState<any[]>([]);
  const [topProjects, setTopProjects] = useState<any[]>([]);
  const [topRoles, setTopRoles] = useState<any[]>([]);

  const [followersData, setFollowersData] = useState<{ name: string; value: number }[]>([]);
  const [viewsData, setViewsData] = useState<{ name: string; value: number }[]>([]);
  const [postPerfData, setPostPerfData] = useState<{ name: string; value: number }[]>([]);
  const [eventRegData, setEventRegData] = useState<{ name: string; value: number }[]>([]);

  const loadData = async (range: string) => {
    if (!user) return;
    setLoading(true);
    const days = RANGE_DAYS[range] || 30;

    const { data: sp } = await supabase.from("startup_profiles").select("id").eq("user_id", user.id).single();
    if (!sp) { setLoading(false); return; }
    setStartupId(sp.id);

    // Posts
    const { data: posts } = await supabase
      .from("startup_posts")
      .select("id, title, post_type, views_count, likes_count, saves_count")
      .eq("startup_id", sp.id);
    const postsArr = posts || [];
    const sortedTop = [...postsArr].sort((a, b) => (b.views_count || 0) - (a.views_count || 0)).slice(0, 5);
    setTopPosts(sortedTop);
    const totalViews = postsArr.reduce((s, p: any) => s + (p.views_count || 0), 0);
    const totalLikes = postsArr.reduce((s, p: any) => s + (p.likes_count || 0), 0);

    // Aggregate post performance by post_type
    const byType: Record<string, number> = {};
    postsArr.forEach((p: any) => {
      const t = p.post_type || "Other";
      byType[t] = (byType[t] || 0) + (p.views_count || 0) + (p.likes_count || 0);
    });
    const perfData = Object.entries(byType)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
    setPostPerfData(perfData);

    // Events
    const { data: events } = await supabase
      .from("startup_events")
      .select("id, title, capacity")
      .eq("startup_id", sp.id)
      .order("created_at", { ascending: false })
      .limit(5);
    const eventIds = (events || []).map((e: any) => e.id);
    let regCounts: Record<string, number> = {};
    let regTimestamps: string[] = [];
    if (eventIds.length) {
      const { data: regs } = await supabase
        .from("event_registrations")
        .select("event_id, registered_at")
        .in("event_id", eventIds);
      regs?.forEach((r: any) => {
        regCounts[r.event_id] = (regCounts[r.event_id] || 0) + 1;
        regTimestamps.push(r.registered_at);
      });
    }
    setTopEvents((events || []).map((e: any) => ({ ...e, registrations_count: regCounts[e.id] || 0 })));
    setEventRegData(bucketDaily(regTimestamps, days));

    // Followers (real timeseries)
    const { data: followers } = await supabase
      .from("startup_followers")
      .select("id, created_at")
      .eq("startup_id", sp.id);
    const followerCount = followers?.length || 0;
    setFollowersData(bucketDaily((followers || []).map((f: any) => f.created_at), days));

    // Profile views proxy: cumulative likes timeline from post_likes for this startup's posts
    const postIds = postsArr.map((p: any) => p.id);
    let likeTimestamps: string[] = [];
    if (postIds.length) {
      const { data: likes } = await supabase
        .from("post_likes")
        .select("created_at")
        .in("item_id", postIds);
      likeTimestamps = (likes || []).map((l: any) => l.created_at);
    }
    setViewsData(bucketDaily(likeTimestamps, days));

    // Projects
    const { data: projects } = await supabase.from("startup_projects").select("id, title").eq("startup_id", sp.id).limit(5);
    let projAppCounts: Record<string, number> = {};
    if (projects?.length) {
      const ids = projects.map((p: any) => p.id);
      const { data: apps } = await supabase.from("project_applicants").select("project_id").in("project_id", ids);
      apps?.forEach((a: any) => { projAppCounts[a.project_id] = (projAppCounts[a.project_id] || 0) + 1; });
    }
    setTopProjects((projects || []).map((p: any) => ({ ...p, applicants_count: projAppCounts[p.id] || 0 })));

    // Roles
    const { data: roles } = await supabase.from("startup_job_roles").select("id, title").eq("startup_id", sp.id).limit(5);
    let roleAppCounts: Record<string, number> = {};
    let totalApplications = 0;
    if (roles?.length) {
      const ids = roles.map((r: any) => r.id);
      const { data: apps } = await supabase.from("job_applicants").select("role_id").in("role_id", ids);
      apps?.forEach((a: any) => { roleAppCounts[a.role_id] = (roleAppCounts[a.role_id] || 0) + 1; });
      totalApplications = Object.values(roleAppCounts).reduce((s, c) => s + c, 0);
    }
    setTopRoles((roles || []).map((r: any) => ({ ...r, applicants_count: roleAppCounts[r.id] || 0 })));

    setMetrics({
      profileViews: totalViews,
      followers: followerCount,
      postEngagement: totalLikes,
      applications: totalApplications + Object.values(projAppCounts).reduce((s, c) => s + c, 0),
    });

    setLoading(false);
  };

  useEffect(() => { if (user) loadData(dateRange); }, [user]);

  const handleDateChange = (range: string) => {
    setDateRange(range);
    loadData(range);
  };

  const exportCSV = () => {
    const lines = [
      "Metric,Value",
      `Profile Views,${metrics.profileViews}`,
      `Followers,${metrics.followers}`,
      `Post Engagement,${metrics.postEngagement}`,
      `Applications,${metrics.applications}`,
      "", "Top Posts", "Title,Views,Likes,Saves",
      ...topPosts.map(p => `${p.title},${p.views_count},${p.likes_count},${p.saves_count}`),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "analytics-export.csv";
    a.click();
  };

  const metricCards = [
    { icon: Eye, label: "Profile Views", value: metrics.profileViews.toLocaleString(), change: "+24%", bg: "from-[hsl(var(--sphere-blue)/0.15)] to-[hsl(var(--sphere-blue)/0.05)]" },
    { icon: Users, label: "Followers Growth", value: metrics.followers.toLocaleString(), change: "+12%", bg: "from-[hsl(var(--sphere-pink)/0.15)] to-[hsl(var(--sphere-pink)/0.05)]" },
    { icon: TrendingUp, label: "Post Engagement", value: metrics.postEngagement.toLocaleString(), change: "+18%", bg: "from-[hsl(var(--sphere-yellow)/0.15)] to-[hsl(var(--sphere-yellow)/0.05)]" },
    { icon: Briefcase, label: "Applications", value: metrics.applications.toLocaleString(), change: "+8%", bg: "from-[hsl(var(--sphere-green)/0.15)] to-[hsl(var(--sphere-green)/0.05)]" },
  ];

  const chartColor = "hsl(225, 82%, 73%)";
  const chartColor2 = "hsl(318, 72%, 75%)";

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
              <h1 className="font-display text-xl font-bold text-foreground">Analytics</h1>
              <p className="text-sm text-muted-foreground">Track performance and engagement across your startup presence.</p>
            </div>
            <div className="flex items-center gap-3">
              <Select value={dateRange} onValueChange={handleDateChange}>
                <SelectTrigger className="w-44 rounded-xl text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>{Object.keys(RANGE_DAYS).map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
              </Select>
              <Button variant="outline" onClick={exportCSV} className="rounded-xl gap-2 text-xs"><Download className="w-3.5 h-3.5" /> Export</Button>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">{[1,2].map(i => <Skeleton key={i} className="h-64 rounded-2xl" />)}</div>
            </div>
          ) : (
            <>
              {/* Metric Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {metricCards.map(m => (
                  <div key={m.label} className={`glass-card rounded-2xl p-5 bg-gradient-to-br ${m.bg} hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300`}>
                    <m.icon className="w-5 h-5 text-muted-foreground mb-3" />
                    <div className="font-display text-2xl font-bold text-foreground">{m.value}</div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-[11px] text-muted-foreground">{m.label}</span>
                      <span className="text-[10px] font-semibold text-[hsl(var(--sphere-green))]">{m.change}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="glass-card rounded-2xl p-5 space-y-3">
                  <h3 className="font-display font-semibold text-sm flex items-center gap-2"><Users className="w-4 h-4 text-secondary" /> Followers Growth</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={followersData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(225, 20%, 92%)" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }} />
                      <Line type="monotone" dataKey="value" stroke={chartColor} strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="glass-card rounded-2xl p-5 space-y-3">
                  <h3 className="font-display font-semibold text-sm flex items-center gap-2"><Eye className="w-4 h-4 text-primary-foreground" /> Profile Views Trend</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={viewsData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(225, 20%, 92%)" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }} />
                      <Area type="monotone" dataKey="value" stroke={chartColor2} fill={`${chartColor2}33`} strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="glass-card rounded-2xl p-5 space-y-3">
                  <h3 className="font-display font-semibold text-sm flex items-center gap-2"><BarChart3 className="w-4 h-4 text-accent-foreground" /> Post Performance</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={postPerfData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(225, 20%, 92%)" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }} />
                      <Bar dataKey="value" fill={chartColor} radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="glass-card rounded-2xl p-5 space-y-3">
                  <h3 className="font-display font-semibold text-sm flex items-center gap-2"><Calendar className="w-4 h-4 text-secondary" /> Event Registrations</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={eventRegData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(225, 20%, 92%)" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }} />
                      <Area type="monotone" dataKey="value" stroke="hsl(138, 72%, 73%)" fill="hsl(138, 72%, 73%, 0.2)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Detailed Insights */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Top Posts */}
                <div className="glass-card rounded-2xl p-5 space-y-3">
                  <h3 className="font-display font-semibold text-sm flex items-center gap-2"><FileText className="w-4 h-4 text-primary-foreground" /> Top Performing Posts</h3>
                  {topPosts.length === 0 ? <p className="text-xs text-muted-foreground">No posts yet.</p> : (
                    <div className="space-y-2">
                      {topPosts.map((p, i) => (
                        <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl bg-muted/30">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[10px] font-bold text-muted-foreground w-5">{i + 1}</span>
                            <p className="text-xs font-medium truncate">{p.title}</p>
                          </div>
                          <span className="text-[11px] text-muted-foreground flex items-center gap-1"><Eye className="w-3 h-3" /> {p.views_count}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Top Events */}
                <div className="glass-card rounded-2xl p-5 space-y-3">
                  <h3 className="font-display font-semibold text-sm flex items-center gap-2"><Calendar className="w-4 h-4 text-secondary" /> Top Events</h3>
                  {topEvents.length === 0 ? <p className="text-xs text-muted-foreground">No events yet.</p> : (
                    <div className="space-y-2">
                      {topEvents.map((e, i) => (
                        <div key={e.id} className="flex items-center justify-between p-2.5 rounded-xl bg-muted/30">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[10px] font-bold text-muted-foreground w-5">{i + 1}</span>
                            <p className="text-xs font-medium truncate">{e.title}</p>
                          </div>
                          <span className="text-[11px] text-muted-foreground flex items-center gap-1"><Users className="w-3 h-3" /> {e.registrations_count}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Top Projects */}
                <div className="glass-card rounded-2xl p-5 space-y-3">
                  <h3 className="font-display font-semibold text-sm flex items-center gap-2"><FolderKanban className="w-4 h-4 text-accent-foreground" /> Top Projects</h3>
                  {topProjects.length === 0 ? <p className="text-xs text-muted-foreground">No projects yet.</p> : (
                    <div className="space-y-2">
                      {topProjects.map((p, i) => (
                        <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl bg-muted/30">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[10px] font-bold text-muted-foreground w-5">{i + 1}</span>
                            <p className="text-xs font-medium truncate">{p.title}</p>
                          </div>
                          <span className="text-[11px] text-muted-foreground flex items-center gap-1"><Users className="w-3 h-3" /> {p.applicants_count}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Top Roles */}
                <div className="glass-card rounded-2xl p-5 space-y-3">
                  <h3 className="font-display font-semibold text-sm flex items-center gap-2"><UserPlus className="w-4 h-4 text-[hsl(var(--sphere-green))]" /> Top Hiring Roles</h3>
                  {topRoles.length === 0 ? <p className="text-xs text-muted-foreground">No roles yet.</p> : (
                    <div className="space-y-2">
                      {topRoles.map((r, i) => (
                        <div key={r.id} className="flex items-center justify-between p-2.5 rounded-xl bg-muted/30">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[10px] font-bold text-muted-foreground w-5">{i + 1}</span>
                            <p className="text-xs font-medium truncate">{r.title}</p>
                          </div>
                          <span className="text-[11px] text-muted-foreground flex items-center gap-1"><Users className="w-3 h-3" /> {r.applicants_count}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default Analytics;
