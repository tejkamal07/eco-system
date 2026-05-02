import {
  Cpu,
  Shirt,
  Palette,
  Briefcase,
  Heart,
  Leaf,
  Star,
  Shield,
  Zap,
  Crown,
  User,
  Pen,
  Building2,
  Youtube,
  Facebook,
  Instagram,
  Linkedin,
  Twitter,
  Github,
  ExternalLink,
} from "lucide-react";
import { Link } from "react-router-dom";

const categories = [
  {
    icon: Cpu,
    label: "Technology",
    slug: "web-development",
    color: "bg-sphere-blue/30 text-primary-foreground hover:shadow-[0_0_18px_hsl(var(--sphere-blue)/0.45)]",
  },
  {
    icon: Shirt,
    label: "Fashion",
    slug: "design-creative",
    color: "bg-sphere-pink/30 text-secondary-foreground hover:shadow-[0_0_18px_hsl(var(--sphere-pink)/0.45)]",
  },
  {
    icon: Palette,
    label: "Art",
    slug: "design-creative",
    color: "bg-sphere-yellow/30 text-accent-foreground hover:shadow-[0_0_18px_hsl(var(--sphere-yellow)/0.45)]",
  },
  {
    icon: Briefcase,
    label: "Business",
    slug: "saas",
    color: "bg-sphere-blue/25 text-primary-foreground hover:shadow-[0_0_18px_hsl(var(--sphere-blue)/0.4)]",
  },
  {
    icon: Heart,
    label: "Health",
    slug: "healthtech",
    color: "bg-sphere-green/30 text-foreground hover:shadow-[0_0_18px_hsl(var(--sphere-green)/0.45)]",
  },
  {
    icon: Leaf,
    label: "Sustainability",
    slug: "healthtech",
    color: "bg-sphere-green/35 text-foreground hover:shadow-[0_0_18px_hsl(var(--sphere-green)/0.5)]",
  },
];

const roles = [
  {
    icon: User,
    title: "Free User",
    label: "Browse Only",
    labelColor: "bg-sphere-blue/20",
    desc: "Browse, bookmark, follow, register, and submit content for review.",
  },
  {
    icon: Crown,
    title: "Premium User",
    label: "Subscriber",
    labelColor: "bg-sphere-pink/20",
    desc: "Unlock premium content, private events, and advanced discovery.",
  },
  {
    icon: Pen,
    title: "Creator",
    label: "Publisher",
    labelColor: "bg-sphere-yellow/20",
    desc: "Publish content, grow audience, and monetize expertise.",
  },
  {
    icon: Building2,
    title: "Startup",
    label: "Verified Brand",
    labelColor: "bg-sphere-green/20",
    desc: "Showcase your company, events, jobs, and collaborations.",
  },
];

