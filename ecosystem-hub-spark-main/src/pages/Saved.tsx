import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, Trash2, Search, Rocket, Calendar, Users, Briefcase, BookOpen, Inbox, ArrowDownUp, X } from "lucide-react";
import FeedNavbar from "@/components/feed/FeedNavbar";
import { Skeleton } from "@/components/ui/skeleton";
import { useSavedItems, SavedItemType } from "@/hooks/useSavedItems";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

type EnrichedItem = {
  savedId: string;
  savedAt: string;
  type: SavedItemType;
  itemId: string;
  title: string;
  subtitle?: string;
  tags?: string[];
  link: string;
};

const tabConfig: { key: "all" | SavedItemType; label: string; icon: typeof Rocket }[] = [
  { key: "all", label: "All", icon: Bookmark },
  { key: "startup", label: "Startups", icon: Rocket },
  { key: "event", label: "Events", icon: Calendar },
  { key: "creator", label: "Creators", icon: Users },
  { key: "project", label: "Projects", icon: Briefcase },
  { key: "post", label: "Posts", icon: BookOpen },
];

const accent: Record<SavedItemType, { grad: string; chip: string; icon: typeof Rocket }> = {
  startup: { grad: "from-sphere-blue/20 to-sphere-green/10", chip: "bg-sphere-blue/25", icon: Rocket },
  event: { grad: "from-sphere-yellow/20 to-sphere-pink/10", chip: "bg-sphere-yellow/30", icon: Calendar },
  creator: { grad: "from-sphere-pink/20 to-sphere-blue/10", chip: "bg-sphere-pink/25", icon: Users },
  project: { grad: "from-sphere-green/20 to-sphere-blue/10", chip: "bg-sphere-green/25", icon: Briefcase },
  post: { grad: "from-sphere-pink/20 to-sphere-yellow/10", chip: "bg-sphere-pink/25", icon: BookOpen },
};

type SortKey = "recent" | "oldest" | "type";

