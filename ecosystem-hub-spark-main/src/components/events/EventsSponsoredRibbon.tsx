import { Sparkles, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const sponsoredEvents = [
  { id: "1", title: "Global AI Summit 2026", date: "Jun 1–3", type: "Conference", tagline: "The world's largest AI startup event", tags: ["Featured", "Premium"] },
  { id: "2", title: "Founder Pitch Night NYC", date: "Jun 12", type: "Pitch Event", tagline: "Pitch to 100+ investors live", tags: ["Trending", "Featured"] },
  { id: "3", title: "ClimateTech Hackathon", date: "Jun 18–20", type: "Hackathon", tagline: "48-hour climate innovation sprint", tags: ["Hiring", "Funded"] },
  { id: "4", title: "SaaS Growth Workshop", date: "Jun 25", type: "Workshop", tagline: "Scale your SaaS from $0 to $10M ARR", tags: ["Featured"] },
  { id: "5", title: "Blockchain Demo Day", date: "Jul 5", type: "Demo Day", tagline: "Watch 20 Web3 startups demo live", tags: ["Trending"] },
];

const EventsSponsoredRibbon = () => (
  <section className="glass-card rounded-2xl p-4 overflow-hidden">
    <div className="flex items-center gap-2 mb-3">
      <Sparkles className="w-4 h-4 text-accent-foreground" />
      <h3 className="font-display font-semibold text-sm">Featured & Sponsored Events</h3>
    </div>
    <div className="flex gap-4 overflow-x-auto pb-2 snap-x scrollbar-thin">
      {sponsoredEvents.map((ev) => (
        <div
          key={ev.id}
          className="min-w-[260px] max-w-[260px] snap-start rounded-2xl p-4 flex flex-col gap-2.5 bg-white/50 backdrop-blur-sm border border-white/60 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
          style={{
            boxShadow: "0 0 20px -4px hsl(var(--sphere-pink) / 0.15), 0 4px 20px -8px hsl(var(--sphere-blue) / 0.12)",
          }}
        >
          {/* Banner placeholder */}
          <div className="h-24 rounded-xl bg-gradient-to-br from-primary/20 via-secondary/15 to-accent/10 flex items-center justify-center">
            <span className="text-[10px] text-muted-foreground font-medium">Event Banner</span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/20 text-primary-foreground">{ev.type}</span>
            {ev.tags.map((t) => (
              <span key={t} className="text-[9px] font-medium px-1.5 py-0.5 rounded-full bg-secondary/20 text-secondary-foreground">{t}</span>
            ))}
          </div>
          <h4 className="font-display font-semibold text-sm leading-tight">{ev.title}</h4>
          <p className="text-[11px] text-muted-foreground line-clamp-2">{ev.tagline}</p>
          <p className="text-[10px] text-muted-foreground font-medium">{ev.date}</p>
          <Link
            to={`/events/${ev.id}`}
            className="mt-auto text-[11px] font-semibold bg-foreground text-background px-4 py-2 rounded-full text-center hover:opacity-90 transition-all active:scale-[0.97] flex items-center justify-center gap-1"
          >
            View Event <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      ))}
    </div>
  </section>
);

export default EventsSponsoredRibbon;
