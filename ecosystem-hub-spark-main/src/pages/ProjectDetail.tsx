import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, Clock, Users, MapPin, Share2, Bookmark, Send, Briefcase, CheckCircle2, Award, Signal } from "lucide-react";
import { toast } from "sonner";
import FeedNavbar from "@/components/feed/FeedNavbar";
import { Progress } from "@/components/ui/progress";
import { getAvatarUrl } from "@/lib/avatar";
import heroImg from "@/assets/projects-hero.png";

const projectData: Record<string, any> = {
  "1": {
    title: "Build AI-powered crop disease detection model",
    problem: "Smallholder farmers lose up to 40% of their harvest to undetected plant diseases. An accessible mobile-first detection tool using computer vision can dramatically reduce crop loss in developing regions.",
    outcome: "Working prototype with 85%+ accuracy on top 10 crop diseases, deployed as a mobile-friendly web app.",
    skills: ["Python", "TensorFlow", "Computer Vision", "React"],
    type: "Research Collaboration",
    duration: "4–8 weeks",
    difficulty: "Intermediate",
    filled: 3, total: 5,
    by: "AgriVolt",
    domain: "AI / ClimateTech",
    highlights: ["Real-world dataset provided by partner NGOs", "Mentorship from ML researchers", "Publication opportunity", "Certificate on completion"],
    timeline: [
      { phase: "Research & Data Collection", duration: "Week 1–2", status: "completed" },
      { phase: "Model Architecture Design", duration: "Week 2–3", status: "completed" },
      { phase: "Training & Iteration", duration: "Week 3–6", status: "active" },
      { phase: "Mobile App Integration", duration: "Week 6–7", status: "upcoming" },
      { phase: "Testing & Deployment", duration: "Week 7–8", status: "upcoming" },
    ],
    roles: [
      { role: "ML Engineer", status: "filled" },
      { role: "Data Scientist", status: "filled" },
      { role: "Backend Developer", status: "filled" },
      { role: "Frontend Developer", status: "open" },
      { role: "UX Researcher", status: "open" },
    ],
    benefits: ["Portfolio-building opportunity", "Certificate of completion", "Networking with AgriTech founders", "Potential stipend for top contributors"],
    orgDesc: "AgriVolt is a climate-focused startup building technology to empower smallholder farmers across Africa and South Asia.",
  },
  "2": {
    title: "Design onboarding UX for fintech mobile app",
    problem: "Our neo-banking app sees 60% drop-off during onboarding. We need a frictionless, trust-building signup flow that balances regulatory KYC requirements with modern UX expectations.",
    outcome: "High-fidelity Figma prototype with user-tested flows and a design system component library.",
    skills: ["UI/UX", "Figma", "User Research", "Design System"],
    type: "Freelance Task", duration: "2–4 weeks", difficulty: "Advanced",
    filled: 1, total: 2, by: "FinLedger", domain: "Fintech",
    highlights: ["Paid freelance engagement", "Access to user research data", "Published case study opportunity"],
    timeline: [
      { phase: "Discovery & Audit", duration: "Week 1", status: "completed" },
      { phase: "Wireframing", duration: "Week 1–2", status: "active" },
      { phase: "High-Fidelity Design", duration: "Week 2–3", status: "upcoming" },
      { phase: "User Testing & Iteration", duration: "Week 3–4", status: "upcoming" },
    ],
    roles: [
      { role: "Lead UX Designer", status: "filled" },
      { role: "UI Designer", status: "open" },
    ],
    benefits: ["Paid engagement ($2,000–$3,500)", "Portfolio case study", "Reference letter from CTO"],
    orgDesc: "FinLedger is a Series A fintech startup building next-gen personal finance tools for Gen Z users.",
  },
  "blockchain-platform": {
    title: "Build a decentralized finance platform for emerging markets",
    problem: "Millions in emerging markets lack access to reliable financial services. A decentralized, low-fee DeFi platform can unlock lending, savings, and remittances for the unbanked.",
    outcome: "Production-ready DeFi platform with smart contracts, mobile-first wallet, and multi-chain support.",
    skills: ["Solidity", "Web3.js", "React", "Smart Contracts", "Node.js"],
    type: "Find Cofounder", duration: "12+ weeks", difficulty: "Advanced",
    filled: 2, total: 5, by: "ChainBridge", domain: "Blockchain / Fintech",
    highlights: ["Equity-based opportunity", "Audited smart contracts", "VC pipeline access", "Global remote team"],
    timeline: [
      { phase: "Architecture & Tokenomics", duration: "Week 1–3", status: "completed" },
      { phase: "Smart Contract Development", duration: "Week 3–6", status: "active" },
      { phase: "Wallet & Frontend", duration: "Week 6–9", status: "upcoming" },
      { phase: "Audit & Testnet Launch", duration: "Week 9–11", status: "upcoming" },
      { phase: "Mainnet Deployment", duration: "Week 11–12", status: "upcoming" },
    ],
    roles: [
      { role: "Smart Contract Engineer", status: "filled" },
      { role: "Backend Engineer", status: "filled" },
      { role: "Mobile Wallet Developer", status: "open" },
      { role: "Tokenomics Designer", status: "open" },
      { role: "Security Auditor", status: "open" },
    ],
    benefits: ["Cofounder equity (1–4%)", "Token allocation", "Investor introductions", "Conference speaking slots"],
    orgDesc: "ChainBridge builds inclusive DeFi infrastructure for emerging markets across Africa, LATAM, and Southeast Asia.",
  },
  "fashiontech-startup": {
    title: "Launch AI-powered personal styling assistant",
    problem: "Online shoppers face decision fatigue with millions of SKUs. An AI stylist that learns personal taste and body type can transform discovery and reduce returns by 40%.",
    outcome: "Live consumer app with AI styling engine, AR try-on, and partner brand integrations.",
    skills: ["React Native", "Computer Vision", "Recommender Systems", "UI/UX", "Python"],
    type: "Startup Pilot Project", duration: "8–12 weeks", difficulty: "Intermediate",
    filled: 3, total: 6, by: "StyleFusion", domain: "FashionTech / AI",
    highlights: ["Real users from day one", "Brand partnerships included", "Data from 10k+ style profiles", "Equity option for top contributors"],
    timeline: [
      { phase: "User Research & Style Taxonomy", duration: "Week 1–2", status: "completed" },
      { phase: "Recommender Engine MVP", duration: "Week 2–5", status: "active" },
      { phase: "AR Try-On Integration", duration: "Week 5–8", status: "upcoming" },
      { phase: "Beta Launch", duration: "Week 8–10", status: "upcoming" },
      { phase: "Public Release", duration: "Week 10–12", status: "upcoming" },
    ],
    roles: [
      { role: "ML Engineer", status: "filled" },
      { role: "Mobile Developer", status: "filled" },
      { role: "Product Designer", status: "filled" },
      { role: "AR Engineer", status: "open" },
      { role: "Brand Partnerships Lead", status: "open" },
      { role: "Growth Marketer", status: "open" },
    ],
    benefits: ["Revenue share for launch contributors", "Featured launch case study", "Equity vesting option", "Direct mentorship from founders"],
    orgDesc: "StyleFusion is reimagining shopping with AI-powered personal styling, blending fashion expertise and computer vision.",
  },
  "healthtech-monitoring": {
    title: "Build real-time patient monitoring platform with wearable IoT",
    problem: "Chronic care patients need continuous monitoring, but current tools are fragmented and clinician-unfriendly. A unified IoT + dashboard platform can reduce hospital readmissions by 30%.",
    outcome: "HIPAA-compliant platform connecting wearables to a clinician dashboard with real-time alerts and trend analytics.",
    skills: ["IoT", "Node.js", "React", "Data Visualization", "HIPAA Compliance", "WebSockets"],
    type: "Mentored Project", duration: "10–14 weeks", difficulty: "Advanced",
    filled: 2, total: 5, by: "VitalPulse", domain: "HealthTech / IoT",
    highlights: ["Pilot deployment with 2 hospital partners", "Mentorship from MDs and biomedical engineers", "Publication & co-authorship potential", "Stipend for full-time contributors"],
    timeline: [
      { phase: "Clinical Requirements & Compliance", duration: "Week 1–2", status: "completed" },
      { phase: "Device Integration & Streaming", duration: "Week 2–5", status: "active" },
      { phase: "Clinician Dashboard", duration: "Week 5–9", status: "upcoming" },
      { phase: "Pilot Deployment", duration: "Week 9–12", status: "upcoming" },
      { phase: "Iteration & Validation", duration: "Week 12–14", status: "upcoming" },
    ],
    roles: [
      { role: "IoT Engineer", status: "filled" },
      { role: "Backend Engineer", status: "filled" },
      { role: "Frontend / Dataviz Engineer", status: "open" },
      { role: "Clinical UX Researcher", status: "open" },
      { role: "Compliance & Security Lead", status: "open" },
    ],
    benefits: ["Monthly stipend ($1,500)", "Co-authorship on clinical publication", "Healthcare network introductions", "Reference from medical advisors"],
    orgDesc: "VitalPulse builds connected health infrastructure that turns wearable data into actionable clinical insights.",
  },
};

