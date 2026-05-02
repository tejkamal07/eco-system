import { UserPlus, Settings, Search, Rocket } from "lucide-react";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const steps = [
  { icon: UserPlus, title: "Create Account", desc: "Sign up in seconds with email or social login." },
  { icon: Settings, title: "Choose Your Role", desc: "Pick free, premium, creator, or startup access." },
  { icon: Search, title: "Explore & Engage", desc: "Discover startups, events, and collaborate." },
  { icon: Rocket, title: "Upgrade When Ready", desc: "Unlock premium features as you grow." },
];

const HowItWorks = () => {
  const { ref, visible } = useScrollReveal();

  return (
    <section ref={ref} className="py-20">
      <div className="section-padding">
        <h2 className="font-display text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {steps.map((s, i) => (
            <div
              key={s.title}
              className={`relative flex flex-col items-center text-center gap-4 ${visible ? "animate-reveal-up" : "opacity-0"}`}
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              {i < steps.length - 1 && (
                <div className="hidden lg:block absolute top-6 left-[60%] w-[80%] h-px bg-gradient-to-r from-sphere-blue/40 to-sphere-pink/40" />
              )}
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sphere-blue/30 to-sphere-pink/20 flex items-center justify-center relative z-10">
                <s.icon className="w-5 h-5 text-foreground" />
              </div>
              <h3 className="font-display font-semibold">{s.title}</h3>
              <p className="text-sm text-muted-foreground max-w-[200px]">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
