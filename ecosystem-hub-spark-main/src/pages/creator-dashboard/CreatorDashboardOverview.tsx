import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import CreatorDashboardSidebar from "@/components/dashboard/CreatorDashboardSidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import {
  Users, Eye, TrendingUp, FileText, PenLine, Upload, Crown,
  ArrowRight, Heart, Bookmark, Edit, ExternalLink, Trash2, Sparkles
} from "lucide-react";
import { Link } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";

const quickActions = [
  { icon: PenLine, title: "Write New Article", desc: "Share long-form insights with the community.", to: "/creator-dashboard/content", color: "sphere-blue" },
  { icon: Sparkles, title: "Publish Insight Post", desc: "Post quick takes and industry updates.", to: "/creator-dashboard/content", color: "sphere-pink" },
  { icon: Upload, title: "Upload Resource", desc: "Share templates, guides, or toolkits.", to: "/creator-dashboard/content", color: "sphere-yellow" },
  { icon: Crown, title: "Create Premium Content", desc: "Publish exclusive paid content.", to: "/creator-dashboard/premium", color: "sphere-green" },
];

type ContentRow = {
  id: string; title: string; category_tags: string[] | null;
  views_count: number | null; likes_count: number | null; saves_count: number | null;
  is_premium: boolean | null; created_at: string; status: string;
  cover_image_url: string | null;
};

