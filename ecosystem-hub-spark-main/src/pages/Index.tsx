import DashboardNavbar from "@/components/dashboard/DashboardNavbar";
import LeftSidebar from "@/components/dashboard/LeftSidebar";
import CenterFeed, { CenterFeedBelow } from "@/components/dashboard/CenterFeed";
import RightSidebar from "@/components/dashboard/RightSidebar";
import Footer from "@/components/landing/Footer";

const Index = () => (
  <div className="min-h-screen bg-muted/40 flex flex-col">
    <DashboardNavbar />
    <div className="flex-1 max-w-none mx-auto w-full px-3 lg:px-4 pt-6 pb-0 space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr_280px] gap-5">
        <div className="hidden lg:block">
          <LeftSidebar />
        </div>
        <div className="min-w-0">
          <CenterFeed />
        </div>
        <div className="hidden lg:block">
          <RightSidebar />
        </div>
        <div className="lg:col-span-3 min-w-0">
          <CenterFeedBelow />
        </div>
      </div>
    </div>
    <Footer />
  </div>
);

export default Index;
