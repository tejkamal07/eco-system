import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import FeedNavbar from "@/components/feed/FeedNavbar";
import {
  BadgeCheck, MapPin, Globe, Share2, Bookmark, Users, DollarSign, Briefcase, Calendar,
  Heart, MessageSquare, ExternalLink, Linkedin, Twitter, Loader2
} from "lucide-react";
import { getAvatarUrl } from "@/lib/avatar";
import { useFollow } from "@/hooks/useFollow";

const tabs = ["Overview", "Posts", "Jobs", "Events", "Projects"] as const;

// Mock startup data
const startupData: Record<string, any> = {
  nanofoods: {
    name: "NanoFoods", tagline: "Next-gen micro-nutrition for personalized wellness",
    verified: true, industry: "HealthTech", stage: "Seed", teamSize: "25–50", founded: "2024",
    hq: "San Francisco, CA", website: "https://nanofoods.io",
    about: "NanoFoods is revolutionizing nutrition through AI-driven micro-nutrition technology. Our platform analyzes individual health data to create personalized nutrition plans powered by lab-grown superfoods. We're on a mission to make optimal nutrition accessible to everyone.",
    followers: 4200, funding: "$8M", openRoles: 12, upcomingEvents: 3,
    founders: [
      { name: "Eliana Torres", role: "CEO & Co-Founder" },
      { name: "David Kim", role: "CTO & Co-Founder" },
    ],
    posts: [
      { title: "Raised $8M Seed Funding to Expand AI Infrastructure", time: "2h ago", likes: 284, comments: 47, tags: ["Funding"] },
      { title: "Launching Personalized Nutrition API for Partners", time: "1d ago", likes: 156, comments: 23, tags: ["Launch"] },
    ],
    jobs: [
      { title: "Senior ML Engineer", type: "Full-time", location: "Remote", desc: "Build and optimize our nutrition recommendation engine." },
      { title: "Product Designer", type: "Full-time", location: "San Francisco", desc: "Design intuitive experiences for personalized health." },
      { title: "Data Scientist", type: "Full-time", location: "Remote", desc: "Analyze nutrition data patterns and improve models." },
    ],
    events: [
      { title: "NanoFoods Demo Day", date: "Jul 20, 2026", desc: "See our latest product updates and roadmap." },
      { title: "HealthTech Founders Meetup", date: "Aug 5, 2026", desc: "Network with health-focused founders." },
    ],
    projects: [
      { title: "Nutrition API Integration Program", desc: "Partner with us to integrate personalized nutrition into your platform.", cta: "Apply" },
      { title: "Research Collaboration: Micronutrient AI", desc: "Academic collaboration on AI-driven nutritional science.", cta: "Collaborate" },
    ],
  },
  stylefusion: {
    name: "StyleFusion", tagline: "AI-powered fashion recommendations for the modern wardrobe",
    verified: true, industry: "FashionTech", stage: "Seed", teamSize: "10–25", founded: "2025",
    hq: "New York, NY", website: "https://stylefusion.ai",
    about: "StyleFusion uses computer vision and generative AI to revolutionize personal styling. Our app analyzes your wardrobe, body type, and preferences to suggest outfits, discover new brands, and reduce fashion waste through smarter purchasing decisions.",
    followers: 2800, funding: "$3.5M", openRoles: 8, upcomingEvents: 2,
    founders: [
      { name: "Maya Johnson", role: "CEO & Co-Founder" },
      { name: "Leo Zhang", role: "CTO & Co-Founder" },
    ],
    posts: [
      { title: "Launched AI Wardrobe Scanner on iOS", time: "3h ago", likes: 198, comments: 34, tags: ["Launch"] },
      { title: "Partnership with Sustainable Fashion Brands", time: "2d ago", likes: 112, comments: 18, tags: ["Partnership"] },
    ],
    jobs: [
      { title: "Computer Vision Engineer", type: "Full-time", location: "Remote", desc: "Build fashion item recognition and outfit generation models." },
      { title: "Growth Marketing Manager", type: "Full-time", location: "New York", desc: "Drive user acquisition for our consumer app." },
    ],
    events: [
      { title: "StyleFusion Launch Party", date: "Jun 15, 2026", desc: "Celebrate our public launch with fashion influencers." },
    ],
    projects: [
      { title: "Fashion AI Research Program", desc: "Collaborate on next-gen outfit recommendation algorithms.", cta: "Apply" },
    ],
  },
  greenvolt: {
    name: "GreenVolt", tagline: "Sustainable energy solutions for urban spaces",
    verified: true, industry: "ClimateTech", stage: "MVP", teamSize: "10–25", founded: "2025",
    hq: "Berlin, Germany", website: "https://greenvolt.energy",
    about: "GreenVolt is building smart micro-grid technology for urban buildings, enabling neighborhoods to generate, store, and trade renewable energy. Our IoT-powered platform optimizes energy distribution and reduces costs by up to 40%.",
    followers: 3100, funding: "$5M", openRoles: 6, upcomingEvents: 1,
    founders: [
      { name: "Hans Mueller", role: "CEO & Co-Founder" },
      { name: "Sofia Andersson", role: "CTO & Co-Founder" },
    ],
    posts: [
      { title: "Pilot Program Launched in Berlin Neighborhoods", time: "1d ago", likes: 220, comments: 38, tags: ["Launch"] },
      { title: "EU Green Innovation Grant Awarded", time: "3d ago", likes: 340, comments: 52, tags: ["Funding"] },
    ],
    jobs: [
      { title: "IoT Firmware Engineer", type: "Full-time", location: "Berlin", desc: "Develop firmware for smart energy distribution devices." },
      { title: "Energy Systems Analyst", type: "Full-time", location: "Remote", desc: "Model and optimize micro-grid energy flows." },
    ],
    events: [
      { title: "GreenVolt Open Demo", date: "Jul 10, 2026", desc: "Live demo of our micro-grid technology." },
    ],
    projects: [
      { title: "Urban Energy Optimization Challenge", desc: "Help optimize energy distribution algorithms for dense urban areas.", cta: "Join" },
    ],
  },
  finledger: {
    name: "FinLedger", tagline: "Decentralized finance made simple and accessible",
    verified: true, industry: "Fintech", stage: "Series B", teamSize: "51–200", founded: "2023",
    hq: "London, UK", website: "https://finledger.io",
    about: "FinLedger simplifies decentralized finance with an intuitive platform for cross-border payments, tokenized assets, and smart contract management. Trusted by 50+ financial institutions across Europe and Asia.",
    followers: 6700, funding: "$28M", openRoles: 15, upcomingEvents: 4,
    founders: [
      { name: "James Barrett", role: "CEO & Founder" },
      { name: "Aisha Patel", role: "CTO & Co-Founder" },
    ],
    posts: [
      { title: "Series B: $28M to Expand into Asian Markets", time: "5h ago", likes: 520, comments: 89, tags: ["Funding"] },
      { title: "New Compliance Module for EU MiCA Regulations", time: "1d ago", likes: 185, comments: 31, tags: ["Product"] },
    ],
    jobs: [
      { title: "Blockchain Engineer", type: "Full-time", location: "London", desc: "Build and maintain our smart contract infrastructure." },
      { title: "Compliance Lead", type: "Full-time", location: "London", desc: "Navigate global DeFi regulatory requirements." },
      { title: "Frontend Developer", type: "Full-time", location: "Remote", desc: "Build beautiful DeFi interfaces with React." },
    ],
    events: [
      { title: "FinLedger DeFi Summit", date: "Sep 12, 2026", desc: "Annual conference on decentralized finance innovation." },
      { title: "Tokenization Workshop", date: "Aug 20, 2026", desc: "Hands-on workshop on asset tokenization." },
    ],
    projects: [
      { title: "Open DeFi SDK", desc: "Contribute to our open-source DeFi development toolkit.", cta: "Contribute" },
      { title: "Cross-border Payment Pilot", desc: "Test our payment rails with real-world use cases.", cta: "Apply" },
    ],
  },
  mindbridge: {
    name: "MindBridge", tagline: "AI-powered therapy and mental wellness platform",
    verified: false, industry: "AI", stage: "Seed", teamSize: "10–25", founded: "2025",
    hq: "Singapore", website: "https://mindbridge.health",
    about: "MindBridge combines clinical psychology with conversational AI to provide accessible mental health support. Our platform offers AI-guided therapy sessions, mood tracking, and personalized wellness plans, all validated by licensed therapists.",
    followers: 1900, funding: "$2M", openRoles: 5, upcomingEvents: 1,
    founders: [
      { name: "Dr. Wei Lin", role: "CEO & Co-Founder" },
      { name: "Ravi Sharma", role: "CTO & Co-Founder" },
    ],
    posts: [
      { title: "Beta Launch: 10,000 Users in First Week", time: "6h ago", likes: 145, comments: 28, tags: ["Launch"] },
    ],
    jobs: [
      { title: "NLP Engineer", type: "Full-time", location: "Remote", desc: "Improve our therapeutic conversation models." },
      { title: "Clinical Psychology Advisor", type: "Part-time", location: "Remote", desc: "Validate AI therapy responses against clinical standards." },
    ],
    events: [
      { title: "Mental Health in Tech Talk", date: "Jun 28, 2026", desc: "Panel on mental health challenges in startup culture." },
    ],
    projects: [
      { title: "Therapeutic AI Research", desc: "Collaborate on improving AI-based mental health interventions.", cta: "Collaborate" },
    ],
  },
  codenest: {
    name: "CodeNest", tagline: "Developer tools for rapid prototyping and deployment",
    verified: true, industry: "SaaS", stage: "Series A", teamSize: "25–50", founded: "2024",
    hq: "San Francisco, CA", website: "https://codenest.dev",
    about: "CodeNest provides an integrated development environment for rapid prototyping. Our platform combines AI code generation, real-time collaboration, and one-click deployment to help teams ship 10x faster.",
    followers: 5200, funding: "$12M", openRoles: 10, upcomingEvents: 2,
    founders: [
      { name: "Chris Park", role: "CEO & Co-Founder" },
      { name: "Anna Volkov", role: "CTO & Co-Founder" },
    ],
    posts: [
      { title: "AI Code Assistant v2.0 Released", time: "4h ago", likes: 380, comments: 64, tags: ["Product"] },
      { title: "10,000 Teams Using CodeNest", time: "2d ago", likes: 275, comments: 41, tags: ["Milestone"] },
    ],
    jobs: [
      { title: "Full Stack Engineer", type: "Full-time", location: "San Francisco", desc: "Build core platform features for our IDE." },
      { title: "AI/ML Engineer", type: "Full-time", location: "Remote", desc: "Improve our code generation and completion models." },
      { title: "DevRel Engineer", type: "Full-time", location: "Remote", desc: "Build community and create technical content." },
    ],
    events: [
      { title: "CodeNest Hackathon", date: "Jul 5, 2026", desc: "Build something amazing with CodeNest in 24 hours." },
    ],
    projects: [
      { title: "Plugin Ecosystem Development", desc: "Build plugins and extensions for the CodeNest platform.", cta: "Build" },
    ],
  },
  ecotrack: {
    name: "EcoTrack", tagline: "Carbon footprint tracking for businesses of all sizes",
    verified: false, industry: "ClimateTech", stage: "Idea", teamSize: "1–10", founded: "2026",
    hq: "London, UK", website: "https://ecotrack.green",
    about: "EcoTrack helps businesses measure, report, and reduce their carbon footprint. Our automated platform integrates with existing business tools to provide real-time sustainability insights and compliance reporting.",
    followers: 850, funding: "$500K", openRoles: 3, upcomingEvents: 1,
    founders: [
      { name: "Oliver Green", role: "CEO & Founder" },
    ],
    posts: [
      { title: "Pre-seed Round Closed – Building the MVP", time: "1d ago", likes: 65, comments: 12, tags: ["Funding"] },
    ],
    jobs: [
      { title: "Founding Engineer", type: "Full-time", location: "London", desc: "Be the first engineer and help build the core product." },
    ],
    events: [
      { title: "EcoTrack Launch Preview", date: "Sep 1, 2026", desc: "Early preview of our carbon tracking platform." },
    ],
    projects: [
      { title: "Carbon Calculation Research", desc: "Help refine our carbon emission calculation methodologies.", cta: "Join" },
    ],
  },
  artistichub: {
    name: "ArtisticHub", tagline: "The marketplace for digital art creators",
    verified: true, industry: "SaaS", stage: "Seed", teamSize: "10–25", founded: "2025",
    hq: "New York, NY", website: "https://artistichub.com",
    about: "ArtisticHub is a curated marketplace connecting digital artists with collectors and brands. Our platform features AI-powered art discovery, smart licensing, and creator-first revenue sharing.",
    followers: 3400, funding: "$4M", openRoles: 7, upcomingEvents: 2,
    founders: [
      { name: "Isabella Reyes", role: "CEO & Co-Founder" },
      { name: "Marcus Chen", role: "CTO & Co-Founder" },
    ],
    posts: [
      { title: "10,000 Artists Now on ArtisticHub", time: "8h ago", likes: 290, comments: 45, tags: ["Milestone"] },
      { title: "New Smart Licensing Feature for Brands", time: "3d ago", likes: 130, comments: 19, tags: ["Product"] },
    ],
    jobs: [
      { title: "React Developer", type: "Full-time", location: "Remote", desc: "Build beautiful gallery and marketplace experiences." },
      { title: "Community Manager", type: "Full-time", location: "New York", desc: "Grow and engage our artist community." },
    ],
    events: [
      { title: "ArtisticHub Creator Showcase", date: "Aug 15, 2026", desc: "Featured exhibitions from top digital artists." },
    ],
    projects: [
      { title: "AI Art Discovery Engine", desc: "Help build recommendation algorithms for art discovery.", cta: "Collaborate" },
    ],
  },
  datapulse: {
    name: "DataPulse", tagline: "Real-time analytics and insights for startups",
    verified: true, industry: "AI", stage: "Series A", teamSize: "25–50", founded: "2024",
    hq: "Berlin, Germany", website: "https://datapulse.io",
    about: "DataPulse provides real-time analytics infrastructure for startups. Our platform combines event tracking, AI-powered insights, and automated reporting to help teams make data-driven decisions without needing a dedicated analytics team.",
    followers: 4800, funding: "$15M", openRoles: 9, upcomingEvents: 2,
    founders: [
      { name: "Felix Braun", role: "CEO & Co-Founder" },
      { name: "Yuki Tanaka", role: "CTO & Co-Founder" },
    ],
    posts: [
      { title: "Series A: $15M to Scale AI Analytics", time: "1d ago", likes: 410, comments: 67, tags: ["Funding"] },
      { title: "Launched Real-time Anomaly Detection", time: "4d ago", likes: 195, comments: 32, tags: ["Product"] },
    ],
    jobs: [
      { title: "Backend Engineer (Go)", type: "Full-time", location: "Berlin", desc: "Build high-performance data ingestion pipelines." },
      { title: "Data Engineer", type: "Full-time", location: "Remote", desc: "Design and maintain our analytics data warehouse." },
      { title: "Product Manager", type: "Full-time", location: "Berlin", desc: "Drive product strategy for our analytics platform." },
    ],
    events: [
      { title: "DataPulse Analytics Summit", date: "Oct 10, 2026", desc: "Annual conference on startup analytics best practices." },
    ],
    projects: [
      { title: "Open-source Analytics SDK", desc: "Contribute to our open-source client SDKs.", cta: "Contribute" },
    ],
  },
};

