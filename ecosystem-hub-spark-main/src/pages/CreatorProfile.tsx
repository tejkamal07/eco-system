import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { CheckCircle, Users, FileText, Star, ArrowLeft, Share2, Bookmark, MapPin, Globe, Linkedin, MessageSquare, Loader2 } from "lucide-react";
import DashboardNavbar from "@/components/dashboard/DashboardNavbar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { getAvatarUrl } from "@/lib/avatar";
import { useFollow } from "@/hooks/useFollow";

const creatorsData: Record<string, {
  name: string; headline: string; expertise: string[]; bio: string; followers: string;
  posts: number; rating: number; verified: boolean; color: string;
  yearsExp: string; industries: string[]; languages: string[]; availability: string[];
  location: string; website: string;
}> = {
  "1": { name: "Priya Sharma", headline: "AI Startup Advisor", expertise: ["AI", "Machine Learning", "Deep Tech"], bio: "Building intelligent systems for healthcare. 8+ years in deep learning, NLP research, and applied AI for startups. Passionate about bridging the gap between cutting-edge AI research and real-world product applications. Mentored 40+ early-stage founders on their AI strategy.", followers: "12.4k", posts: 84, rating: 4.9, verified: true, color: "sphere-blue", yearsExp: "10+", industries: ["HealthTech", "AI"], languages: ["English", "Hindi"], availability: ["Mentorship Available", "Consulting Available"], location: "Bangalore, India", website: "priyasharma.ai" },
  "2": { name: "Marcus Chen", headline: "Product Design Mentor", expertise: ["UX Design", "Product Management"], bio: "Ex-Figma design lead. Teaching modern UI/UX principles to 500+ mentees worldwide. Specializing in design systems, user research, and product-led growth strategies for B2B SaaS companies.", followers: "9.8k", posts: 62, rating: 4.8, verified: true, color: "sphere-pink", yearsExp: "5-10", industries: ["SaaS", "FinTech"], languages: ["English", "Spanish"], availability: ["Mentorship Available"], location: "San Francisco, CA", website: "marcuschen.design" },
  "3": { name: "Elena Volkov", headline: "Growth Marketing Strategist", expertise: ["Growth Marketing", "SaaS", "Startup Funding"], bio: "Scaled 3 startups to $10M ARR. Marketing strategy expert and keynote speaker. Author of 'Growth Without Limits'. Advisor to Y Combinator and Techstars alumni companies.", followers: "15.2k", posts: 127, rating: 4.9, verified: true, color: "sphere-green", yearsExp: "10+", industries: ["SaaS", "FinTech", "EdTech"], languages: ["English"], availability: ["Consulting Available", "Collaboration Open"], location: "London, UK", website: "elenavolkov.co" },
  "4": { name: "James Okafor", headline: "Full-Stack Developer", expertise: ["Web3", "SaaS"], bio: "Open source contributor. React and Node.js specialist building tools for startups. Active in the Web3 developer community.", followers: "7.1k", posts: 45, rating: 4.5, verified: false, color: "sphere-yellow", yearsExp: "3-5", industries: ["SaaS", "Web3"], languages: ["English"], availability: ["Collaboration Open"], location: "Lagos, Nigeria", website: "jamesokafor.dev" },
  "5": { name: "Sofia Martinez", headline: "Venture Capital Advisor", expertise: ["Venture Capital", "Startup Funding"], bio: "McKinsey alumni. Advisor to 20+ startups on fundraising and strategic planning. Angel investor with a portfolio of 12 companies.", followers: "11.3k", posts: 93, rating: 4.7, verified: true, color: "sphere-blue", yearsExp: "10+", industries: ["FinTech", "HealthTech"], languages: ["English", "Spanish"], availability: ["Mentorship Available", "Consulting Available"], location: "New York, NY", website: "sofiamartinez.vc" },
  "6": { name: "Aiden Park", headline: "Data Science Expert", expertise: ["AI", "ClimateTech"], bio: "Turning data into actionable insights for startups. Published researcher with 15+ peer-reviewed papers.", followers: "6.5k", posts: 38, rating: 4.4, verified: false, color: "sphere-pink", yearsExp: "3-5", industries: ["ClimateTech", "AI"], languages: ["English"], availability: ["Collaboration Open"], location: "Seoul, South Korea", website: "aidenpark.io" },
  "7": { name: "Lena Fischer", headline: "Sustainability Innovator", expertise: ["ClimateTech", "Startup Funding"], bio: "Climate tech innovator. ESG consulting expert helping startups go green. Board member of 3 climate-focused VCs.", followers: "8.9k", posts: 56, rating: 4.6, verified: true, color: "sphere-green", yearsExp: "5-10", industries: ["ClimateTech"], languages: ["English"], availability: ["Mentorship Available", "Consulting Available", "Collaboration Open"], location: "Berlin, Germany", website: "lenafischer.eco" },
  "8": { name: "Raj Patel", headline: "Productivity & Workflow Guru", expertise: ["Product Management", "SaaS"], bio: "Author of 'Deep Focus'. Workflow optimization consultant for high-growth teams. Speaker at 50+ conferences worldwide.", followers: "14.7k", posts: 112, rating: 4.8, verified: true, color: "sphere-yellow", yearsExp: "10+", industries: ["SaaS"], languages: ["English", "Hindi"], availability: ["Consulting Available"], location: "Mumbai, India", website: "rajpatel.co" },
};

