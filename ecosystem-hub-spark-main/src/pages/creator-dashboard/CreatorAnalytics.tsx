import { useState, useEffect, useCallback, useMemo } from "react";
import CreatorDashboardSidebar from "@/components/dashboard/CreatorDashboardSidebar";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Eye, Users, TrendingUp, Crown, Download, BarChart3, FileText
} from "lucide-react";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";

type ContentRow = {
  id: string;
  title: string;
  views_count: number;
  likes_count: number;
  saves_count: number;
  is_premium: boolean;
  category_tags: string[];
  keyword_tags: string[];
  created_at: string;
};

type FollowerRow = { created_at: string };
type CreatorProfileRef = { id: string };

const GlassCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-[20px] bg-white/40 backdrop-blur-xl border border-white/50 shadow-lg p-6 ${className}`}>{children}</div>
);

const rangeToDays: Record<string, number> = {
  "Last 7 days": 7,
  "Last 30 days": 30,
  "Last 3 months": 90,
};

const CreatorAnalytics = () => {
  const { user } = useAuth();
  const [dateRange, setDateRange] = useState("Last 30 days");
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState<ContentRow[]>([]);
  const [followers, setFollowers] = useState<FollowerRow[]>([]);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data: creatorProfile } = await supabase
      .from("creator_profiles")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();
    const creatorIds = Array.from(new Set([user.id, (creatorProfile as CreatorProfileRef | null)?.id].filter(Boolean) as string[]));
    const [{ data: contentData }, { data: followersData }] = await Promise.all([
      supabase.from("creator_content" as any).select("id, title, views_count, likes_count, saves_count, is_premium, category_tags, keyword_tags, created_at").eq("user_id", user.id),
      supabase.from("creator_followers").select("created_at").in("creator_id", creatorIds),
    ]);
    setContent((contentData as any as ContentRow[]) || []);
    setFollowers((followersData as FollowerRow[]) || []);
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  // Realtime
  useEffect(() => {
    if (!user) return;
    const ch = supabase
      .channel(`creator-analytics-${user.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "creator_content", filter: `user_id=eq.${user.id}` }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "creator_followers", filter: `creator_id=eq.${user.id}` }, load)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user, load]);

  const days = rangeToDays[dateRange] || 30;
  const cutoff = useMemo(() => Date.now() - days * 24 * 60 * 60 * 1000, [days]);

  const totals = useMemo(() => {
    const totalViews = content.reduce((s, c) => s + (c.views_count || 0), 0);
    const totalLikes = content.reduce((s, c) => s + (c.likes_count || 0), 0);
    const totalSaves = content.reduce((s, c) => s + (c.saves_count || 0), 0);
    const followerCount = followers.length;
    const engagementRate = totalViews > 0 ? ((totalLikes + totalSaves) / totalViews) * 100 : 0;
    const premiumCount = content.filter(c => c.is_premium).length;
    return { totalViews, totalLikes, totalSaves, followerCount, engagementRate, premiumCount };
  }, [content, followers]);

  // Views trend (by day or week depending on range)
  const viewsTrend = useMemo(() => {
    const points = days <= 30 ? days : Math.ceil(days / 7);
    return Array.from({ length: points }, (_, index) => {
      const bucketStart = Date.now() - (points - index) * (days <= 30 ? 1 : 7) * 24 * 60 * 60 * 1000;
      const bucketEnd = Date.now() - (points - index - 1) * (days <= 30 ? 1 : 7) * 24 * 60 * 60 * 1000;
      const bucketContent = content.filter(c => {
        const t = new Date(c.created_at).getTime();
        return t >= bucketStart && t < bucketEnd;
      });
      const labelDate = new Date(bucketEnd);
      return {
        name: days <= 30 ? labelDate.toLocaleDateString(undefined, { month: "short", day: "numeric" }) : `W${index + 1}`,
        views: bucketContent.reduce((sum, c) => sum + (c.views_count || 0), 0),
      };
    });
  }, [content, cutoff, days]);

  // Follower growth
  const followerGrowth = useMemo(() => {
    const points = days <= 30 ? days : Math.ceil(days / 7);
    const sorted = [...followers].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    return Array.from({ length: points }, (_, index) => {
      const bucketEnd = Date.now() - (points - index - 1) * (days <= 30 ? 1 : 7) * 24 * 60 * 60 * 1000;
      const labelDate = new Date(bucketEnd);
      return {
        name: days <= 30 ? labelDate.toLocaleDateString(undefined, { month: "short", day: "numeric" }) : `W${index + 1}`,
        followers: sorted.filter(f => new Date(f.created_at).getTime() <= bucketEnd).length,
      };
    });
  }, [followers, cutoff, days]);

  // Engagement by category
  const categoryEngagement = useMemo(() => {
    const map: Record<string, number> = {};
    content.forEach(c => {
      const eng = (c.likes_count || 0) + (c.saves_count || 0);
      (c.category_tags || []).forEach(cat => {
        map[cat] = (map[cat] || 0) + eng;
      });
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, engagement]) => ({ name, engagement }));
  }, [content]);

  // Top posts
  const topPosts = useMemo(() => {
    return [...content]
      .sort((a, b) => (b.views_count || 0) - (a.views_count || 0))
      .slice(0, 5);
  }, [content]);

  // Audience interests = aggregated keyword tags
  const audienceInterests = useMemo(() => {
    const set = new Set<string>();
    content.forEach(c => (c.keyword_tags || []).concat(c.category_tags || []).forEach(t => set.add(t)));
    return Array.from(set).slice(0, 12);
  }, [content]);

  const metrics = [
    { icon: Eye, label: "Total Views", value: totals.totalViews.toLocaleString(), color: "from-[#B6C6F5] to-[#F5B6E5]" },
    { icon: Users, label: "Followers", value: totals.followerCount.toLocaleString(), color: "from-[#F5B6E5] to-[#F5E5B6]" },
    { icon: TrendingUp, label: "Engagement Rate", value: `${totals.engagementRate.toFixed(1)}%`, color: "from-[#B6F5C6] to-[#B6C6F5]" },
    { icon: Crown, label: "Premium Articles", value: totals.premiumCount.toLocaleString(), color: "from-[#F5E5B6] to-[#F5B6E5]" },
  ];

  const exportCSV = () => {
    const rows = [
      ["Title", "Views", "Likes", "Saves", "Premium", "Categories", "Created"],
      ...content.map(c => [
        `"${(c.title || "").replace(/"/g, '""')}"`,
        c.views_count || 0,
        c.likes_count || 0,
        c.saves_count || 0,
        c.is_premium ? "Yes" : "No",
        `"${(c.category_tags || []).join("; ")}"`,
        new Date(c.created_at).toISOString(),
      ]),
    ];
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `creator-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported");
  };

  const NoData = () => (
    <div className="h-[220px] flex items-center justify-center text-xs text-muted-foreground">No data available yet</div>
  );

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-[#f0f4ff] via-[#fdf0fa] to-[#f0fdf4]">
      <CreatorDashboardSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-6 lg:p-8 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
              <p className="text-muted-foreground text-sm">Understand how your content performs.</p>
            </div>
            <div className="flex items-center gap-3">
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="rounded-xl bg-white/50 border-white/60 w-44"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.keys(rangeToDays).map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button onClick={exportCSV} variant="outline" className="rounded-xl gap-2">
                <Download className="w-4 h-4" /> Export
              </Button>
            </div>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {loading ? (
              [1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 rounded-[20px]" />)
            ) : metrics.map(m => (
              <GlassCard key={m.label} className="p-4">
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${m.color} flex items-center justify-center mb-3`}>
                  <m.icon className="w-4 h-4 text-white" />
                </div>
                <p className="text-xs text-muted-foreground">{m.label}</p>
                <p className="text-xl font-bold text-foreground">{m.value}</p>
              </GlassCard>
            ))}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <GlassCard>
              <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
                <Eye className="w-4 h-4" /> Content Views Trend
              </h3>
              {loading ? <Skeleton className="h-[220px] rounded-xl" /> : viewsTrend.length === 0 ? <NoData /> : (
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={viewsTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#999" />
                    <YAxis tick={{ fontSize: 11 }} stroke="#999" />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e0e0e0" }} />
                    <Line type="monotone" dataKey="views" stroke="#B6C6F5" strokeWidth={2.5} dot={{ fill: "#B6C6F5", r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </GlassCard>

            <GlassCard>
              <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
                <Users className="w-4 h-4" /> Follower Growth
              </h3>
              {loading ? <Skeleton className="h-[220px] rounded-xl" /> : followerGrowth.length === 0 ? <NoData /> : (
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={followerGrowth}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#999" />
                    <YAxis tick={{ fontSize: 11 }} stroke="#999" />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e0e0e0" }} />
                    <Area type="monotone" dataKey="followers" stroke="#F5B6E5" fill="#F5B6E5" fillOpacity={0.2} strokeWidth={2.5} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </GlassCard>

            <GlassCard>
              <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
                <BarChart3 className="w-4 h-4" /> Engagement by Category
              </h3>
              {loading ? <Skeleton className="h-[220px] rounded-xl" /> : categoryEngagement.length === 0 ? <NoData /> : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={categoryEngagement}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="#999" />
                    <YAxis tick={{ fontSize: 11 }} stroke="#999" />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e0e0e0" }} />
                    <Bar dataKey="engagement" fill="#B6F5C6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </GlassCard>

            <GlassCard>
              <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
                <Crown className="w-4 h-4" /> Premium Content Performance
              </h3>
              {loading ? <Skeleton className="h-[220px] rounded-xl" /> : totals.premiumCount === 0 ? <NoData /> : (
                <div className="space-y-3 py-4">
                  {content.filter(c => c.is_premium).slice(0, 5).map(p => (
                    <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-white/30">
                      <span className="text-sm text-foreground truncate flex-1 mr-3">{p.title}</span>
                      <span className="text-xs text-muted-foreground flex items-center gap-2 shrink-0">
                        <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {p.views_count}</span>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>
          </div>

          {/* Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <GlassCard>
              <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
                <FileText className="w-4 h-4" /> Top Performing Content
              </h3>
              {loading ? <Skeleton className="h-32 rounded-xl" /> : topPosts.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-6">No data available yet</p>
              ) : (
                <div className="space-y-3">
                  {topPosts.map(p => (
                    <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-white/30">
                      <span className="text-sm text-foreground truncate flex-1 mr-3">{p.title}</span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1 shrink-0">
                        <Eye className="w-3 h-3" /> {p.views_count}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>

            <GlassCard>
              <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
                <Users className="w-4 h-4" /> Content Topics
              </h3>
              {loading ? <Skeleton className="h-32 rounded-xl" /> : audienceInterests.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-6">No data available yet</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {audienceInterests.map(t => (
                    <Badge key={t} variant="secondary" className="rounded-full bg-gradient-to-r from-[#B6C6F5]/20 to-[#F5B6E5]/20 text-foreground text-xs px-3 py-1">{t}</Badge>
                  ))}
                </div>
              )}
            </GlassCard>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CreatorAnalytics;
