import { useState } from "react";
import { X, Home, Bookmark, Bell, User, Settings, Rocket, Users, Calendar, Briefcase, Check } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Slider } from "@/components/ui/slider";
import { useNotifications } from "@/hooks/useNotifications";
import { toast } from "sonner";

const industries = ["AI", "Fintech", "SaaS", "HealthTech", "EdTech", "ClimateTech", "FashionTech", "Robotics", "Blockchain", "Cybersecurity"];
const stages = ["Idea", "Prototype", "MVP", "Seed", "Series A", "Series B", "Growth", "Enterprise"];
const activities = ["Funding Announcement", "Product Launch", "Hiring Update", "Partnership News", "Event Announcement", "Acquisition", "Founder Insight", "Market Expansion"];
const companySizes = ["1–10", "11–50", "51–200", "200+"];
const techFocus = ["Machine Learning", "Cloud", "IoT", "Web3", "Mobile", "AR/VR"];
const sortOptions = ["Trending", "Most Discussed", "Latest", "Most Funded", "Most Followed"];

type ChipGroupProps = { title: string; items: string[]; selected: string[]; toggle: (v: string) => void };

const ChipGroup = ({ title, items, selected, toggle }: ChipGroupProps) => (
  <div className="space-y-2.5">
    <h4 className="font-display font-semibold text-xs text-foreground">{title}</h4>
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => {
        const active = selected.includes(item);
        return (
          <button
            key={item}
            onClick={() => toggle(item)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all duration-200 ${
              active
                ? "bg-foreground text-background shadow-sm"
                : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {item}
          </button>
        );
      })}
    </div>
  </div>
);