const LeftSidebar = () => (
  <aside className="space-y-4">
    {/* Explore by Category */}
    <div className="glass-card rounded-2xl p-5">
      <h3 className="font-display font-semibold text-sm mb-3 text-foreground">Explore by Category</h3>
      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <Link
            key={c.label}
            to={`/category/${c.slug}`}
            className={`pill-tag ${c.color} transition-all duration-300 hover:opacity-95 hover:-translate-y-0.5 active:scale-95`}
          >
            <span className="flex items-center gap-1.5">
              <c.icon className="w-3.5 h-3.5" />
              {c.label}
            </span>
          </Link>
        ))}
      </div>
    </div>

    {/* Premium Membership */}
    <div className="glass-card rounded-2xl p-5 space-y-4">
      <h3 className="font-display font-semibold text-sm text-foreground">Premium Membership</h3>

      <div className="bg-sphere-blue/10 rounded-xl p-4 space-y-2 border border-sphere-blue/15">
        <div className="flex items-center gap-2">
          <Crown className="w-4 h-4 text-sphere-blue" />
          <span className="font-display font-semibold text-xs">Premium Users</span>
        </div>
        <ul className="space-y-1.5">
          {["Advanced insights", "Exclusive events", "Early access", "Ad-free experience"].map((t) => (
            <li key={t} className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
              <Star className="w-3 h-3 mt-0.5 text-sphere-yellow shrink-0" />
              {t}
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-sphere-pink/10 rounded-xl p-4 space-y-2 border border-sphere-pink/15">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-sphere-pink" />
          <span className="font-display font-semibold text-xs">Creators & Startups</span>
        </div>
        <ul className="space-y-1.5">
          {["Direct publishing", "Verification badge", "Boosted visibility", "Analytics", "Monetization tools"].map(
            (t) => (
              <li key={t} className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                <Shield className="w-3 h-3 mt-0.5 text-sphere-green shrink-0" />
                {t}
              </li>
            ),
          )}
        </ul>
      </div>

      <Link
        to="/pricing"
        className="w-full block text-center py-2.5 rounded-full bg-gradient-to-r from-sphere-blue to-sphere-pink text-foreground font-semibold text-xs hover:shadow-[0_0_20px_hsl(var(--sphere-pink)/0.5)] hover:opacity-95 transition-all duration-200 active:scale-[0.97] shadow-md"
      >
        Explore Premium
      </Link>
    </div>

    {/* Who is this for? */}
    <div className="glass-card rounded-2xl p-5 space-y-3">
      <h3 className="font-display font-semibold text-sm text-foreground">Who is this for?</h3>
      {roles.map((r) => (
        <div
          key={r.title}
          className="bg-white/50 rounded-xl p-3 space-y-1.5 border border-white/40 hover:shadow-md transition-shadow duration-300"
        >
          <div className="flex items-center gap-2">
            <r.icon className="w-4 h-4 text-muted-foreground" />
            <span className="font-display font-semibold text-xs">{r.title}</span>
            <span className={`text-[9px] font-medium ${r.labelColor} px-2 py-0.5 rounded-full ml-auto`}>{r.label}</span>
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">{r.desc}</p>
        </div>
      ))}
    </div>

    {/* Profile Links */}
    <div className="glass-card rounded-2xl p-5 space-y-3">
      <h3 className="font-display font-semibold text-sm text-foreground">Profile Links</h3>
      <p className="text-[11px] text-muted-foreground leading-relaxed">Connect with StartupSphere</p>
      <div className="space-y-1.5">
        {[
          {
            icon: Youtube,
            label: "YouTube",
            handle: "@startupsphere",
            color: "text-sphere-pink",
            glow: "hover:shadow-[0_0_14px_hsl(var(--sphere-pink)/0.4)]",
            url: "https://youtube.com",
          },
          {
            icon: Instagram,
            label: "Instagram",
            handle: "@startupsphere",
            color: "text-sphere-pink",
            glow: "hover:shadow-[0_0_14px_hsl(var(--sphere-pink)/0.4)]",
            url: "https://instagram.com",
          },
          {
            icon: Facebook,
            label: "Facebook",
            handle: "/startupsphere",
            color: "text-sphere-blue",
            glow: "hover:shadow-[0_0_14px_hsl(var(--sphere-blue)/0.4)]",
            url: "https://facebook.com",
          },
        ].map((item) => (
          <a
            key={item.label}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`w-full flex items-center gap-3 px-2 py-2 rounded-xl text-xs text-muted-foreground hover:bg-white/60 hover:text-foreground transition-all duration-200 group ${item.glow}`}
          >
            <span
              className={`w-7 h-7 rounded-full bg-white/60 flex items-center justify-center ${item.color} shrink-0`}
            >
              <item.icon className="w-3.5 h-3.5" />
            </span>
            <span className="flex-1 text-left">
              <span className="block font-semibold text-foreground text-[11px]">{item.label}</span>
              <span className="block text-[10px] text-muted-foreground">{item.handle}</span>
            </span>
            <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </a>
        ))}
      </div>
    </div>
  </aside>
);

export default LeftSidebar;
