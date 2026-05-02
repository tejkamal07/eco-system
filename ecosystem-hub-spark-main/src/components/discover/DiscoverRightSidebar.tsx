import { TrendingUp, Star, Sparkles, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const trendingIndustries = [
  { name: "AI & Machine Learning", pct: 34 },
  { name: "SaaS", pct: 22 },
  { name: "ClimateTech", pct: 18 },
  { name: "Fintech", pct: 16 },
  { name: "HealthTech", pct: 10 },
];

const recentlyFunded = [
  { name: "FinLedger", amount: "$8.5M", color: "sphere-yellow" },
  { name: "MindBridge", amount: "$2.1M", color: "sphere-blue" },
  { name: "CodeNest", amount: "$5.7M", color: "sphere-pink" },
];

const DiscoverRightSidebar = () => (
  <aside className="sticky top-[120px] space-y-4">
    <div className="glass-card rounded-2xl p-4">
      <h4 className="font-display font-semibold text-sm flex items-center gap-1.5 mb-3">
        <TrendingUp className="w-4 h-4 text-sphere-pink" /> Trending Industries
      </h4>
      <div className="space-y-2.5">
        {trendingIndustries.map((ind) => (
          <div key={ind.name}>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-foreground font-medium">{ind.name}</span>
              <span className="text-muted-foreground">{ind.pct}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-sphere-blue to-sphere-pink transition-all" style={{ width: `${ind.pct}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>

    <div className="glass-card rounded-2xl p-4">
      <h4 className="font-display font-semibold text-sm flex items-center gap-1.5 mb-3">
        <Star className="w-4 h-4 text-sphere-yellow" /> Recently Funded
      </h4>
      <div className="space-y-3">
        {recentlyFunded.map((r) => (
          <div key={r.name} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full bg-${r.color}/30 flex items-center justify-center`}>
                <span className={`text-[10px] font-bold text-${r.color}`}>{r.name[0]}</span>
              </div>
              <span className="text-sm font-medium text-foreground">{r.name}</span>
            </div>
            <span className="text-xs font-semibold text-sphere-green">{r.amount}</span>
          </div>
        ))}
      </div>
    </div>

    <div className="glass-card rounded-2xl p-4">
      <h4 className="font-display font-semibold text-sm flex items-center gap-1.5 mb-3">
        <Sparkles className="w-4 h-4 text-sphere-blue" /> Recommended
      </h4>
      <div className="space-y-2">
        {["DataPulse", "EcoTrack", "ArtisticHub"].map((n) => (
          <button key={n} className="w-full text-left text-sm px-3 py-2 rounded-xl hover:bg-muted/60 transition-colors text-foreground font-medium flex items-center justify-between">
            {n} <ArrowRight className="w-3 h-3 text-muted-foreground" />
          </button>
        ))}
      </div>
    </div>

    <div className="glass-card rounded-2xl p-4 bg-gradient-to-br from-sphere-blue/10 to-sphere-green/10 border border-sphere-blue/20">
      <h4 className="font-display font-semibold text-sm text-foreground mb-1">🔍 Premium Insights</h4>
      <p className="text-[12px] text-muted-foreground mb-3">Unlock advanced analytics, investor signals, and exclusive startup data.</p>
      <Link to="/pricing" className="block text-center text-xs font-semibold bg-foreground text-background py-2 rounded-full hover:opacity-90 transition-all">
        Upgrade to Premium
      </Link>
    </div>
  </aside>
);

export default DiscoverRightSidebar;
