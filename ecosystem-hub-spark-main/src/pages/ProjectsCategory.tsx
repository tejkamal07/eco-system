import { useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Brain, Leaf, Landmark, HeartPulse, GraduationCap, Blocks, Clock, Users, ArrowRight, Eye } from "lucide-react";
import FeedNavbar from "@/components/feed/FeedNavbar";
import categoryAi from "@/assets/category-ai.jpg";
import categoryClimate from "@/assets/category-climate.jpg";
import categoryFintech from "@/assets/category-fintech.jpg";
import categoryHealth from "@/assets/category-health.jpg";
import categoryEdtech from "@/assets/category-edtech.jpg";
import categoryWeb3 from "@/assets/category-web3.jpg";

export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const categoryMeta: Record<string, { title: string; desc: string; icon: any; img: string; color: string; skills: string[] }> = {
  "artificial-intelligence": {
    title: "Artificial Intelligence",
    desc: "Build intelligent solutions using ML models, NLP, and computer vision.",
    icon: Brain, img: categoryAi, color: "sphere-blue",
    skills: ["Python", "TensorFlow", "PyTorch", "Computer Vision", "NLP", "ML"],
  },
  "climate-and-sustainability": {
    title: "Climate & Sustainability",
    desc: "Drive impact with green tech, carbon tracking, and circular economy tools.",
    icon: Leaf, img: categoryClimate, color: "sphere-green",
    skills: ["IoT", "Data Science", "React", "D3.js", "Node.js"],
  },
  "fintech-solutions": {
    title: "Fintech Solutions",
    desc: "Reimagine finance with payments, lending, and analytics platforms.",
    icon: Landmark, img: categoryFintech, color: "sphere-yellow",
    skills: ["UI/UX", "Figma", "React", "Node.js", "Compliance"],
  },
  "healthcare-innovation": {
    title: "Healthcare Innovation",
    desc: "Transform patient care with digital health and telemedicine platforms.",
    icon: HeartPulse, img: categoryHealth, color: "sphere-pink",
    skills: ["IoT", "HIPAA", "React", "WebSockets", "Data Visualization"],
  },
  "edtech-and-learning": {
    title: "EdTech & Learning",
    desc: "Build the future of education and skill development.",
    icon: GraduationCap, img: categoryEdtech, color: "sphere-blue",
    skills: ["Python", "FastAPI", "React", "ML", "Recommender Systems"],
  },
  "web3-and-blockchain": {
    title: "Web3 & Blockchain",
    desc: "Create decentralized apps, smart contracts, and tokenized ecosystems.",
    icon: Blocks, img: categoryWeb3, color: "sphere-pink",
    skills: ["Solidity", "Web3.js", "Smart Contracts", "React", "Node.js"],
  },
};

// Sample projects pool (reused from board with extras)
const allProjects = [
  { id: "1", category: "artificial-intelligence", title: "AI-powered crop disease detection", problem: "Smallholder farmers lose up to 40% of their harvest to undetected plant diseases.", skills: ["Python", "TensorFlow", "Computer Vision"], type: "Research Collaboration", duration: "4–8 weeks", filled: 3, total: 5, by: "AgriVolt" },
  { id: "3", category: "edtech-and-learning", title: "Recommendation engine for e-learning", problem: "Students struggle to find courses matching their skill level and goals.", skills: ["Python", "ML", "FastAPI"], type: "Mentored Project", duration: "6–10 weeks", filled: 2, total: 4, by: "LearnSphere" },
  { id: "4", category: "climate-and-sustainability", title: "Sustainability tracking dashboard", problem: "Climate-conscious companies lack a simple way to track carbon footprint across supply chains.", skills: ["React", "TypeScript", "D3.js"], type: "Startup Pilot Project", duration: "8–12 weeks", filled: 2, total: 6, by: "GreenVolt" },
  { id: "2", category: "fintech-solutions", title: "Onboarding UX for fintech mobile app", problem: "Our neo-banking app sees 60% drop-off during onboarding.", skills: ["UI/UX", "Figma", "Design System"], type: "Freelance Task", duration: "2–4 weeks", filled: 1, total: 2, by: "FinLedger" },
  { id: "blockchain-platform", category: "web3-and-blockchain", title: "Decentralized finance platform for emerging markets", problem: "Millions in emerging markets lack access to reliable financial services.", skills: ["Solidity", "Web3.js", "React"], type: "Find Cofounder", duration: "12+ weeks", filled: 2, total: 5, by: "ChainBridge" },
  { id: "healthtech-monitoring", category: "healthcare-innovation", title: "Real-time patient monitoring with wearable IoT", problem: "Chronic care patients need continuous monitoring across fragmented tools.", skills: ["IoT", "Node.js", "React"], type: "Mentored Project", duration: "10–14 weeks", filled: 2, total: 5, by: "VitalPulse" },
  { id: "ai-tutor", category: "artificial-intelligence", title: "Adaptive AI tutor for K-12 mathematics", problem: "One-size-fits-all curricula leave students behind. An adaptive tutor closes the gap.", skills: ["Python", "NLP", "React"], type: "Mentored Project", duration: "6–10 weeks", filled: 1, total: 4, by: "EduPath" },
  { id: "carbon-marketplace", category: "climate-and-sustainability", title: "Verified carbon credit marketplace", problem: "Carbon credit verification is opaque and fragmented for SMEs.", skills: ["React", "Node.js", "Smart Contracts"], type: "Startup Pilot Project", duration: "8–12 weeks", filled: 1, total: 5, by: "CarbonLedger" },
];

