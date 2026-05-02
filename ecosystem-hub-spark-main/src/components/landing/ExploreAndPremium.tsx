import { Star, Shield, Eye, BarChart3, Zap, Crown } from "lucide-react";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const categories = ["Technology", "Fashion", "Art", "Business", "Health", "Sustainability"];

const startups = [
  { name: "NanoFoods", cat: "Health Tech", desc: "Revolutionary micro-nutrition platform for personalized wellness." },
  { name: "StyleFusion", cat: "Fashion Tech", desc: "AI-powered sustainable fashion marketplace connecting designers." },
  { name: "GreenGrid", cat: "Sustainability", desc: "Smart energy solutions for urban environments and communities." },
];

const ExploreAndPremium = () => {
  const { ref, visible } = useScrollReveal();

  return (
    <section ref={ref} className="py-16 gradient-mesh">
      <div className="section-padding grid lg:grid-cols-5 gap-8">
        {/* Explore by Category */}
        <div className={`lg:col-span-3 space-y-6 ${visible ? "animate-reveal-left" : "opacity-0"}`}>
          <h2 className="font-display text-2xl font-bold">Explore by Category</h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((c, i) => (
              <span
                key={c}
                className={`pill-tag ${i === 0 ? "bg-sphere-blue/30 text-primary-foreground" : "bg-white/50 text-muted-foreground hover:bg-white/80"}`}
              >
                {c}
              </span>
            ))}
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            {startups.map((s) => (
              <div key={s.name} className="glass-card-hover rounded-2xl overflow-hidden">
                <div className="h-28 bg-gradient-to-br from-sphere-blue/30 to-sphere-pink/20" />
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-semibold text-sm">{s.name}</span>
                    <span className="text-[10px] bg-sphere-green/30 text-foreground px-2 py-0.5 rounded-full">{s.cat}</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{s.desc}</p>
                  <div className="flex gap-2 pt-1">
                    <button className="text-[11px] font-medium bg-foreground text-background px-3 py-1 rounded-full active:scale-[0.97]">View Profile</button>
                    <button className="text-[11px] font-medium border border-border px-3 py-1 rounded-full hover:bg-muted/50 active:scale-[0.97]">Follow</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Premium Panel */}
        <div className={`lg:col-span-2 space-y-5 ${visible ? "animate-reveal-right" : "opacity-0"}`} style={{ animationDelay: "0.15s" }}>
          <h2 className="font-display text-2xl font-bold">Premium Membership</h2>

          <div className="glass-card rounded-2xl p-5 space-y-3 border-sphere-blue/20">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-sphere-blue" />
              <span className="font-display font-semibold">Premium Users</span>
            </div>
            <ul className="space-y-2">
              {["Advanced insights & analytics", "Exclusive events access", "Early access to opportunities", "Ad-free experience"].map((t) => (
                <li key={t} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Star className="w-3.5 h-3.5 mt-0.5 text-sphere-yellow shrink-0" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-3 border-sphere-pink/20">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-sphere-pink" />
              <span className="font-display font-semibold">Creators &amp; Startups</span>
            </div>
            <ul className="space-y-2">
              {["Direct publishing tools", "Verification badge", "Boosted visibility", "Analytics dashboard", "Monetization tools"].map((t) => (
                <li key={t} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Shield className="w-3.5 h-3.5 mt-0.5 text-sphere-green shrink-0" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <button className="w-full py-3 rounded-full bg-gradient-to-r from-sphere-blue to-sphere-pink text-foreground font-semibold text-sm hover:opacity-90 transition-opacity duration-200 active:scale-[0.97]">
            Upgrade to Premium
          </button>
        </div>
      </div>
    </section>
  );
};

export default ExploreAndPremium;