const defaultStartup = startupData.nanofoods;

const StartupProfile = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState<typeof tabs[number]>("Overview");
  const [saved, setSaved] = useState(false);

  const startup = startupData[id || ""] || defaultStartup;
  const { isFollowing, toggle: toggleFollow, loading: followLoading } = useFollow("startup", id, startup.followers);

  return (
    <div className="min-h-screen bg-muted/40 gradient-mesh">
      <FeedNavbar />

      <div className="max-w-[1000px] mx-auto px-4 lg:px-6 py-6 space-y-6">
        {/* Cover & Header */}
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="h-44 bg-gradient-to-br from-sphere-blue/40 via-sphere-pink/30 to-sphere-green/20 relative">
            <div className="absolute inset-0 bg-gradient-to-t from-white/60 to-transparent" />
          </div>
          <div className="px-6 pb-6 -mt-12 relative">
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <img
                src={getAvatarUrl(null, startup.name, "shapes")}
                alt={startup.name}
                loading="lazy"
                className="w-20 h-20 rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg border-4 border-white object-cover"
              />
              <div className="flex-1 pt-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-display text-2xl font-bold">{startup.name}</h1>
                  {startup.verified && <BadgeCheck className="w-5 h-5 text-sphere-blue" />}
                  <span className="text-[10px] font-medium bg-sphere-blue/20 px-2.5 py-0.5 rounded-full">{startup.industry}</span>
                  <span className="text-[10px] font-medium bg-sphere-green/20 px-2.5 py-0.5 rounded-full">{startup.stage}</span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">{startup.tagline}</p>
                <div className="flex items-center gap-3 mt-2 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {startup.hq}</span>
                  <a href={startup.website} className="flex items-center gap-1 text-sphere-blue hover:underline">
                    <Globe className="w-3 h-3" /> Website
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 pt-2">
                <button
                  onClick={toggleFollow}
                  disabled={followLoading}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 flex items-center gap-1 ${
                    isFollowing ? "bg-sphere-green/30 text-foreground border border-sphere-green/40" : "bg-foreground text-background hover:opacity-90"
                  } shadow-sm disabled:opacity-60`}
                >
                  {followLoading && <Loader2 className="w-3 h-3 animate-spin" />}
                  {isFollowing ? "Following" : "Follow"}
                </button>
                <button className="p-2 rounded-full hover:bg-muted/60 transition-colors">
                  <Share2 className="w-4 h-4 text-muted-foreground" />
                </button>
                <button onClick={() => setSaved(!saved)} className="p-2 rounded-full hover:bg-muted/60 transition-colors">
                  <Bookmark className={`w-4 h-4 ${saved ? "text-sphere-yellow fill-current" : "text-muted-foreground"}`} />
                </button>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-3 mt-5">
              {[
                { icon: Users, label: "Followers", value: startup.followers.toLocaleString() },
                { icon: DollarSign, label: "Funding", value: startup.funding },
                { icon: Briefcase, label: "Open Roles", value: startup.openRoles },
                { icon: Calendar, label: "Events", value: startup.upcomingEvents },
              ].map((s) => (
                <div key={s.label} className="text-center bg-white/50 rounded-xl py-3 border border-white/40">
                  <s.icon className="w-4 h-4 mx-auto text-muted-foreground mb-1" />
                  <div className="font-display font-bold text-base">{s.value}</div>
                  <div className="text-[10px] text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white/40 backdrop-blur-sm rounded-2xl p-1 border border-white/40">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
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
              <h2 className="font-display font-semibold text-base">About</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{startup.about}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Industry", value: startup.industry },
                  { label: "Stage", value: startup.stage },
                  { label: "Team Size", value: startup.teamSize },
                  { label: "Founded", value: startup.founded },
                ].map((item) => (
                  <div key={item.label} className="bg-muted/40 rounded-xl p-3">
                    <p className="text-[10px] text-muted-foreground">{item.label}</p>
                    <p className="text-sm font-semibold mt-0.5">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6 space-y-4">
              <h2 className="font-display font-semibold text-base">Founders</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {startup.founders.map((f: any) => (
                  <div key={f.name} className="flex items-center gap-3 bg-white/50 rounded-xl p-3 border border-white/40">
                    <div className="w-10 h-10 rounded-full bg-sphere-blue/20 flex items-center justify-center font-display font-bold text-xs">
                      {f.name.split(" ").map((n: string) => n[0]).join("")}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{f.name}</p>
                      <p className="text-[11px] text-muted-foreground">{f.role}</p>
                    </div>
                    <Linkedin className="w-4 h-4 text-muted-foreground hover:text-sphere-blue cursor-pointer transition-colors" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "Posts" && (
          <div className="space-y-4">
            {startup.posts.map((p: any) => (
              <div key={p.title} className="glass-card rounded-2xl p-5 space-y-3 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-white/70 flex items-center justify-center font-display font-bold text-xs">{startup.name[0]}</div>
                  <div>
                    <p className="text-xs font-semibold">{startup.name}</p>
                    <p className="text-[10px] text-muted-foreground">{p.time}</p>
                  </div>
                </div>
                <h3 className="font-display font-bold text-sm">{p.title}</h3>
                <div className="flex gap-1.5">
                  {p.tags.map((t: string) => (
                    <span key={t} className="text-[10px] font-medium bg-sphere-green/20 px-2 py-0.5 rounded-full">{t}</span>
                  ))}
                </div>
                <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" /> {p.likes}</span>
                  <span className="flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" /> {p.comments}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "Jobs" && (
          <div className="space-y-3">
            {startup.jobs.map((j: any) => (
              <div key={j.title} className="glass-card rounded-2xl p-5 flex items-center gap-4">
                <div className="flex-1 space-y-1">
                  <h3 className="font-display font-semibold text-sm">{j.title}</h3>
                  <div className="flex gap-2 text-[11px] text-muted-foreground">
                    <span>{j.type}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {j.location}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{j.desc}</p>
                </div>
                <button className="shrink-0 text-[11px] font-semibold bg-foreground text-background px-4 py-2 rounded-full hover:opacity-90 transition-opacity shadow-sm">
                  Apply
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === "Events" && (
          <div className="space-y-3">
            {startup.events.map((e: any) => (
              <div key={e.title} className="glass-card rounded-2xl p-5 flex items-center gap-4">
                <div className="shrink-0 w-14 h-14 rounded-xl bg-sphere-pink/15 flex flex-col items-center justify-center">
                  <span className="text-[10px] text-muted-foreground">{e.date.split(",")[0].split(" ")[0]}</span>
                  <span className="font-display font-bold text-lg">{e.date.split(",")[0].split(" ")[1]}</span>
                </div>
                <div className="flex-1 space-y-1">
                  <h3 className="font-display font-semibold text-sm">{e.title}</h3>
                  <p className="text-xs text-muted-foreground">{e.desc}</p>
                </div>
                <Link to="/events" className="shrink-0 text-[11px] font-semibold bg-sphere-pink/20 text-foreground px-4 py-2 rounded-full hover:bg-sphere-pink/30 transition-colors">
                  Register
                </Link>
              </div>
            ))}
          </div>
        )}

        {activeTab === "Projects" && (
          <div className="space-y-3">
            {startup.projects.map((p: any) => (
              <div key={p.title} className="glass-card rounded-2xl p-5 flex items-center gap-4">
                <div className="flex-1 space-y-1">
                  <h3 className="font-display font-semibold text-sm">{p.title}</h3>
                  <p className="text-xs text-muted-foreground">{p.desc}</p>
                </div>
                <button className="shrink-0 text-[11px] font-semibold bg-sphere-blue/20 text-foreground px-4 py-2 rounded-full hover:bg-sphere-blue/30 transition-colors">
                  {p.cta}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StartupProfile;
