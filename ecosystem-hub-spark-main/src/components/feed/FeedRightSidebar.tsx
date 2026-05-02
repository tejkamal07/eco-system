import { TrendingUp, DollarSign, Calendar, Users, Crown, ArrowUpRight, Star, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

const trendingIndustries = [
  { label: "AI", trend: "+24%", color: "bg-sphere-blue/20" },
  { label: "Fintech", trend: "+18%", color: "bg-sphere-green/20" },
  { label: "ClimateTech", trend: "+15%", color: "bg-sphere-yellow/20" },
  { label: "SaaS", trend: "+12%", color: "bg-sphere-pink/20" },
];

const recentlyFunded = [
  { name: "NanoFoods", amount: "$8M Seed", color: "bg-sphere-green" },
  { name: "MindBridge", amount: "$12M Series A", color: "bg-sphere-blue" },
  { name: "CodeHive", amount: "$5M Seed", color: "bg-sphere-yellow" },
  { name: "EcoThreads", amount: "$3.2M Pre-Seed", color: "bg-sphere-pink" },
];

const upcomingEvents = [
  { title: "Mental Health in Tech Summit", date: "Jul 15, 2026" },
  { title: "Global Founders Summit", date: "Aug 3, 2026" },
  { title: "ClimateTech Demo Day", date: "Aug 18, 2026" },
];

const topCreators = [
  { name: "Eliana Torres", topic: "Nutrition Tech", color: "bg-sphere-green" },
  { name: "Marcus Chen", topic: "AI & Startups", color: "bg-sphere-blue" },
  { name: "Priya Shah", topic: "Impact Investing", color: "bg-sphere-pink" },
];

const recommended = [
  { name: "AeroLab", tagline: "Drone delivery logistics", color: "from-sphere-blue/30 to-sphere-green/20" },
  { name: "LearnPath", tagline: "AI tutoring platform", color: "from-sphere-pink/30 to-sphere-yellow/20" },
];

/** Optimistic local-only follow toggle for demo cards (non-UUID seed data). */
const useLocalFollow = (key: string) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(false);
  const toggle = () => {
    if (!user) {
      toast.info("Sign in to follow startups");
      navigate("/login");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setFollowing((v) => {
        toast.success(v ? `Unfollowed ${key}` : `Following ${key}`);
        return !v;
      });
      setLoading(false);
    }, 200);
  };
  return { following, toggle, loading };
};

const FollowChip = ({ label, name }: { label: string; name: string }) => {
  const { following, toggle, loading } = useLocalFollow(name);
  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`text-[10px] font-medium px-2.5 py-1 rounded-full transition-colors flex items-center gap-1 ${
        following ? "bg-sphere-green/30 text-foreground" : "bg-muted/60 hover:bg-muted"
      } disabled:opacity-60`}
    >
      {loading && <Loader2 className="w-2.5 h-2.5 animate-spin" />}
      {following ? "Following" : label}
    </button>
  );
};

const RecommendedFollow = ({ name }: { name: string }) => {
  const { following, toggle, loading } = useLocalFollow(name);
  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`w-full text-[10px] font-medium py-1.5 rounded-full transition-colors flex items-center justify-center gap-1 ${
        following ? "bg-sphere-green/30 text-foreground" : "bg-white/60 hover:bg-white/80"
      } disabled:opacity-60`}
    >
      {loading && <Loader2 className="w-2.5 h-2.5 animate-spin" />}
      {following ? "Following" : "+ Follow"}
    </button>
  );
};

