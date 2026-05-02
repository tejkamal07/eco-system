import { Clock, TrendingUp, CalendarDays, Users, Crown, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const deadlines = [
  { title: "AI Pitch Night Registration", daysLeft: 2 },
  { title: "ClimateTech Hackathon Signup", daysLeft: 5 },
  { title: "SaaS Masterclass Early Bird", daysLeft: 7 },
];

const recommended = [
  { title: "EdTech Innovation Summit", date: "May 15", type: "Conference" },
  { title: "Product Design Sprint", date: "May 22", type: "Workshop" },
  { title: "Startup Legal Basics", date: "Jun 1", type: "Webinar" },
];

const popularCategories = ["AI Events", "Funding Events", "Hackathons", "Founder Networking", "Investor Meetups", "Pitch Nights"];

const organizers = [
  { name: "TechFounders Global", events: 24 },
  { name: "ScaleUp Academy", events: 18 },
  { name: "Green Innovation Lab", events: 12 },
];

const EventsRightSidebar = () => (
  <aside className="space-y-4">
    {/* Upcoming Deadlines */}
    <div className="glass-card rounded-2xl p-4 space-y-3">
      <h4 className="font-display font-semibold text-sm flex items-center gap-1.5">
        <Clock className="w-4 h-4 text-destructive" /> Closing Soon
      </h4>
      <div className="space-y-2">
        {deadlines.map((d) => (
          <div key={d.title} className="flex items-center justify-between bg-white/50 rounded-xl px-3 py-2 border border-white/40">
            <div>
              <p className="text-[12px] font-medium">{d.title}</p>
              <p className="text-[10px] text-destructive font-semibold">{d.daysLeft} days left</p>
            </div>
            <button className="text-[10px] font-semibold bg-foreground text-background px-3 py-1 rounded-full hover:opacity-90 transition-opacity">
              Register
            </button>
          </div>
        ))}
      </div>
    </div>

    {/* Recommended Events */}
    <div className="glass-card rounded-2xl p-4 space-y-3">
      <h4 className="font-display font-semibold text-sm flex items-center gap-1.5">
        <CalendarDays className="w-4 h-4 text-primary-foreground" /> Recommended
      </h4>
      <div className="space-y-2">
        {recommended.map((r) => (
          <div key={r.title} className="flex items-center gap-3 bg-white/50 rounded-xl px-3 py-2 border border-white/40">
            <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
              <CalendarDays className="w-4 h-4 text-primary-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-medium truncate">{r.title}</p>
              <p className="text-[10px] text-muted-foreground">{r.date} · {r.type}</p>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Popular Categories */}
    <div className="glass-card rounded-2xl p-4 space-y-3">
      <h4 className="font-display font-semibold text-sm flex items-center gap-1.5">
        <TrendingUp className="w-4 h-4 text-[hsl(var(--sphere-green))]" /> Popular Categories
      </h4>
      <div className="flex flex-wrap gap-1.5">
        {popularCategories.map((cat) => (
          <button key={cat} className="text-[10px] font-medium px-2.5 py-1 rounded-full bg-white/60 border border-border text-muted-foreground hover:text-foreground hover:bg-white/80 transition-all">
            {cat}
          </button>
        ))}
      </div>
    </div>

    {/* Top Organizers */}
    <div className="glass-card rounded-2xl p-4 space-y-3">
      <h4 className="font-display font-semibold text-sm flex items-center gap-1.5">
        <Users className="w-4 h-4 text-accent-foreground" /> Top Organizers
      </h4>
      <div className="space-y-2">
        {organizers.map((org) => (
          <div key={org.name} className="flex items-center justify-between bg-white/50 rounded-xl px-3 py-2 border border-white/40">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold">
                {org.name[0]}
              </div>
              <div>
                <p className="text-[11px] font-medium">{org.name}</p>
                <p className="text-[9px] text-muted-foreground">{org.events} events</p>
              </div>
            </div>
            <button className="text-[10px] font-semibold text-primary-foreground hover:underline">Follow</button>
          </div>
        ))}
      </div>
    </div>

    {/* Premium CTA */}
    <div className="rounded-2xl p-5 text-center space-y-2 bg-gradient-to-br from-secondary/20 via-primary/15 to-accent/10 backdrop-blur-sm border border-white/40 shadow-lg">
      <Crown className="w-6 h-6 mx-auto text-secondary-foreground" />
      <h4 className="font-display font-bold text-sm">Upgrade to Premium</h4>
      <p className="text-[11px] text-muted-foreground leading-relaxed">
        Access invite-only events, priority registration, and exclusive founder meetups.
      </p>
      <Link
        to="/pricing"
        className="inline-flex items-center gap-1 text-[11px] font-semibold bg-foreground text-background px-5 py-2 rounded-full hover:opacity-90 transition-all mt-1"
      >
        Explore Premium <ArrowRight className="w-3 h-3" />
      </Link>
    </div>
  </aside>
);

export default EventsRightSidebar;