const FeedLeftSidebar = () => {
  const location = useLocation();
  const { unreadCount } = useNotifications();
  const [selIndustries, setSelIndustries] = useState<string[]>([]);
  const [selStages, setSelStages] = useState<string[]>([]);
  const [selActivities, setSelActivities] = useState<string[]>([]);
  const [selSizes, setSelSizes] = useState<string[]>([]);
  const [selTech, setSelTech] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("Trending");
  const [fundingRange, setFundingRange] = useState([0]);

  const toggle = (list: string[], set: (v: string[]) => void) => (v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const fundingLabels = ["Under $500K", "$500K–$2M", "$2M–$10M", "$10M+"];
  const hasFilters = selIndustries.length + selStages.length + selActivities.length + selSizes.length + selTech.length > 0 || fundingRange[0] > 0;

  const clearAll = () => {
    setSelIndustries([]);
    setSelStages([]);
    setSelActivities([]);
    setSelSizes([]);
    setSelTech([]);
    setFundingRange([0]);
    setSortBy("Trending");
  };

  return (
    <aside className="space-y-4 sticky top-20">
      {/* Quick nav */}
      <div className="glass-card rounded-2xl p-3 space-y-1">
        {[
          { icon: Home, label: "Home", to: "/feed" },
          { icon: Bookmark, label: "Saved", to: "/saved" },
          { icon: Bell, label: "Notifications", to: "/notifications" },
          { icon: User, label: "Profile", to: "/profile" },
          { icon: Settings, label: "Settings", to: "/settings" },
        ].map((l) => (
          <Link
            key={l.label}
            to={l.to}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12px] font-medium transition-all ${
              location.pathname === l.to ? "bg-foreground text-background shadow-md" : "text-muted-foreground hover:bg-white/50 hover:text-foreground"
            }`}
          >
            <l.icon className="w-4 h-4" />
            <span>{l.label}</span>
            {l.label === "Notifications" && unreadCount > 0 && (
              <span className={`ml-auto min-w-5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${location.pathname === l.to ? "bg-background/20 text-background" : "bg-destructive text-destructive-foreground"}`}>
                {Math.min(unreadCount, 9)}
              </span>
            )}
          </Link>
        ))}
      </div>

      {/* Explore */}
      <div className="glass-card rounded-2xl p-3 space-y-1">
        <h4 className="font-display font-semibold text-[10px] uppercase tracking-wider text-muted-foreground px-3 pt-1 pb-1">Explore</h4>
        {[
          { icon: Rocket, label: "Startups", to: "/discover" },
          { icon: Users, label: "Creators", to: "/creators" },
          { icon: Calendar, label: "Events", to: "/events" },
          { icon: Briefcase, label: "Projects", to: "/projects" },
        ].map((l) => (
          <Link key={l.label} to={l.to} className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12px] font-medium text-muted-foreground hover:bg-white/50 hover:text-foreground transition-all">
            <l.icon className="w-4 h-4" />
            {l.label}
          </Link>
        ))}
      </div>

      <div className="glass-card rounded-2xl p-5 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-semibold text-sm text-foreground">Filters</h3>
          {hasFilters && (
            <button onClick={clearAll} className="flex items-center gap-1 text-[10px] text-destructive hover:text-destructive/80 transition-colors">
              <X className="w-3 h-3" /> Clear All
            </button>
          )}
        </div>

        <ChipGroup title="Industry" items={industries} selected={selIndustries} toggle={toggle(selIndustries, setSelIndustries)} />
        <ChipGroup title="Startup Stage" items={stages} selected={selStages} toggle={toggle(selStages, setSelStages)} />
        <ChipGroup title="Activity Type" items={activities} selected={selActivities} toggle={toggle(selActivities, setSelActivities)} />

        {/* Investment Range */}
        <div className="space-y-2.5">
          <h4 className="font-display font-semibold text-xs text-foreground">Investment Range</h4>
          <Slider value={fundingRange} onValueChange={setFundingRange} max={3} step={1} className="w-full" />
          <p className="text-[10px] text-muted-foreground">{fundingLabels[fundingRange[0]]}</p>
        </div>

        <ChipGroup title="Company Size" items={companySizes} selected={selSizes} toggle={toggle(selSizes, setSelSizes)} />
        <ChipGroup title="Technology Focus" items={techFocus} selected={selTech} toggle={toggle(selTech, setSelTech)} />

        {/* Sort By */}
        <div className="space-y-2.5">
          <h4 className="font-display font-semibold text-xs text-foreground">Sort By</h4>
          <div className="flex flex-wrap gap-1.5">
            {sortOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setSortBy(opt)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all duration-200 ${
                  sortBy === opt
                    ? "bg-sphere-blue/30 text-foreground shadow-sm"
                    : "bg-muted/60 text-muted-foreground hover:bg-muted"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Apply / Clear actions */}
        <div className="flex items-center gap-2 pt-3 border-t border-border/50">
          <button
            onClick={() => {
              const detail = {
                industries: selIndustries,
                stages: selStages,
                activities: selActivities,
                sizes: selSizes,
                tech: selTech,
                fundingRange: fundingRange[0],
                sortBy,
              };
              window.dispatchEvent(new CustomEvent("feed:apply-filters", { detail }));
              toast.success("Filters applied");
            }}
            className="flex-1 flex items-center justify-center gap-1.5 text-[12px] font-semibold bg-foreground text-background py-2 rounded-full hover:opacity-90 transition-all active:scale-[0.97]"
          >
            <Check className="w-3.5 h-3.5" /> Apply
          </button>
          <button
            onClick={() => {
              clearAll();
              window.dispatchEvent(new CustomEvent("feed:apply-filters", { detail: null }));
              toast.info("Filters cleared");
            }}
            disabled={!hasFilters}
            className="flex-1 flex items-center justify-center gap-1.5 text-[12px] font-medium border border-border py-2 rounded-full hover:bg-muted/60 transition-all active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X className="w-3.5 h-3.5" /> Clear
          </button>
        </div>
      </div>
    </aside>
  );
};

export default FeedLeftSidebar;
