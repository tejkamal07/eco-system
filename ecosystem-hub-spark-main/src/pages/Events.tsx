import FeedNavbar from "@/components/feed/FeedNavbar";
import EventsSponsoredRibbon from "@/components/events/EventsSponsoredRibbon";
import EventsLeftSidebar from "@/components/events/EventsLeftSidebar";
import EventsFeed from "@/components/events/EventsFeed";
import EventsRightSidebar from "@/components/events/EventsRightSidebar";

const Events = () => (
  <div className="min-h-screen bg-muted/40 gradient-mesh">
    {/* Floating background shapes */}
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
      <div className="absolute top-24 left-16 w-72 h-72 rounded-full bg-[hsl(var(--sphere-blue)/0.1)] blur-3xl animate-float-slow" />
      <div className="absolute top-72 right-16 w-60 h-60 rounded-full bg-[hsl(var(--sphere-pink)/0.08)] blur-3xl animate-float" />
      <div className="absolute bottom-32 left-1/4 w-80 h-80 rounded-full bg-[hsl(var(--sphere-yellow)/0.06)] blur-3xl animate-float-slow" />
      <div className="absolute bottom-60 right-1/3 w-48 h-48 rounded-full bg-[hsl(var(--sphere-green)/0.08)] blur-3xl animate-float" />
    </div>

    <FeedNavbar />

    <div className="max-w-[1400px] mx-auto px-4 lg:px-6 py-6 space-y-6">
      {/* Sponsored ribbon */}
      <EventsSponsoredRibbon />

      {/* Main 3-column layout — middle scrolls with page, sidebars stick */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr_280px] gap-6 items-start">
        <aside className="hidden lg:block lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto pr-1 scrollbar-thin">
          <EventsLeftSidebar />
        </aside>
        <div className="min-w-0">
          <EventsFeed />
        </div>
        <aside className="hidden lg:block lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto pr-1 scrollbar-thin">
          <EventsRightSidebar />
        </aside>
      </div>
    </div>
  </div>
);

export default Events;
