import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import StartupDashboardSidebar from "@/components/dashboard/StartupDashboardSidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import {
  Users, Eye, Briefcase, CalendarDays, TrendingUp,
  FileText, Calendar, FolderKanban, UserPlus,
  CheckCircle2, ArrowRight, Lightbulb, Sparkles
} from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";

const quickActions = [
  { icon: FileText, title: "Create New Post", desc: "Share updates, announcements, or milestones.", to: "/dashboard/posts", color: "sphere-blue" },
  { icon: Calendar, title: "Create Event", desc: "Host webinars, meetups, or pitch nights.", to: "/dashboard/events", color: "sphere-pink" },
  { icon: FolderKanban, title: "Add Project", desc: "Post collaboration opportunities.", to: "/dashboard/projects", color: "sphere-yellow" },
  { icon: UserPlus, title: "Post Hiring Role", desc: "Find talent for your growing team.", to: "/dashboard/hiring", color: "sphere-green" },
];

const timeAgo = (date: string) => {
  const diff = Date.now() - new Date(date).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
};

const formatDateParts = (iso: string) => {
  const d = new Date(iso);
  return {
    month: d.toLocaleString("en-US", { month: "short" }),
    day: String(d.getDate()),
  };
};

const iconForActivity = (type: string) => {
  if (type === "post") return FileText;
  if (type === "event") return Calendar;
  if (type === "project") return FolderKanban;
  if (type === "role") return UserPlus;
  return CheckCircle2;
};

interface DashboardData {
  startup: any | null;
  followers: number;
  views: number;
  activeOpportunities: number;
  eventRegistrations: number;
  postViews: number;
  postLikes: number;
  profileClicks: number;
  recentActivity: { type: string; action: string; created_at: string }[];
  upcomingEvents: { title: string; start_datetime: string; registrations: number }[];
  openRoles: number;
  applicants: number;
  collaborations: number;
}

