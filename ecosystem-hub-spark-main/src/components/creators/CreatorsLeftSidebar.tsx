import { useState } from "react";
import { Filter, RotateCcw, Save, Check } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";

const expertiseAreas = ["AI", "Fintech", "SaaS", "Product Management", "UX Design", "Startup Funding", "Venture Capital", "Growth Marketing", "Web3", "ClimateTech"];
const experienceLevels = ["1-3 years", "3-5 years", "5-10 years", "10+ years"];
const contentTypes = ["Articles", "Case Studies", "Tutorials", "Research Reports", "Videos", "Workshops"];
const availabilityOptions = ["Mentorship Available", "Consulting Available", "Collaboration Open"];
const languages = ["English", "Spanish", "Hindi"];
const sortOptions = ["Most Followed", "Trending", "Highest Rated", "Most Active", "Recently Joined"];

export type CreatorFilters = {
  expertise: string[];
  experience: string[];
  content: string[];
  availability: string[];
  languages: string[];
  sort: string;
};

export const defaultCreatorFilters: CreatorFilters = {
  expertise: [], experience: [], content: [], availability: [], languages: [], sort: "Trending",
};

interface Props {
  onApply?: (filters: CreatorFilters) => void;
}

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

const CreatorsLeftSidebar = ({ onApply }: Props) => {
  const [draft, setDraft] = useState<CreatorFilters>(defaultCreatorFilters);
  const [savePrefs, setSavePrefs] = useState(false);

  const toggle = (key: keyof Omit<CreatorFilters, "sort">, item: string) => {
    setDraft((d) => ({
      ...d,
      [key]: d[key].includes(item) ? d[key].filter((x) => x !== item) : [...d[key], item],
    }));
  };

  const clearAll = () => {
    setDraft(defaultCreatorFilters);
    onApply?.(defaultCreatorFilters);
    toast({ title: "Filters cleared" });
  };

  const apply = () => {
    onApply?.(draft);
    toast({ title: "Filters applied", description: "Showing matching creators." });
  };

  return (
    <aside className="sticky top-[72px] space-y-4 max-h-[calc(100vh-90px)] overflow-y-auto pb-4 scrollbar-thin">
      <div className="glass-card rounded-2xl p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-semibold text-sm flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-primary" /> Filters
          </h3>
        </div>

        <div className="space-y-1">
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Expertise Area</h4>
          <ChipGroup items={expertiseAreas} selected={draft.expertise} onToggle={(i) => toggle("expertise", i)} />
        </div>

        <div className="space-y-1">
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Experience Level</h4>
          <ChipGroup items={experienceLevels} selected={draft.experience} onToggle={(i) => toggle("experience", i)} />
        </div>

        <div className="space-y-1">
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Content Type</h4>
          <ChipGroup items={contentTypes} selected={draft.content} onToggle={(i) => toggle("content", i)} />
        </div>

        <div className="space-y-1">
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Availability</h4>
          <ChipGroup items={availabilityOptions} selected={draft.availability} onToggle={(i) => toggle("availability", i)} />
        </div>

        <div className="space-y-1">
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Language</h4>
          <ChipGroup items={languages} selected={draft.languages} onToggle={(i) => toggle("languages", i)} />
        </div>

        <div className="space-y-2">
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Sort By</h4>
          <div className="space-y-1">
            {sortOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setDraft((d) => ({ ...d, sort: opt }))}
                className={`block w-full text-left text-[12px] px-3 py-1.5 rounded-xl transition-all ${
                  draft.sort === opt ? "bg-foreground text-background font-medium" : "text-muted-foreground hover:bg-white/60"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Apply / Clear buttons */}
        <div className="flex gap-2 pt-2 border-t border-border/50">
          <button
            onClick={apply}
            className="flex-1 text-[12px] font-semibold bg-foreground text-background py-2 rounded-full hover:opacity-90 transition-all active:scale-[0.97] shadow-sm flex items-center justify-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" /> Apply
          </button>
          <button
            onClick={clearAll}
            className="flex-1 text-[12px] font-medium border border-border py-2 rounded-full hover:bg-white/70 transition-all active:scale-[0.97] flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Clear
          </button>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <span className="text-[11px] text-muted-foreground flex items-center gap-1"><Save className="w-3 h-3" /> Save Preferences</span>
          <Switch checked={savePrefs} onCheckedChange={setSavePrefs} />
        </div>
      </div>
    </aside>
  );
};

export default CreatorsLeftSidebar;
