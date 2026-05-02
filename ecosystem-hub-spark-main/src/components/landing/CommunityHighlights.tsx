import { useEffect, useState, useRef } from "react";
import { TrendingUp, MessageCircle, Heart, Share2 } from "lucide-react";
import { useScrollReveal } from "@/hooks/useScrollReveal";

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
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
    }, { threshold: 0.5 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [target]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

const stats = [
  { label: "Startups", value: 20000, suffix: "+" },
  { label: "Creators", value: 15000, suffix: "+" },
  { label: "Members", value: 50000, suffix: "+" },
  { label: "Events", value: 120, suffix: "+" },
];

const trending = [
  { name: "NanoFoods", sub: "Next-Gen Nutrition", color: "bg-sphere-green" },
  { name: "StyleFusion", sub: "Fashion Tech", color: "bg-sphere-pink" },
  { name: "ArtisticHub", sub: "Creative Arts", color: "bg-sphere-yellow" },
];

const CommunityHighlights = () => {
  const { ref, visible } = useScrollReveal();

  return (
    <section ref={ref} className="py-20 gradient-mesh">
      <div className="section-padding">
        <h2 className="font-display text-3xl font-bold text-center mb-10">Live Community Highlights</h2>
        <div className={`grid md:grid-cols-3 gap-5 ${visible ? "animate-reveal-up" : "opacity-0"}`}>
          {/* Stats */}
          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-display font-semibold mb-5 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-sphere-blue" /> Stats
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {stats.map((s) => (
                <div key={s.label} className="text-center">
                  <div className="font-display text-2xl font-bold text-foreground">
                    <AnimatedCounter target={s.value} suffix={s.suffix} />
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Trending */}
          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-display font-semibold mb-5">🔥 Trending Now</h3>
            <div className="space-y-4">
              {trending.map((t) => (
                <div key={t.name} className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full ${t.color}/30 flex items-center justify-center text-sm font-bold`}>
                    {t.name[0]}
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Latest Update */}
          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-display font-semibold mb-5">Latest Update</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-sphere-blue/30 flex items-center justify-center text-xs font-bold">AR</div>
                <div>
                  <div className="text-sm font-semibold">Amara Reid</div>
                  <div className="text-[10px] text-muted-foreground">12 min ago</div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                "Just launched our beta on StartupSphere! The response from the community has been incredible — 200 sign-ups in 48 hours 🚀"
              </p>
              <div className="flex items-center gap-4 pt-1">
                <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-sphere-pink transition-colors"><Heart className="w-3.5 h-3.5" /> 47</button>
                <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-sphere-blue transition-colors"><MessageCircle className="w-3.5 h-3.5" /> 12</button>
                <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-sphere-green transition-colors"><Share2 className="w-3.5 h-3.5" /> 8</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CommunityHighlights;
