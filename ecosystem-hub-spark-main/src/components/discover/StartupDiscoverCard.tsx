import { Link } from "react-router-dom";
import { MapPin, Rocket, Check } from "lucide-react";
import { useFollow } from "@/hooks/useFollow";

type Startup = {
  id: string;
  name: string;
  tagline: string;
  category: string;
  stage: string;
  location: string;
  color: string;
};

const StartupDiscoverCard = ({ s, index }: { s: Startup; index: number }) => {
  const { isFollowing, followerCount, toggle, loading } = useFollow("startup", s.id, 0);

  return (
    <div
      className="glass-card-hover rounded-2xl p-5 flex flex-col gap-3 h-[280px]"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className={`w-10 h-10 rounded-xl bg-${s.color}/20 flex items-center justify-center shrink-0`}>
        <Rocket className={`w-5 h-5 text-${s.color}`} />
      </div>
      <h3 className="font-display font-semibold text-foreground line-clamp-1">{s.name}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">{s.tagline}</p>
      <div className="flex flex-wrap gap-1.5 mt-auto">
        <span className={`text-[10px] px-2 py-0.5 rounded-full bg-${s.color}/20 text-${s.color} font-medium`}>{s.category}</span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{s.stage}</span>
      </div>
      <div className="flex items-center justify-between gap-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {s.location}</span>
        {followerCount > 0 && <span className="text-[10px]">{followerCount} {followerCount === 1 ? "follower" : "followers"}</span>}
      </div>
      <div className="flex gap-2 mt-1">
        <Link to={`/startup/${s.id}`} className="flex-1 text-center text-xs font-semibold bg-foreground text-background py-2 rounded-full hover:opacity-90 hover:shadow-md hover:shadow-primary/20 transition-all active:scale-[0.97]">
          View Profile
        </Link>
        <button
          onClick={toggle}
          disabled={loading}
          className={`flex-1 text-xs font-medium py-2 rounded-full transition-all active:scale-[0.97] flex items-center justify-center gap-1 ${
            isFollowing
              ? "bg-sphere-green/30 text-foreground border border-sphere-green/50"
              : "border border-border hover:bg-muted/60"
          } disabled:opacity-60`}
        >
          {isFollowing ? <><Check className="w-3 h-3" /> Following</> : "Follow"}
        </button>
      </div>
    </div>
  );
};

export default StartupDiscoverCard;
