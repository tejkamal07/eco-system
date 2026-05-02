import { User, Crown, Pen, Building2 } from "lucide-react";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const roles = [
  {
    icon: User,
    title: "Free User",
    label: "Browse Only",
    labelColor: "bg-sphere-blue/25",
    desc: "Browse, bookmark, follow, register, and submit content for review.",
    accent: "sphere-blue",
  },
  {
    icon: Crown,
    title: "Premium User",
    label: "Subscriber",
    labelColor: "bg-sphere-pink/25",
    desc: "Unlock premium content, private events, and advanced discovery.",
    accent: "sphere-pink",
  },
  {
    icon: Pen,
    title: "Creator",
    label: "Publisher",
    labelColor: "bg-sphere-yellow/25",
    desc: "Publish content, grow audience, and monetize expertise.",
    accent: "sphere-yellow",
  },
  {
    icon: Building2,
    title: "Startup",
    label: "Verified Brand",
    labelColor: "bg-sphere-green/25",
    desc: "Showcase your company, events, jobs, and collaborations.",
    accent: "sphere-green",
  },
];

const RoleCards = () => {
  const { ref, visible } = useScrollReveal();

  return (
    <section ref={ref} className="py-20">
      <div className="section-padding">
        <h2 className="font-display text-3xl font-bold text-center mb-10">Who is this for?</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {roles.map((r, i) => (
            <div
              key={r.title}
              className={`glass-card-hover rounded-2xl p-6 flex flex-col gap-4 ${visible ? "animate-reveal-up" : "opacity-0"}`}
              style={{ animationDelay: `${i * 0.08}s` }}
            >
              <div className={`w-10 h-10 rounded-xl bg-${r.accent}/20 flex items-center justify-center`}>
                <r.icon className={`w-5 h-5 text-${r.accent}`} />
              </div>
              <div className="space-y-1">
                <h3 className="font-display font-semibold">{r.title}</h3>
                <span className={`inline-block text-[10px] font-medium ${r.labelColor} px-2.5 py-0.5 rounded-full`}>{r.label}</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">{r.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default RoleCards;
