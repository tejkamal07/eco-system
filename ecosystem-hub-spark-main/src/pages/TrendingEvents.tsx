import { useState } from "react";
import { TrendingUp, Users, MapPin, Calendar, Star, Flame, ArrowRight } from "lucide-react";
import FeedNavbar from "@/components/feed/FeedNavbar";
import { Link } from "react-router-dom";
import eventConf from "@/assets/event-conference.png";
import eventHack from "@/assets/event-hackathon.png";
import eventWeb from "@/assets/event-webinar.png";

const trendingEvents = [
  { id: 1, title: "AI Startup Pitch Night 2026", desc: "Watch 20+ AI startups pitch to top-tier VCs. Live Q&A, networking, and exclusive deal flow access.", tags: ["AI", "Funding", "Networking"], attendees: 1240, img: eventConf, type: "Conference", date: "Apr 12", trending: true },
  { id: 2, title: "Global Hackathon: Climate Solutions", desc: "48-hour hackathon bringing together engineers, designers, and climate scientists to build sustainable tech.", tags: ["ClimateTech", "Hackathon", "Innovation"], attendees: 890, img: eventHack, type: "Hackathon", date: "Apr 18", trending: true },
  { id: 3, title: "SaaS Growth Masterclass", desc: "Learn proven strategies for scaling SaaS products from $0 to $10M ARR with industry leaders.", tags: ["SaaS", "Growth", "Strategy"], attendees: 650, img: eventWeb, type: "Webinar", date: "Apr 22", trending: false },
  { id: 4, title: "Web3 Developer Summit", desc: "Deep dive into blockchain architecture, smart contracts, and decentralized application development.", tags: ["Web3", "Blockchain", "Development"], attendees: 720, img: eventConf, type: "Conference", date: "May 3", trending: true },
  { id: 5, title: "Product Design Workshop", desc: "Hands-on workshop covering design systems, user research methodologies, and prototyping tools.", tags: ["Design", "UX", "Workshop"], attendees: 340, img: eventHack, type: "Workshop", date: "May 8", trending: false },
  { id: 6, title: "Fintech Innovation Forum", desc: "Explore the future of digital banking, embedded finance, and regulatory technology with fintech pioneers.", tags: ["Fintech", "Innovation", "Banking"], attendees: 560, img: eventWeb, type: "Conference", date: "May 15", trending: true },
];

const mostRegistered = [
  { title: "AI Startup Pitch Night", count: "1,240" },
  { title: "Global Climate Hackathon", count: "890" },
  { title: "Web3 Developer Summit", count: "720" },
];

const recommendedTopics = ["AI & Machine Learning", "SaaS Scaling", "Climate Innovation", "Blockchain Dev", "Product Design", "Growth Marketing"];

const TrendingEvents = () => {
  return (
    <div className="min-h-screen bg-muted/40 gradient-mesh">
      {/* Background shapes */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-24 left-16 w-72 h-72 rounded-full bg-[hsl(var(--sphere-blue)/0.1)] blur-3xl animate-float-slow" />
        <div className="absolute top-72 right-16 w-60 h-60 rounded-full bg-[hsl(var(--sphere-pink)/0.08)] blur-3xl animate-float" />
        <div className="absolute bottom-32 left-1/4 w-80 h-80 rounded-full bg-[hsl(var(--sphere-yellow)/0.06)] blur-3xl animate-float-slow" />
      </div>

      <FeedNavbar />

      {/* Header */}
      <div className="max-w-[1400px] mx-auto px-4 lg:px-6 pt-10 pb-6">
        <div className="flex items-center gap-2 mb-2">
          <Flame className="w-6 h-6 text-sphere-pink" />
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Trending Events in Startup Ecosystem</h1>
        </div>
        <p className="text-muted-foreground text-[15px] max-w-xl">
          Discover the most popular events gaining traction right now — pitch nights, hackathons, workshops, and more.
        </p>
      </div>

      {/* Main content */}
      <div className="max-w-[1400px] mx-auto px-4 lg:px-6 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
          {/* Event feed */}
          <div className="space-y-5">
            {trendingEvents.map((event) => (
              <div key={event.id} className="glass-card-hover rounded-2xl overflow-hidden flex flex-col sm:flex-row">
                <div className="sm:w-64 shrink-0 relative">
                  <img src={event.img} alt={event.title} className="w-full h-48 sm:h-full object-cover" />
                  {event.trending && (
                    <span className="absolute top-3 left-3 text-[10px] font-bold px-2.5 py-1 rounded-full bg-sphere-pink text-white shadow-md flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" /> Trending
                    </span>
                  )}
                </div>
                <div className="flex-1 p-5 flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-sphere-blue/20 text-sphere-blue">{event.type}</span>
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {event.date}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-foreground leading-tight">{event.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{event.desc}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {event.tags.map((tag) => (
                      <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{tag}</span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between mt-auto pt-2">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> {event.attendees.toLocaleString()} registered
                    </span>
                    <div className="flex gap-2">
                      <Link
                        to={`/events/${event.id}`}
                        className="text-xs font-medium border border-border px-4 py-1.5 rounded-full hover:bg-muted/60 transition-all active:scale-[0.97]"
                      >
                        View Details
                      </Link>
                      <button className="text-xs font-semibold bg-foreground text-background px-4 py-1.5 rounded-full hover:opacity-90 transition-all active:scale-[0.97]">
                        Register
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right sidebar */}
          <div className="hidden lg:block space-y-4">
            <div className="glass-card rounded-2xl p-4">
              <h4 className="font-display font-semibold text-sm flex items-center gap-1.5 mb-3">
                <Star className="w-4 h-4 text-sphere-yellow" /> Most Registered
              </h4>
              <div className="space-y-3">
                {mostRegistered.map((e, i) => (
                  <div key={e.title} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold w-5 h-5 rounded-full bg-sphere-blue/20 text-sphere-blue flex items-center justify-center">{i + 1}</span>
                      <span className="text-sm font-medium text-foreground">{e.title}</span>
                    </div>
                    <span className="text-[11px] text-muted-foreground">{e.count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4">
              <h4 className="font-display font-semibold text-sm flex items-center gap-1.5 mb-3">
                <TrendingUp className="w-4 h-4 text-sphere-pink" /> Recommended Topics
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {recommendedTopics.map((t) => (
                  <span key={t} className="text-[11px] px-2.5 py-1 rounded-full bg-white/50 border border-border text-muted-foreground hover:text-foreground hover:bg-white/80 transition-colors cursor-pointer">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4">
              <h4 className="font-display font-semibold text-sm mb-2">Upcoming Conferences</h4>
              <div className="space-y-2">
                {["Web Summit 2026", "TechCrunch Disrupt", "Y Combinator Demo Day"].map((c) => (
                  <button key={c} className="w-full text-left text-sm px-3 py-2 rounded-xl hover:bg-muted/60 transition-colors text-foreground font-medium flex items-center justify-between">
                    {c} <ArrowRight className="w-3 h-3 text-muted-foreground" />
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4 bg-gradient-to-br from-sphere-pink/10 to-sphere-blue/10 border border-sphere-pink/20">
              <h4 className="font-display font-semibold text-sm text-foreground mb-1">🎟️ Premium Events</h4>
              <p className="text-[12px] text-muted-foreground mb-3">Get access to invite-only founder dinners, exclusive pitch sessions, and VIP networking.</p>
              <Link to="/pricing" className="block text-center text-xs font-semibold bg-foreground text-background py-2 rounded-full hover:opacity-90 transition-all">
                Upgrade to Premium
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrendingEvents;
