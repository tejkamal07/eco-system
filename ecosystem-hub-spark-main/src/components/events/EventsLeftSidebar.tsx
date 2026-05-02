import { useState } from "react";
import { Filter, RotateCcw, Save } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

const eventTypes = ["Conference", "Webinar", "Workshop", "Networking Meetup", "Hackathon", "Pitch Event", "Masterclass", "Bootcamp"];
const industries = ["AI", "Fintech", "SaaS", "HealthTech", "EdTech", "ClimateTech", "FashionTech", "Blockchain", "Robotics"];
const modes = ["Online", "Offline", "Hybrid"];
const priceTypes = ["Free", "Paid", "Premium Only"];
const levels = ["Beginner Friendly", "Intermediate", "Advanced", "Founder Only", "Investor Only"];
const dateOptions = ["This Week", "This Month", "Upcoming", "Custom Date"];
const sortOptions = ["Trending", "Most Registered", "Newest", "Featured", "Ending Soon"];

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

const EventsLeftSidebar = () => {
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
  const [selectedModes, setSelectedModes] = useState<string[]>([]);
  const [selectedPrices, setSelectedPrices] = useState<string[]>([]);
  const [selectedLevels, setSelectedLevels] = useState<string[]>([]);
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [selectedSort, setSelectedSort] = useState("Trending");
  const [savePrefs, setSavePrefs] = useState(false);

  const toggle = (arr: string[], setArr: React.Dispatch<React.SetStateAction<string[]>>, item: string) => {
    setArr(arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item]);
  };

  const clearAll = () => {
    setSelectedTypes([]); setSelectedIndustries([]); setSelectedModes([]); setSelectedPrices([]); setSelectedLevels([]); setSelectedDates([]);
    setSelectedSort("Trending");
  };

  return (
    <aside className="sticky top-[72px] space-y-4 max-h-[calc(100vh-90px)] overflow-y-auto pb-4 scrollbar-thin">
      <div className="glass-card rounded-2xl p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-semibold text-sm flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-primary" /> Filters
          </h3>
          <button onClick={clearAll} className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors">
            <RotateCcw className="w-3 h-3" /> Clear
          </button>
        </div>

        <div className="space-y-1">
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Event Type</h4>
          <ChipGroup items={eventTypes} selected={selectedTypes} onToggle={(i) => toggle(selectedTypes, setSelectedTypes, i)} />
        </div>

        <div className="space-y-1">
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Industry Focus</h4>
          <ChipGroup items={industries} selected={selectedIndustries} onToggle={(i) => toggle(selectedIndustries, setSelectedIndustries, i)} />
        </div>

        <div className="space-y-1">
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Mode</h4>
          <ChipGroup items={modes} selected={selectedModes} onToggle={(i) => toggle(selectedModes, setSelectedModes, i)} />
        </div>

        <div className="space-y-1">
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Date Range</h4>
          <ChipGroup items={dateOptions} selected={selectedDates} onToggle={(i) => toggle(selectedDates, setSelectedDates, i)} />
        </div>

        <div className="space-y-1">
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Price Type</h4>
          <ChipGroup items={priceTypes} selected={selectedPrices} onToggle={(i) => toggle(selectedPrices, setSelectedPrices, i)} />
        </div>

        <div className="space-y-1">
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Experience Level</h4>
          <ChipGroup items={levels} selected={selectedLevels} onToggle={(i) => toggle(selectedLevels, setSelectedLevels, i)} />
        </div>

        <div className="space-y-2">
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Sort By</h4>
          <div className="space-y-1">
            {sortOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setSelectedSort(opt)}
                className={`block w-full text-left text-[12px] px-3 py-1.5 rounded-xl transition-all ${
                  selectedSort === opt ? "bg-foreground text-background font-medium" : "text-muted-foreground hover:bg-white/60"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <span className="text-[11px] text-muted-foreground flex items-center gap-1"><Save className="w-3 h-3" /> Save Preferences</span>
          <Switch checked={savePrefs} onCheckedChange={setSavePrefs} />
        </div>
      </div>
    </aside>
  );
};

export default EventsLeftSidebar;
