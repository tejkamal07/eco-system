import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Heart, Bookmark, Share2, BadgeCheck, Calendar, Briefcase, Rocket, BookOpen, MoreHorizontal, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { useSavedItems, SavedItemType } from "@/hooks/useSavedItems";
import { usePostLike, LikeItemType } from "@/hooks/usePostLike";
import { useFollow, FollowTarget } from "@/hooks/useFollow";
import { toast } from "sonner";
import { getAvatarUrl } from "@/lib/avatar";
import TrendingRail from "./TrendingRail";
import RecommendedForYou from "./RecommendedForYou";

type FeedItem = {
  id: string;
  type: SavedItemType;
  author: string;
  authorRole: string;
  timestamp: string;
  title: string;
  description: string;
  tags: string[];
  link: string;
  accent: string; // gradient classes
  icon: typeof Calendar;
  createdAt: number;
  mediaUrl?: string | null;
  /** id used for follow target (startup id for post/event/project, creator id for creator) */
  followId?: string | null;
  followTarget?: FollowTarget | null;
};

const isVideoUrl = (url: string) =>
  /\.(mp4|webm|mov|m4v|ogv)(\?|$)/i.test(url);

const accents: Record<SavedItemType, { grad: string; chip: string; icon: typeof Calendar }> = {
  startup: { grad: "from-sphere-blue/15 to-sphere-green/10", chip: "bg-sphere-blue/20 text-foreground", icon: Rocket },
  post: { grad: "from-sphere-pink/15 to-sphere-yellow/10", chip: "bg-sphere-pink/20 text-foreground", icon: BookOpen },
  event: { grad: "from-sphere-yellow/15 to-sphere-pink/10", chip: "bg-sphere-yellow/25 text-foreground", icon: Calendar },
  project: { grad: "from-sphere-green/15 to-sphere-blue/10", chip: "bg-sphere-green/20 text-foreground", icon: Briefcase },
  creator: { grad: "from-sphere-pink/15 to-sphere-blue/10", chip: "bg-sphere-pink/20 text-foreground", icon: BookOpen },
};

const timeAgo = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return `${Math.floor(d / 7)}w ago`;
};

const FALLBACK_ITEMS: FeedItem[] = [
  {
    id: "demo-1", type: "startup", author: "NanoFoods", authorRole: "Startup", timestamp: "2h ago",
    title: "We just raised $2M seed funding",
    description: "Excited to expand our AI-driven healthcare platform globally.",
    tags: ["AI", "HealthTech", "Funding"], link: "/startup/nanofoods",
    accent: accents.startup.grad, icon: Rocket, createdAt: Date.now() - 2 * 3600 * 1000,
    mediaUrl: "https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "demo-2", type: "post", author: "Riya Mehta", authorRole: "Creator", timestamp: "4h ago",
    title: "5 Product Growth Strategies for Startups",
    description: "Learn how top startups scale from 0 to 1M users with these field-tested tactics.",
    tags: ["Growth", "Product"], link: "/startup/riya-mehta",
    accent: accents.post.grad, icon: BookOpen, createdAt: Date.now() - 4 * 3600 * 1000,
    mediaUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "demo-3", type: "event", author: "Startup Sphere", authorRole: "Event", timestamp: "1d ago",
    title: "Startup Pitch Night 2026",
    description: "Join founders and investors for a night of live pitching and feedback.",
    tags: ["Networking", "Pitch"], link: "/startup/startup-sphere",
    accent: accents.event.grad, icon: Calendar, createdAt: Date.now() - 86400 * 1000,
    mediaUrl: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "demo-4", type: "project", author: "GreenGrid", authorRole: "Startup", timestamp: "2d ago",
    title: "Looking for React Developer",
    description: "Build a SaaS dashboard for an analytics platform — remote, equity available.",
    tags: ["React", "SaaS", "Remote"], link: "/startup/greengrid",
    accent: accents.project.grad, icon: Briefcase, createdAt: Date.now() - 2 * 86400 * 1000,
    mediaUrl: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80",
  },
];

