import { Bookmark, Share2, Eye, Users, Clock, Signal, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";

const projects = [
  {
    id: "1",
    title: "Build AI-powered crop disease detection model",
    problem: "Smallholder farmers lose up to 40% of their harvest to undetected plant diseases. An accessible mobile-first detection tool using computer vision can dramatically reduce crop loss in developing regions.",
    outcome: "Working prototype with 85%+ accuracy on top 10 crop diseases, deployed as a mobile-friendly web app.",
    skills: ["Python", "TensorFlow", "Computer Vision", "React"],
    type: "Research Collaboration",
    duration: "4–8 weeks",
    difficulty: "Intermediate",
    filled: 3,
    total: 5,
    by: "AgriVolt",
    color: "sphere-green",
  },
  {
    id: "2",
    title: "Design onboarding UX for fintech mobile app",
    problem: "Our neo-banking app sees 60% drop-off during onboarding. We need a frictionless, trust-building signup flow that balances regulatory KYC requirements with modern UX expectations.",
    outcome: "High-fidelity Figma prototype with user-tested flows and a design system component library.",
    skills: ["UI/UX", "Figma", "User Research", "Design System"],
    type: "Freelance Task",
    duration: "2–4 weeks",
    difficulty: "Advanced",
    filled: 1,
    total: 2,
    by: "FinLedger",
    color: "sphere-yellow",
  },
  {
    id: "3",
    title: "Build recommendation engine for e-learning platform",
    problem: "Students on our platform struggle to find courses matching their skill level and goals. A personalized recommendation system would dramatically improve engagement and completion rates.",
    outcome: "Collaborative filtering model integrated via REST API with A/B testing framework.",
    skills: ["Python", "Data Science", "ML", "FastAPI"],
    type: "Mentored Project",
    duration: "6–10 weeks",
    difficulty: "Beginner Friendly",
    filled: 2,
    total: 4,
    by: "LearnSphere",
    color: "sphere-blue",
  },
  {
    id: "4",
    title: "Develop sustainability tracking dashboard",
    problem: "Climate-conscious companies lack a simple, visual way to track and report on their carbon footprint across supply chain operations in real time.",
    outcome: "Interactive React dashboard with real-time data visualization and PDF export for ESG reporting.",
    skills: ["React", "TypeScript", "D3.js", "Node.js"],
    type: "Startup Pilot Project",
    duration: "8–12 weeks",
    difficulty: "Intermediate",
    filled: 2,
    total: 6,
    by: "GreenVolt",
    color: "sphere-green",
  },
  {
    id: "5",
    title: "Create low-code analytics tool for marketing teams",
    problem: "Non-technical marketing teams spend hours manually building reports. A drag-and-drop analytics builder would save 10+ hours per week across mid-size marketing departments.",
    outcome: "MVP with drag-and-drop chart builder, data source connectors, and shareable dashboards.",
    skills: ["React", "TypeScript", "Product Management", "UI/UX"],
    type: "Find Cofounder",
    duration: "12+ weeks",
    difficulty: "Advanced",
    filled: 1,
    total: 3,
    by: "DataPulse",
    color: "sphere-pink",
  },
];

const accentColors: Record<string, string> = {
  "sphere-blue": "bg-[hsl(var(--sphere-blue))]",
  "sphere-pink": "bg-[hsl(var(--sphere-pink))]",
  "sphere-yellow": "bg-[hsl(var(--sphere-yellow))]",
  "sphere-green": "bg-[hsl(var(--sphere-green))]",
};

const difficultyColor: Record<string, string> = {
  "Beginner Friendly": "bg-[hsl(var(--sphere-green)/0.15)] text-[hsl(var(--sphere-green))]",
  Intermediate: "bg-[hsl(var(--sphere-yellow)/0.15)] text-[hsl(var(--sphere-yellow))]",
  Advanced: "bg-[hsl(var(--sphere-pink)/0.15)] text-[hsl(var(--sphere-pink))]",
};

interface Props {
  search: string;
  intent: string;
  category: string;
}

const ProjectBoard = ({ search, intent, category }: Props) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleJoin = (p: typeof projects[number]) => {
    if (!user) {
      toast.error("Please sign in to join this project", {
        description: "Create an account or log in to send a collaboration request.",
        action: { label: "Sign in", onClick: () => navigate("/login") },
      });
      return;
    }
    toast.success("Collaboration request sent", {
      description: `Your request to join "${p.title}" has been sent to ${p.by}.`,
    });
  };

  const filtered = projects.filter((p) => {
    if (search && !p.title.toLowerCase().includes(search.toLowerCase()) && !p.skills.some((s) => s.toLowerCase().includes(search.toLowerCase()))) return false;
    if (intent && p.type !== intent) return false;
    if (category) {
      const catMap: Record<string, string[]> = {
        "Artificial Intelligence": ["Python", "TensorFlow", "Computer Vision", "ML", "Data Science"],
        "Climate & Sustainability": ["D3.js", "Node.js"],
        "Fintech Solutions": ["Figma", "UI/UX"],
        "EdTech & Learning": ["FastAPI"],
      };
      const skills = catMap[category] || [];
      if (skills.length && !p.skills.some((s) => skills.includes(s))) return false;
    }
    return true;
  });

  return (
    <section className="space-y-4">
      <h2 className="font-display font-bold text-lg text-foreground">📋 Project Collaboration Board</h2>
      {filtered.length === 0 && (
        <div className="glass-card rounded-2xl p-8 text-center">
          <p className="text-muted-foreground text-sm">No projects match your current filters. Try adjusting your selection.</p>
        </div>
      )}
      {filtered.map((p) => (
        <div key={p.id} className="glass-card-hover rounded-2xl overflow-hidden flex group">
          {/* Accent strip */}
          <div className={`w-1.5 shrink-0 ${accentColors[p.color]}`} />
          <div className="p-5 flex-1 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display font-semibold text-foreground leading-snug">{p.title}</h3>
              <div className="flex items-center gap-1.5 shrink-0">
                <button className="p-1.5 rounded-lg hover:bg-muted/60 transition-colors text-muted-foreground hover:text-foreground"><Bookmark className="w-4 h-4" /></button>
                <button className="p-1.5 rounded-lg hover:bg-muted/60 transition-colors text-muted-foreground hover:text-foreground"><Share2 className="w-4 h-4" /></button>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">Problem Statement</p>
              <p className="text-sm text-muted-foreground leading-relaxed">{p.problem}</p>
            </div>

            <div>
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">Expected Outcome</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{p.outcome}</p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {p.skills.map((s) => (
                <span key={s} className="text-[10px] px-2.5 py-1 rounded-full bg-muted text-muted-foreground font-medium">{s}</span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
              <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">{p.type}</span>
              <span className={`px-2 py-0.5 rounded-full font-medium ${difficultyColor[p.difficulty]}`}>{p.difficulty}</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{p.duration}</span>
              <span className="flex items-center gap-1"><Users className="w-3 h-3" />{p.filled}/{p.total} roles filled</span>
            </div>

            <div className="flex items-center justify-between pt-1">
              <p className="text-[11px] text-muted-foreground">Posted by <span className="font-semibold text-foreground">{p.by}</span></p>
              <div className="flex gap-2">
                <button
                  onClick={() => navigate(`/projects/${p.id}`)}
                  className="text-[11px] font-medium px-4 py-1.5 rounded-full border border-border text-foreground hover:bg-muted/60 transition-all flex items-center gap-1"
                >
                  <Eye className="w-3 h-3" /> View Details
                </button>
                <button
                  onClick={() => handleJoin(p)}
                  className="text-[11px] font-semibold px-4 py-1.5 rounded-full bg-foreground text-background hover:opacity-90 transition-all active:scale-[0.97] flex items-center gap-1"
                >
                  Join Project <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
};

export default ProjectBoard;