const tabs = ["Overview", "Timeline", "Team", "Apply"];

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Overview");
  const [formData, setFormData] = useState({ portfolio: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  const project = projectData[id || "1"] || projectData["1"];
  const fillPct = Math.round((project.filled / project.total) * 100);

  const handleJoin = () => {
    toast.success("Collaboration request sent", {
      description: `Your request to join "${project.title}" has been delivered to ${project.by}.`,
    });
    setActiveTab("Apply");
  };

  const handleSubmitApplication = () => {
    if (!formData.message.trim()) {
      toast.error("Please tell the team why you're a great fit.");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      toast.success("Collaboration request sent", {
        description: `${project.by} will review your application and get back to you soon.`,
      });
      setFormData({ portfolio: "", message: "" });
    }, 600);
  };

  return (
    <div className="min-h-screen bg-muted/40 gradient-mesh">
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-24 left-16 w-72 h-72 rounded-full bg-[hsl(var(--sphere-blue)/0.1)] blur-3xl animate-float-slow" />
        <div className="absolute bottom-32 right-16 w-60 h-60 rounded-full bg-[hsl(var(--sphere-pink)/0.08)] blur-3xl animate-float" />
      </div>

      <FeedNavbar />

      <div className="max-w-[900px] mx-auto px-4 lg:px-6 py-6 space-y-6">
        {/* Back */}
        <button onClick={() => navigate("/projects")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Projects
        </button>

        {/* Header Card */}
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="relative h-40 overflow-hidden">
            <img src={heroImg} alt="Project" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          </div>
          <div className="p-6 space-y-4">
            <div className="flex flex-wrap gap-2">
              <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-primary/15 text-primary">{project.type}</span>
              <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[hsl(var(--sphere-green)/0.15)] text-[hsl(var(--sphere-green))]">{project.domain}</span>
              <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[hsl(var(--sphere-yellow)/0.15)] text-[hsl(var(--sphere-yellow))]">{project.difficulty}</span>
            </div>
            <h1 className="font-display font-bold text-xl text-foreground leading-snug">{project.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{project.duration}</span>
              <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{project.filled}/{project.total} roles filled</span>
              <span className="flex items-center gap-1.5">
                <img
                  src={getAvatarUrl(null, project.by)}
                  alt={project.by}
                  className="w-6 h-6 rounded-full ring-2 ring-background object-cover"
                />
                <span>by <span className="font-semibold text-foreground">{project.by}</span></span>
              </span>
            </div>
            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-muted-foreground">Team progress</span>
                <span className="font-semibold text-foreground">{fillPct}%</span>
              </div>
              <Progress value={fillPct} className="h-2" />
            </div>
            <div className="flex gap-2 pt-1">
              <button onClick={handleJoin} className="text-xs font-semibold bg-foreground text-background px-5 py-2 rounded-full hover:opacity-90 hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-[0.97]">Join Project</button>
              <button className="text-xs font-medium px-4 py-2 rounded-full border border-border text-foreground hover:bg-muted/60 transition-all flex items-center gap-1"><Bookmark className="w-3.5 h-3.5" /> Save</button>
              <button className="text-xs font-medium px-4 py-2 rounded-full border border-border text-foreground hover:bg-muted/60 transition-all flex items-center gap-1"><Share2 className="w-3.5 h-3.5" /> Share</button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="glass-card rounded-2xl p-1.5 flex gap-1">
          {tabs.map((t) => (
            <button key={t} onClick={() => setActiveTab(t)} className={`flex-1 text-xs font-semibold py-2 rounded-xl transition-all duration-200 ${activeTab === t ? "bg-foreground text-background shadow-md" : "text-muted-foreground hover:text-foreground"}`}>
              {t}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === "Overview" && (
          <div className="space-y-5">
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-semibold text-foreground">Problem Statement</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{project.problem}</p>
            </div>
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-semibold text-foreground">Expected Outcome</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{project.outcome}</p>
            </div>
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-semibold text-foreground">Key Highlights</h3>
              <ul className="space-y-1.5">
                {project.highlights.map((h: string) => (
                  <li key={h} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4 text-[hsl(var(--sphere-green))] shrink-0 mt-0.5" />{h}
                  </li>
                ))}
              </ul>
            </div>
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-semibold text-foreground">Skills Required</h3>
              <div className="flex flex-wrap gap-1.5">
                {project.skills.map((s: string) => (
                  <span key={s} className="text-[11px] px-3 py-1 rounded-full bg-muted text-muted-foreground font-medium">{s}</span>
                ))}
              </div>
            </div>
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-semibold text-foreground flex items-center gap-1.5"><Award className="w-4 h-4 text-[hsl(var(--sphere-yellow))]" /> Benefits</h3>
              <ul className="space-y-1.5">
                {project.benefits.map((b: string) => (
                  <li key={b} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <Briefcase className="w-4 h-4 text-primary shrink-0 mt-0.5" />{b}
                  </li>
                ))}
              </ul>
            </div>
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-semibold text-foreground">About {project.by}</h3>
              <div className="flex items-center gap-3">
                <img
                  src={getAvatarUrl(null, project.by)}
                  alt={project.by}
                  className="w-12 h-12 rounded-2xl ring-2 ring-background object-cover shrink-0"
                />
                <div>
                  <p className="font-semibold text-sm text-foreground">{project.by}</p>
                  <p className="text-[11px] text-muted-foreground">Project Owner · {project.domain}</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">{project.orgDesc}</p>
            </div>
          </div>
        )}

        {activeTab === "Timeline" && (
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <h3 className="font-display font-semibold text-foreground">Project Timeline</h3>
            <div className="space-y-0">
              {project.timeline.map((t: any, i: number) => (
                <div key={i} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full shrink-0 ${t.status === "completed" ? "bg-[hsl(var(--sphere-green))]" : t.status === "active" ? "bg-primary animate-pulse" : "bg-border"}`} />
                    {i < project.timeline.length - 1 && <div className="w-0.5 flex-1 bg-border" />}
                  </div>
                  <div className="pb-6">
                    <p className="font-semibold text-sm text-foreground">{t.phase}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{t.duration}</p>
                    <span className={`text-[10px] mt-1 inline-block px-2 py-0.5 rounded-full font-medium ${t.status === "completed" ? "bg-[hsl(var(--sphere-green)/0.15)] text-[hsl(var(--sphere-green))]" : t.status === "active" ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>
                      {t.status === "completed" ? "Completed" : t.status === "active" ? "In Progress" : "Upcoming"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "Team" && (
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <h3 className="font-display font-semibold text-foreground">Team Structure</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {project.roles.map((r: any) => (
                <div key={r.role} className={`rounded-xl p-4 border ${r.status === "open" ? "border-primary/30 bg-primary/5" : "border-border bg-muted/30"}`}>
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm text-foreground">{r.role}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${r.status === "open" ? "bg-primary/15 text-primary" : "bg-[hsl(var(--sphere-green)/0.15)] text-[hsl(var(--sphere-green))]"}`}>
                      {r.status === "open" ? "Open" : "Filled"}
                    </span>
                  </div>
                  {r.status === "open" && (
                    <button onClick={() => setActiveTab("Apply")} className="mt-2 text-[11px] font-semibold px-4 py-1.5 rounded-full bg-foreground text-background hover:opacity-90 transition-all active:scale-[0.97]">
                      Apply for this role
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "Apply" && (
          <div className="glass-card rounded-2xl p-6 space-y-5">
            <h3 className="font-display font-semibold text-foreground">Submit Your Application</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-foreground mb-1.5 block">Portfolio / GitHub URL</label>
                <input
                  value={formData.portfolio}
                  onChange={(e) => setFormData({ ...formData, portfolio: e.target.value })}
                  placeholder="https://github.com/yourprofile"
                  className="w-full px-4 py-2.5 rounded-xl bg-muted/60 border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring/40 transition-all placeholder:text-muted-foreground/60"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1.5 block">Why are you a great fit?</label>
                <textarea
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Describe your relevant experience and why you're interested in this project..."
                  rows={4}
                  className="w-full px-4 py-2.5 rounded-xl bg-muted/60 border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring/40 transition-all placeholder:text-muted-foreground/60 resize-none"
                />
              </div>
              <button
                onClick={handleSubmitApplication}
                disabled={submitting}
                className="text-sm font-semibold bg-foreground text-background px-6 py-2.5 rounded-full hover:opacity-90 hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-[0.97] flex items-center gap-2 disabled:opacity-60"
              >
                <Send className="w-4 h-4" /> {submitting ? "Sending..." : "Submit Application"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectDetail;