const FeedItemCard = ({ item }: { item: FeedItem }) => {
  const { isSaved, toggleSave } = useSavedItems();
  // Map feed item type to like item type (only posts and creator content are likeable in DB)
  const likeType: LikeItemType = item.type === "creator" ? "creator_content" : "startup_post";
  const { isLiked, likeCount, toggle: toggleLike } = usePostLike(item.id, likeType, 0);
  const followTarget: FollowTarget = item.followTarget || (item.type === "creator" ? "creator" : "startup");
  const { isFollowing, toggle: toggleFollow, loading: followLoading } = useFollow(followTarget, item.followId || undefined, 0);
  const Icon = item.icon;
  const saved = isSaved(item.type, item.id);

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.origin + item.link);
    toast.success("Link copied");
  };

  return (
    <article
      className={`glass-card rounded-2xl p-5 space-y-3 bg-gradient-to-br ${item.accent} hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 animate-fade-in`}
    >
      {/* Header */}
      <header className="flex items-center gap-3">
        <img
          src={getAvatarUrl(null, item.author)}
          alt={item.author}
          className="w-10 h-10 rounded-full object-cover shadow-sm bg-white/70"
          loading="lazy"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-display font-semibold text-sm truncate">{item.author}</span>
            <BadgeCheck className="w-4 h-4 text-sphere-blue shrink-0" />
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/50 text-muted-foreground">
              {item.authorRole}
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground">{item.timestamp}</p>
        </div>
        <button
          onClick={toggleFollow}
          disabled={followLoading}
          className={`text-[11px] font-medium px-3 py-1 rounded-full transition-all flex items-center gap-1 ${
            isFollowing ? "bg-sphere-green/30 text-foreground border border-sphere-green/40" : "bg-foreground text-background hover:opacity-90"
          } disabled:opacity-60`}
        >
          {followLoading && <Loader2 className="w-3 h-3 animate-spin" />}
          {isFollowing ? "Following" : "+ Follow"}
        </button>
        <button className="p-1.5 rounded-full hover:bg-white/40 transition-colors">
          <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
        </button>
      </header>

      {/* Content */}
      <Link to={item.link} className="block space-y-2 group">
        <div className="flex items-start gap-2">
          <Icon className="w-4 h-4 text-muted-foreground mt-1 shrink-0" />
          <h3 className="font-display font-bold text-base leading-snug group-hover:text-sphere-blue transition-colors">
            {item.title}
          </h3>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
        {item.mediaUrl && (
          <div className="rounded-xl overflow-hidden border border-white/40 bg-black/5 mt-2">
            {isVideoUrl(item.mediaUrl) ? (
              <video
                src={item.mediaUrl}
                controls
                playsInline
                className="w-full max-h-[420px] object-cover bg-black"
              />
            ) : (
              <img
                src={item.mediaUrl}
                alt={item.title}
                loading="lazy"
                className="w-full max-h-[420px] object-cover"
              />
            )}
          </div>
        )}
      </Link>

      {/* Tags */}
      {item.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {item.tags.map((t) => (
            <span key={t} className={`text-[10px] font-medium px-2.5 py-0.5 rounded-full ${accents[item.type].chip}`}>
              {t}
            </span>
          ))}
        </div>
      )}

      {/* Actions */}
      <footer className="flex items-center justify-between pt-2 border-t border-white/30">
        <div className="flex items-center gap-1">
          <button
            onClick={toggleLike}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full transition-all ${
              isLiked ? "bg-sphere-pink/25 text-sphere-pink" : "hover:bg-white/40 text-muted-foreground"
            }`}
          >
            <Heart className={`w-4 h-4 transition-transform ${isLiked ? "fill-current scale-110" : ""}`} />
            <span className="text-[11px] font-medium">{likeCount > 0 ? likeCount : "Like"}</span>
          </button>
          <button
            onClick={() => toggleSave(item.type, item.id)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full transition-all ${
              saved ? "bg-sphere-yellow/30 text-foreground" : "hover:bg-white/40 text-muted-foreground"
            }`}
          >
            <Bookmark className={`w-4 h-4 transition-transform ${saved ? "fill-current scale-110" : ""}`} />
            <span className="text-[11px] font-medium">{saved ? "Saved" : "Save"}</span>
          </button>
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full hover:bg-white/40 text-muted-foreground transition-all"
          >
            <Share2 className="w-4 h-4" />
            <span className="text-[11px] font-medium">Share</span>
          </button>
        </div>
        <Link
          to={item.link}
          className="text-[11px] font-semibold bg-foreground text-background px-3 py-1.5 rounded-full hover:opacity-90 transition-opacity"
        >
          View
        </Link>
      </footer>
    </article>
  );
};

