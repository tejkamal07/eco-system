import { Quote } from "lucide-react";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const quotes = [
  {
    text: "StartupSphere helped us get discovered faster than any other platform. We landed our first investor within weeks.",
    name: "Eliana Torres",
    role: "Co-Founder, NanoFoods",
    color: "sphere-blue",
  },
  {
    text: "The premium creator tools made publishing effortless. My audience grew 3x in two months — and I'm monetizing content I love.",
    name: "Marcus Chen",
    role: "Creator & Mentor",
    color: "sphere-pink",
  },
];

const Testimonials = () => {
  const { ref, visible } = useScrollReveal();

  return (
    <section ref={ref} className="py-16">
      <div className="section-padding grid md:grid-cols-2 gap-6">
        {quotes.map((q, i) => (
          <div
            key={q.name}
            className={`glass-card-hover rounded-2xl p-8 ${visible ? "animate-reveal-up" : "opacity-0"}`}
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <Quote className={`w-8 h-8 text-${q.color}/60 mb-4`} />
            <p className="text-foreground leading-relaxed mb-6 text-lg font-medium">"{q.text}"</p>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full bg-${q.color}/30 flex items-center justify-center font-display font-bold text-sm`}>
                {q.name.split(" ").map((n) => n[0]).join("")}
              </div>
              <div>
                <div className="text-sm font-semibold">{q.name}</div>
                <div className="text-xs text-muted-foreground">{q.role}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Testimonials;
