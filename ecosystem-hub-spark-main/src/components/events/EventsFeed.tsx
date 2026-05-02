import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, MessageSquare, Bookmark, Share2, MapPin, Clock, Users, CalendarPlus, Star, Globe, Wifi } from "lucide-react";
import { getEventImage } from "@/lib/eventImage";

const events = [
  {
    id: "1", title: "AI Startup Pitch Night 2026", type: "Pitch Event", mode: "Offline",
    desc: "Join 50+ AI startups as they pitch to leading venture capitalists and angel investors. Network with founders, mentors, and industry leaders in an electrifying evening of innovation and deal-making.",
    organizer: "TechFounders Global", registered: 342, location: "San Francisco, CA", price: "Free",
    date: { day: "12", month: "Apr" }, tags: ["AI", "Funding", "Startup Pitch", "Networking"],
    banner: "Conference", premium: true,
  },
  {
    id: "2", title: "ClimateTech Hackathon: Build for Earth", type: "Hackathon", mode: "Hybrid",
    desc: "A 48-hour hackathon bringing together developers, designers, and climate scientists to build innovative solutions for sustainability challenges. $50K in prizes.",
    organizer: "Green Innovation Lab", registered: 218, location: "Berlin + Online", price: "Free",
    date: { day: "18", month: "Apr" }, tags: ["ClimateTech", "Hackathon", "Sustainability"],
    banner: "Hackathon", premium: false,
  },
  {
    id: "3", title: "SaaS Growth Masterclass: 0 to 10M ARR", type: "Webinar", mode: "Online",
    desc: "Learn proven strategies from founders who scaled their SaaS products to $10M+ ARR. Covers pricing, distribution, retention, and fundraising tactics.",
    organizer: "ScaleUp Academy", registered: 567, location: "Online", price: "Premium",
    date: { day: "22", month: "Apr" }, tags: ["SaaS", "Growth", "Masterclass"],
    banner: "Webinar", premium: true,
  },
  {
    id: "4", title: "Fintech Founders Networking Mixer", type: "Networking Meetup", mode: "Offline",
    desc: "An exclusive evening for fintech founders and investors to connect, share insights, and explore partnership opportunities in a relaxed setting.",
    organizer: "FinStart Network", registered: 156, location: "New York, NY", price: "Free",
    date: { day: "28", month: "Apr" }, tags: ["Fintech", "Networking", "Founders"],
    banner: "Conference", premium: false,
  },
  {
    id: "5", title: "HealthTech Innovation Conference 2026", type: "Conference", mode: "Hybrid",
    desc: "The premier healthcare technology conference featuring 100+ speakers, startup demos, and deep-dive workshops on AI in healthcare, telemedicine, and digital health.",
    organizer: "MedTech Alliance", registered: 890, location: "London + Online", price: "Paid",
    date: { day: "5", month: "May" }, tags: ["HealthTech", "AI", "Conference", "Innovation"],
    banner: "Conference", premium: true,
  },
  {
    id: "6", title: "Web3 Builder Bootcamp", type: "Bootcamp", mode: "Online",
    desc: "An intensive 5-day bootcamp for developers looking to build on blockchain. Learn smart contracts, DeFi protocols, and NFT standards from industry experts.",
    organizer: "Blockchain Academy", registered: 324, location: "Online", price: "Paid",
    date: { day: "10", month: "May" }, tags: ["Blockchain", "Web3", "Bootcamp"],
    banner: "Webinar", premium: false,
  },
];

const modeIcon = (mode: string) => {
  if (mode === "Online") return <Wifi className="w-3 h-3" />;
  if (mode === "Hybrid") return <Globe className="w-3 h-3" />;
  return <MapPin className="w-3 h-3" />;
};

