import { Sparkles, Rocket, BookOpen, Calendar, Users } from "lucide-react";

const recs = [
  {
    icon: Rocket,
    title: "Discover early-stage startups in AI",
    desc: "Curated based on your interest in AI and SaaS.",
    bg: "bg-sphere-blue/15",
    iconColor: "text-sphere-blue",
  },
  {
    icon: BookOpen,
    title: "Learn product design from top creators",
    desc: "Premium articles & playbooks from leading designers.",
    bg: "bg-sphere-pink/15",
    iconColor: "text-sphere-pink",
  },
  {
    icon: Calendar,
    title: "Networking events this weekend",
    desc: "Join fellow founders at meetups near you.",
    bg: "bg-sphere-yellow/20",
    iconColor: "text-sphere-yellow",
  },
  {
    icon: Users,
    title: "Creators in your domain",
    desc: "Follow experts shaping the future of your industry.",
    bg: "bg-sphere-green/15",
    iconColor: "text-sphere-green",
  },
];

const RecommendedForYou = () => (
  <section className="space-y-3">
    <div className="flex items-center gap-2">
      <Sparkles className="w-4 h-4 text-sphere-pink" />
      <h2 className="font-display font-bold text-base">Recommended For You</h2>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {recs.map((r) => (
        <div
          key={r.title}
          className="glass-card rounded-2xl p-4 flex gap-3 hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 cursor-pointer"
        >
          <div className={`w-10 h-10 rounded-xl ${r.bg} flex items-center justify-center shrink-0`}>
            <r.icon className={`w-5 h-5 ${r.iconColor}`} />
          </div>
          <div className="min-w-0">
            <h3 className="font-display font-semibold text-sm leading-tight mb-1">{r.title}</h3>
            <p className="text-[11px] text-muted-foreground leading-relaxed">{r.desc}</p>
          </div>
        </div>
      ))}
    </div>
  </section>
);

export default RecommendedForYou;
