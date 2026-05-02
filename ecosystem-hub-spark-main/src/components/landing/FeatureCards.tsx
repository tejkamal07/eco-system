import { TrendingUp, Calendar, Briefcase, Users } from "lucide-react";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const cards = [
  {
    icon: TrendingUp,
    title: "Trending Startups",
    desc: "Explore rising startups and funding stories.",
    btn: "Browse Startups",
    color: "sphere-blue",
    bg: "bg-sphere-blue/20",
  },
  {
    icon: Calendar,
    title: "Upcoming Events",
    desc: "Discover summits, meetups, and demo days.",
    btn: "View Events",
    color: "sphere-pink",
    bg: "bg-sphere-pink/20",
  },
  {
    icon: Briefcase,
    title: "Featured Projects",
    desc: "Find collaborations, gigs, and open opportunities.",
    btn: "Find Projects",
    color: "sphere-yellow",
    bg: "bg-sphere-yellow/20",
  },
  {
    icon: Users,
    title: "Top Creators",
    desc: "Learn from experts, mentors, and builders.",
    btn: "Meet Creators",
    color: "sphere-green",
    bg: "bg-sphere-green/20",
  },
];

const FeatureCards = () => {
  const { ref, visible } = useScrollReveal();

  return (
    <section ref={ref} className="py-16">
      <div className="section-padding grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((c, i) => (
          <div
            key={c.title}
            className={`glass-card-hover rounded-2xl p-6 flex flex-col gap-4 ${visible ? "animate-reveal-up" : "opacity-0"}`}
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <div className={`w-11 h-11 rounded-xl ${c.bg} flex items-center justify-center`}>
              <c.icon className={`w-5 h-5 text-${c.color}`} />
            </div>
            <h3 className="font-display font-semibold text-lg">{c.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed flex-1">{c.desc}</p>
            <button className={`self-start text-sm font-medium ${c.bg} px-4 py-2 rounded-full hover:opacity-80 transition-opacity duration-200 active:scale-[0.97]`}>
              {c.btn}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
};

export default FeatureCards;
