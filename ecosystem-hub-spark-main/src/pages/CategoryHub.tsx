import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Calendar,
  MapPin,
  Rocket,
  Sparkles,
  Users,
  Briefcase,
  FileText,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import FeedNavbar from "@/components/feed/FeedNavbar";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import {
  CATEGORIES,
  getCategoryBySlug,
  matchesCategory,
  type CategoryDef,
} from "@/lib/categories";

interface Startup {
  id: string;
  startup_name: string;
  tagline: string | null;
  industry: string | null;
  location: string | null;
  logo_url: string | null;
  cover_image_url: string | null;
}

interface Post {
  id: string;
  title: string;
  description: string | null;
  tags: string[] | null;
  media_url: string | null;
  startup_id: string;
  created_at: string;
}

interface EventRow {
  id: string;
  title: string;
  description: string | null;
  start_datetime: string | null;
  location: string | null;
  mode: string | null;
  banner_url: string | null;
  category_tags: string[] | null;
}

interface Project {
  id: string;
  title: string;
  problem_statement: string | null;
  skills_required: string[] | null;
  collaboration_type: string | null;
  image_url: string | null;
}

interface Creator {
  user_id: string;
  full_name: string | null;
  headline: string | null;
  short_bio: string | null;
  expertise_categories: string[] | null;
  profile_image_url: string | null;
  location: string | null;
}

const accentBg: Record<string, string> = {
  "sphere-blue": "bg-sphere-blue/20",
  "sphere-pink": "bg-sphere-pink/20",
  "sphere-yellow": "bg-sphere-yellow/20",
  "sphere-green": "bg-sphere-green/20",
};
const accentText: Record<string, string> = {
  "sphere-blue": "text-sphere-blue",
  "sphere-pink": "text-sphere-pink",
  "sphere-yellow": "text-sphere-yellow",
  "sphere-green": "text-sphere-green",
};
const accentRing: Record<string, string> = {
  "sphere-blue": "ring-sphere-blue/50 shadow-sphere-blue/30",
  "sphere-pink": "ring-sphere-pink/50 shadow-sphere-pink/30",
  "sphere-yellow": "ring-sphere-yellow/50 shadow-sphere-yellow/30",
  "sphere-green": "ring-sphere-green/50 shadow-sphere-green/30",
};

const SectionHeader = ({ icon: Icon, title, count }: { icon: any; title: string; count: number }) => (
  <div className="flex items-end justify-between mb-3">
    <h2 className="font-display text-lg font-semibold flex items-center gap-2">
      <Icon className="w-4 h-4 text-sphere-blue" /> {title}
    </h2>
    <span className="text-xs text-muted-foreground">{count} item{count === 1 ? "" : "s"}</span>
  </div>
);

const EmptyState = ({ message }: { message: string }) => (
  <div className="glass-card rounded-2xl p-8 text-center text-sm text-muted-foreground">
    {message}
  </div>
);

const SkeletonGrid = ({ count = 3, height = "h-44" }: { count?: number; height?: string }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <Skeleton key={i} className={`${height} rounded-2xl`} />
    ))}
  </div>
);