const CreatorDashboardOverview = () => {
  const { user, profile } = useAuth();
  const creatorName = profile?.full_name || "Creator";

  const [loading, setLoading] = useState(true);
  const [followers, setFollowers] = useState(0);
  const [followersThisWeek, setFollowersThisWeek] = useState(0);
  const [followersThisMonth, setFollowersThisMonth] = useState(0);
  const [followersLastMonth, setFollowersLastMonth] = useState(0);
  const [totalViews, setTotalViews] = useState(0);
  const [totalLikes, setTotalLikes] = useState(0);
  const [totalSaves, setTotalSaves] = useState(0);
  const [totalPosts, setTotalPosts] = useState(0);
  const [postsLast7, setPostsLast7] = useState(0);
  const [recentPosts, setRecentPosts] = useState<ContentRow[]>([]);
  const [topTopics, setTopTopics] = useState<string[]>([]);
  const [mostViewed, setMostViewed] = useState<ContentRow | null>(null);
  const [profileCompletion, setProfileCompletion] = useState(0);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    // Creator profile (for completion + creator id)
    const { data: cp } = await supabase
      .from("creator_profiles")
      .select("id, profile_completion_percentage, headline, short_bio, expertise_categories, location, current_role, portfolio_link, linkedin_link, content_types, industries_of_interest, languages, full_name")
      .eq("user_id", user.id)
      .maybeSingle();

    let completion = (cp as any)?.profile_completion_percentage ?? 0;
    if (cp && !completion) {
      // Compute on the fly
      let filled = 0; const total = 10;
      if ((cp as any).full_name) filled++;
      if ((cp as any).headline) filled++;
      if ((cp as any).short_bio) filled++;
      if (((cp as any).expertise_categories || []).length) filled++;
      if ((cp as any).location) filled++;
      if ((cp as any).current_role) filled++;
      if ((cp as any).portfolio_link || (cp as any).linkedin_link) filled++;
      if (((cp as any).content_types || []).length) filled++;
      if (((cp as any).industries_of_interest || []).length) filled++;
      if (((cp as any).languages || []).length) filled++;
      completion = Math.round((filled / total) * 100);
    }
    setProfileCompletion(completion);

    // Followers (creator_followers tracks following the user as creator)
    const { data: followerRows } = await supabase
      .from("creator_followers")
      .select("created_at")
      .eq("creator_id", user.id);

    const fr = followerRows || [];
    setFollowers(fr.length);
    const now = Date.now();
    const week = now - 7 * 24 * 3600 * 1000;
    const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0,0,0,0);
    const lastMonthStart = new Date(monthStart); lastMonthStart.setMonth(lastMonthStart.getMonth() - 1);
    setFollowersThisWeek(fr.filter(r => new Date(r.created_at).getTime() >= week).length);
    setFollowersThisMonth(fr.filter(r => new Date(r.created_at) >= monthStart).length);
    setFollowersLastMonth(fr.filter(r => {
      const d = new Date(r.created_at);
      return d >= lastMonthStart && d < monthStart;
    }).length);

    // Content
    const { data: content } = await supabase
      .from("creator_content" as any)
      .select("id, title, category_tags, views_count, likes_count, saves_count, is_premium, created_at, status, cover_image_url")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    const cl = (content as any as ContentRow[]) || [];
    setTotalPosts(cl.length);
    setPostsLast7(cl.filter(c => new Date(c.created_at).getTime() >= week).length);
    setTotalViews(cl.reduce((s, c) => s + (c.views_count || 0), 0));
    setTotalLikes(cl.reduce((s, c) => s + (c.likes_count || 0), 0));
    setTotalSaves(cl.reduce((s, c) => s + (c.saves_count || 0), 0));
    setRecentPosts(cl.slice(0, 4));

    // Most viewed
    const sortedByViews = [...cl].sort((a, b) => (b.views_count || 0) - (a.views_count || 0));
    setMostViewed(sortedByViews[0] || null);

    // Top topics from category_tags
    const tagCounts = new Map<string, number>();
    cl.forEach(c => (c.category_tags || []).forEach(t => tagCounts.set(t, (tagCounts.get(t) || 0) + 1)));
    const tags = Array.from(tagCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5).map(t => t[0]);
    setTopTopics(tags);

    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  // Realtime subscriptions
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`creator-overview-${user.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "creator_content", filter: `user_id=eq.${user.id}` }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "creator_followers", filter: `creator_id=eq.${user.id}` }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "creator_profiles", filter: `user_id=eq.${user.id}` }, load)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user, load]);

  const engagementRate = totalViews > 0 ? ((totalLikes + totalSaves) / totalViews * 100).toFixed(1) : "0.0";

  const metricCards = [
    { icon: Users, label: "Total Followers", value: followers.toLocaleString(), change: `+${followersThisWeek} this week`, bg: "from-[hsl(var(--sphere-blue)/0.15)] to-[hsl(var(--sphere-blue)/0.05)]" },
    { icon: Eye, label: "Total Views", value: totalViews.toLocaleString(), change: totalViews > 0 ? `${totalViews}` : "—", bg: "from-[hsl(var(--sphere-pink)/0.15)] to-[hsl(var(--sphere-pink)/0.05)]" },
    { icon: TrendingUp, label: "Engagement Rate", value: `${engagementRate}%`, change: `${totalLikes} likes`, bg: "from-[hsl(var(--sphere-yellow)/0.15)] to-[hsl(var(--sphere-yellow)/0.05)]" },
    { icon: FileText, label: "Total Posts", value: totalPosts.toString(), change: postsLast7 ? `+${postsLast7} this week` : "No new", bg: "from-[hsl(var(--sphere-green)/0.15)] to-[hsl(var(--sphere-green)/0.05)]" },
  ];

  const audienceData = topTopics.length > 0
    ? topTopics.slice(0, 5).map((t, i) => ({ label: t, pct: Math.max(10, 50 - i * 8) }))
    : [];

  const fmtDate = (d: string) => new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

  return (
    <div className="flex min-h-screen bg-muted/40">
      {/* Background mesh */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-24 left-16 w-72 h-72 rounded-full bg-[hsl(var(--sphere-blue)/0.08)] blur-3xl animate-float-slow" />
        <div className="absolute top-72 right-16 w-60 h-60 rounded-full bg-[hsl(var(--sphere-pink)/0.06)] blur-3xl animate-float" />
        <div className="absolute bottom-32 left-1/4 w-80 h-80 rounded-full bg-[hsl(var(--sphere-yellow)/0.05)] blur-3xl animate-float-slow" />
      </div>

      <CreatorDashboardSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopBar />

        <main className="flex-1 px-6 py-6 space-y-6 overflow-y-auto">
          {/* Welcome Header */}
          <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <Avatar className="w-14 h-14 shrink-0 shadow-md">
              <AvatarImage src={profile?.avatar_url ?? undefined} />
              <AvatarFallback className="bg-gradient-to-br from-[hsl(var(--sphere-blue)/0.4)] to-[hsl(var(--sphere-pink)/0.4)] text-foreground font-display font-bold text-xl">
                {creatorName[0]}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-1">
              <h1 className="font-display text-xl font-bold text-foreground">
                Welcome back, {creatorName}
              </h1>
              <p className="text-sm text-muted-foreground">
                Share insights and grow your audience in the startup ecosystem
              </p>
              <div className="flex items-center gap-3 mt-2">
                <div className="flex-1 max-w-[200px] h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-500"
                    style={{ width: `${profileCompletion}%` }}
                  />
                </div>
                <span className="text-[11px] font-medium text-muted-foreground">{profileCompletion}% profile complete</span>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="text-center">
                <div className="font-display font-bold text-lg text-foreground">{followers.toLocaleString()}</div>
                <div className="text-[10px] text-muted-foreground">Followers</div>
              </div>
              <Link
                to="/creator-dashboard/profile"
                className="text-xs font-semibold bg-foreground text-background px-5 py-2.5 rounded-full hover:opacity-90 transition-all active:scale-[0.97] shadow-md"
              >
                Complete Profile
              </Link>
            </div>
          </div>

          {/* Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {loading ? Array(4).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            )) : metricCards.map((m) => (
              <div
                key={m.label}
                className={`glass-card rounded-2xl p-5 bg-gradient-to-br ${m.bg} hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300`}
              >
                <m.icon className="w-5 h-5 text-muted-foreground mb-3" />
                <div className="font-display text-2xl font-bold text-foreground">{m.value}</div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[11px] text-muted-foreground">{m.label}</span>
                  <span className="text-[10px] font-semibold text-[hsl(var(--sphere-green))]">{m.change}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Content Performance */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Most Viewed Post */}
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-semibold text-sm flex items-center gap-2">
                <Eye className="w-4 h-4 text-primary-foreground" /> Most Viewed Post
              </h3>
              {loading ? (
                <Skeleton className="h-20 rounded-xl" />
              ) : mostViewed ? (
                <div className="bg-white/50 rounded-xl p-4 border border-white/40 space-y-2">
                  <p className="text-sm font-semibold text-foreground line-clamp-2">{mostViewed.title}</p>
                  <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {mostViewed.views_count || 0} views</span>
                    <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> {mostViewed.likes_count || 0} likes</span>
                    <span className="flex items-center gap-1"><Bookmark className="w-3 h-3" /> {mostViewed.saves_count || 0} saves</span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No content yet. Publish to see analytics.</p>
              )}
            </div>

            {/* Audience Growth */}
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-semibold text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary-foreground" /> Audience Growth
              </h3>
              <div className="space-y-2">
                {[
                  { label: "This Week", value: followersThisWeek, max: Math.max(followersThisWeek, followersThisMonth, followersLastMonth, 1) },
                  { label: "This Month", value: followersThisMonth, max: Math.max(followersThisWeek, followersThisMonth, followersLastMonth, 1) },
                  { label: "Last Month", value: followersLastMonth, max: Math.max(followersThisWeek, followersThisMonth, followersLastMonth, 1) },
                ].map((stat) => (
                  <div key={stat.label} className="flex items-center gap-3">
                    <span className="text-[11px] text-muted-foreground w-20">{stat.label}</span>
                    <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[hsl(var(--sphere-blue)/0.6)] to-[hsl(var(--sphere-pink)/0.6)] transition-all duration-700"
                        style={{ width: `${(stat.value / stat.max) * 100}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-[hsl(var(--sphere-green))] w-12 text-right">+{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Topics */}
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-semibold text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary-foreground" /> Top Topics
              </h3>
              <div className="flex flex-wrap gap-2">
                {topTopics.length > 0 ? topTopics.map((topic) => (
                  <span
                    key={topic}
                    className="px-3 py-1.5 rounded-full text-[11px] font-medium bg-gradient-to-r from-[hsl(var(--sphere-blue)/0.12)] to-[hsl(var(--sphere-pink)/0.12)] text-foreground border border-white/40"
                  >
                    {topic}
                  </span>
                )) : (
                  <p className="text-xs text-muted-foreground">Add topics to your content to see trends.</p>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-3">
            <h2 className="font-display font-semibold text-base">Quick Actions</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {quickActions.map((a) => (
                <Link
                  key={a.title}
                  to={a.to}
                  className="glass-card-hover rounded-2xl p-5 flex flex-col gap-3 group"
                >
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

          {/* Recent Content + Audience Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Recent Content */}
            <div className="lg:col-span-2 glass-card rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold text-sm">Recent Content</h3>
                <Link to="/creator-dashboard/content" className="text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors">
                  View All →
                </Link>
              </div>
              <div className="space-y-3">
                {loading ? Array(3).fill(0).map((_, i) => (
                  <Skeleton key={i} className="h-14 rounded-xl" />
                )) : recentPosts.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-4 text-center">No content published yet.</p>
                ) : recentPosts.map((post) => (
                  <div
                    key={post.id}
                    className="flex items-center gap-4 bg-white/50 rounded-xl p-3 border border-white/40 hover:shadow-md transition-all group"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{post.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        {post.category_tags?.[0] && (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-medium bg-[hsl(var(--sphere-blue)/0.1)] text-foreground">
                            {post.category_tags[0]}
                          </span>
                        )}
                        <span className="text-[10px] text-muted-foreground">{fmtDate(post.created_at)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground shrink-0">
                      <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> {post.likes_count || 0}</span>
                      <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {post.views_count || 0}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link to="/creator-dashboard/content" className="p-1.5 rounded-lg hover:bg-muted/60 transition-colors" title="Edit">
                        <Edit className="w-3.5 h-3.5 text-muted-foreground" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Audience Insights */}
            <div className="glass-card rounded-2xl p-5 space-y-4">
              <h3 className="font-display font-semibold text-sm flex items-center gap-2">
                <Users className="w-4 h-4 text-primary-foreground" /> Top Categories
              </h3>
              {audienceData.length > 0 ? (
                <>
                  <div className="flex flex-wrap gap-2">
                    {audienceData.map((interest) => (
                      <span
                        key={interest.label}
                        className="px-3 py-1.5 rounded-full text-[11px] font-medium bg-gradient-to-r from-[hsl(var(--sphere-green)/0.12)] to-[hsl(var(--sphere-yellow)/0.12)] text-foreground border border-white/40"
                      >
                        {interest.label}
                      </span>
                    ))}
                  </div>
                  <div className="space-y-2 mt-2">
                    {audienceData.map((item) => (
                      <div key={item.label} className="flex items-center gap-2">
                        <span className="text-[11px] text-muted-foreground w-14 truncate">{item.label}</span>
                        <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[hsl(var(--sphere-green)/0.5)] to-[hsl(var(--sphere-yellow)/0.5)]"
                            style={{ width: `${item.pct}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-medium text-muted-foreground w-8 text-right">{item.pct}%</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">Tag your content to see insights.</p>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default CreatorDashboardOverview;
