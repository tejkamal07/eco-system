import { TrendingUp, ArrowRight } from "lucide-react";

const trending = [
  {
    title: "Top AI startups raising funding",
    desc: "Discover the 10 fastest-growing AI ventures securing capital this quarter.",
    color: "from-sphere-blue/30 via-sphere-blue/10 to-transparent",
    accent: "text-sphere-blue",
  },
  {
    title: "New creator insights on product growth",
    desc: "Founders share frameworks that helped them scale from 0 to 1M users.",
    color: "from-sphere-pink/30 via-sphere-pink/10 to-transparent",
    accent: "text-sphere-pink",
  },
  {
    title: "Upcoming startup pitch events",
    desc: "Browse the most anticipated demo days and pitch nights worldwide.",
    color: "from-sphere-yellow/30 via-sphere-yellow/10 to-transparent",
    accent: "text-sphere-yellow",
  },
  {
    title: "ClimateTech founders to watch",
    desc: "Meet the operators reshaping energy, mobility, and sustainability.",
    color: "from-sphere-green/30 via-sphere-green/10 to-transparent",
    accent: "text-sphere-green",
  },
];

const TrendingRail = () => (
  <section className="space-y-3">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <TrendingUp className="w-4 h-4 text-sphere-blue" />
        <h2 className="font-display font-bold text-base">Trending This Week</h2>
      </div>
      <button className="text-[11px] text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
        See all <ArrowRight className="w-3 h-3" />
      </button>
    </div>
    <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1 snap-x snap-mandatory scrollbar-hide">
      {trending.map((t) => (
        <div
          key={t.title}
          className={`shrink-0 w-[260px] snap-start glass-card rounded-2xl p-4 bg-gradient-to-br ${t.color} hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 cursor-pointer`}
        >
          <div className={`text-[10px] uppercase tracking-wider font-bold ${t.accent} mb-2`}>
            Trending
          </div>
          <h3 className="font-display font-bold text-sm leading-tight mb-1.5">{t.title}</h3>
          <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-3">{t.desc}</p>
        </div>
      ))}
    </div>
  </section>
);

export default TrendingRail;