const Saved = () => {
  const { user } = useAuth();
  const { items, loading, remove } = useSavedItems();
  const [enriched, setEnriched] = useState<EnrichedItem[]>([]);
  const [enriching, setEnriching] = useState(true);
  const [tab, setTab] = useState<"all" | SavedItemType>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("recent");

  useEffect(() => {
    const enrich = async () => {
      if (!items.length) {
        setEnriched([]);
        setEnriching(false);
        return;
      }
      setEnriching(true);
      const byType = items.reduce<Record<SavedItemType, string[]>>(
        (acc, i) => {
          acc[i.item_type].push(i.item_id);
          return acc;
        },
        { startup: [], event: [], creator: [], project: [], post: [] }
      );

      const [startups, events, creators, projects, posts] = await Promise.all([
        byType.startup.length ? supabase.from("startup_profiles").select("id,startup_name,short_description,industry").in("id", byType.startup) : Promise.resolve({ data: [] }),
        byType.event.length ? supabase.from("startup_events").select("id,title,description,start_datetime,category_tags").in("id", byType.event) : Promise.resolve({ data: [] }),
        byType.creator.length ? supabase.from("creator_profiles").select("id,full_name,headline,expertise_categories").in("id", byType.creator) : Promise.resolve({ data: [] }),
        byType.project.length ? supabase.from("startup_projects").select("id,title,problem_statement,skills_required").in("id", byType.project) : Promise.resolve({ data: [] }),
        byType.post.length ? supabase.from("startup_posts").select("id,title,description,tags,startup_id").in("id", byType.post) : Promise.resolve({ data: [] }),
      ]);

      const lookup = (type: SavedItemType, id: string): EnrichedItem | null => {
        if (type === "startup") {
          const s = (startups.data || []).find((x: any) => x.id === id);
          return s ? { savedId: "", savedAt: "", type, itemId: id, title: s.startup_name, subtitle: s.short_description, tags: s.industry ? [s.industry] : [], link: `/startup/${id}` } : null;
        }
        if (type === "event") {
          const e = (events.data || []).find((x: any) => x.id === id);
          return e ? { savedId: "", savedAt: "", type, itemId: id, title: e.title, subtitle: e.start_datetime ? new Date(e.start_datetime).toLocaleDateString() : e.description, tags: e.category_tags || [], link: `/events/${id}` } : null;
        }
        if (type === "creator") {
          const c = (creators.data || []).find((x: any) => x.id === id);
          return c ? { savedId: "", savedAt: "", type, itemId: id, title: c.full_name || "Creator", subtitle: c.headline, tags: c.expertise_categories || [], link: `/creator/${id}` } : null;
        }
        if (type === "project") {
          const p = (projects.data || []).find((x: any) => x.id === id);
          return p ? { savedId: "", savedAt: "", type, itemId: id, title: p.title, subtitle: p.problem_statement, tags: p.skills_required || [], link: `/projects/${id}` } : null;
        }
        if (type === "post") {
          const p = (posts.data || []).find((x: any) => x.id === id);
          return p ? { savedId: "", savedAt: "", type, itemId: id, title: p.title, subtitle: p.description, tags: p.tags || [], link: `/startup/${p.startup_id}` } : null;
        }
        return null;
      };

      const result: EnrichedItem[] = items
        .map((i) => {
          const e = lookup(i.item_type, i.item_id);
          if (!e) return { savedId: i.id, savedAt: i.saved_at, type: i.item_type, itemId: i.item_id, title: "Item unavailable", subtitle: "Original content may have been removed.", tags: [], link: "#" };
          return { ...e, savedId: i.id, savedAt: i.saved_at };
        });
      setEnriched(result);
      setEnriching(false);
    };
    enrich();
  }, [items]);

  const filtered = useMemo(() => {
    const base = enriched.filter((i) => {
      if (tab !== "all" && i.type !== tab) return false;
      if (query && !i.title.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
    const sorted = [...base];
    if (sort === "recent") sorted.sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime());
    else if (sort === "oldest") sorted.sort((a, b) => new Date(a.savedAt).getTime() - new Date(b.savedAt).getTime());
    else sorted.sort((a, b) => a.type.localeCompare(b.type) || a.title.localeCompare(b.title));
    return sorted;
  }, [enriched, tab, query, sort]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: enriched.length };
    enriched.forEach((i) => (map[i.type] = (map[i.type] || 0) + 1));
    return map;
  }, [enriched]);

  return (
    <div className="min-h-screen bg-muted/40 gradient-mesh">
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-sphere-blue/10 blur-3xl animate-float-slow" />
        <div className="absolute top-60 right-20 w-64 h-64 rounded-full bg-sphere-pink/10 blur-3xl animate-float" />
        <div className="absolute bottom-40 left-1/3 w-80 h-80 rounded-full bg-sphere-yellow/10 blur-3xl animate-float-slow" />
      </div>

      <FeedNavbar />

      <main className="max-w-[1200px] mx-auto px-4 lg:px-6 py-8 space-y-6">
        {/* Header */}
        <header className="space-y-2">
          <div className="flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-sphere-yellow fill-sphere-yellow/40" />
            <h1 className="font-display font-bold text-2xl">Saved Items</h1>
          </div>
          <p className="text-sm text-muted-foreground">Access everything you've bookmarked for later.</p>
        </header>

        {!user && (
          <div className="glass-card rounded-2xl p-8 text-center space-y-3">
            <p className="font-display font-semibold">Log in to view your saved items</p>
            <Link to="/login" className="inline-block text-sm font-semibold bg-foreground text-background px-5 py-2 rounded-full hover:opacity-90 transition-opacity">
              Log in
            </Link>
          </div>
        )}

        {user && (
          <>
            {/* Search + Sort */}
            <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search saved items"
                  className="w-full pl-9 pr-9 py-2 rounded-full bg-white/70 backdrop-blur border border-white/50 text-sm focus:outline-none focus:ring-2 focus:ring-sphere-blue/40"
                />
                {query && (
                  <button
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-muted transition-colors"
                  >
                    <X className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 glass-card rounded-full px-3 py-1.5">
                <ArrowDownUp className="w-3.5 h-3.5 text-muted-foreground" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="bg-transparent text-xs font-medium text-foreground focus:outline-none cursor-pointer"
                >
                  <option value="recent">Recently saved</option>
                  <option value="oldest">Oldest first</option>
                  <option value="type">By type</option>
                </select>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-2">
              {tabConfig.map(({ key, label, icon: Icon }) => {
                const active = tab === key;
                const count = counts[key] || 0;
                return (
                  <button
                    key={key}
                    onClick={() => setTab(key)}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all ${
                      active ? "bg-foreground text-background shadow-md" : "glass-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${active ? "bg-background/20" : "bg-muted"}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Grid */}
            {loading || enriching ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="glass-card rounded-2xl p-5 space-y-3">
                    <Skeleton className="h-24 w-full rounded-xl" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-5/6" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="glass-card rounded-2xl p-12 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-sphere-yellow/20 flex items-center justify-center mx-auto">
                  <Inbox className="w-7 h-7 text-sphere-yellow" />
                </div>
                <p className="font-display font-semibold text-lg">
                  {enriched.length === 0 ? "Nothing saved yet" : "No matches"}
                </p>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                  {enriched.length === 0
                    ? "You haven't saved anything yet. Start exploring and bookmark items to access them here."
                    : "Try a different tab or clear your search."}
                </p>
                {enriched.length === 0 && (
                  <Link to="/feed" className="inline-block text-sm font-semibold bg-foreground text-background px-5 py-2 rounded-full hover:opacity-90 transition-opacity">
                    Explore the feed
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((item) => {
                  const cfg = accent[item.type];
                  const Icon = cfg.icon;
                  return (
                    <article
                      key={item.savedId}
                      className={`glass-card rounded-2xl p-5 space-y-3 bg-gradient-to-br ${cfg.grad} hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 animate-fade-in flex flex-col`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className={`w-10 h-10 rounded-xl ${cfg.chip} flex items-center justify-center shrink-0`}>
                          <Icon className="w-5 h-5 text-foreground" />
                        </div>
                        <span className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">
                          {item.type}
                        </span>
                      </div>

                      <div className="flex-1 space-y-1.5 min-w-0">
                        <h3 className="font-display font-bold text-base leading-snug line-clamp-2">{item.title}</h3>
                        {item.subtitle && (
                          <p className="text-[12px] text-muted-foreground leading-relaxed line-clamp-3">{item.subtitle}</p>
                        )}
                      </div>

                      {item.tags && item.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {item.tags.slice(0, 3).map((t) => (
                            <span key={t} className="text-[9px] font-medium px-2 py-0.5 rounded-full bg-white/60 text-muted-foreground">
                              {t}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center gap-2 pt-2 border-t border-white/30">
                        <Link
                          to={item.link}
                          className="flex-1 text-center text-[11px] font-semibold bg-foreground text-background py-1.5 rounded-full hover:opacity-90 transition-opacity"
                        >
                          View
                        </Link>
                        <button
                          onClick={() => remove(item.savedId)}
                          className="p-1.5 rounded-full bg-white/60 hover:bg-destructive/20 hover:text-destructive transition-all"
                          aria-label="Remove"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default Saved;