const StartupDashboard = () => {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const load = async () => {
      setLoading(true);

      // 1. Startup profile
      const { data: startup } = await supabase
        .from("startup_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      // 2. Posts (for views/likes)
      const { data: posts } = await supabase
        .from("startup_posts")
        .select("id, title, views_count, likes_count, created_at")
        .eq("user_id", user.id);

      // 3. Events (upcoming + total)
      const { data: events } = await supabase
        .from("startup_events")
        .select("id, title, start_datetime, created_at")
        .eq("user_id", user.id);

      // 4. Projects
      const { data: projects } = await supabase
        .from("startup_projects")
        .select("id, title, status, created_at")
        .eq("user_id", user.id);

      // 5. Job roles
      const { data: roles } = await supabase
        .from("startup_job_roles")
        .select("id, title, status, created_at")
        .eq("user_id", user.id);

      // 6. Followers
      let followers = 0;
      if (startup?.id) {
        const { count } = await supabase
          .from("startup_followers")
          .select("*", { count: "exact", head: true })
          .eq("startup_id", startup.id);
        followers = count || 0;
      }

      // 7. Event registrations
      const eventIds = (events || []).map((e) => e.id);
      let eventRegistrations = 0;
      if (eventIds.length) {
        const { count } = await supabase
          .from("event_registrations")
          .select("*", { count: "exact", head: true })
          .in("event_id", eventIds);
        eventRegistrations = count || 0;
      }

      // 8. Job applicants
      const roleIds = (roles || []).map((r) => r.id);
      let applicants = 0;
      if (roleIds.length) {
        const { count } = await supabase
          .from("job_applicants")
          .select("*", { count: "exact", head: true })
          .in("role_id", roleIds);
        applicants = count || 0;
      }

      // 9. Collaboration applicants
      const projectIds = (projects || []).map((p) => p.id);
      let collaborations = 0;
      if (projectIds.length) {
        const { count } = await supabase
          .from("project_applicants")
          .select("*", { count: "exact", head: true })
          .in("project_id", projectIds);
        collaborations = count || 0;
      }

      const postViews = (posts || []).reduce((s, p: any) => s + (p.views_count || 0), 0);
      const postLikes = (posts || []).reduce((s, p: any) => s + (p.likes_count || 0), 0);
      const openRoles = (roles || []).filter((r: any) => r.status === "published").length;
      const activeProjects = (projects || []).filter((p: any) => p.status === "published").length;
      const upcoming = (events || [])
        .filter((e: any) => e.start_datetime && new Date(e.start_datetime).getTime() > Date.now())
        .sort((a: any, b: any) => new Date(a.start_datetime).getTime() - new Date(b.start_datetime).getTime())
        .slice(0, 3);

      // Per-event registration counts
      const upcomingWithCounts = await Promise.all(
        upcoming.map(async (e: any) => {
          const { count } = await supabase
            .from("event_registrations")
            .select("*", { count: "exact", head: true })
            .eq("event_id", e.id);
          return { title: e.title, start_datetime: e.start_datetime, registrations: count || 0 };
        })
      );

      // Recent activity (combined feed)
      const activity = [
        ...(posts || []).map((p: any) => ({ type: "post", action: `Posted "${p.title || "Untitled"}"`, created_at: p.created_at })),
        ...(events || []).map((e: any) => ({ type: "event", action: `Created event "${e.title || "Untitled"}"`, created_at: e.created_at })),
        ...(projects || []).map((p: any) => ({ type: "project", action: `Added project "${p.title || "Untitled"}"`, created_at: p.created_at })),
        ...(roles || []).map((r: any) => ({ type: "role", action: `Posted role "${r.title || "Untitled"}"`, created_at: r.created_at })),
      ]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 5);

      if (cancelled) return;
      setData({
        startup,
        followers,
        views: postViews,
        activeOpportunities: openRoles + activeProjects,
        eventRegistrations,
        postViews,
        postLikes,
        profileClicks: 0,
        recentActivity: activity,
        upcomingEvents: upcomingWithCounts,
        openRoles,
        applicants,
        collaborations: activeProjects,
      });
      setLoading(false);
    };

    load();

    // Realtime subscriptions
    const ch = supabase
      .channel("startup-dashboard")
      .on("postgres_changes", { event: "*", schema: "public", table: "startup_posts", filter: `user_id=eq.${user.id}` }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "startup_events", filter: `user_id=eq.${user.id}` }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "startup_projects", filter: `user_id=eq.${user.id}` }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "startup_job_roles", filter: `user_id=eq.${user.id}` }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "startup_followers" }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "event_registrations" }, load)
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(ch);
    };
  }, [user]);

  const startupName = data?.startup?.startup_name || profile?.full_name || "Your Startup";

  const profileCompletion = useMemo(() => {
    if (!data?.startup) return 0;
    const fields = ["startup_name", "tagline", "description", "industry", "stage", "location", "logo_url", "website_url"];
    const filled = fields.filter((f) => !!(data.startup as any)[f]).length;
    return Math.round((filled / fields.length) * 100);
  }, [data?.startup]);

  const metricCards = [
    { icon: Users, label: "Followers", value: data?.followers ?? 0, bg: "from-[hsl(var(--sphere-blue)/0.15)] to-[hsl(var(--sphere-blue)/0.05)]" },
    { icon: Eye, label: "Post Views", value: data?.postViews ?? 0, bg: "from-[hsl(var(--sphere-pink)/0.15)] to-[hsl(var(--sphere-pink)/0.05)]" },
    { icon: Briefcase, label: "Active Opportunities", value: data?.activeOpportunities ?? 0, bg: "from-[hsl(var(--sphere-yellow)/0.15)] to-[hsl(var(--sphere-yellow)/0.05)]" },
    { icon: CalendarDays, label: "Event Registrations", value: data?.eventRegistrations ?? 0, bg: "from-[hsl(var(--sphere-green)/0.15)] to-[hsl(var(--sphere-green)/0.05)]" },
  ];

  const maxStat = Math.max(data?.postViews ?? 0, data?.postLikes ?? 0, data?.followers ?? 0, 1);
  const perfStats = [
    { label: "Post Views", value: data?.postViews ?? 0, bar: ((data?.postViews ?? 0) / maxStat) * 100 },
    { label: "Likes & Saves", value: data?.postLikes ?? 0, bar: ((data?.postLikes ?? 0) / maxStat) * 100 },
    { label: "Followers", value: data?.followers ?? 0, bar: ((data?.followers ?? 0) / maxStat) * 100 },
  ];

  const suggestions = useMemo(() => {
    const list: { text: string; link: string }[] = [];
    if (!data?.startup) list.push({ text: "Create your company profile to get discovered", link: "/dashboard/company" });
    if (profileCompletion < 100) list.push({ text: "Complete your profile to improve visibility", link: "/dashboard/company" });
    if ((data?.recentActivity.filter((a) => a.type === "post").length ?? 0) === 0)
      list.push({ text: "Post your first update to boost engagement", link: "/dashboard/posts" });
    if ((data?.upcomingEvents.length ?? 0) === 0)
      list.push({ text: "Create an event to attract community attention", link: "/dashboard/events" });
    if (data?.openRoles === 0) list.push({ text: "Post a hiring role to find talent", link: "/dashboard/hiring" });
    return list.slice(0, 3);
  }, [data, profileCompletion]);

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

        <main className="flex-1 px-6 py-6 space-y-6 overflow-y-auto">
          {/* Welcome */}
          <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/30 to-secondary/20 flex items-center justify-center font-display font-bold text-xl text-foreground shadow-sm shrink-0 overflow-hidden">
              {data?.startup?.logo_url ? (
                <img src={data.startup.logo_url} alt={startupName} className="w-full h-full object-cover" />
              ) : (
                startupName[0]
              )}
            </div>
            <div className="flex-1 space-y-1">
              <h1 className="font-display text-xl font-bold text-foreground">Welcome back, {startupName}</h1>
              <p className="text-sm text-muted-foreground">Here's what's happening with your startup</p>
              <div className="flex items-center gap-3 mt-2">
                <div className="flex-1 max-w-[200px] h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-500"
                    style={{ width: `${profileCompletion}%` }}
                  />
                </div>
                <span className="text-[11px] font-medium text-muted-foreground">{profileCompletion}% complete</span>
              </div>
            </div>
            <Link
              to="/dashboard/company"
              className="shrink-0 text-xs font-semibold bg-foreground text-background px-5 py-2.5 rounded-full hover:opacity-90 transition-all active:scale-[0.97] shadow-md"
            >
              {profileCompletion === 100 ? "Edit Profile" : "Complete Profile"}
            </Link>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {metricCards.map((m) => (
              <div
                key={m.label}
                className={`glass-card rounded-2xl p-5 bg-gradient-to-br ${m.bg} hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300`}
              >
                <m.icon className="w-5 h-5 text-muted-foreground mb-3" />
                <div className="font-display text-2xl font-bold text-foreground">
                  {loading ? <Skeleton className="h-7 w-16" /> : m.value.toLocaleString()}
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[11px] text-muted-foreground">{m.label}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Activity Performance */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-semibold text-base flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary-foreground" /> Activity Performance
              </h2>
              <span className="text-[11px] text-muted-foreground">All time</span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {perfStats.map((stat) => (
                <div key={stat.label} className="space-y-2">
                  <div className="text-[11px] text-muted-foreground">{stat.label}</div>
                  <div className="font-display font-bold text-lg text-foreground">{stat.value.toLocaleString()}</div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary/60 to-secondary/60 transition-all duration-700"
                      style={{ width: `${stat.bar}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-3">
            <h2 className="font-display font-semibold text-base">Quick Actions</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {quickActions.map((a) => (
                <Link key={a.title} to={a.to} className="glass-card-hover rounded-2xl p-5 flex flex-col gap-3 group">
                  <div className={`w-10 h-10 rounded-xl bg-${a.color}/20 flex items-center justify-center`}>
                    <a.icon className={`w-5 h-5 text-${a.color}`} />
                  </div>
                  <h3 className="font-display font-semibold text-sm text-foreground">{a.title}</h3>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">{a.desc}</p>
                  <span className="mt-auto text-[11px] font-medium text-muted-foreground group-hover:text-foreground flex items-center gap-1 transition-colors">
                    Get started <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Bottom grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Recent Activity */}
            <div className="glass-card rounded-2xl p-5 space-y-4">
              <h3 className="font-display font-semibold text-sm">Recent Activity</h3>
              <div className="space-y-3">
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)
                ) : data?.recentActivity.length ? (
                  data.recentActivity.map((a, i) => {
                    const Icon = iconForActivity(a.type);
                    return (
                      <div key={i} className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-xl bg-muted/60 flex items-center justify-center shrink-0 mt-0.5">
                          <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-foreground truncate">{a.action}</p>
                          <p className="text-[10px] text-muted-foreground">{timeAgo(a.created_at)}</p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-muted-foreground">No recent activity yet.</p>
                )}
              </div>
            </div>

            {/* Upcoming Events */}
            <div className="glass-card rounded-2xl p-5 space-y-4">
              <h3 className="font-display font-semibold text-sm flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-secondary" /> Upcoming Events
              </h3>
              <div className="space-y-3">
                {loading ? (
                  Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)
                ) : data?.upcomingEvents.length ? (
                  data.upcomingEvents.map((e) => {
                    const parts = formatDateParts(e.start_datetime);
                    return (
                      <div key={e.title} className="flex items-center gap-3 bg-white/50 rounded-xl p-3 border border-white/40">
                        <div className="shrink-0 w-10 h-10 rounded-xl bg-secondary/15 flex flex-col items-center justify-center">
                          <span className="text-[9px] text-muted-foreground">{parts.month}</span>
                          <span className="font-display font-bold text-sm leading-none">{parts.day}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold truncate">{e.title}</p>
                          <p className="text-[10px] text-muted-foreground">{e.registrations} registered</p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-muted-foreground">No upcoming events.</p>
                )}
              </div>
            </div>

            {/* Opportunities + Suggestions */}
            <div className="space-y-4">
              <div className="glass-card rounded-2xl p-5 space-y-3">
                <h3 className="font-display font-semibold text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-accent-foreground" /> Opportunities
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "Open Roles", value: data?.openRoles ?? 0 },
                    { label: "Applicants", value: data?.applicants ?? 0 },
                    { label: "Projects", value: data?.collaborations ?? 0 },
                  ].map((o) => (
                    <div key={o.label} className="text-center bg-white/50 rounded-xl py-3 border border-white/40">
                      <div className="font-display font-bold text-base text-foreground">{o.value}</div>
                      <div className="text-[9px] text-muted-foreground">{o.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 space-y-3">
                <h3 className="font-display font-semibold text-sm flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-accent-foreground" /> Suggested Improvements
                </h3>
                <div className="space-y-2">
                  {suggestions.length ? (
                    suggestions.map((s) => (
                      <Link
                        key={s.text}
                        to={s.link}
                        className="flex items-start gap-2.5 p-2.5 rounded-xl hover:bg-muted/40 transition-colors group"
                      >
                        <CheckCircle2 className="w-4 h-4 text-muted-foreground/40 mt-0.5 shrink-0 group-hover:text-primary-foreground transition-colors" />
                        <p className="text-[11px] text-muted-foreground group-hover:text-foreground leading-relaxed transition-colors">
                          {s.text}
                        </p>
                      </Link>
                    ))
                  ) : (
                    <p className="text-[11px] text-muted-foreground">You're all set! 🎉</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default StartupDashboard;
