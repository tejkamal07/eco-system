import { useEffect, useState } from "react";
import { Filter, RotateCcw, Save } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const PREFS_KEY = "discover_filter_prefs_v1";

const industries = ["AI", "SaaS", "Fintech", "HealthTech", "EdTech", "ClimateTech", "FashionTech", "Blockchain", "Robotics"];
const stages = ["Idea", "MVP", "Seed", "Series A", "Series B", "Growth"];
const teamSizes = ["1–10", "11–50", "51–200", "200+"];
const locations = ["All Locations", "San Francisco", "New York", "London", "Berlin", "Singapore", "Bangalore"];
const sortOptions = ["Trending", "Recently Added", "Most Followed"];

interface ChipGroupProps {
  items: string[];
  selected: string[];
  onToggle: (item: string) => void;
}

const ChipGroup = ({ items, selected, onToggle }: ChipGroupProps) => (
  <div className="flex flex-wrap gap-1.5">
    {items.map((item) => (
      <button
        key={item}
        onClick={() => onToggle(item)}
        className={`text-[11px] px-2.5 py-1 rounded-full font-medium transition-all duration-200 ${
          selected.includes(item)
            ? "bg-foreground text-background shadow-sm"
            : "bg-white/50 border border-border text-muted-foreground hover:text-foreground hover:bg-white/80"
        }`}
      >
        {item}
      </button>
    ))}
  </div>
);

interface Props {
  filters: {
    industries: string[];
    stages: string[];
    teamSizes: string[];
    sort: string;
  };
  onFilterChange: (key: string, value: any) => void;
  onClear: () => void;
}

const DiscoverLeftSidebar = ({ filters, onFilterChange, onClear }: Props) => {
  const [savePrefs, setSavePrefs] = useState<boolean>(() => {
    try { return !!localStorage.getItem(PREFS_KEY); } catch { return false; }
  });

  // Restore saved prefs on first mount (one-shot)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved?.industries) onFilterChange("industries", saved.industries);
      if (saved?.stages) onFilterChange("stages", saved.stages);
      if (saved?.teamSizes) onFilterChange("teamSizes", saved.teamSizes);
      if (saved?.sort) onFilterChange("sort", saved.sort);
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist filters whenever they change while saving is enabled
  useEffect(() => {
    if (!savePrefs) return;
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(filters)); } catch {}
  }, [filters, savePrefs]);

  const handleSavePrefsToggle = (v: boolean) => {
    setSavePrefs(v);
    try {
      if (v) {
        localStorage.setItem(PREFS_KEY, JSON.stringify(filters));
        toast.success("Preferences saved");
      } else {
        localStorage.removeItem(PREFS_KEY);
        toast.info("Preferences cleared");
      }
    } catch {}
  };

  const toggle = (key: string, arr: string[], item: string) => {
    onFilterChange(key, arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item]);
  };

  return (
    <aside className="sticky top-[72px] space-y-4 max-h-[calc(100vh-90px)] overflow-y-auto pb-4 scrollbar-thin">
      <div className="glass-card rounded-2xl p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-semibold text-sm flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-primary" /> Filters
          </h3>
          <button onClick={onClear} className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors">
            <RotateCcw className="w-3 h-3" /> Clear
          </button>
        </div>

        <div className="space-y-1">
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Industry</h4>
          <ChipGroup items={industries} selected={filters.industries} onToggle={(i) => toggle("industries", filters.industries, i)} />
        </div>

        <div className="space-y-1">
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Funding Stage</h4>
          <ChipGroup items={stages} selected={filters.stages} onToggle={(i) => toggle("stages", filters.stages, i)} />
        </div>

        <div className="space-y-1">
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Team Size</h4>
          <ChipGroup items={teamSizes} selected={filters.teamSizes} onToggle={(i) => toggle("teamSizes", filters.teamSizes, i)} />
        </div>

        <div className="space-y-1">
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Location</h4>
          <select className="w-full text-xs bg-white/60 border border-border rounded-xl px-3 py-2 text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40">
            {locations.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Sort By</h4>
          <div className="space-y-1">
            {sortOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => onFilterChange("sort", opt)}
                className={`block w-full text-left text-[12px] px-3 py-1.5 rounded-xl transition-all ${
                  filters.sort === opt ? "bg-foreground text-background font-medium" : "text-muted-foreground hover:bg-white/60"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <span className="text-[11px] text-muted-foreground flex items-center gap-1"><Save className="w-3 h-3" /> Save Preferences</span>
          <Switch checked={savePrefs} onCheckedChange={handleSavePrefsToggle} />
        </div>
      </div>
    </aside>
  );
};

export default DiscoverLeftSidebar;
