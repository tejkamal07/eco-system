import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import FeedNavbar from "@/components/feed/FeedNavbar";
import {
  CalendarDays, MapPin, Globe, Share2, Bookmark, Users, Clock, Star,
  CalendarPlus, ArrowLeft, Wifi, CheckCircle2
} from "lucide-react";
import { getEventImage } from "@/lib/eventImage";
import eventConferenceImg from "@/assets/event-conference.png";
import eventHackathonImg from "@/assets/event-hackathon.png";
import eventWebinarImg from "@/assets/event-webinar.png";

const tabs = ["Overview", "Agenda", "Speakers", "Attendees", "Related Events"] as const;

const eventData: Record<string, any> = {
  "1": {
    title: "AI Startup Pitch Night 2026", type: "Pitch Event", mode: "Offline",
    desc: "Join 50+ AI startups as they pitch to leading venture capitalists and angel investors. Network with founders, mentors, and industry leaders in an electrifying evening of innovation and deal-making. This event features rapid-fire pitches, live Q&A with investors, and structured networking sessions designed to spark meaningful connections.",
    organizer: { name: "TechFounders Global", avatar: "TF" },
    date: "April 12, 2026", time: "6:00 PM – 10:00 PM PST", location: "Moscone Center, San Francisco, CA",
    price: "Free", registered: 342, capacity: 500, level: "All Levels", duration: "4 hours",
    deadline: "April 10, 2026", tags: ["AI", "Funding", "Startup Pitch", "Networking"],
    banner: eventConferenceImg, premium: true,
    highlights: [
      "50+ AI startups pitching live on stage",
      "Panel of 20+ top-tier VCs and angel investors",
      "Structured networking sessions with founder-investor matching",
      "Post-event mixer with complimentary refreshments",
      "Live demo area for early-stage products"
    ],
    agenda: [
      { time: "6:00 PM", title: "Doors Open & Registration", duration: "30 min" },
      { time: "6:30 PM", title: "Opening Keynote: The State of AI Startups", duration: "20 min" },
      { time: "7:00 PM", title: "Pitch Session 1: AI Infrastructure", duration: "45 min" },
      { time: "7:45 PM", title: "Networking Break", duration: "15 min" },
      { time: "8:00 PM", title: "Pitch Session 2: AI Applications", duration: "45 min" },
      { time: "8:45 PM", title: "Investor Panel Q&A", duration: "30 min" },
      { time: "9:15 PM", title: "Awards & Closing", duration: "15 min" },
      { time: "9:30 PM", title: "Networking Mixer", duration: "30 min" },
    ],
    speakers: [
      { name: "Sarah Chen", role: "Managing Partner", company: "Sequoia Capital" },
      { name: "James Wright", role: "Head of AI Investments", company: "Andreessen Horowitz" },
      { name: "Priya Patel", role: "Founder & CEO", company: "NeuralScale AI" },
      { name: "Marcus Johnson", role: "VP Engineering", company: "OpenAI" },
    ],
    related: [
      { id: "2", title: "Global Hackathon: Climate Solutions", date: "Apr 18", type: "Hackathon" },
      { id: "3", title: "SaaS Growth Masterclass", date: "Apr 22", type: "Webinar" },
      { id: "5", title: "Product Design Workshop", date: "May 8", type: "Workshop" },
    ],
  },
  "2": {
    title: "Global Hackathon: Climate Solutions", type: "Hackathon", mode: "Hybrid",
    desc: "A 48-hour hackathon bringing together engineers, designers, and climate scientists to build sustainable technology solutions. Teams will tackle real-world challenges in carbon tracking, renewable energy optimization, and sustainable supply chains. Winners receive funding and mentorship from leading climate VCs.",
    organizer: { name: "GreenTech Alliance", avatar: "GA" },
    date: "April 18, 2026", time: "9:00 AM Fri – 9:00 AM Sun", location: "Online + Berlin Hub",
    price: "Free", registered: 890, capacity: 1500, level: "Intermediate", duration: "48 hours",
    deadline: "April 15, 2026", tags: ["ClimateTech", "Hackathon", "Innovation", "Sustainability"],
    banner: eventHackathonImg, premium: false,
    highlights: [
      "48-hour intensive building sprint with mentors",
      "Real-world climate challenges from partner organizations",
      "$50K in prizes and follow-on funding opportunities",
      "Access to climate datasets and APIs",
      "Post-hackathon incubation program for top teams"
    ],
    agenda: [
      { time: "9:00 AM", title: "Opening Ceremony & Challenge Reveal", duration: "1 hr" },
      { time: "10:00 AM", title: "Team Formation & Mentor Matching", duration: "1 hr" },
      { time: "11:00 AM", title: "Hacking Begins", duration: "Ongoing" },
      { time: "6:00 PM", title: "Day 1 Check-in & Lightning Talks", duration: "1 hr" },
      { time: "9:00 AM +1", title: "Day 2 Progress Demos", duration: "2 hrs" },
      { time: "6:00 PM +1", title: "Final Submissions Due", duration: "" },
      { time: "7:00 PM +1", title: "Demo Presentations & Judging", duration: "2 hrs" },
      { time: "9:00 PM +1", title: "Awards Ceremony & Closing", duration: "1 hr" },
    ],
    speakers: [
      { name: "Dr. Elena Moss", role: "Chief Scientist", company: "Climate AI" },
      { name: "Raj Anand", role: "Director of Sustainability", company: "Google" },
      { name: "Lisa Nakamura", role: "Partner", company: "Breakthrough Energy Ventures" },
      { name: "Tom Hartley", role: "CTO", company: "EcoTrack" },
    ],
    related: [
      { id: "1", title: "AI Startup Pitch Night", date: "Apr 12", type: "Pitch Event" },
      { id: "4", title: "Web3 Developer Summit", date: "May 3", type: "Conference" },
      { id: "6", title: "Fintech Innovation Forum", date: "May 15", type: "Conference" },
    ],
  },
  "3": {
    title: "SaaS Growth Masterclass", type: "Webinar", mode: "Online",
    desc: "Learn proven strategies for scaling SaaS products from $0 to $10M ARR with industry leaders. This masterclass covers product-led growth, pricing strategies, churn reduction, and go-to-market playbooks from founders who've done it. Interactive Q&A sessions with each speaker.",
    organizer: { name: "SaaS Academy", avatar: "SA" },
    date: "April 22, 2026", time: "2:00 PM – 5:00 PM EST", location: "Online (Zoom)",
    price: "Paid", registered: 650, capacity: 1000, level: "Advanced", duration: "3 hours",
    deadline: "April 21, 2026", tags: ["SaaS", "Growth", "Strategy", "Marketing"],
    banner: eventWebinarImg, premium: true,
    highlights: [
      "Actionable frameworks for PLG and sales-led growth",
      "Case studies from $10M+ ARR SaaS founders",
      "Live pricing strategy workshop with exercises",
      "Churn analysis templates and retention playbooks",
      "Exclusive Slack community access for attendees"
    ],
    agenda: [
      { time: "2:00 PM", title: "Welcome & Introduction", duration: "15 min" },
      { time: "2:15 PM", title: "Product-Led Growth Deep Dive", duration: "45 min" },
      { time: "3:00 PM", title: "Pricing Strategy Workshop", duration: "45 min" },
      { time: "3:45 PM", title: "Break", duration: "15 min" },
      { time: "4:00 PM", title: "Reducing Churn: Advanced Tactics", duration: "30 min" },
      { time: "4:30 PM", title: "Panel Discussion & Live Q&A", duration: "30 min" },
    ],
    speakers: [
      { name: "Amy Liu", role: "CEO", company: "ScaleStack" },
      { name: "Ben Carter", role: "VP Growth", company: "Notion" },
      { name: "Clara Santos", role: "Head of Product", company: "Stripe" },
      { name: "Derek Zhou", role: "Founder", company: "ChurnZero" },
    ],
    related: [
      { id: "1", title: "AI Startup Pitch Night", date: "Apr 12", type: "Pitch Event" },
      { id: "5", title: "Product Design Workshop", date: "May 8", type: "Workshop" },
      { id: "6", title: "Fintech Innovation Forum", date: "May 15", type: "Conference" },
    ],
  },
  "4": {
    title: "Web3 Developer Summit", type: "Conference", mode: "Offline",
    desc: "Deep dive into blockchain architecture, smart contracts, and decentralized application development. Featuring hands-on workshops, hackathon tracks, and networking with leading Web3 builders and investors. Learn about the latest in DeFi, NFT infrastructure, and on-chain governance.",
    organizer: { name: "Blockchain Builders", avatar: "BB" },
    date: "May 3, 2026", time: "9:00 AM – 6:00 PM PST", location: "Convention Center, Austin, TX",
    price: "Paid", registered: 720, capacity: 800, level: "Intermediate", duration: "9 hours",
    deadline: "April 30, 2026", tags: ["Web3", "Blockchain", "Development", "DeFi"],
    banner: eventConferenceImg, premium: false,
    highlights: [
      "Hands-on smart contract development workshops",
      "DeFi protocol architecture deep dives",
      "NFT infrastructure and tooling showcase",
      "DAO governance panel with top protocol founders",
      "Builder networking sessions and job fair"
    ],
    agenda: [
      { time: "9:00 AM", title: "Registration & Coffee", duration: "30 min" },
      { time: "9:30 AM", title: "Keynote: State of Web3", duration: "45 min" },
      { time: "10:15 AM", title: "Workshop: Solidity Advanced Patterns", duration: "1.5 hrs" },
      { time: "12:00 PM", title: "Lunch & Networking", duration: "1 hr" },
      { time: "1:00 PM", title: "DeFi Architecture Panel", duration: "1 hr" },
      { time: "2:00 PM", title: "Workshop: Building with Account Abstraction", duration: "1.5 hrs" },
      { time: "3:30 PM", title: "DAO Governance Discussion", duration: "1 hr" },
      { time: "5:00 PM", title: "Demo Hour & Closing", duration: "1 hr" },
    ],
    speakers: [
      { name: "Vitalik Chen", role: "Protocol Lead", company: "EthBuilder DAO" },
      { name: "Sophia Park", role: "Head of DeFi", company: "Coinbase" },
      { name: "Alex Rivera", role: "Founder", company: "ChainSafe" },
      { name: "Nina Kowalski", role: "Smart Contract Auditor", company: "OpenZeppelin" },
    ],
    related: [
      { id: "2", title: "Global Hackathon: Climate Solutions", date: "Apr 18", type: "Hackathon" },
      { id: "6", title: "Fintech Innovation Forum", date: "May 15", type: "Conference" },
      { id: "1", title: "AI Startup Pitch Night", date: "Apr 12", type: "Pitch Event" },
    ],
  },
  "5": {
    title: "Product Design Workshop", type: "Workshop", mode: "Hybrid",
    desc: "Hands-on workshop covering design systems, user research methodologies, and prototyping tools. Learn how top product teams at Figma, Linear, and Vercel approach design decisions. Includes collaborative exercises and portfolio review sessions.",
    organizer: { name: "Design Leaders Co", avatar: "DL" },
    date: "May 8, 2026", time: "10:00 AM – 4:00 PM EST", location: "Online + NYC Studio",
    price: "Paid", registered: 340, capacity: 400, level: "All Levels", duration: "6 hours",
    deadline: "May 6, 2026", tags: ["Design", "UX", "Workshop", "Prototyping"],
    banner: eventHackathonImg, premium: false,
    highlights: [
      "Build a design system from scratch in real-time",
      "User research interview techniques and synthesis",
      "Prototyping with Figma advanced features",
      "Portfolio review sessions with design leads",
      "Certificate of completion included"
    ],
    agenda: [
      { time: "10:00 AM", title: "Welcome & Design Thinking Overview", duration: "30 min" },
      { time: "10:30 AM", title: "Design Systems Workshop", duration: "1.5 hrs" },
      { time: "12:00 PM", title: "Lunch Break", duration: "1 hr" },
      { time: "1:00 PM", title: "User Research Methods", duration: "1 hr" },
      { time: "2:00 PM", title: "Prototyping Lab", duration: "1.5 hrs" },
      { time: "3:30 PM", title: "Portfolio Reviews & Wrap-up", duration: "30 min" },
    ],
    speakers: [
      { name: "Jordan Lee", role: "Head of Design", company: "Figma" },
      { name: "Mika Tanaka", role: "Design Director", company: "Linear" },
      { name: "Rachel Green", role: "UX Lead", company: "Vercel" },
      { name: "Sam Okafor", role: "Product Designer", company: "Stripe" },
    ],
    related: [
      { id: "3", title: "SaaS Growth Masterclass", date: "Apr 22", type: "Webinar" },
      { id: "1", title: "AI Startup Pitch Night", date: "Apr 12", type: "Pitch Event" },
      { id: "6", title: "Fintech Innovation Forum", date: "May 15", type: "Conference" },
    ],
  },
  "6": {
    title: "Fintech Innovation Forum", type: "Conference", mode: "Offline",
    desc: "Explore the future of digital banking, embedded finance, and regulatory technology with fintech pioneers. Hear from executives at Stripe, Plaid, and Revolut about the next wave of financial infrastructure. Includes investor office hours and startup showcases.",
    organizer: { name: "Fintech Global", avatar: "FG" },
    date: "May 15, 2026", time: "9:00 AM – 5:00 PM GMT", location: "ExCeL London, UK",
    price: "Paid", registered: 560, capacity: 700, level: "Advanced", duration: "8 hours",
    deadline: "May 12, 2026", tags: ["Fintech", "Innovation", "Banking", "Regulation"],
    banner: eventWebinarImg, premium: true,
    highlights: [
      "Keynotes from Stripe, Plaid, and Revolut executives",
      "Embedded finance integration workshops",
      "Regulatory technology compliance panel",
      "Investor office hours for fintech startups",
      "Startup showcase with live demos"
    ],
    agenda: [
      { time: "9:00 AM", title: "Registration & Welcome Coffee", duration: "30 min" },
      { time: "9:30 AM", title: "Keynote: Future of Embedded Finance", duration: "45 min" },
      { time: "10:15 AM", title: "Panel: Open Banking 2.0", duration: "1 hr" },
      { time: "11:30 AM", title: "Workshop: Payment Infrastructure", duration: "1 hr" },
      { time: "12:30 PM", title: "Networking Lunch", duration: "1 hr" },
      { time: "1:30 PM", title: "RegTech Compliance Deep Dive", duration: "1 hr" },
      { time: "2:30 PM", title: "Startup Showcase", duration: "1.5 hrs" },
      { time: "4:00 PM", title: "Investor Office Hours", duration: "1 hr" },
    ],
    speakers: [
      { name: "Emily Zhang", role: "VP Product", company: "Stripe" },
      { name: "Michael Brown", role: "CTO", company: "Plaid" },
      { name: "Olivia Hart", role: "Head of Growth", company: "Revolut" },
      { name: "David Nguyen", role: "Managing Director", company: "Goldman Sachs" },
    ],
    related: [
      { id: "3", title: "SaaS Growth Masterclass", date: "Apr 22", type: "Webinar" },
      { id: "4", title: "Web3 Developer Summit", date: "May 3", type: "Conference" },
      { id: "1", title: "AI Startup Pitch Night", date: "Apr 12", type: "Pitch Event" },
    ],
  },
};

