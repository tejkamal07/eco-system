import { useState } from "react";
import { Search } from "lucide-react";
import FeedNavbar from "@/components/feed/FeedNavbar";
import DiscoverLeftSidebar from "@/components/discover/DiscoverLeftSidebar";
import DiscoverRightSidebar from "@/components/discover/DiscoverRightSidebar";
import StartupDiscoverCard from "@/components/discover/StartupDiscoverCard";

const startups = [
  { id: "nanofoods", name: "NanoFoods", tagline: "Next-gen nutrition for modern lifestyles", category: "HealthTech", stage: "Series A", location: "San Francisco", color: "sphere-blue" },
  { id: "stylefusion", name: "StyleFusion", tagline: "AI-powered fashion recommendations", category: "FashionTech", stage: "Seed", location: "New York", color: "sphere-pink" },
  { id: "greenvolt", name: "GreenVolt", tagline: "Sustainable energy for urban spaces", category: "ClimateTech", stage: "MVP", location: "Berlin", color: "sphere-green" },
  { id: "finledger", name: "FinLedger", tagline: "Decentralized finance made simple", category: "Fintech", stage: "Series B", location: "London", color: "sphere-yellow" },
  { id: "mindbridge", name: "MindBridge", tagline: "AI therapy and mental wellness platform", category: "AI", stage: "Seed", location: "Singapore", color: "sphere-blue" },
  { id: "codenest", name: "CodeNest", tagline: "Developer tools for rapid prototyping", category: "SaaS", stage: "Series A", location: "San Francisco", color: "sphere-pink" },
  { id: "ecotrack", name: "EcoTrack", tagline: "Carbon footprint tracking for businesses", category: "ClimateTech", stage: "Idea", location: "London", color: "sphere-green" },
  { id: "artistichub", name: "ArtisticHub", tagline: "Marketplace for digital art creators", category: "SaaS", stage: "Seed", location: "New York", color: "sphere-yellow" },
  { id: "datapulse", name: "DataPulse", tagline: "Real-time analytics for startups", category: "AI", stage: "Series A", location: "Berlin", color: "sphere-blue" },
];

const DiscoverStartups = () => {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    industries: [] as string[],
    stages: [] as string[],
    teamSizes: [] as string[],
    sort: "Trending",
  });

  const handleFilterChange = (key: string, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({ industries: [], stages: [], teamSizes: [], sort: "Trending" });
    setSearch("");
  };

  const filtered = startups.filter((s) => {
    const matchCat = filters.industries.length === 0 || filters.industries.includes(s.category);
    const matchStage = filters.stages.length === 0 || filters.stages.includes(s.stage);
    const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.tagline.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchStage && matchSearch;
  });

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

      {/* Header */}
      <div className="max-w-[1400px] mx-auto px-4 lg:px-6 pt-10 pb-2">
        <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Browse Innovative Startups</h1>
        <p className="mt-1 text-muted-foreground text-[15px] max-w-xl">
          Explore emerging companies across AI, SaaS, Fintech, ClimateTech, HealthTech and more.
        </p>
      </div>

      {/* Sticky search */}
      <div className="sticky top-14 z-40 backdrop-blur-xl bg-white/70 border-b border-white/40 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-6 py-3">
          <div className="relative max-w-lg">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search startups by name, industry, technology"
              className="w-full pl-9 pr-4 py-2.5 rounded-full bg-muted/60 border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring/40 transition-all placeholder:text-muted-foreground/60"
            />
          </div>
        </div>
      </div>

      {/* 3-column layout */}
      <div className="max-w-[1400px] mx-auto px-4 lg:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr_260px] gap-6 items-start">
          {/* Left sidebar filters */}
          <aside className="hidden lg:block lg:sticky lg:top-32 lg:max-h-[calc(100vh-9rem)] lg:overflow-y-auto pr-1">
            <DiscoverLeftSidebar filters={filters} onFilterChange={handleFilterChange} onClear={clearFilters} />
          </aside>

          {/* Startup grid — fixed-height cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 min-w-0">
            {filtered.map((s, i) => (
              <StartupDiscoverCard key={s.id} s={s} index={i} />
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full text-center py-16 text-muted-foreground">
                <Search className="w-8 h-8 mx-auto mb-3 opacity-40" />
                <p className="font-medium">No startups found</p>
                <p className="text-sm mt-1">Try adjusting your filters</p>
              </div>
            )}
          </div>

          {/* Right sidebar */}
          <aside className="hidden lg:block lg:sticky lg:top-32 lg:max-h-[calc(100vh-9rem)] lg:overflow-y-auto pr-1">
            <DiscoverRightSidebar />
          </aside>
        </div>
      </div>
    </div>
  );
};

export default DiscoverStartups;
