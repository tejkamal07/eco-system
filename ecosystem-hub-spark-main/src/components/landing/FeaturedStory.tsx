import { ArrowRight } from "lucide-react";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const FeaturedStory = () => {
  const { ref, visible } = useScrollReveal();

  return (
    <section ref={ref} className="py-16 gradient-mesh">
      <div className="section-padding grid md:grid-cols-5 gap-5">
        <div
          className={`md:col-span-3 glass-card-hover rounded-2xl overflow-hidden ${visible ? "animate-reveal-left" : "opacity-0"}`}
        >
          <div className="h-48 bg-gradient-to-br from-sphere-blue/40 via-sphere-pink/30 to-sphere-yellow/20 relative">
            <div className="absolute inset-0 bg-gradient-to-t from-white/80 to-transparent" />
            <div className="absolute bottom-4 left-5">
              <span className="text-[10px] font-medium bg-sphere-green/40 px-2.5 py-1 rounded-full">Startup Spotlight</span>
            </div>
          </div>
          <div className="p-6 space-y-3">
            <h3 className="font-display text-xl font-bold">NanoFoods: Redefining Nutrition Tech</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              From a dorm room idea to a $2M seed round — how NanoFoods built a personalized nutrition platform that's changing the way we eat.
            </p>
            <button className="flex items-center gap-2 text-sm font-semibold hover:gap-3 transition-all duration-200">
              Read Story <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          className={`md:col-span-2 glass-card-hover rounded-2xl overflow-hidden ${visible ? "animate-reveal-right" : "opacity-0"}`}
          style={{ animationDelay: "0.1s" }}
        >
          <div className="h-48 bg-gradient-to-br from-sphere-pink/40 via-sphere-yellow/30 to-sphere-green/20 relative">
            <div className="absolute inset-0 bg-gradient-to-t from-white/80 to-transparent" />
            <div className="absolute bottom-4 left-5">
              <span className="text-[10px] font-medium bg-sphere-blue/40 px-2.5 py-1 rounded-full">Upcoming Event</span>
            </div>
          </div>
          <div className="p-6 space-y-3">
            <h3 className="font-display text-lg font-bold">Global Founders Summit 2026</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Join 3,000+ founders, investors, and creators for two days of talks, demos, and networking.
            </p>
            <button className="flex items-center gap-2 text-sm font-semibold hover:gap-3 transition-all duration-200">
              View Event <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturedStory;
