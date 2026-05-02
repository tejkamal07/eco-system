import { Brain, Leaf, Landmark, HeartPulse, GraduationCap, Blocks } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { slugify } from "@/pages/ProjectsCategory";
import categoryAi from "@/assets/category-ai.jpg";
import categoryClimate from "@/assets/category-climate.jpg";
import categoryFintech from "@/assets/category-fintech.jpg";
import categoryHealth from "@/assets/category-health.jpg";
import categoryEdtech from "@/assets/category-edtech.jpg";
import categoryWeb3 from "@/assets/category-web3.jpg";

const categories = [
  { title: "Artificial Intelligence", desc: "Build intelligent solutions using ML models and automation", count: 24, icon: Brain, img: categoryAi, color: "sphere-blue" },
  { title: "Climate & Sustainability", desc: "Drive impact with green tech and carbon tracking tools", count: 18, icon: Leaf, img: categoryClimate, color: "sphere-green" },
  { title: "Fintech Solutions", desc: "Reimagine finance with payments, lending, and analytics", count: 16, icon: Landmark, img: categoryFintech, color: "sphere-yellow" },
  { title: "Healthcare Innovation", desc: "Transform patient care with digital health platforms", count: 12, icon: HeartPulse, img: categoryHealth, color: "sphere-pink" },
  { title: "EdTech & Learning", desc: "Build the future of education and skill development", count: 14, icon: GraduationCap, img: categoryEdtech, color: "sphere-blue" },
  { title: "Web3 & Blockchain", desc: "Create decentralized apps and tokenized ecosystems", count: 9, icon: Blocks, img: categoryWeb3, color: "sphere-pink" },
];

interface Props {
  onSelect: (category: string) => void;
  selected: string;
}

const InnovationGrid = ({ onSelect, selected }: Props) => {
  const navigate = useNavigate();
  return (
  <section>
    <h2 className="font-display font-bold text-xl text-foreground mb-4">🚀 Explore Innovation Areas</h2>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {categories.map((c, i) => {
        const Icon = c.icon;
        const active = selected === c.title;
        return (
          <button
            key={c.title}
            onClick={() => navigate(`/projects/category/${slugify(c.title)}`)}
            className={`group relative overflow-hidden rounded-2xl text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/20 ${active ? "ring-2 ring-primary shadow-xl" : ""}`}
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <img src={c.img} alt={c.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-40 transition-opacity duration-300" />
            <div className="relative glass-card p-5 h-full flex flex-col gap-2">
              <div className={`w-10 h-10 rounded-xl bg-${c.color}/20 flex items-center justify-center`}>
                <Icon className={`w-5 h-5 text-${c.color}`} />
              </div>
              <h3 className="font-display font-semibold text-foreground">{c.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{c.desc}</p>
              <span className="text-[11px] font-semibold text-primary mt-auto">{c.count} open projects →</span>
            </div>
          </button>
        );
      })}
    </div>
  </section>
  );
};

export default InnovationGrid;
