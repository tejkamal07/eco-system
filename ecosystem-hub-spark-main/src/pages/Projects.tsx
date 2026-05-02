import { useState } from "react";
import { Search } from "lucide-react";
import FeedNavbar from "@/components/feed/FeedNavbar";
import InnovationGrid from "@/components/projects/InnovationGrid";
import CollaborationIntentSelector from "@/components/projects/CollaborationIntentSelector";
import ProjectBoard from "@/components/projects/ProjectBoard";
import FeaturedProblems from "@/components/projects/FeaturedProblems";
import SkillsCloud from "@/components/projects/SkillsCloud";
import ProjectsRightSidebar from "@/components/projects/ProjectsRightSidebar";

const Projects = () => {
  const [search, setSearch] = useState("");
  const [intent, setIntent] = useState("");
  const [category, setCategory] = useState("");

  return (
    <div className="min-h-screen bg-muted/40 gradient-mesh">
      {/* Background shapes */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-24 left-16 w-72 h-72 rounded-full bg-[hsl(var(--sphere-blue)/0.1)] blur-3xl animate-float-slow" />
        <div className="absolute top-72 right-16 w-60 h-60 rounded-full bg-[hsl(var(--sphere-pink)/0.08)] blur-3xl animate-float" />
        <div className="absolute bottom-32 left-1/4 w-80 h-80 rounded-full bg-[hsl(var(--sphere-yellow)/0.06)] blur-3xl animate-float-slow" />
        <div className="absolute bottom-60 right-1/3 w-48 h-48 rounded-full bg-[hsl(var(--sphere-green)/0.08)] blur-3xl animate-float" />
      </div>

      <FeedNavbar />

      {/* Sticky search bar */}
      <div className="sticky top-14 z-40 backdrop-blur-xl bg-white/70 border-b border-white/40 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-6 py-3">
          <div className="relative max-w-lg">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects, skills, innovation challenges"
              className="w-full pl-9 pr-4 py-2.5 rounded-full bg-muted/60 border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring/40 transition-all placeholder:text-muted-foreground/60"
            />
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 lg:px-6 py-6 space-y-6">
        {/* Innovation Areas Grid */}
        <InnovationGrid onSelect={setCategory} selected={category} />

        {/* Collaboration Intent */}
        <CollaborationIntentSelector selected={intent} onSelect={setIntent} />

        {/* Skills Cloud */}
        <SkillsCloud onSelect={(skill) => setSearch(skill)} />

        {/* Main 3-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
          <div className="space-y-6">
            <ProjectBoard search={search} intent={intent} category={category} />
            <FeaturedProblems />
          </div>
          <div className="hidden lg:block">
            <ProjectsRightSidebar />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Projects;
