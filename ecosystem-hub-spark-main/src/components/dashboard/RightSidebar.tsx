import {
  Globe,
  PaintBucket,
  Brain,
  Megaphone,
  ChevronRight,
  Blocks,
  Shirt,
  Activity,
  Heart,
  MessageSquare,
  Share2,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useScrollReveal } from "@/hooks/useScrollReveal";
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

const stats = [
  { label: "Startups", value: 20000, suffix: "+" },
  { label: "Creators", value: 15000, suffix: "+" },
  { label: "Members", value: 50000, suffix: "+" },
  { label: "Events", value: 120, suffix: "+" },
];

const upworkCategories = [
  { icon: Globe, label: "Web Development", slug: "web-development" },
  { icon: PaintBucket, label: "Design & Creative", slug: "design-creative" },
  { icon: Brain, label: "AI & Machine Learning", slug: "ai-machine-learning" },
  { icon: Megaphone, label: "Social Media Marketing", slug: "social-media-marketing" },
];

const projects = [
  {
    icon: Blocks,
    label: "Blockchain Platform",
    desc: "Building decentralized finance solutions for emerging markets.",
    slug: "blockchain-platform",
  },
  {
    icon: Shirt,
    label: "FashionTech Startup",
    desc: "Shopping reimagined with AI-powered personal styling.",
    slug: "fashiontech-startup",
  },
  {
    icon: Activity,
    label: "HealthTech Monitoring",
    desc: "Real-time patient monitoring with wearable IoT devices.",
    slug: "healthtech-monitoring",
  },
];

const trending = [
  { id: "nanofoods", name: "NanoFoods", sub: "Next-Gen Nutrition", color: "bg-sphere-green" },
  { id: "stylefusion", name: "StyleFusion", sub: "Fashion Tech", color: "bg-sphere-pink" },
  { id: "artistichub", name: "ArtisticHub", sub: "Creative Arts", color: "bg-sphere-yellow" },
];

const RightSidebar = () => {
  const { ref, visible } = useScrollReveal();

  return (
    <aside ref={ref} className={`space-y-4 ${visible ? "animate-reveal-right" : "opacity-0"}`}>
      {/* Live Community Stats */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="font-display font-semibold text-sm mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-sphere-blue" /> Community Stats
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="text-center bg-white/50 rounded-xl py-3 border border-white/40">
              <div className="font-display text-lg font-bold text-foreground tabular-nums">
                <AnimatedCounter target={s.value} suffix={s.suffix} />
              </div>
              <div className="text-[10px] text-muted-foreground mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Trending Now */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="font-display font-semibold text-sm mb-4">🔥 Trending Now</h3>
        <div className="space-y-3">
          {trending.map((t) => (
            <Link
              key={t.name}
              to={`/startup/${t.id}`}
              className="flex items-center gap-3 hover:bg-white/40 rounded-xl px-2 py-1.5 transition-colors cursor-pointer"
            >
              <div className={`w-8 h-8 rounded-full ${t.color}/30 flex items-center justify-center text-xs font-bold`}>
                {t.name[0]}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold">{t.name}</div>
                <div className="text-[10px] text-muted-foreground">{t.sub}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Top Up-Work Categories */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="font-display font-semibold text-sm mb-3">Top Up-Work Categories</h3>
        <div className="space-y-1">
          {upworkCategories.map((c) => (
            <Link
              key={c.label}
              to={`/category/${c.slug}`}
              className="w-full flex items-center gap-3 px-2 py-2 rounded-xl text-xs text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors duration-200"
            >
              <c.icon className="w-4 h-4 text-sphere-blue" />
              <span className="flex-1 text-left">{c.label}</span>
              <ChevronRight className="w-3 h-3" />
            </Link>
          ))}
        </div>
      </div>

      {/* Explore Projects */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-semibold text-sm">Explore Projects</h3>
          <Link
            to="/projects"
            className="text-[10px] font-semibold px-3 py-1 rounded-full bg-gradient-to-r from-sphere-blue/40 to-sphere-pink/40 text-foreground transition-all duration-200 hover:scale-105 hover:shadow-[0_0_18px_hsl(var(--sphere-pink)/0.45)] active:scale-95"
          >
            Show All
          </Link>
        </div>
        <div className="space-y-3">
          {projects.map((p) => (
            <Link
              key={p.label}
              to={`/projects/${p.slug}`}
              className="flex items-start gap-2.5 hover:bg-white/40 rounded-xl px-2 py-1.5 transition-all duration-200 cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_0_14px_hsl(var(--sphere-blue)/0.25)]"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sphere-blue/25 to-sphere-pink/15 flex items-center justify-center shrink-0">
                <p.icon className="w-3.5 h-3.5 text-foreground" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold">{p.label}</div>
                <p className="text-[10px] text-muted-foreground leading-relaxed">{p.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Updates */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-semibold text-sm">Recent Updates</h3>
          <a
            href="#"
            className="text-[10px] text-sphere-blue hover:text-foreground transition-colors flex items-center gap-0.5"
          >
            <ChevronRight className="w-3 h-3" />
            <ChevronRight className="w-3 h-3 -ml-2" />
          </a>
        </div>
        <div className="space-y-4">
          {[
            {
              initials: "SF",
              name: "StyleFusion",
              bg: "bg-sphere-pink/30",
              accent: "hover:text-sphere-pink",
              text: "Announcing a major sustainable techwear partnership.",
              time: "2 hours ago",
              likes: 54,
              comments: 22,
              shares: 18,
            },
            {
              initials: "NF",
              name: "NanoFoods",
              bg: "bg-sphere-green/30",
              accent: "hover:text-sphere-green",
              text: "Just launched our AI-powered nutrition tracker.",
              time: "5 hours ago",
              likes: 87,
              comments: 34,
              shares: 25,
            },
            {
              initials: "CF",
              name: "CodeFlow",
              bg: "bg-sphere-blue/30",
              accent: "hover:text-sphere-blue",
              text: "Our no-code website builder hits 10K active makers.",
              time: "1 day ago",
              likes: 142,
              comments: 48,
              shares: 36,
            },
            {
              initials: "AH",
              name: "ArtisticHub",
              bg: "bg-sphere-yellow/30",
              accent: "hover:text-sphere-yellow",
              text: "New creator monetization tools rolling out next week.",
              time: "2 days ago",
              likes: 96,
              comments: 27,
              shares: 19,
            },
          ].map((update) => (
            <div key={update.name} className="flex items-start gap-2.5">
              <div
                className={`w-8 h-8 rounded-full ${update.bg} flex items-center justify-center text-[10px] font-bold shrink-0`}
              >
                {update.initials}
              </div>
              <div className="min-w-0 space-y-1 flex-1">
                <div className="text-xs font-semibold">{update.name}</div>
                <p className="text-[10px] text-muted-foreground leading-relaxed">{update.text}</p>
                <div className="text-[9px] text-muted-foreground">{update.time}</div>
                <div className="flex items-center gap-3 pt-1">
                  <button
                    className={`flex items-center gap-1 text-[10px] text-muted-foreground transition-colors ${update.accent}`}
                  >
                    <Heart className="w-3 h-3" /> {update.likes}
                  </button>
                  <button className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-sphere-blue transition-colors">
                    <MessageSquare className="w-3 h-3" /> {update.comments}
                  </button>
                  <button className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-sphere-green transition-colors">
                    <Share2 className="w-3 h-3" /> {update.shares}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};

export default RightSidebar;
