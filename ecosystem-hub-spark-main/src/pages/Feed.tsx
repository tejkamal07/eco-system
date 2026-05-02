import FeedNavbar from "@/components/feed/FeedNavbar";
import SponsoredRibbon from "@/components/feed/SponsoredRibbon";
import FeedLeftSidebar from "@/components/feed/FeedLeftSidebar";
import FeedCenter from "@/components/feed/FeedCenter";
import FeedRightSidebar from "@/components/feed/FeedRightSidebar";

const Feed = () => (
  <div className="min-h-screen bg-muted/40 gradient-mesh">
    {/* Floating background shapes */}
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
      <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-sphere-blue/10 blur-3xl animate-float-slow" />
      <div className="absolute top-60 right-20 w-64 h-64 rounded-full bg-sphere-pink/8 blur-3xl animate-float" />
      <div className="absolute bottom-40 left-1/3 w-80 h-80 rounded-full bg-sphere-yellow/6 blur-3xl animate-float-slow" />
    </div>

    <FeedNavbar />

    <div className="max-w-[1400px] mx-auto px-4 lg:px-6 py-6 space-y-6">
      {/* Sponsored ribbon */}
      <SponsoredRibbon />

      {/* Main 3-column layout — middle scrolls with page, sidebars stick */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr_280px] gap-6 items-start">
        <aside className="hidden lg:block lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto pr-1">
          <FeedLeftSidebar />
        </aside>
        <div className="min-w-0">
          <FeedCenter />
        </div>
        <aside className="hidden lg:block lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto pr-1">
          <FeedRightSidebar />
        </aside>
      </div>
    </div>
  </div>
);

export default Feed;