const FeedRightSidebar = () => (
  <aside className="space-y-4 sticky top-20">
    {/* Trending Industries */}
    <div className="glass-card rounded-2xl p-5 space-y-3">
      <div className="flex items-center gap-2">
        <TrendingUp className="w-4 h-4 text-sphere-blue" />
        <h3 className="font-display font-semibold text-sm">Trending Industries</h3>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {trendingIndustries.map((t) => (
          <span key={t.label} className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium ${t.color}`}>
            {t.label}
            <ArrowUpRight className="w-3 h-3 text-sphere-green" />
            <span className="text-[9px] text-sphere-green">{t.trend}</span>
          </span>
        ))}
      </div>
    </div>

    {/* Recently Funded */}
    <div className="glass-card rounded-2xl p-5 space-y-3">
      <div className="flex items-center gap-2">
        <DollarSign className="w-4 h-4 text-sphere-green" />
        <h3 className="font-display font-semibold text-sm">Recently Funded</h3>
      </div>
      <div className="space-y-2.5">
        {recentlyFunded.map((s) => (
          <div key={s.name} className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-full ${s.color}/30 flex items-center justify-center text-[10px] font-bold`}>
              {s.name[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate">{s.name}</p>
              <p className="text-[10px] text-muted-foreground">{s.amount}</p>
            </div>
            <FollowChip label="Follow" name={s.name} />
          </div>
        ))}
      </div>
    </div>

    {/* Upcoming Events */}
    <div className="glass-card rounded-2xl p-5 space-y-3">
      <div className="flex items-center gap-2">
        <Calendar className="w-4 h-4 text-sphere-pink" />
        <h3 className="font-display font-semibold text-sm">Upcoming Events</h3>
      </div>
      <div className="space-y-2.5">
        {upcomingEvents.map((e) => (
          <div key={e.title} className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-medium truncate">{e.title}</p>
              <p className="text-[10px] text-muted-foreground">{e.date}</p>
            </div>
            <Link to="/events" className="shrink-0 text-[10px] font-medium bg-sphere-pink/15 px-2.5 py-1 rounded-full hover:bg-sphere-pink/25 transition-colors">
              Register
            </Link>
          </div>
        ))}
      </div>
    </div>

    {/* Top Creators */}
    <div className="glass-card rounded-2xl p-5 space-y-3">
      <div className="flex items-center gap-2">
        <Users className="w-4 h-4 text-sphere-yellow" />
        <h3 className="font-display font-semibold text-sm">Top Creators</h3>
      </div>
      <div className="space-y-2.5">
        {topCreators.map((c) => (
          <div key={c.name} className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-full ${c.color}/30 flex items-center justify-center text-[10px] font-bold`}>
              {c.name.split(" ").map((n) => n[0]).join("")}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate">{c.name}</p>
              <p className="text-[10px] text-muted-foreground">{c.topic}</p>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Recommended Startups */}
    <div className="glass-card rounded-2xl p-5 space-y-3">
      <div className="flex items-center gap-2">
        <Star className="w-4 h-4 text-sphere-blue" />
        <h3 className="font-display font-semibold text-sm">Recommended</h3>
      </div>
      {recommended.map((r) => (
        <div key={r.name} className={`bg-gradient-to-br ${r.color} rounded-xl p-3 space-y-2`}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white/60 flex items-center justify-center font-display font-bold text-xs shadow-sm">
              {r.name[0]}
            </div>
            <div>
              <p className="text-xs font-semibold">{r.name}</p>
              <p className="text-[10px] text-muted-foreground">{r.tagline}</p>
            </div>
          </div>
          <RecommendedFollow name={r.name} />
        </div>
      ))}
    </div>

    {/* Premium CTA */}
    <div className="glass-card rounded-2xl p-5 space-y-3 bg-gradient-to-br from-sphere-blue/15 via-sphere-pink/10 to-sphere-yellow/10 border-sphere-blue/20">
      <div className="flex items-center gap-2">
        <Crown className="w-4 h-4 text-sphere-yellow" />
        <h3 className="font-display font-semibold text-sm">Upgrade to Premium</h3>
      </div>
      <p className="text-[11px] text-muted-foreground leading-relaxed">
        Unlock advanced insights, exclusive founder interviews, and private events.
      </p>
      <Link
        to="/pricing"
        className="block text-center text-[11px] font-semibold bg-foreground text-background py-2 rounded-full hover:opacity-90 transition-opacity shadow-md"
      >
        Explore Premium Plans
      </Link>
    </div>
  </aside>
);

export default FeedRightSidebar;