const samplePosts = [
  { title: "Why AI Startups Need Domain Expertise First", preview: "The most successful AI companies aren't built by the best ML engineers — they're built by teams that deeply understand their target domain...", tags: ["AI", "Strategy"], likes: 234, comments: 42 },
  { title: "The Hidden Metrics That Matter in Early-Stage Growth", preview: "Stop obsessing over vanity metrics. Here are the 5 numbers that actually predict whether your startup will survive year two...", tags: ["Growth", "Metrics"], likes: 189, comments: 31 },
  { title: "Building a Design System from Scratch: Lessons Learned", preview: "After leading design systems at three companies, here's the framework I wish someone had given me on day one...", tags: ["Design", "Tutorial"], likes: 156, comments: 28 },
];

const contactSubjects = ["Mentorship Request", "Consulting Inquiry", "Collaboration Opportunity", "Speaking Invitation"];

const CreatorProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Overview");
  const [contactOpen, setContactOpen] = useState(false);
  const [contactSubject, setContactSubject] = useState(contactSubjects[0]);
  const [contactMsg, setContactMsg] = useState("");

  const creator = creatorsData[id || "1"];
  const { isFollowing, toggle: toggleFollow, loading: followLoading } = useFollow("creator", id, 0);
  if (!creator) {
    return (
      <div className="min-h-screen bg-muted/40">
        <DashboardNavbar />
        <div className="max-w-3xl mx-auto py-20 text-center">
          <h2 className="font-display text-2xl font-bold text-foreground">Creator not found</h2>
          <button onClick={() => navigate("/creators")} className="mt-4 text-sm text-primary hover:underline">← Back to Creators</button>
        </div>
      </div>
    );
  }

  const tabs = ["Overview", "Posts", "Resources", "Reviews"];

  return (
    <div className="min-h-screen bg-muted/40">
      <DashboardNavbar />

      {/* Header */}
      <div className="gradient-mesh">
        <div className="max-w-[1000px] mx-auto px-4 lg:px-6 py-8">
          <button onClick={() => navigate("/creators")} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Creators
          </button>

          <div className="glass-card rounded-2xl p-6 lg:p-8">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              <img
                src={getAvatarUrl(null, creator.name)}
                alt={creator.name}
                loading="lazy"
                className={`w-20 h-20 rounded-2xl object-cover ring-2 ring-${creator.color}/40 bg-${creator.color}/20 shrink-0`}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-display font-bold text-2xl text-foreground">{creator.name}</h1>
                  {creator.verified && <CheckCircle className="w-5 h-5 text-primary" />}
                </div>
                <p className="text-muted-foreground text-sm mt-0.5">{creator.headline}</p>
                <div className="flex items-center gap-3 text-[12px] text-muted-foreground mt-2">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{creator.location}</span>
                  <span className="flex items-center gap-1"><Globe className="w-3 h-3" />{creator.website}</span>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {creator.expertise.map((t) => (
                    <span key={t} className={`text-[11px] px-2.5 py-0.5 rounded-full bg-${creator.color}/15 text-foreground font-medium`}>{t}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-border/50">
              <div className="text-center">
                <p className="font-display font-bold text-xl text-foreground">{creator.followers}</p>
                <p className="text-[11px] text-muted-foreground">Followers</p>
              </div>
              <div className="text-center">
                <p className="font-display font-bold text-xl text-foreground">{creator.posts}</p>
                <p className="text-[11px] text-muted-foreground">Posts</p>
              </div>
              <div className="text-center">
                <p className="font-display font-bold text-xl text-foreground">{creator.rating}</p>
                <p className="text-[11px] text-muted-foreground">Rating</p>
              </div>
              <div className="text-center">
                <p className="font-display font-bold text-xl text-foreground">{creator.yearsExp}</p>
                <p className="text-[11px] text-muted-foreground">Years Exp.</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-2 mt-5">
              <button
                onClick={toggleFollow}
                disabled={followLoading}
                className={`text-xs font-semibold px-5 py-2 rounded-full transition-all active:scale-[0.97] flex items-center gap-1 ${
                  isFollowing
                    ? "bg-sphere-green/30 text-foreground border border-sphere-green/50"
                    : "bg-foreground text-background hover:opacity-90"
                } disabled:opacity-60`}
              >
                {followLoading && <Loader2 className="w-3 h-3 animate-spin" />}
                {isFollowing ? "Following" : "Follow"}
              </button>
              <button
                onClick={() => setContactOpen(true)}
                className="text-xs font-semibold bg-gradient-to-r from-primary to-secondary text-foreground px-5 py-2 rounded-full hover:opacity-90 transition-all active:scale-[0.97] flex items-center gap-1"
              >
                <MessageSquare className="w-3 h-3" /> Contact
              </button>
              <button className="text-xs font-medium border border-border px-4 py-2 rounded-full hover:bg-muted/60 transition-all flex items-center gap-1">
                <Share2 className="w-3 h-3" /> Share
              </button>
              <button className="text-xs font-medium border border-border px-4 py-2 rounded-full hover:bg-muted/60 transition-all flex items-center gap-1">
                <Bookmark className="w-3 h-3" /> Save
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-14 z-30 backdrop-blur-xl bg-white/70 border-b border-white/40">
        <div className="max-w-[1000px] mx-auto px-4 lg:px-6">
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-3 text-sm font-medium transition-all border-b-2 ${
                  activeTab === tab ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-[1000px] mx-auto px-4 lg:px-6 py-6">
        {activeTab === "Overview" && (
          <div className="space-y-5">
            <div className="glass-card rounded-2xl p-5">
              <h3 className="font-display font-semibold text-foreground mb-2">About</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{creator.bio}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="glass-card rounded-2xl p-5">
                <h4 className="font-display font-semibold text-sm text-foreground mb-3">Details</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Experience</span><span className="font-medium text-foreground">{creator.yearsExp} years</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Industries</span><span className="font-medium text-foreground">{creator.industries.join(", ")}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Languages</span><span className="font-medium text-foreground">{creator.languages.join(", ")}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Location</span><span className="font-medium text-foreground">{creator.location}</span></div>
                </div>
              </div>
              <div className="glass-card rounded-2xl p-5">
                <h4 className="font-display font-semibold text-sm text-foreground mb-3">Availability</h4>
                <div className="flex flex-wrap gap-1.5">
                  {creator.availability.map((a) => (
                    <span key={a} className="text-[11px] px-3 py-1 rounded-full bg-primary/15 text-foreground font-medium">{a}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "Posts" && (
          <div className="space-y-4">
            {samplePosts.map((p) => (
              <div key={p.title} className="glass-card-hover rounded-2xl p-5">
                <h3 className="font-display font-semibold text-foreground mb-2">{p.title}</h3>
                <p className="text-sm text-muted-foreground mb-3">{p.preview}</p>
                <div className="flex items-center justify-between">
                  <div className="flex gap-1.5">
                    {p.tags.map((t) => (
                      <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-secondary/15 text-foreground font-medium">{t}</span>
                    ))}
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                    <span>❤️ {p.likes}</span>
                    <span>💬 {p.comments}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "Resources" && (
          <div className="space-y-4">
            {[
              { title: "The Ultimate AI Product Strategy Guide", type: "PDF Guide", access: "Premium" },
              { title: "Startup Fundraising Masterclass Recording", type: "Video", access: "Premium" },
              { title: "Growth Marketing Templates Pack", type: "Templates", access: "Free" },
            ].map((r) => (
              <div key={r.title} className="glass-card-hover rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <h3 className="font-display font-semibold text-sm text-foreground">{r.title}</h3>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{r.type} · {r.access}</p>
                </div>
                <button className={`text-xs font-semibold px-4 py-1.5 rounded-full transition-all ${
                  r.access === "Premium" ? "bg-gradient-to-r from-primary to-secondary text-foreground" : "bg-foreground text-background"
                }`}>
                  {r.access === "Premium" ? "🔒 Unlock" : "Download"}
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === "Reviews" && (
          <div className="space-y-4">
            {[
              { reviewer: "Sarah K.", text: "Incredible mentorship session. Priya's AI insights transformed our product roadmap.", rating: 5 },
              { reviewer: "Tom W.", text: "Highly recommend for any early-stage founder looking for strategic clarity.", rating: 5 },
              { reviewer: "Maya L.", text: "Great content and very responsive to questions. Would book again.", rating: 4 },
            ].map((r) => (
              <div key={r.reviewer} className="glass-card rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold">{r.reviewer[0]}</div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{r.reviewer}</p>
                    <div className="flex gap-0.5">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="w-3 h-3 fill-accent-foreground text-accent-foreground" />)}</div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{r.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Contact Modal */}
      <Dialog open={contactOpen} onOpenChange={setContactOpen}>
        <DialogContent className="glass-card rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">Contact {creator.name}</DialogTitle>
            <DialogDescription>Send a message — available for premium members.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-xs font-medium text-foreground block mb-1">Subject</label>
              <select
                value={contactSubject}
                onChange={(e) => setContactSubject(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-xl bg-muted/60 border border-border focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                {contactSubjects.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-foreground block mb-1">Message</label>
              <Textarea
                value={contactMsg}
                onChange={(e) => setContactMsg(e.target.value)}
                placeholder="Write your message..."
                className="rounded-xl bg-muted/60 border-border"
                rows={4}
              />
            </div>
            <button
              onClick={() => { setContactOpen(false); setContactMsg(""); }}
              className="w-full text-sm font-semibold bg-foreground text-background py-2.5 rounded-full hover:opacity-90 transition-all active:scale-[0.97]"
            >
              Send Message
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Floating bg */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-[20%] left-[5%] w-64 h-64 rounded-full bg-primary/5 blur-3xl animate-float" />
        <div className="absolute top-[60%] right-[10%] w-48 h-48 rounded-full bg-secondary/5 blur-3xl animate-float-slow" />
      </div>
    </div>
  );
};

export default CreatorProfile;