const defaultEvent = eventData["1"];

const EventDetail = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState<typeof tabs[number]>("Overview");
  const [saved, setSaved] = useState(false);
  const [registered, setRegistered] = useState(false);

  const event = eventData[id || ""] || defaultEvent;

  return (
    <div className="min-h-screen bg-muted/40 gradient-mesh">
      <FeedNavbar />

      <div className="max-w-[1000px] mx-auto px-4 lg:px-6 py-6 space-y-6">
        {/* Back button */}
        <Link to="/events" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Events
        </Link>

        {/* Banner & Header */}
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="relative h-52 bg-gradient-to-br from-primary/20 via-secondary/15 to-accent/10 overflow-hidden">
            <img src={getEventImage(event.title, event.type)} alt={event.title} className="w-full h-full object-cover opacity-80" />
            <div className="absolute inset-0 bg-gradient-to-t from-white/80 to-transparent" />
            {event.premium && (
              <div className="absolute top-4 right-4 flex items-center gap-1 bg-secondary/30 backdrop-blur-sm text-secondary-foreground text-[10px] font-bold px-3 py-1.5 rounded-full border border-secondary/30">
                <Star className="w-3 h-3" /> Premium Event
              </div>
            )}
          </div>

          <div className="px-6 pb-6 -mt-10 relative space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              {/* Date badge */}
              <div className="w-16 h-16 rounded-2xl bg-white/90 backdrop-blur-sm shadow-lg border-4 border-white flex flex-col items-center justify-center shrink-0">
                <span className="text-[10px] font-medium text-muted-foreground uppercase">Apr</span>
                <span className="font-display font-bold text-2xl leading-none">12</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-primary/20 text-primary-foreground">{event.type}</span>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground flex items-center gap-1">
                    {event.mode === "Online" ? <Wifi className="w-3 h-3" /> : <MapPin className="w-3 h-3" />} {event.mode}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${event.price === "Free" ? "bg-[hsl(var(--sphere-green)/0.2)] text-[hsl(var(--sphere-green))]" : "bg-secondary/20 text-secondary-foreground"}`}>
                    {event.price}
                  </span>
                </div>
                <h1 className="font-display text-2xl font-bold mt-2">{event.title}</h1>
                <div className="flex items-center gap-4 mt-2 text-[11px] text-muted-foreground flex-wrap">
                  <span className="flex items-center gap-1"><CalendarDays className="w-3 h-3" /> {event.date}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {event.time}</span>
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {event.location}</span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-[9px] font-bold">{event.organizer.avatar}</div>
                  <span className="text-[12px] font-medium">{event.organizer.name}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setRegistered(!registered)}
                className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 shadow-sm ${
                  registered ? "bg-[hsl(var(--sphere-green)/0.2)] text-foreground" : "bg-foreground text-background hover:opacity-90"
                } active:scale-[0.97]`}
              >
                {registered ? "✓ Registered" : "Register Now"}
              </button>
              <button onClick={() => setSaved(!saved)} className="p-2.5 rounded-full hover:bg-muted/60 transition-colors border border-border">
                <Bookmark className={`w-4 h-4 ${saved ? "fill-current text-accent-foreground" : "text-muted-foreground"}`} />
              </button>
              <button className="p-2.5 rounded-full hover:bg-muted/60 transition-colors border border-border">
                <Share2 className="w-4 h-4 text-muted-foreground" />
              </button>
              <button className="p-2.5 rounded-full hover:bg-muted/60 transition-colors border border-border">
                <CalendarPlus className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-3">
              {[
                { icon: Users, label: "Registered", value: event.registered },
                { icon: Users, label: "Capacity", value: event.capacity },
                { icon: Clock, label: "Duration", value: event.duration },
                { icon: CalendarDays, label: "Deadline", value: "Apr 10" },
              ].map((s) => (
                <div key={s.label} className="text-center bg-white/50 rounded-xl py-3 border border-white/40">
                  <s.icon className="w-4 h-4 mx-auto text-muted-foreground mb-1" />
                  <div className="font-display font-bold text-sm">{s.value}</div>
                  <div className="text-[10px] text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white/40 backdrop-blur-sm rounded-2xl p-1 border border-white/40 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap px-3 ${
                activeTab === tab ? "bg-white shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === "Overview" && (
          <div className="space-y-4">
            <div className="glass-card rounded-2xl p-6 space-y-4">
              <h2 className="font-display font-semibold text-base">About This Event</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{event.desc}</p>
              <div className="space-y-2">
                <h3 className="font-display font-semibold text-sm">Key Highlights</h3>
                {event.highlights.map((h: string) => (
                  <div key={h} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[hsl(var(--sphere-green))] mt-0.5 shrink-0" />
                    <p className="text-sm text-muted-foreground">{h}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5 pt-2">
                {event.tags.map((tag: string) => (
                  <span key={tag} className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-white/60 border border-border text-muted-foreground">{tag}</span>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6 space-y-3">
              <h2 className="font-display font-semibold text-base">Event Details</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Level", value: event.level },
                  { label: "Duration", value: event.duration },
                  { label: "Mode", value: event.mode },
                  { label: "Registration Deadline", value: event.deadline },
                ].map((item) => (
                  <div key={item.label} className="bg-muted/40 rounded-xl p-3">
                    <p className="text-[10px] text-muted-foreground">{item.label}</p>
                    <p className="text-sm font-semibold mt-0.5">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "Agenda" && (
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display font-semibold text-base">Event Schedule</h2>
            <div className="space-y-3">
              {event.agenda.map((session: any, i: number) => (
                <div key={i} className="flex items-start gap-4 bg-white/50 rounded-xl p-4 border border-white/40">
                  <div className="shrink-0 text-center">
                    <p className="text-[12px] font-bold text-foreground">{session.time}</p>
                    <p className="text-[10px] text-muted-foreground">{session.duration}</p>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold">{session.title}</h4>
                  </div>
                  <div className="w-2 h-2 rounded-full bg-primary/40 mt-1.5 shrink-0" />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "Speakers" && (
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display font-semibold text-base">Speakers</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {event.speakers.map((s: any) => (
                <div key={s.name} className="flex items-center gap-3 bg-white/50 rounded-xl p-4 border border-white/40">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center font-display font-bold text-sm">
                    {s.name.split(" ").map((n: string) => n[0]).join("")}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{s.name}</p>
                    <p className="text-[11px] text-muted-foreground">{s.role}</p>
                    <p className="text-[10px] text-primary-foreground font-medium">{s.company}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "Attendees" && (
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display font-semibold text-base">Attendees ({event.registered})</h2>
            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-3">
              {Array.from({ length: 20 }, (_, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 via-secondary/15 to-accent/10 flex items-center justify-center text-[10px] font-bold text-muted-foreground border border-white/60">
                    U{i + 1}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-muted-foreground text-center">+ {event.registered - 20} more attendees</p>
          </div>
        )}

        {activeTab === "Related Events" && (
          <div className="space-y-3">
            {event.related.map((r: any) => (
              <Link key={r.id} to={`/events/${r.id}`} className="block glass-card rounded-2xl p-5 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
                <div className="flex items-center gap-4">
                  <div className="shrink-0 w-14 h-14 rounded-xl bg-primary/15 flex flex-col items-center justify-center">
                    <span className="text-[10px] text-muted-foreground">{r.date.split(" ")[0]}</span>
                    <span className="font-display font-bold text-lg leading-none">{r.date.split(" ")[1]}</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-display font-semibold text-sm">{r.title}</h3>
                    <span className="text-[10px] font-medium bg-primary/20 px-2 py-0.5 rounded-full text-primary-foreground">{r.type}</span>
                  </div>
                  <span className="text-[11px] font-semibold text-primary-foreground">View →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventDetail;
