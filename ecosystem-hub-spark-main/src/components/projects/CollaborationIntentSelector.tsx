import { Users, Search, Briefcase, GraduationCap, Award, Rocket, Swords, Lightbulb } from "lucide-react";

const intents = [
  { label: "Find Cofounder", icon: Users },
  { label: "Join Research Project", icon: Search },
  { label: "Freelance Task", icon: Briefcase },
  { label: "Student Project", icon: GraduationCap },
  { label: "Mentored Project", icon: Award },
  { label: "Startup Pilot Project", icon: Rocket },
  { label: "Hackathon Team", icon: Swords },
  { label: "Open Innovation", icon: Lightbulb },
];

interface Props {
  selected: string;
  onSelect: (v: string) => void;
}

const CollaborationIntentSelector = ({ selected, onSelect }: Props) => (
  <section>
    <h2 className="font-display font-bold text-lg text-foreground mb-3">🎯 What do you want to do?</h2>
    <div className="flex flex-wrap gap-2">
      {intents.map((intent) => {
        const Icon = intent.icon;
        const active = selected === intent.label;
        return (
          <button
            key={intent.label}
            onClick={() => onSelect(active ? "" : intent.label)}
            className={`pill-tag flex items-center gap-1.5 text-xs transition-all duration-200 ${
              active
                ? "bg-foreground text-background shadow-lg scale-[1.02]"
                : "bg-white/60 border border-border text-muted-foreground hover:text-foreground hover:bg-white/80"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {intent.label}
          </button>
        );
      })}
    </div>
  </section>
);

export default CollaborationIntentSelector;
