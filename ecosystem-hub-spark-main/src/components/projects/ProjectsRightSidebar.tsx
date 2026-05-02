import { BarChart3, CheckCircle2, Users, Sparkles, Crown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Progress } from "@/components/ui/progress";

const domains = [
  { name: "AI / ML", pct: 34 },
  { name: "SaaS", pct: 22 },
  { name: "ClimateTech", pct: 18 },
  { name: "Fintech", pct: 16 },
  { name: "HealthTech", pct: 10 },
];

const completed = [
  { title: "AI Resume Analyzer", contributors: 5 },
  { title: "Carbon Offset Calculator", contributors: 3 },
  { title: "EdTech Quiz Builder", contributors: 4 },
];

const collabTypes = ["Research Collaboration", "Freelance Task", "Find Cofounder", "Hackathon Team"];

const recommended = [
  { title: "Build NLP Chatbot for SaaS Onboarding", by: "NanoFoods" },
  { title: "Design Mobile Wallet UI Kit", by: "FinLedger" },
];

const ProjectsRightSidebar = () => {
  const navigate = useNavigate();

  return (
    <aside className="space-y-4 sticky top-20">
      {/* Active Domains */}
      <div className="glass-card rounded-2xl p-4">
        <h4 className="font-display font-semibold text-sm text-foreground flex items-center gap-1.5 mb-3">
          <BarChart3 className="w-4 h-4 text-[hsl(var(--sphere-blue))]" /> Active Innovation Domains
        </h4>
        <div className="space-y-2.5">
          {domains.map((d) => (
            <div key={d.name} className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-muted-foreground">{d.name}</span>
                <span className="font-semibold text-foreground">{d.pct}%</span>
              </div>
              <Progress value={d.pct} className="h-1.5" />
            </div>
          ))}
        </div>
      </div>

      {/* Recently Completed */}
      <div className="glass-card rounded-2xl p-4">
        <h4 className="font-display font-semibold text-sm text-foreground flex items-center gap-1.5 mb-3">
          <CheckCircle2 className="w-4 h-4 text-[hsl(var(--sphere-green))]" /> Recently Completed
        </h4>
        <div className="space-y-2">
          {completed.map((c) => (
            <div key={c.title} className="text-xs px-3 py-2 rounded-xl bg-muted/40">
              <p className="font-medium text-foreground">{c.title}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{c.contributors} contributors</p>
            </div>
          ))}
        </div>
      </div>

      {/* Popular Collab Types */}
      <div className="glass-card rounded-2xl p-4">
        <h4 className="font-display font-semibold text-sm text-foreground flex items-center gap-1.5 mb-3">
          <Users className="w-4 h-4 text-[hsl(var(--sphere-pink))]" /> Popular Collaboration Types
        </h4>
        <div className="flex flex-wrap gap-1.5">
          {collabTypes.map((t) => (
            <span key={t} className="text-[11px] px-2.5 py-1 rounded-full bg-muted text-muted-foreground">{t}</span>
          ))}
        </div>
      </div>

      {/* Recommended */}
      <div className="glass-card rounded-2xl p-4">
        <h4 className="font-display font-semibold text-sm text-foreground flex items-center gap-1.5 mb-3">
          <Sparkles className="w-4 h-4 text-[hsl(var(--sphere-yellow))]" /> Recommended for You
        </h4>
        <div className="space-y-2">
          {recommended.map((r) => (
            <button key={r.title} className="w-full text-left text-xs px-3 py-2 rounded-xl hover:bg-muted/60 transition-colors">
              <p className="font-medium text-foreground">{r.title}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">by {r.by}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Premium CTA */}
      <div className="glass-card rounded-2xl p-4 bg-gradient-to-br from-[hsl(var(--sphere-blue)/0.1)] to-[hsl(var(--sphere-pink)/0.1)]">
        <div className="flex items-center gap-1.5 mb-2">
          <Crown className="w-4 h-4 text-[hsl(var(--sphere-yellow))]" />
          <h4 className="font-display font-semibold text-sm text-foreground">Premium Collaboration</h4>
        </div>
        <p className="text-[11px] text-muted-foreground leading-relaxed mb-3">
          Priority applicant visibility, direct messaging with project owners, and early access to high-impact challenges.
        </p>
        <button onClick={() => navigate("/pricing")} className="w-full text-[11px] font-semibold bg-foreground text-background py-2 rounded-full hover:opacity-90 transition-all active:scale-[0.97]">
          Upgrade Now
        </button>
      </div>
    </aside>
  );
};

export default ProjectsRightSidebar;