const ProjectsCategory = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const meta = slug ? categoryMeta[slug] : undefined;

  const projects = useMemo(
    () => allProjects.filter((p) => p.category === slug),
    [slug]
  );

  if (!meta) {
    return (
      <div className="min-h-screen bg-muted/40 gradient-mesh">
        <FeedNavbar />
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-display font-bold text-2xl text-foreground">Category not found</h1>
          <button onClick={() => navigate("/projects")} className="text-sm font-semibold px-5 py-2 rounded-full bg-foreground text-background">Back to Projects</button>
        </div>
      </div>
    );
  }

  const Icon = meta.icon;

  return (
    <div className="min-h-screen bg-muted/40 gradient-mesh">
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-24 left-16 w-72 h-72 rounded-full bg-[hsl(var(--sphere-blue)/0.1)] blur-3xl animate-float-slow" />
        <div className="absolute bottom-32 right-16 w-60 h-60 rounded-full bg-[hsl(var(--sphere-pink)/0.08)] blur-3xl animate-float" />
      </div>

      <FeedNavbar />

      <div className="max-w-[1100px] mx-auto px-4 lg:px-6 py-6 space-y-6">
        <button onClick={() => navigate("/projects")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Projects
        </button>

        {/* Header */}
        <div className="glass-card rounded-3xl overflow-hidden">
          <div className="relative h-44 overflow-hidden">
            <img src={meta.img} alt={meta.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/30 to-transparent" />
            <div className="absolute bottom-4 left-6 flex items-center gap-3">
              <div className={`w-12 h-12 rounded-2xl bg-${meta.color}/30 backdrop-blur flex items-center justify-center`}>
                <Icon className={`w-6 h-6 text-${meta.color}`} />
              </div>
              <div>
                <h1 className="font-display font-bold text-2xl text-foreground">{meta.title}</h1>
                <p className="text-xs text-muted-foreground">{projects.length} open project{projects.length === 1 ? "" : "s"}</p>
              </div>
            </div>
          </div>
          <div className="p-5 space-y-3">
            <p className="text-sm text-muted-foreground leading-relaxed">{meta.desc}</p>
            <div className="flex flex-wrap gap-1.5">
              {meta.skills.map((s) => (
                <span key={s} className="text-[11px] px-3 py-1 rounded-full bg-muted text-muted-foreground font-medium">{s}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Projects */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.length === 0 && (
            <div className="md:col-span-2 glass-card rounded-2xl p-8 text-center">
              <p className="text-sm text-muted-foreground">No projects in this category yet. Check back soon.</p>
            </div>
          )}
          {projects.map((p) => (
            <Link
              key={p.id}
              to={`/projects/${p.id}`}
              className="glass-card-hover rounded-2xl p-5 space-y-3 group transition-all hover:-translate-y-1 hover:shadow-xl"
            >
              <h3 className="font-display font-semibold text-foreground leading-snug group-hover:text-primary transition-colors">{p.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{p.problem}</p>
              <div className="flex flex-wrap gap-1.5">
                {p.skills.map((s) => (
                  <span key={s} className="text-[10px] px-2.5 py-1 rounded-full bg-muted text-muted-foreground font-medium">{s}</span>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">{p.type}</span>
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{p.duration}</span>
                <span className="flex items-center gap-1"><Users className="w-3 h-3" />{p.filled}/{p.total}</span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <p className="text-[11px] text-muted-foreground">by <span className="font-semibold text-foreground">{p.by}</span></p>
                <span className="text-[11px] font-semibold text-primary flex items-center gap-1">
                  View Details <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProjectsCategory;
