import { CheckCircle, Users, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getAvatarUrl } from "@/lib/avatar";
import { useFollow } from "@/hooks/useFollow";

const topExperts = [
  { id: "3", name: "Elena Volkov", expertise: "Growth Marketing", followers: "15.2k", tags: ["Growth", "SaaS"], color: "sphere-green", verified: true },
  { id: "8", name: "Raj Patel", expertise: "Productivity", followers: "14.7k", tags: ["Productivity", "Workflow"], color: "sphere-yellow", verified: true },
  { id: "1", name: "Priya Sharma", expertise: "AI & ML", followers: "12.4k", tags: ["AI", "Deep Tech"], color: "sphere-blue", verified: true },
  { id: "5", name: "Sofia Martinez", expertise: "Venture Capital", followers: "11.3k", tags: ["VC", "Funding"], color: "sphere-blue", verified: true },
  { id: "2", name: "Marcus Chen", expertise: "Product Design", followers: "9.8k", tags: ["UX", "Design"], color: "sphere-pink", verified: true },
  { id: "7", name: "Lena Fischer", expertise: "Sustainability", followers: "8.9k", tags: ["ClimateTech", "ESG"], color: "sphere-green", verified: true },
];

type Expert = (typeof topExperts)[number];

const ExpertCard = ({ e }: { e: Expert }) => {
  const navigate = useNavigate();
  const { isFollowing, toggle, loading } = useFollow("creator", e.id, 0);

  return (
    <div
      onClick={() => navigate(`/creator/${e.id}`)}
      className="min-w-[220px] snap-start glass-card-hover rounded-2xl p-4 cursor-pointer border border-white/60 bg-gradient-to-br from-white/70 to-white/40"
      style={{ boxShadow: "0 0 20px hsl(var(--sphere-blue) / 0.1), 0 4px 12px hsl(var(--glass-shadow))" }}
    >
      <div className="flex items-center gap-3 mb-3">
        <img
          src={getAvatarUrl(null, e.name)}
          alt={e.name}
          loading="lazy"
          className={`w-11 h-11 rounded-full object-cover ring-2 ring-${e.color}/40 bg-${e.color}/20 shrink-0`}
        />
        <div className="min-w-0">
          <div className="flex items-center gap-1">
            <span className="font-display font-semibold text-sm text-foreground truncate">{e.name}</span>
            {e.verified && <CheckCircle className="w-3 h-3 text-primary shrink-0" />}
          </div>
          <span className="text-[11px] text-muted-foreground">{e.expertise}</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-1 mb-2">
        {e.tags.map((t) => (
          <span key={t} className={`text-[10px] px-2 py-0.5 rounded-full bg-${e.color}/15 text-foreground font-medium`}>{t}</span>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-muted-foreground flex items-center gap-1"><Users className="w-3 h-3" />{e.followers}</span>
        <button
          onClick={(ev) => { ev.stopPropagation(); toggle(); }}
          disabled={loading}
          className={`text-[10px] font-semibold px-3 py-1 rounded-full transition-all flex items-center gap-1 ${
            isFollowing
              ? "bg-sphere-green/30 text-foreground border border-sphere-green/40"
              : "bg-foreground text-background hover:opacity-90"
          } disabled:opacity-60`}
        >
          {loading && <Loader2 className="w-3 h-3 animate-spin" />}
          {isFollowing ? "Following" : "Follow"}
        </button>
      </div>
    </div>
  );
};

const TopExpertsRibbon = () => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: "left" | "right") => {
    scrollRef.current?.scrollBy({ left: dir === "left" ? -280 : 280, behavior: "smooth" });
  };

  return (
    <section className="py-4">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-bold text-lg text-foreground">⭐ Top Experts This Week</h2>
          <div className="flex gap-1">
            <button onClick={() => scroll("left")} className="p-1.5 rounded-full hover:bg-muted/60 transition-colors"><ChevronLeft className="w-4 h-4" /></button>
            <button onClick={() => scroll("right")} className="p-1.5 rounded-full hover:bg-muted/60 transition-colors"><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>
        <div ref={scrollRef} className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin snap-x snap-mandatory">
          {topExperts.map((e) => <ExpertCard key={e.id} e={e} />)}
        </div>
      </div>
    </section>
  );
};

export default TopExpertsRibbon;
