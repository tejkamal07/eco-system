import { useState } from "react";
import { Search } from "lucide-react";
import DashboardNavbar from "@/components/dashboard/DashboardNavbar";
import TopExpertsRibbon from "@/components/creators/TopExpertsRibbon";
import CreatorsLeftSidebar, { defaultCreatorFilters, type CreatorFilters } from "@/components/creators/CreatorsLeftSidebar";
import CreatorsFeed from "@/components/creators/CreatorsFeed";
import CreatorsRightSidebar from "@/components/creators/CreatorsRightSidebar";
import heroImg from "@/assets/creators-hero.png";

const Creators = () => {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<CreatorFilters>(defaultCreatorFilters);

  return (
    <div className="min-h-screen bg-muted/40">
      <DashboardNavbar />

      {/* Hero */}
      <div className="gradient-mesh py-10 lg:py-14">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-6 flex flex-col lg:flex-row items-center gap-8">
          <div className="flex-1">
            <h1 className="text-3xl lg:text-4xl font-display font-bold text-foreground leading-[1.1]">
              Learn from Expert Creators &amp; Industry Leaders
            </h1>
            <p className="mt-3 text-muted-foreground max-w-lg text-[15px]">
              Explore premium articles, tutorials, masterclasses, and connect with mentors shaping the startup ecosystem.
            </p>
            <div className="relative max-w-md mt-5">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search creators, expertise, topics"
                className="w-full pl-9 pr-4 py-2.5 rounded-full bg-white/60 backdrop-blur border border-white/40 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all shadow-sm"
              />
            </div>
          </div>
          <img src={heroImg} alt="Creators community" className="w-64 lg:w-80 animate-float-slow rounded-2xl" width={1024} height={512} />
        </div>
      </div>

      <TopExpertsRibbon />

      <div className="max-w-[1400px] mx-auto px-4 lg:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr_260px] gap-6 items-start">
          <aside className="hidden lg:block lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto pr-1">
            <CreatorsLeftSidebar onApply={setFilters} />
          </aside>
          <div className="min-w-0">
            <CreatorsFeed search={search} filters={filters} />
          </div>
          <aside className="hidden lg:block lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto pr-1">
            <CreatorsRightSidebar />
          </aside>
        </div>
      </div>

      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-[20%] left-[5%] w-64 h-64 rounded-full bg-primary/5 blur-3xl animate-float" />
        <div className="absolute top-[60%] right-[10%] w-48 h-48 rounded-full bg-secondary/5 blur-3xl animate-float-slow" />
        <div className="absolute bottom-[10%] left-[40%] w-56 h-56 rounded-full bg-accent/5 blur-3xl animate-float" />
      </div>
    </div>
  );
};

export default Creators;
