import { useMemo } from "react";
import CreatorCard from "./CreatorCard";
import type { CreatorFilters } from "./CreatorsLeftSidebar";

const creatorsData = [
  { id: "1", name: "Priya Sharma", headline: "AI Startup Advisor", expertise: ["AI", "Machine Learning", "Deep Tech"], bio: "Building intelligent systems for healthcare. 8+ years in deep learning and NLP research.", followers: "12.4k", posts: 84, rating: 4.9, verified: true, color: "sphere-blue" },
  { id: "2", name: "Marcus Chen", headline: "Product Design Mentor", expertise: ["UX Design", "Product Management"], bio: "Ex-Figma design lead. Teaching modern UI/UX principles to 500+ mentees.", followers: "9.8k", posts: 62, rating: 4.8, verified: true, color: "sphere-pink" },
  { id: "3", name: "Elena Volkov", headline: "Growth Marketing Strategist", expertise: ["Growth Marketing", "SaaS", "Startup Funding"], bio: "Scaled 3 startups to $10M ARR. Marketing strategy expert and keynote speaker.", followers: "15.2k", posts: 127, rating: 4.9, verified: true, color: "sphere-green" },
  { id: "4", name: "James Okafor", headline: "Full-Stack Developer", expertise: ["Web3", "SaaS"], bio: "Open source contributor. React and Node.js specialist building tools for startups.", followers: "7.1k", posts: 45, rating: 4.5, verified: false, color: "sphere-yellow" },
  { id: "5", name: "Sofia Martinez", headline: "Venture Capital Advisor", expertise: ["Venture Capital", "Startup Funding"], bio: "McKinsey alumni. Advisor to 20+ startups on fundraising and strategic planning.", followers: "11.3k", posts: 93, rating: 4.7, verified: true, color: "sphere-blue" },
  { id: "6", name: "Aiden Park", headline: "Data Science Expert", expertise: ["AI", "ClimateTech"], bio: "Turning data into actionable insights for startups. Published researcher.", followers: "6.5k", posts: 38, rating: 4.4, verified: false, color: "sphere-pink" },
  { id: "7", name: "Lena Fischer", headline: "Sustainability Innovator", expertise: ["ClimateTech", "Startup Funding"], bio: "Climate tech innovator. ESG consulting expert helping startups go green.", followers: "8.9k", posts: 56, rating: 4.6, verified: true, color: "sphere-green" },
  { id: "8", name: "Raj Patel", headline: "Productivity & Workflow Guru", expertise: ["Product Management", "SaaS"], bio: "Author of 'Deep Focus'. Workflow optimization consultant for high-growth teams.", followers: "14.7k", posts: 112, rating: 4.8, verified: true, color: "sphere-yellow" },
];

interface Props {
  search?: string;
  filters?: CreatorFilters;
}

const CreatorsFeed = ({ search = "", filters }: Props) => {
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return creatorsData.filter((c) => {
      if (q) {
        const haystack = `${c.name} ${c.headline} ${c.expertise.join(" ")} ${c.bio}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (filters?.expertise.length) {
        if (!filters.expertise.some((e) => c.expertise.includes(e))) return false;
      }
      return true;
    });
  }, [search, filters]);

  if (filtered.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-10 text-center">
        <p className="text-sm text-muted-foreground">No creators match your search or filters.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {filtered.map((c, i) => (
        <CreatorCard key={c.id} creator={c} index={i} />
      ))}
    </div>
  );
};

export default CreatorsFeed;
