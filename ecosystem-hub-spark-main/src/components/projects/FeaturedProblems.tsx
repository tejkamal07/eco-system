import { Zap, ArrowRight } from "lucide-react";

const problems = [
  { title: "Improve onboarding UX for fintech mobile application", domain: "Fintech", complexity: "Medium" },
  { title: "Build recommendation engine for e-learning platform", domain: "EdTech", complexity: "High" },
  { title: "Design sustainability tracking dashboard for climate startup", domain: "ClimateTech", complexity: "Medium" },
  { title: "Develop low-code analytics tool for marketing teams", domain: "SaaS", complexity: "High" },
];

const complexityColor: Record<string, string> = {
  Medium: "bg-[hsl(var(--sphere-yellow)/0.15)] text-[hsl(var(--sphere-yellow))]",
  High: "bg-[hsl(var(--sphere-pink)/0.15)] text-[hsl(var(--sphere-pink))]",
};

const FeaturedProblems = () => (
  <section>
    <div className="flex items-center gap-2 mb-3">
      <Zap className="w-5 h-5 text-[hsl(var(--sphere-yellow))]" />
      <h2 className="font-display font-bold text-lg text-foreground">Featured Open Problems</h2>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {problems.map((p) => (
        <div key={p.title} className="glass-card-hover rounded-2xl p-4 flex flex-col gap-2">
          <h3 className="font-display font-semibold text-sm text-foreground leading-snug">{p.title}</h3>
          <div className="flex items-center gap-2 mt-auto">
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">{p.domain}</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${complexityColor[p.complexity]}`}>{p.complexity}</span>
          </div>
          <button className="text-[11px] font-semibold px-4 py-1.5 rounded-full bg-foreground text-background hover:opacity-90 transition-all active:scale-[0.97] self-start flex items-center gap-1 mt-1">
            Join Challenge <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      ))}
    </div>
  </section>
);

export default FeaturedProblems;
