import { TrendingUp, Users, BarChart3, Star, Crown } from "lucide-react";
import { useNavigate } from "react-router-dom";

const trendingTopics = ["AI Funding Trends", "SaaS Pricing Strategy", "MVP Development", "Pitch Deck Tips", "Growth Strategy"];

const topCreators = [
  { name: "Elena Volkov", expertise: "Growth Marketing", followers: "15.2k", color: "sphere-green" },
  { name: "Raj Patel", expertise: "Productivity", followers: "14.7k", color: "sphere-yellow" },
  { name: "Priya Sharma", expertise: "AI & ML", followers: "12.4k", color: "sphere-blue" },
];

const contentStats = [
  { label: "Articles", pct: 42 },
  { label: "Tutorials", pct: 28 },
  { label: "Case Studies", pct: 18 },
  { label: "Research Reports", pct: 12 },
];

const recommended = [
  { name: "Aiden Park", expertise: "Data Science", color: "sphere-pink" },
  { name: "Lena Fischer", expertise: "Sustainability", color: "sphere-green" },
];

const CreatorsRightSidebar = () => {
  const navigate = useNavigate();

  return (
    <aside className="space-y-4 hidden lg:block">
      {/* Trending Topics */}
      <div className="glass-card rounded-2xl p-4">
        <h4 className="font-display font-semibold text-sm flex items-center gap-1.5 mb-3">
          <TrendingUp className="w-4 h-4 text-secondary" /> Trending Topics
        </h4>
        <div className="flex flex-wrap gap-1.5">
          {trendingTopics.map((t) => (
            <span key={t} className="text-[11px] px-2.5 py-1 rounded-full bg-secondary/20 text-secondary-foreground font-medium cursor-pointer hover:bg-secondary/30 transition-colors">
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Most Followed */}
      <div className="glass-card rounded-2xl p-4">
        <h4 className="font-display font-semibold text-sm flex items-center gap-1.5 mb-3">
          <Users className="w-4 h-4 text-primary" /> Most Followed
        </h4>
        <div className="space-y-3">
          {topCreators.map((c) => (
            <div key={c.name} className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full bg-${c.color}/30 flex items-center justify-center`}>
                <span className={`text-xs font-bold text-${c.color}`}>{c.name[0]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{c.name}</p>
                <p className="text-[11px] text-muted-foreground">{c.followers} followers</p>
              </div>
              <button className="text-[10px] font-semibold px-3 py-1 rounded-full border border-border hover:bg-muted/60 transition-all">Follow</button>
            </div>
          ))}
        </div>
      </div>

      {/* Popular Content Types */}
      <div className="glass-card rounded-2xl p-4">
        <h4 className="font-display font-semibold text-sm flex items-center gap-1.5 mb-3">
          <BarChart3 className="w-4 h-4 text-accent-foreground" /> Popular Content
        </h4>
        <div className="space-y-2.5">
          {contentStats.map((s) => (
            <div key={s.label}>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-muted-foreground">{s.label}</span>
                <span className="font-medium text-foreground">{s.pct}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-500" style={{ width: `${s.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommended */}
      <div className="glass-card rounded-2xl p-4">
        <h4 className="font-display font-semibold text-sm flex items-center gap-1.5 mb-3">
          <Star className="w-4 h-4 text-accent-foreground" /> Recommended
        </h4>
        <div className="space-y-2">
          {recommended.map((c) => (
            <div key={c.name} className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-muted/60 transition-colors cursor-pointer">
              <div className={`w-8 h-8 rounded-full bg-${c.color}/30 flex items-center justify-center`}>
                <span className={`text-xs font-bold text-${c.color}`}>{c.name[0]}</span>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{c.name}</p>
                <p className="text-[11px] text-muted-foreground">{c.expertise}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Premium CTA */}
      <div className="glass-card rounded-2xl p-4 bg-gradient-to-br from-secondary/10 to-primary/10">
        <h4 className="font-display font-semibold text-sm flex items-center gap-1.5 mb-2">
          <Crown className="w-4 h-4 text-accent-foreground" /> Unlock Messaging
        </h4>
        <p className="text-[12px] text-muted-foreground mb-3">Upgrade to Premium to contact experts directly and access exclusive resources.</p>
        <button onClick={() => navigate("/pricing")} className="w-full text-xs font-semibold bg-foreground text-background py-2 rounded-full hover:opacity-90 transition-all active:scale-[0.97]">
          Upgrade to Premium
        </button>
      </div>
    </aside>
  );
};

export default CreatorsRightSidebar;