const EventsFeed = () => {
  const [saved, setSaved] = useState<string[]>([]);
  const [liked, setLiked] = useState<string[]>([]);

  const toggleSave = (id: string) => setSaved((p) => p.includes(id) ? p.filter((x) => x !== id) : [...p, id]);
  const toggleLike = (id: string) => setLiked((p) => p.includes(id) ? p.filter((x) => x !== id) : [...p, id]);

  return (
    <div className="space-y-5">
      {events.map((ev) => (
        <article
          key={ev.id}
          className={`glass-card rounded-2xl overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 ${
            ev.premium ? "ring-1 ring-secondary/40" : ""
          }`}
        >
          {/* Banner */}
          <div className="relative h-40 bg-gradient-to-br from-primary/15 via-secondary/10 to-accent/10 overflow-hidden">
            <img
              src={getEventImage(ev.title, ev.type)}
              alt={ev.title}
              className="w-full h-full object-cover opacity-80"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-white/80 to-transparent" />
            {/* Date badge */}
            <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-xl px-3 py-1.5 text-center shadow-sm border border-white/60">
              <span className="block text-[10px] font-medium text-muted-foreground uppercase">{ev.date.month}</span>
              <span className="block font-display font-bold text-lg leading-none">{ev.date.day}</span>
            </div>
            {ev.premium && (
              <div className="absolute top-3 right-3 flex items-center gap-1 bg-secondary/30 backdrop-blur-sm text-secondary-foreground text-[10px] font-bold px-2.5 py-1 rounded-full border border-secondary/30">
                <Star className="w-3 h-3" /> Premium
              </div>
            )}
          </div>

          <div className="p-5 space-y-3">
            {/* Type & mode */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-primary/20 text-primary-foreground">{ev.type}</span>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground flex items-center gap-1">
                {modeIcon(ev.mode)} {ev.mode}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                ev.price === "Free" ? "bg-[hsl(var(--sphere-green)/0.2)] text-[hsl(var(--sphere-green))]" :
                ev.price === "Premium" ? "bg-secondary/20 text-secondary-foreground" :
                "bg-accent/30 text-accent-foreground"
              }`}>
                {ev.price}
              </span>
            </div>

            {/* Title */}
            <Link to={`/events/${ev.id}`}>
              <h3 className="font-display font-bold text-base hover:text-primary-foreground transition-colors cursor-pointer">{ev.title}</h3>
            </Link>

            {/* Description */}
            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">{ev.desc}</p>

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5">
              {ev.tags.map((tag) => (
                <span key={tag} className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/60 border border-border text-muted-foreground">{tag}</span>
              ))}
            </div>

            {/* Meta */}
            <div className="flex items-center gap-4 text-[11px] text-muted-foreground flex-wrap">
              <span className="font-medium text-foreground">{ev.organizer}</span>
              <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {ev.registered} registered</span>
              <span className="flex items-center gap-1">{modeIcon(ev.mode)} {ev.location}</span>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-border/40">
              <div className="flex items-center gap-3">
                <button onClick={() => toggleLike(ev.id)} className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                  <Heart className={`w-4 h-4 ${liked.includes(ev.id) ? "fill-current text-destructive" : ""}`} /> {liked.includes(ev.id) ? "Liked" : "Like"}
                </button>
                <button className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                  <MessageSquare className="w-4 h-4" /> Comment
                </button>
                <button onClick={() => toggleSave(ev.id)} className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                  <Bookmark className={`w-4 h-4 ${saved.includes(ev.id) ? "fill-current text-accent-foreground" : ""}`} /> Save
                </button>
                <button className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                  <Share2 className="w-4 h-4" /> Share
                </button>
                <button className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                  <CalendarPlus className="w-4 h-4" /> Calendar
                </button>
              </div>

              <Link
                to={`/events/${ev.id}`}
                className="text-[11px] font-semibold bg-foreground text-background px-4 py-2 rounded-full hover:opacity-90 transition-all active:scale-[0.97] shadow-sm"
              >
                {ev.price === "Free" ? "Register Now" : "View Details"}
              </Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
};

export default EventsFeed;
