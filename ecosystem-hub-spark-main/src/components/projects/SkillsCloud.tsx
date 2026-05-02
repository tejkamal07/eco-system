const skills = [
  { name: "GenAI", weight: 5 },
  { name: "React", weight: 4 },
  { name: "Python", weight: 5 },
  { name: "UI/UX", weight: 3 },
  { name: "Product Mgmt", weight: 3 },
  { name: "Data Science", weight: 4 },
  { name: "Blockchain", weight: 2 },
  { name: "Growth Marketing", weight: 2 },
  { name: "TypeScript", weight: 4 },
  { name: "Node.js", weight: 3 },
  { name: "TensorFlow", weight: 3 },
  { name: "Figma", weight: 2 },
];

const sizes: Record<number, string> = {
  2: "text-[11px] px-2.5 py-1",
  3: "text-xs px-3 py-1.5",
  4: "text-[13px] px-3.5 py-1.5 font-semibold",
  5: "text-sm px-4 py-2 font-bold",
};

interface Props {
  onSelect: (skill: string) => void;
}

const SkillsCloud = ({ onSelect }: Props) => (
  <section>
    <h2 className="font-display font-bold text-lg text-foreground mb-3">🔥 Skills in Demand</h2>
    <div className="flex flex-wrap gap-2">
      {skills.map((s) => (
        <button
          key={s.name}
          onClick={() => onSelect(s.name)}
          className={`rounded-full bg-white/60 border border-border text-muted-foreground hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-all duration-200 cursor-pointer ${sizes[s.weight]}`}
        >
          {s.name}
        </button>
      ))}
    </div>
  </section>
);

export default SkillsCloud;
