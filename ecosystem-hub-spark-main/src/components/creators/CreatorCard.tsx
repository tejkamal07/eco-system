import { CheckCircle, Users, FileText, Star, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getAvatarUrl } from "@/lib/avatar";
import { useFollow } from "@/hooks/useFollow";

interface Creator {
  id: string;
  name: string;
  headline: string;
  expertise: string[];
  bio: string;
  followers: string;
  posts: number;
  rating: number;
  verified: boolean;
  color: string;
}

interface Props {
  creator: Creator;
  index: number;
}

const CreatorCard = ({ creator: c, index }: Props) => {
  const navigate = useNavigate();
  const { isFollowing, toggle, loading } = useFollow("creator", c.id, 0);

  return (
    <div
      className="glass-card-hover rounded-2xl p-5 flex flex-col gap-3"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="flex items-center gap-3">
        <img
          src={getAvatarUrl(null, c.name)}
          alt={c.name}
          className={`w-12 h-12 rounded-full shrink-0 ring-2 ring-${c.color}/40 bg-${c.color}/20 object-cover`}
          loading="lazy"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <h3 className="font-display font-semibold text-foreground text-sm truncate">{c.name}</h3>
            {c.verified && <CheckCircle className="w-3.5 h-3.5 text-primary shrink-0" />}
          </div>
          <p className="text-[11px] text-muted-foreground">{c.headline}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1">
        {c.expertise.map((tag) => (
          <span key={tag} className={`text-[10px] px-2 py-0.5 rounded-full bg-${c.color}/15 text-foreground font-medium`}>
            {tag}
          </span>
        ))}
      </div>

      <p className="text-sm text-muted-foreground line-clamp-2">{c.bio}</p>

      <div className="flex items-center gap-4 text-[11px] text-muted-foreground mt-auto">
        <span className="flex items-center gap-1"><Users className="w-3 h-3" />{c.followers}</span>
        <span className="flex items-center gap-1"><FileText className="w-3 h-3" />{c.posts} posts</span>
        <span className="flex items-center gap-1"><Star className="w-3 h-3 text-accent-foreground" />{c.rating}</span>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => navigate(`/creator/${c.id}`)}
          className="flex-1 text-xs font-semibold bg-foreground text-background py-2 rounded-full hover:opacity-90 transition-all active:scale-[0.97]"
        >
          View Profile
        </button>
        <button
          onClick={toggle}
          disabled={loading}
          className={`flex-1 text-xs font-medium py-2 rounded-full transition-all active:scale-[0.97] flex items-center justify-center gap-1 ${
            isFollowing
              ? "bg-sphere-green/30 text-foreground border border-sphere-green/50"
              : "border border-border hover:bg-muted/60"
          }`}
        >
          {loading && <Loader2 className="w-3 h-3 animate-spin" />}
          {isFollowing ? "Following" : "Follow"}
        </button>
      </div>
    </div>
  );
};

export default CreatorCard;