const CategoryHub = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const category = getCategoryBySlug(slug) ?? CATEGORIES[0];

  const [loading, setLoading] = useState(true);
  const [startups, setStartups] = useState<Startup[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [events, setEvents] = useState<EventRow[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [fadeKey, setFadeKey] = useState(0);

  const stripRef = useRef<HTMLDivElement>(null);
  const activeChipRef = useRef<HTMLButtonElement>(null);

  // Scroll active chip into view when category changes
  useEffect(() => {
    activeChipRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    setFadeKey((k) => k + 1);
  }, [category.slug]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const [startupRes, postRes, eventRes, projectRes, creatorRes] = await Promise.all([
          supabase
            .from("startup_profiles")
            .select("id, startup_name, tagline, industry, location, logo_url, cover_image_url")
            .limit(60),
          supabase
            .from("startup_posts")
            .select("id, title, description, tags, media_url, startup_id, created_at")
            .eq("status", "published")
            .order("created_at", { ascending: false })
            .limit(60),
          supabase
            .from("startup_events")
            .select("id, title, description, start_datetime, location, mode, banner_url, category_tags")
            .order("start_datetime", { ascending: true })
            .limit(60),
          supabase
            .from("startup_projects")
            .select("id, title, problem_statement, skills_required, collaboration_type, image_url")
            .limit(60),
          supabase
            .from("creator_profiles")
            .select("user_id, full_name, headline, short_bio, expertise_categories, profile_image_url, location")
            .limit(60),
        ]);

        if (cancelled) return;

        const filteredStartups = (startupRes.data ?? []).filter((s: any) =>
          matchesCategory(category, s.industry, s.tagline, s.startup_name)
        );
        const filteredPosts = (postRes.data ?? []).filter((p: any) =>
          matchesCategory(category, p.tags, p.title, p.description)
        );
        const filteredEvents = (eventRes.data ?? []).filter((e: any) =>
          matchesCategory(category, e.category_tags, e.title, e.description)
        );
        const filteredProjects = (projectRes.data ?? []).filter((pr: any) =>
          matchesCategory(category, pr.skills_required, pr.title, pr.problem_statement)
        );
        const filteredCreators = (creatorRes.data ?? []).filter((c: any) =>
          matchesCategory(category, c.expertise_categories, c.headline, c.short_bio)
        );

        setStartups(filteredStartups.slice(0, 9));
        setPosts(filteredPosts.slice(0, 6));
        setEvents(filteredEvents.slice(0, 6));
        setProjects(filteredProjects.slice(0, 6));
        setCreators(filteredCreators.slice(0, 8));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [category]);

  const totalCount = startups.length + posts.length + events.length + projects.length + creators.length;

  const scrollStrip = (dir: "left" | "right") => {
    stripRef.current?.scrollBy({ left: dir === "left" ? -240 : 240, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-muted/40 gradient-mesh">
      {/* Decorative background blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-24 left-16 w-72 h-72 rounded-full bg-[hsl(var(--sphere-blue)/0.1)] blur-3xl animate-float-slow" />
        <div className="absolute top-72 right-16 w-60 h-60 rounded-full bg-[hsl(var(--sphere-pink)/0.08)] blur-3xl animate-float" />
        <div className="absolute bottom-32 left-1/4 w-80 h-80 rounded-full bg-[hsl(var(--sphere-yellow)/0.06)] blur-3xl animate-float-slow" />
        <div className="absolute bottom-60 right-1/3 w-48 h-48 rounded-full bg-[hsl(var(--sphere-green)/0.08)] blur-3xl animate-float" />
      </div>

      <FeedNavbar />

      {/* Sticky category strip */}
      <div className="sticky top-14 z-40 backdrop-blur-xl bg-white/70 border-b border-white/40 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-6 py-3 relative">
          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollStrip("left")}
              className="hidden md:flex w-8 h-8 rounded-full glass-card items-center justify-center hover:scale-105 transition-transform shrink-0"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              ref={stripRef}
              className="flex items-center gap-2 overflow-x-auto scroll-smooth scrollbar-hide flex-1"
            >
              {CATEGORIES.map((c) => {
                const active = c.slug === category.slug;
                const Icon = c.icon;
                return (
                  <button
                    key={c.slug}
                    ref={active ? activeChipRef : undefined}
                    onClick={() => navigate(`/category/${c.slug}`)}
                    className={`group flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-300 shrink-0 active:scale-95 ${
                      active
                        ? `bg-white/80 text-foreground shadow-lg ring-2 ${accentRing[c.accent]}`
                        : "bg-white/40 backdrop-blur border border-white/40 text-muted-foreground hover:text-foreground hover:bg-white/70"
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${active ? accentText[c.accent] : ""}`} />
                    {c.name}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => scrollStrip("right")}
              className="hidden md:flex w-8 h-8 rounded-full glass-card items-center justify-center hover:scale-105 transition-transform shrink-0"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="max-w-[1400px] mx-auto px-4 lg:px-6 pt-8 pb-2">
        <div className="flex items-start gap-4">
          <div className={`w-14 h-14 rounded-2xl ${accentBg[category.accent]} flex items-center justify-center shrink-0 shadow-md`}>
            <category.icon className={`w-7 h-7 ${accentText[category.accent]}`} />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">
              {category.name}
            </h1>
            <p className="mt-1 text-muted-foreground text-[15px] max-w-2xl">
              {category.description} Discover startups, content, events, projects, and creators in this domain.
            </p>
            {!loading && (
              <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3" /> {totalCount} live result{totalCount === 1 ? "" : "s"} across the ecosystem
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div key={fadeKey} className="max-w-[1400px] mx-auto px-4 lg:px-6 py-6 space-y-10 animate-fade-in">
        {/* Top Startups */}
        <section>
          <SectionHeader icon={Rocket} title={`Top Startups in ${category.name}`} count={startups.length} />
          {loading ? (
            <SkeletonGrid />
          ) : startups.length === 0 ? (
            <EmptyState message={`No startups in ${category.name} yet — be the first to build one.`} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {startups.map((s) => (
                <Link
                  key={s.id}
                  to={`/startup/${s.id}`}
                  className="glass-card-hover rounded-2xl overflow-hidden flex flex-col group"
                >
                  <div className="aspect-[16/9] bg-gradient-to-br from-sphere-blue/30 via-sphere-pink/20 to-sphere-yellow/20 relative overflow-hidden">
                    {s.cover_image_url ? (
                      <img
                        src={s.cover_image_url}
                        alt={s.startup_name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Rocket className="w-10 h-10 text-foreground/30" />
                      </div>
                    )}
                  </div>
                  <div className="p-4 flex flex-col gap-2 flex-1">
                    <h3 className="font-display font-semibold text-foreground line-clamp-1">{s.startup_name}</h3>
                    {s.tagline && (
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{s.tagline}</p>
                    )}
                    <div className="flex flex-wrap gap-1.5 mt-auto pt-2">
                      {s.industry && (
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${accentBg[category.accent]} ${accentText[category.accent]} font-medium`}>
                          {s.industry}
                        </span>
                      )}
                      {s.location && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground flex items-center gap-1">
                          <MapPin className="w-2.5 h-2.5" /> {s.location}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Trending Posts */}
        <section>
          <SectionHeader icon={FileText} title="Trending Posts" count={posts.length} />
          {loading ? (
            <SkeletonGrid count={2} height="h-32" />
          ) : posts.length === 0 ? (
            <EmptyState message="No posts in this category yet." />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {posts.map((p) => (
                <div key={p.id} className="glass-card-hover rounded-2xl p-5 flex flex-col gap-2">
                  <h3 className="font-display font-semibold line-clamp-2">{p.title}</h3>
                  {p.description && (
                    <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">{p.description}</p>
                  )}
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {(p.tags ?? []).slice(0, 4).map((t) => (
                      <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Events & Hackathons */}
        <section>
          <SectionHeader icon={Calendar} title="Upcoming Events & Hackathons" count={events.length} />
          {loading ? (
            <SkeletonGrid />
          ) : events.length === 0 ? (
            <EmptyState message="No upcoming events in this category." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {events.map((e) => {
                const date = e.start_datetime ? new Date(e.start_datetime) : null;
                return (
                  <Link
                    key={e.id}
                    to={`/events/${e.id}`}
                    className="glass-card-hover rounded-2xl overflow-hidden flex flex-col group"
                  >
                    <div className="aspect-[16/9] bg-gradient-to-br from-sphere-pink/30 via-sphere-yellow/20 to-sphere-green/20 relative overflow-hidden">
                      {e.banner_url ? (
                        <img
                          src={e.banner_url}
                          alt={e.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Calendar className="w-10 h-10 text-foreground/30" />
                        </div>
                      )}
                    </div>
                    <div className="p-4 flex flex-col gap-2 flex-1">
                      <h3 className="font-display font-semibold line-clamp-2">{e.title}</h3>
                      {e.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{e.description}</p>
                      )}
                      <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-auto pt-2">
                        {date && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" /> {date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                          </span>
                        )}
                        {e.mode && (
                          <span className="px-2 py-0.5 rounded-full bg-sphere-green/20 text-sphere-green font-medium">
                            {e.mode}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Featured Projects */}
        <section>
          <SectionHeader icon={Briefcase} title="Featured Projects" count={projects.length} />
          {loading ? (
            <SkeletonGrid />
          ) : projects.length === 0 ? (
            <EmptyState message="No open projects in this category yet." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((pr) => (
                <Link
                  key={pr.id}
                  to={`/projects/${pr.id}`}
                  className="glass-card-hover rounded-2xl p-5 flex flex-col gap-2 group"
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-9 h-9 rounded-xl ${accentBg[category.accent]} flex items-center justify-center`}>
                      <Briefcase className={`w-4 h-4 ${accentText[category.accent]}`} />
                    </div>
                    {pr.collaboration_type && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                        {pr.collaboration_type}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display font-semibold line-clamp-2">{pr.title}</h3>
                  {pr.problem_statement && (
                    <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">{pr.problem_statement}</p>
                  )}
                  <div className="flex flex-wrap gap-1.5 mt-auto pt-2">
                    {(pr.skills_required ?? []).slice(0, 4).map((sk) => (
                      <span key={sk} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                        {sk}
                      </span>
                    ))}
                  </div>
                  <span className="text-[11px] font-medium text-foreground inline-flex items-center gap-1 mt-1 group-hover:gap-2 transition-all">
                    View project <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Top Creators */}
        <section>
          <SectionHeader icon={Users} title="Top Creators" count={creators.length} />
          {loading ? (
            <SkeletonGrid count={4} height="h-40" />
          ) : creators.length === 0 ? (
            <EmptyState message="No creators in this category yet." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {creators.map((c) => (
                <Link
                  key={c.user_id}
                  to={`/creator/${c.user_id}`}
                  className="glass-card-hover rounded-2xl p-5 flex flex-col items-center text-center gap-2"
                >
                  <div className={`w-16 h-16 rounded-full ${accentBg[category.accent]} flex items-center justify-center overflow-hidden`}>
                    {c.profile_image_url ? (
                      <img src={c.profile_image_url} alt={c.full_name ?? ""} loading="lazy" className="w-full h-full object-cover" />
                    ) : (
                      <Users className={`w-7 h-7 ${accentText[category.accent]}`} />
                    )}
                  </div>
                  <h3 className="font-display font-semibold text-sm line-clamp-1">{c.full_name ?? "Creator"}</h3>
                  {c.headline && (
                    <p className="text-xs text-muted-foreground line-clamp-2">{c.headline}</p>
                  )}
                  {c.location && (
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1 mt-1">
                      <MapPin className="w-2.5 h-2.5" /> {c.location}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default CategoryHub;