type FeedFilters = {
  industries: string[];
  stages: string[];
  activities: string[];
  sizes: string[];
  tech: string[];
  fundingRange: number;
  sortBy: string;
} | null;

const matchesFilters = (item: FeedItem, f: FeedFilters): boolean => {
  if (!f) return true;
  const tags = (item.tags || []).map((t) => t.toLowerCase());
  const groups = [f.industries, f.activities, f.tech].filter((g) => g && g.length > 0);
  if (groups.length === 0) return true;
  // Item must match at least one tag from each active group
  return groups.every((g) => g.some((v) => tags.includes(v.toLowerCase())));
};

const sortItems = (items: FeedItem[], sortBy: string | undefined): FeedItem[] => {
  if (!sortBy || sortBy === "Trending" || sortBy === "Latest") {
    return [...items].sort((a, b) => b.createdAt - a.createdAt);
  }
  return items;
};

const FeedCenter = () => {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FeedFilters>(null);

  const loadFeed = async () => {
    setLoading(true);
    try {
      const [posts, events, projects, creators] = await Promise.all([
        supabase.from("startup_posts").select("id,title,description,tags,created_at,startup_id,media_url").eq("status", "published").order("created_at", { ascending: false }).limit(8),
        supabase.from("startup_events").select("id,title,description,category_tags,created_at,start_datetime,banner_url,startup_id").eq("status", "published").order("created_at", { ascending: false }).limit(5),
        supabase.from("startup_projects").select("id,title,problem_statement,skills_required,created_at,image_url,startup_id").eq("status", "published").order("created_at", { ascending: false }).limit(5),
        supabase.from("creator_content").select("id,title,subtitle,keyword_tags,created_at,creator_id,cover_image_url").eq("status", "published").order("created_at", { ascending: false }).limit(5),
      ]);

      // Lookup names
      const startupIds = Array.from(new Set([
        ...(posts.data || []).map((p) => p.startup_id),
        ...(events.data || []).map((e) => e.startup_id),
        ...(projects.data || []).map((pr) => pr.startup_id),
      ].filter(Boolean)));
      const creatorIds = Array.from(new Set([...(creators.data || []).map((c) => c.creator_id)].filter(Boolean)));
      const [startupNames, creatorNames] = await Promise.all([
        startupIds.length
          ? supabase.from("startup_profiles").select("id,startup_name").in("id", startupIds)
          : Promise.resolve({ data: [] as { id: string; startup_name: string }[] }),
        creatorIds.length
          ? supabase.from("creator_profiles").select("id,full_name").in("id", creatorIds)
          : Promise.resolve({ data: [] as { id: string; full_name: string }[] }),
      ]);
      const startupMap = new Map((startupNames.data || []).map((s: any) => [s.id, s.startup_name]));
      const creatorMap = new Map((creatorNames.data || []).map((c: any) => [c.id, c.full_name]));

      const merged: FeedItem[] = [
        ...(posts.data || []).map((p: any): FeedItem => ({
          id: p.id, type: "post", author: startupMap.get(p.startup_id) || "Startup", authorRole: "Startup",
          timestamp: timeAgo(p.created_at), title: p.title, description: p.description || "",
          tags: p.tags || [], link: `/startup/${p.startup_id}`,
          accent: accents.post.grad, icon: BookOpen, createdAt: new Date(p.created_at).getTime(),
          mediaUrl: p.media_url || null,
          followId: p.startup_id, followTarget: "startup",
        })),
        ...(events.data || []).map((e: any): FeedItem => ({
          id: e.id, type: "event", author: startupMap.get(e.startup_id) || "Event", authorRole: "Event",
          timestamp: timeAgo(e.created_at), title: e.title, description: e.description || "",
          tags: e.category_tags || [], link: e.startup_id ? `/startup/${e.startup_id}` : `/events/${e.id}`,
          accent: accents.event.grad, icon: Calendar, createdAt: new Date(e.created_at).getTime(),
          mediaUrl: e.banner_url || null,
          followId: (e as any).startup_id || null, followTarget: "startup",
        })),
        ...(projects.data || []).map((pr: any): FeedItem => ({
          id: pr.id, type: "project", author: startupMap.get(pr.startup_id) || "Project", authorRole: "Startup",
          timestamp: timeAgo(pr.created_at), title: pr.title, description: pr.problem_statement || "",
          tags: pr.skills_required || [], link: pr.startup_id ? `/startup/${pr.startup_id}` : `/projects/${pr.id}`,
          accent: accents.project.grad, icon: Briefcase, createdAt: new Date(pr.created_at).getTime(),
          mediaUrl: pr.image_url || null,
          followId: (pr as any).startup_id || null, followTarget: "startup",
        })),
        ...(creators.data || []).map((c: any): FeedItem => ({
          id: c.id, type: "creator", author: creatorMap.get(c.creator_id) || "Creator", authorRole: "Creator",
          timestamp: timeAgo(c.created_at), title: c.title, description: c.subtitle || "",
          tags: c.keyword_tags || [], link: `/creators`,
          accent: accents.creator.grad, icon: BookOpen, createdAt: new Date(c.created_at).getTime(),
          mediaUrl: c.cover_image_url || null,
          followId: c.creator_id, followTarget: "creator",
        })),
      ].sort((a, b) => b.createdAt - a.createdAt);

      setItems(merged.length ? merged : FALLBACK_ITEMS);
    } catch {
      setItems(FALLBACK_ITEMS);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadFeed();
    // Realtime: refresh when new posts arrive
    const channel = supabase
      .channel("home-feed-live")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "startup_posts" }, () => loadFeed())
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "startup_events" }, () => loadFeed())
      .subscribe();

    // Listen for filter events from FeedLeftSidebar
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail as FeedFilters;
      setFilters(detail);
    };
    window.addEventListener("feed:apply-filters", handler);

    return () => {
      supabase.removeChannel(channel);
      window.removeEventListener("feed:apply-filters", handler);
    };
  }, []);

  const visibleItems = sortItems(items.filter((i) => matchesFilters(i, filters)), filters?.sortBy);

  return (
    <div className="space-y-6 min-w-0">
      <TrendingRail />
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-base">Your Feed</h2>
          {filters ? (
            <span className="text-[11px] font-medium text-foreground bg-sphere-blue/20 px-2.5 py-0.5 rounded-full">
              Filtered · {visibleItems.length} {visibleItems.length === 1 ? "result" : "results"}
            </span>
          ) : (
            <span className="text-[11px] text-muted-foreground">Personalized for you</span>
          )}
        </div>
        {loading ? (
          <div className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="glass-card rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-3 w-32" />
                    <Skeleton className="h-2 w-20" />
                  </div>
                </div>
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-5/6" />
              </div>
            ))}
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 text-center">
            <p className="font-display font-semibold mb-1">{filters ? "No matches" : "Welcome 👋"}</p>
            <p className="text-sm text-muted-foreground">
              {filters
                ? "Try adjusting or clearing your filters to see more posts."
                : "Start exploring startups, creators, and opportunities tailored to your interests."}
            </p>
          </div>
        ) : (
          visibleItems.map((item) => <FeedItemCard key={`${item.type}-${item.id}`} item={item} />)
        )}
      </div>
      <RecommendedForYou />
    </div>
  );
};

export default FeedCenter;
