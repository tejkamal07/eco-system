import { ChevronRight, ChevronLeft, Star } from "lucide-react";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { getAvatarUrl } from "@/lib/avatar";

const sponsoredStartups = [
  { name: "NanoFoods", tagline: "Next-gen micro-nutrition", tags: ["Featured", "Funded"], color: "from-sphere-blue/40 to-sphere-green/30" },
  { name: "StyleFusion", tagline: "AI-powered sustainable fashion", tags: ["Trending", "Hiring"], color: "from-sphere-pink/40 to-sphere-yellow/30" },
  { name: "GreenGrid", tagline: "Smart energy for communities", tags: ["Featured"], color: "from-sphere-green/40 to-sphere-blue/30" },
  { name: "CodeHive", tagline: "Collaborative dev platform", tags: ["Funded", "Trending"], color: "from-sphere-yellow/40 to-sphere-pink/30" },
  { name: "MindBridge", tagline: "AI mental health companion", tags: ["Featured", "Hiring"], color: "from-sphere-blue/40 to-sphere-pink/30" },
  { name: "EcoThreads", tagline: "Sustainable textile innovation", tags: ["Trending"], color: "from-sphere-green/40 to-sphere-yellow/30" },
];

const tagColors: Record<string, string> = {
  Featured: "bg-sphere-blue/20 text-primary-foreground",
  Funded: "bg-sphere-green/20 text-foreground",
  Trending: "bg-sphere-pink/20 text-secondary-foreground",
  Hiring: "bg-sphere-yellow/20 text-accent-foreground",
};

const SponsoredRibbon = () => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: number) => {
    scrollRef.current?.scrollBy({ left: dir * 260, behavior: "smooth" });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-sphere-yellow" />
          <h2 className="font-display font-semibold text-sm text-foreground">Sponsored & Featured Startups</h2>
        </div>
        <div className="flex gap-1">
          <button onClick={() => scroll(-1)} className="p-1.5 rounded-full hover:bg-muted/60 transition-colors">
            <ChevronLeft className="w-4 h-4 text-muted-foreground" />
          </button>
          <button onClick={() => scroll(1)} className="p-1.5 rounded-full hover:bg-muted/60 transition-colors">
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto scrollbar-hide pb-1 -mx-1 px-1"
        style={{ scrollbarWidth: "none" }}
      >
        {sponsoredStartups.map((s) => (
          <div
            key={s.name}
            className={`shrink-0 w-56 glass-card rounded-2xl p-4 space-y-3 border border-white/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-gradient-to-br ${s.color}`}
          >
            <div className="flex items-center gap-2.5">
              <img
                src={getAvatarUrl(null, s.name, "shapes")}
                alt={s.name}
                loading="lazy"
                className="w-10 h-10 rounded-xl object-cover bg-white/60 shadow-sm shrink-0"
              />
              <div className="min-w-0">
                <p className="font-display font-semibold text-sm truncate">{s.name}</p>
                <p className="text-[10px] text-muted-foreground truncate">{s.tagline}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1">
              {s.tags.map((tag) => (
                <span key={tag} className={`text-[9px] font-medium px-2 py-0.5 rounded-full ${tagColors[tag] || "bg-muted"}`}>
                  {tag}
                </span>
              ))}
            </div>
            <Link
              to={`/startup/${s.name.toLowerCase().replace(/\s+/g, "-")}`}
              className="block text-center text-[11px] font-semibold bg-white/70 backdrop-blur-sm px-3 py-1.5 rounded-full hover:bg-white/90 transition-colors shadow-sm"
            >
              View Startup Profile
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SponsoredRibbon;
