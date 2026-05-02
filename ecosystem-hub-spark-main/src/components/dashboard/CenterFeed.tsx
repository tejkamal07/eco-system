import heroIllustration from "@/assets/hero-illustration.png";
import eventPitch from "@/assets/event-pitch.jpg";
import eventEco from "@/assets/event-eco.jpg";
import eventFood from "@/assets/event-food.jpg";
import nanofoodsThumb from "@/assets/nanofoods-thumb.jpg";
import nanofoodsSpotlight from "@/assets/nanofoods-spotlight.jpg";
import globalSummit from "@/assets/global-summit.jpg";
import {
  ChevronRight,
  Heart,
  MessageSquare,
  MessageCircle,
  MoreHorizontal,
  Share2,
  TrendingUp,
  Calendar,
  Briefcase,
  Users,
  UserPlus,
  Settings,
  Search,
  Rocket,
  ArrowRight,
  Quote,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { useFollow } from "@/hooks/useFollow";
import { useEffect, useRef, useState } from "react";

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          const dur = 1800;
          const start = performance.now();
          const step = (now: number) => {
            const p = Math.min((now - start) / dur, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setCount(Math.floor(eased * target));
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.5 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [target]);

  return (
    <span ref={ref}>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

const featureCards = [
  {
    icon: TrendingUp,
    title: "Trending Startups",
    desc: "Explore rising startups and funding stories.",
    btn: "Browse Startups",
    href: "/discover",
    bg: "bg-sphere-blue/15",
    accent: "sphere-blue",
  },
  {
    icon: Calendar,
    title: "Upcoming Events",
    desc: "Discover summits, meetups, and demo days.",
    btn: "View Events",
    href: "/events",
    bg: "bg-sphere-pink/15",
    accent: "sphere-pink",
  },
  {
    icon: Briefcase,
    title: "Featured Projects",
    desc: "Find collaborations, gigs, and open opportunities.",
    btn: "Find Projects",
    href: "/projects",
    bg: "bg-sphere-yellow/15",
    accent: "sphere-yellow",
  },
  {
    icon: Users,
    title: "Top Creators",
    desc: "Learn from experts, mentors, and builders.",
    btn: "Meet Creators",
    href: "/creators",
    bg: "bg-sphere-green/15",
    accent: "sphere-green",
  },
];

const startups = [
  {
    id: "nanofoods",
    name: "NanoFoods",
    cat: "Health Tech",
    desc: "Revolutionary micro-nutrition platform for wellness.",
    img: nanofoodsThumb,
  },
  {
    id: "stylefusion",
    name: "StyleFusion",
    cat: "Fashion Tech",
    desc: "AI-powered sustainable fashion marketplace.",
    img: eventEco,
  },
  {
    id: "greenvolt",
    name: "GreenVolt",
    cat: "Sustainability",
    desc: "Smart energy solutions for urban communities.",
    img: eventFood,
  },
];

const events = [
  { id: "pitch-night", img: eventPitch, title: "Startup Pitch Night", date: "July 12, 2026" },
  { id: "ecothreads", img: eventEco, title: "EcoThreads", date: "Sustainable Fashion" },
  { id: "tastetrackr", img: eventFood, title: "TasteTrackr", date: "FoodTech Demo Day" },
];

const steps = [
  { icon: UserPlus, title: "Create Account", desc: "Sign up in seconds with email or social login." },
  { icon: Settings, title: "Choose Your Role", desc: "Pick free, premium, creator, or startup access." },
  { icon: Search, title: "Explore & Engage", desc: "Discover startups, events, and collaborate." },
  { icon: Rocket, title: "Upgrade When Ready", desc: "Unlock premium features as you grow." },
];

export const CenterFeedBelow = () => {
  const { ref: storyRef, visible: storyVis } = useScrollReveal();
  const { ref: testRef, visible: testVis } = useScrollReveal();
  const { ref: ctaRef, visible: ctaVis } = useScrollReveal();

  return (
    <div className="space-y-5">
      {/* Two-column rearranged section */}
      <div
        ref={storyRef}
        className={`grid lg:grid-cols-[1.4fr_1fr] gap-4 ${storyVis ? "animate-reveal-up" : "opacity-0"}`}
        style={{ animationDelay: "0.06s" }}
      >
        {/* LEFT column: Spotlight + Event + Testimonials */}
        <div className="space-y-4 min-w-0">
        <div className="glass-card-hover rounded-2xl overflow-hidden">
  <div className="relative h-28 sm:h-32">
    <img
      src={nanofoodsSpotlight}
      alt="NanoFoods AI nutrition dashboard with charts"
      loading="lazy"
      className="w-full h-full object-cover"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-white/85 via-white/10 to-transparent" />
    <div className="absolute bottom-2 left-3">
      <span className="text-[8px] font-medium bg-sphere-green/60 backdrop-blur px-2 py-0.5 rounded-full">
        Startup Spotlight
      </span>
    </div>
  </div>

  <div className="p-3 space-y-1.5">
    <h3 className="font-display text-sm font-semibold leading-tight">
      NanoFoods: Redefining Nutrition Tech
    </h3>
    <p className="text-[11px] text-muted-foreground leading-snug">
      From a dorm room idea to a $2M seed round — personalized nutrition platform.
    </p>
    <Link
      to="/startup/nanofoods"
      className="inline-flex items-center gap-1 text-[11px] font-medium"
    >
      Read Story <ArrowRight className="w-3 h-3" />
    </Link>
  </div>
</div>

          <div className="glass-card-hover rounded-2xl overflow-hidden">
  <div className="relative h-28 sm:h-32">
    <img
      src={globalSummit}
      alt="Global Founders Summit"
      loading="lazy"
      className="w-full h-full object-cover"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-white/85 via-white/10 to-transparent" />
    <div className="absolute bottom-2 left-3">
      <span className="text-[8px] font-medium bg-sphere-blue/60 backdrop-blur px-2 py-0.5 rounded-full">
        Upcoming Event
      </span>
    </div>
  </div>

  <div className="p-3 space-y-1.5">
    <h3 className="font-display text-sm font-semibold leading-tight">
      Global Founders Summit 2026
    </h3>
    <p className="text-[11px] text-muted-foreground leading-snug">
      Join 3,000+ founders, investors, and creators.
    </p>
    <Link
      to="/events/global-summit"
      className="inline-flex items-center gap-1 text-[11px] font-medium"
    >
      View Event <ArrowRight className="w-3 h-3" />
    </Link>
  </div>
</div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 auto-rows-fr">
            {[
              {
                text: "StartupSphere helped us get discovered faster than any other platform. We landed our first investor within weeks.",
                name: "Eliana Torres",
                role: "Co-Founder, NanoFoods",
                color: "sphere-blue",
              },
              {
                text: "The premium creator tools made publishing effortless. My audience grew 3x in two months — and I'm monetizing content I love.",
                name: "Marcus Chen",
                role: "Creator & Mentor",
                color: "sphere-pink",
              },
              {
                text: "StartupSphere helped us connect with the right developers and scale our MVP faster than expected.",
                name: "Rahul Verma",
                role: "Startup Founder",
                color: "sphere-green",
              },
            ].map((q) => (
              <div key={q.name} className="glass-card-hover rounded-2xl p-4 flex flex-col">
                <Quote className={`w-5 h-5 text-${q.color}/50 mb-2`} />
                <p className="text-xs text-foreground leading-relaxed mb-3 font-medium flex-1">"{q.text}"</p>
                <div className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-full bg-${q.color}/25 flex items-center justify-center font-display font-bold text-[10px]`}
                  >
                    {q.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold">{q.name}</div>
                    <div className="text-[9px] text-muted-foreground">{q.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT column: Trending Topics + Who to Follow */}
        <div className="space-y-4 min-w-0">
          <div className="glass-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-sm">Trending Topics</h3>
              <TrendingUp className="w-4 h-4 text-sphere-pink" />
            </div>
            <div className="space-y-2">
              {[
                { tag: "#AIStartups", count: "2.4k posts", color: "sphere-blue" },
                { tag: "#ClimateTech", count: "1.8k posts", color: "sphere-green" },
                { tag: "#FoundersLife", count: "1.2k posts", color: "sphere-pink" },
                { tag: "#SeedFunding", count: "980 posts", color: "sphere-yellow" },
                { tag: "#RemoteTeams", count: "742 posts", color: "sphere-blue" },
              ].map((t) => (
                <div
                  key={t.tag}
                  className="flex items-center justify-between hover:bg-muted/40 rounded-lg px-2 py-1.5 cursor-pointer transition-colors"
                >
                  <div>
                    <div className={`text-xs font-semibold text-${t.color}`}>{t.tag}</div>
                    <div className="text-[10px] text-muted-foreground">{t.count}</div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                </div>
              ))}
            </div>
          </div>

          <div
            ref={testRef}
            className={`glass-card rounded-2xl p-4 space-y-3 ${testVis ? "animate-reveal-up" : "opacity-0"}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-sm">Community Feed</h3>
              <a href="#" className="text-[10px] text-muted-foreground hover:text-foreground flex items-center gap-0.5">
                Show All <ChevronRight className="w-3 h-3" />
              </a>
            </div>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-sphere-green flex items-center justify-center text-white font-bold text-[10px] shrink-0">
                  SL
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold">Samantha Lee</span>
                    <span className="text-[10px] text-muted-foreground">• 5h ago</span>
                    <MoreHorizontal className="w-4 h-4 text-muted-foreground ml-auto cursor-pointer" />
                  </div>
                  <div className="text-[10px] text-muted-foreground">HealthTech Innovations</div>
                  <p className="text-xs text-foreground leading-relaxed">
                    Excited to share a new wearable device for health monitoring!{" "}
                    <span className="text-sphere-blue font-medium">#HealthTech #Startup</span>
                  </p>
                  <div className="flex items-center gap-3 pt-1 flex-wrap">
                    <button className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-sphere-pink transition-colors">
                      <Heart className="w-3.5 h-3.5" /> 150
                    </button>
                    <button className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-sphere-blue transition-colors">
                      <MessageSquare className="w-3.5 h-3.5" /> 22
                    </button>
                    <button className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-sphere-yellow transition-colors">
                      <MessageCircle className="w-3.5 h-3.5" /> 18
                    </button>
                    <button className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-sphere-green transition-colors">
                      <Share2 className="w-3.5 h-3.5" /> 18
                    </button>
                  </div>
                </div>
              </div>

              <div className="border-t border-border/40" />

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-sphere-pink flex items-center justify-center text-white font-bold text-[10px] shrink-0">
                  DK
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold">Daniel Kim</span>
                    <span className="text-[10px] text-muted-foreground">• 2h ago</span>
                    <MoreHorizontal className="w-4 h-4 text-muted-foreground ml-auto cursor-pointer" />
                  </div>
                  <div className="text-[10px] text-muted-foreground">AI &amp; Product Strategy</div>
                  <p className="text-xs text-foreground leading-relaxed">
                    Just wrapped a workshop on shipping AI features without burning runway. Slides dropping soon!{" "}
                    <span className="text-sphere-pink font-medium">#AIStartups #Product</span>
                  </p>
                  <div className="flex items-center gap-3 pt-1 flex-wrap">
                    <button className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-sphere-pink transition-colors">
                      <Heart className="w-3.5 h-3.5" /> 92
                    </button>
                    <button className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-sphere-blue transition-colors">
                      <MessageSquare className="w-3.5 h-3.5" /> 14
                    </button>
                    <button className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-sphere-yellow transition-colors">
                      <MessageCircle className="w-3.5 h-3.5" /> 9
                    </button>
                    <button className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-sphere-green transition-colors">
                      <Share2 className="w-3.5 h-3.5" /> 11
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Band */}
      <div
        ref={ctaRef}
        className={`glass-card rounded-2xl p-8 text-center space-y-4 gradient-mesh ${ctaVis ? "animate-reveal-up" : "opacity-0"}`}
      >
        <h2 className="font-display text-xl sm:text-2xl font-bold max-w-lg mx-auto leading-tight">
          Join the ecosystem built for startups, creators, and innovators.
        </h2>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/signup"
            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-sphere-blue to-sphere-pink text-foreground font-semibold text-sm hover:shadow-[0_0_24px_hsl(var(--sphere-pink)/0.5)] transition-all duration-200 active:scale-[0.97] shadow-md"
          >
            Join for Free
          </Link>
          <Link
            to="/signup?role=creator"
            className="px-6 py-2.5 rounded-full bg-white/80 backdrop-blur border-2 border-sphere-pink text-foreground font-semibold text-sm hover:bg-sphere-pink/15 transition-colors active:scale-[0.97]"
          >
            Become a Creator
          </Link>
        </div>
      </div>
    </div>
  );
};

function StartupCard({ s }: { s: { id: string; name: string; cat: string; desc: string; img: string } }) {
  const { isFollowing, followerCount, toggle, loading } = useFollow("startup", s.id, 248);
  return (
    <div className="glass-card-hover rounded-2xl overflow-hidden">
      <Link to={`/startup/${s.id}`} className="block">
        <img src={s.img} alt={s.name} loading="lazy" className="w-full h-24 object-cover" />
      </Link>
      <div className="p-3 space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="font-display font-semibold text-xs">{s.name}</span>
          <span className="text-[9px] bg-sphere-green/25 px-2 py-0.5 rounded-full">{s.cat}</span>
        </div>
        <p className="text-[10px] text-muted-foreground leading-relaxed">{s.desc}</p>
        <div className="text-[9px] text-muted-foreground">
          <span className="font-semibold text-foreground tabular-nums">{followerCount.toLocaleString()}</span> followers
        </div>
        <div className="flex gap-2 pt-0.5">
          <Link
            to={`/startup/${s.id}`}
            className="text-[10px] font-medium bg-white/80 backdrop-blur border border-border px-2.5 py-1 rounded-full hover:bg-gradient-to-r hover:from-sphere-blue/30 hover:to-sphere-pink/30 transition-all active:scale-[0.97]"
          >
            View Profile
          </Link>
          <button
            onClick={toggle}
            disabled={loading}
            aria-pressed={isFollowing}
            className={`text-[10px] font-medium px-2.5 py-1 rounded-full transition-all active:scale-[0.97] disabled:opacity-60 ${
              isFollowing
                ? "bg-gradient-to-r from-sphere-blue to-sphere-pink text-foreground shadow-[0_0_12px_hsl(var(--sphere-pink)/0.4)]"
                : "bg-white/80 backdrop-blur border border-border hover:bg-muted/50"
            }`}
          >
            {isFollowing ? "Following" : "Follow"}
          </button>
        </div>
      </div>
    </div>
  );
}

const CenterFeed = () => {
  const { ref: heroRef, visible: heroVis } = useScrollReveal(0.1);
  const { ref: featureRef, visible: featureVis } = useScrollReveal();
  const { ref: eventsRef, visible: eventsVis } = useScrollReveal();
  const { ref: startupRef, visible: startupVis } = useScrollReveal();
  const { ref: newsRef, visible: newsVis } = useScrollReveal();
  const { ref: stepsRef, visible: stepsVis } = useScrollReveal();

  return (
    <div className="space-y-5">
      {/* Hero Banner */}
      <div
        ref={heroRef}
        className={`glass-card rounded-2xl overflow-hidden ${heroVis ? "animate-reveal-up" : "opacity-0"}`}
      >
        <div className="flex flex-col sm:flex-row items-center gap-4 p-6 sm:p-8">
          <div className="flex-1 space-y-4">
            <h1 className="font-display text-2xl lg:text-[28px] font-bold leading-tight text-foreground">
              Discover, Connect &amp; Grow Your <span className="text-gradient">Startup Ecosystem</span>
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-md">
              Explore startups, projects, opportunities &amp; events across categories. Connect with premium creators,
              verified startups, and the wider innovation community.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                to="/signup"
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-sphere-blue to-sphere-pink text-foreground text-sm font-semibold hover:shadow-[0_0_24px_hsl(var(--sphere-pink)/0.5)] transition-all duration-200 active:scale-[0.97] shadow-md"
              >
                Join for Free
              </Link>
              <Link
                to="/pricing"
                className="px-5 py-2.5 rounded-full bg-white/80 backdrop-blur border-2 border-sphere-pink text-foreground text-sm font-semibold hover:bg-sphere-pink/15 hover:shadow-[0_0_24px_hsl(var(--sphere-pink)/0.4)] transition-all duration-200 active:scale-[0.97]"
              >
                Explore Premium
              </Link>
            </div>
          </div>
          <img
            src={heroIllustration}
            alt="Startup ecosystem illustration with founders, creators and investors collaborating"
            className="w-44 sm:w-52 lg:w-60 animate-float-slow drop-shadow-lg"
            loading="eager"
          />
        </div>
      </div>

      {/* Feature Cards */}
      <div
        ref={featureRef}
        className={`grid grid-cols-2 lg:grid-cols-4 gap-3 ${featureVis ? "animate-reveal-up" : "opacity-0"}`}
      >
        {featureCards.map((c, i) => (
          <div
            key={c.title}
            className="glass-card-hover rounded-2xl p-4 flex flex-col gap-3"
            style={{ animationDelay: `${i * 0.06}s` }}
          >
            <div className={`w-9 h-9 rounded-xl ${c.bg} flex items-center justify-center`}>
              <c.icon className={`w-4 h-4 text-${c.accent}`} />
            </div>
            <h3 className="font-display font-semibold text-sm">{c.title}</h3>
            <p className="text-[11px] text-muted-foreground leading-relaxed flex-1">{c.desc}</p>
            <Link
              to={c.href}
              className={`self-start text-[11px] font-medium ${c.bg} px-3 py-1.5 rounded-full hover:opacity-80 hover:shadow-[0_0_16px_hsl(var(--${c.accent})/0.5)] transition-all active:scale-[0.97]`}
            >
              {c.btn}
            </Link>
          </div>
        ))}
      </div>

      {/* Trending Events */}
      <div
        ref={eventsRef}
        className={`space-y-3 ${eventsVis ? "animate-reveal-up" : "opacity-0"}`}
        style={{ animationDelay: "0.06s" }}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display font-semibold text-base">Trending Events</h2>
          <Link
            to="/trending-events"
            className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
          >
            Show All <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {events.map((e) => (
            <div key={e.id} className="relative rounded-xl overflow-hidden group">
              <Link to={`/events/${e.id}`} className="block">
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={e.img}
                    alt={e.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />
              </Link>
              <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-white font-display font-semibold text-sm leading-tight truncate">{e.title}</div>
                  <div className="text-white/80 text-[10px] mt-0.5 truncate">{e.date}</div>
                </div>
                <Link
                  to={`/events/${e.id}`}
                  className="shrink-0 px-3 py-1 bg-white text-foreground text-[10px] font-semibold rounded-full shadow hover:bg-gradient-to-r hover:from-sphere-blue hover:to-sphere-pink hover:shadow-[0_0_16px_hsl(var(--sphere-pink)/0.6)] transition-all active:scale-[0.97]"
                >
                  Register
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Startup Cards */}
      <div
        ref={startupRef}
        className={`space-y-3 ${startupVis ? "animate-reveal-up" : "opacity-0"}`}
        style={{ animationDelay: "0.06s" }}
      >
        <h2 className="font-display font-semibold text-base">Discover Startups</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {startups.map((s) => (
            <StartupCard key={s.id} s={s} />
          ))}
        </div>
      </div>

      {/* Top News + Popular Freelancers row */}
      <div
        ref={newsRef}
        className={`grid sm:grid-cols-2 gap-4 ${newsVis ? "animate-reveal-up" : "opacity-0"}`}
        style={{ animationDelay: "0.06s" }}
      >
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-sm">Top News & Updates</h3>
            <a href="#" className="text-[10px] text-muted-foreground hover:text-foreground flex items-center gap-0.5">
              Show All <ChevronRight className="w-3 h-3" />
            </a>
          </div>
          <div className="flex gap-3">
            <img src={nanofoodsThumb} alt="NanoFoods" className="w-20 h-20 rounded-xl object-cover shrink-0" />
            <div className="space-y-1">
              <div className="font-display font-semibold text-sm">NanoFoods</div>
              <div className="text-[10px] text-muted-foreground">Next-Gen Nutrition</div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Lab-grown superfoods for sustainable nutrition breakthrough.
              </p>
              <span className="inline-flex items-center gap-1 text-[9px] font-medium bg-sphere-pink/20 px-2 py-0.5 rounded-full">
                🚀 Next-Gen Nutrition
              </span>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-sm">Popular Freelancers</h3>
          </div>
          {[
            { id: "emma-johnson", name: "Emma Johnson", role: "Graphic Design", stars: 5, bg: "bg-sphere-pink" },
            {
              id: "michael-rivera",
              name: "Michael Rivera",
              role: "Full Stack Developer",
              stars: 4,
              bg: "bg-sphere-blue",
            },
            { id: "sarah-kim", name: "Sarah Kim", role: "Digital Marketing Expert", stars: 4, bg: "bg-sphere-green" },
          ].map((f) => (
            <Link
              to={`/creator/${f.id}`}
              key={f.id}
              className="flex items-center gap-3 hover:bg-white/40 rounded-xl px-2 py-1.5 transition-colors -mx-2 cursor-pointer"
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-[10px] text-white ${f.bg}`}
              >
                {f.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold truncate">{f.name}</div>
                <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                  {f.role}
                  <span className="text-sphere-yellow ml-1">
                    {"★".repeat(f.stars)}
                    {"☆".repeat(5 - f.stars)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* How It Works */}
      <div
        ref={stepsRef}
        className={`glass-card rounded-2xl p-6 ${stepsVis ? "animate-reveal-up" : "opacity-0"}`}
        style={{ animationDelay: "0.06s" }}
      >
        <h2 className="font-display font-semibold text-base mb-5 text-center">How It Works</h2>
        <div className="grid grid-cols-4 gap-3 relative">
          {steps.map((s, i) => (
            <div key={s.title} className="relative flex flex-col items-center text-center gap-2.5">
              {i < steps.length - 1 && (
                <div className="hidden sm:block absolute top-5 left-[60%] w-[80%] h-px bg-gradient-to-r from-sphere-blue/40 to-sphere-pink/40" />
              )}
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sphere-blue/25 to-sphere-pink/15 flex items-center justify-center relative z-10 shadow-sm">
                <s.icon className="w-4 h-4 text-foreground" />
              </div>
              <h4 className="font-display font-semibold text-xs">{s.title}</h4>
              <p className="text-[10px] text-muted-foreground leading-relaxed max-w-[140px]">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CenterFeed;
