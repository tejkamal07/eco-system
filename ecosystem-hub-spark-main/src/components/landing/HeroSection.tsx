import heroImg from "@/assets/hero-illustration.png";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { Link } from "react-router-dom";

const HeroSection = () => {
  const { ref, visible } = useScrollReveal(0.1);

  return (
    <section ref={ref} className="pt-28 pb-16 md:pt-36 md:pb-24 gradient-mesh">
      <div className="section-padding grid md:grid-cols-2 gap-12 items-center">
        <div
          className={`space-y-6 ${visible ? "animate-reveal-left" : "opacity-0"}`}
        >
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight text-foreground">
            Discover, Connect &amp;&nbsp;Grow Your{" "}
            <span className="text-gradient">Startup Ecosystem</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-lg leading-relaxed">
            Explore startups, projects, opportunities &amp; events across categories.
            Connect with premium creators, verified startups, and the wider innovation community.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/signup" className="inline-block px-7 py-3 rounded-full bg-foreground text-background font-semibold text-sm hover:opacity-90 transition-opacity duration-200 active:scale-[0.97]">
              Join for Free
            </Link>
            <Link to="/pricing" className="inline-block px-7 py-3 rounded-full border-2 border-sphere-pink text-foreground font-semibold text-sm hover:bg-sphere-pink/20 transition-colors duration-200 active:scale-[0.97]">
              Explore Premium
            </Link>
          </div>
        </div>

        <div className={`relative ${visible ? "animate-reveal-right" : "opacity-0"}`} style={{ animationDelay: "0.15s" }}>
          <div className="animate-float-slow">
            <img
              src={heroImg}
              alt="Startup ecosystem illustration with founders, creators and investors collaborating"
              className="w-full max-w-xl mx-auto drop-shadow-xl"
              loading="eager"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
