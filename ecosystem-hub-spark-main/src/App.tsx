import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index.tsx";
import Feed from "./pages/Feed.tsx";
import Saved from "./pages/Saved.tsx";
import Notifications from "./pages/Notifications.tsx";
import Profile from "./pages/Profile.tsx";
import Settings from "./pages/Settings.tsx";
import StartupProfile from "./pages/StartupProfile.tsx";
import DiscoverStartups from "./pages/DiscoverStartups.tsx";
import Events from "./pages/Events.tsx";
import EventDetail from "./pages/EventDetail.tsx";
import Projects from "./pages/Projects.tsx";
import ProjectsCategory from "./pages/ProjectsCategory.tsx";
import ProjectDetail from "./pages/ProjectDetail.tsx";
import Creators from "./pages/Creators.tsx";
import CreatorProfile from "./pages/CreatorProfile.tsx";
import TrendingEvents from "./pages/TrendingEvents.tsx";
import Pricing from "./pages/Pricing.tsx";
import Login from "./pages/Login.tsx";
import Signup from "./pages/Signup.tsx";
import RoleSelection from "./pages/RoleSelection.tsx";
import FreeUserOnboarding from "./pages/onboarding/FreeUserOnboarding.tsx";
import CreatorOnboarding from "./pages/onboarding/CreatorOnboarding.tsx";
import StartupOnboarding from "./pages/onboarding/StartupOnboarding.tsx";
import StartupDashboard from "./pages/StartupDashboard.tsx";
import CompanyProfile from "./pages/dashboard/CompanyProfile.tsx";
import Posts from "./pages/dashboard/Posts.tsx";
import DashboardEvents from "./pages/dashboard/Events.tsx";
import DashboardProjects from "./pages/dashboard/DashboardProjects.tsx";
import Hiring from "./pages/dashboard/Hiring.tsx";
import Analytics from "./pages/dashboard/Analytics.tsx";
import DashboardMessages from "./pages/dashboard/Messages.tsx";
import DashboardSettings from "./pages/dashboard/Settings.tsx";
import CreatorDashboardOverview from "./pages/creator-dashboard/CreatorDashboardOverview.tsx";
import CreatorDashboardProfile from "./pages/creator-dashboard/CreatorProfile.tsx";
import CreatorDashboardContent from "./pages/creator-dashboard/CreatorContent.tsx";
import CreatorPremiumContent from "./pages/creator-dashboard/CreatorPremiumContent.tsx";
import CreatorAnalytics from "./pages/creator-dashboard/CreatorAnalytics.tsx";
import CreatorMessages from "./pages/creator-dashboard/CreatorMessages.tsx";
import CreatorSettings from "./pages/creator-dashboard/CreatorSettings.tsx";
import NotFound from "./pages/NotFound.tsx";
import AdminDashboard from "./pages/admin/AdminDashboard.tsx";
import AdminUserManagement from "./pages/admin/AdminUserManagement.tsx";
import AdminStartupManagement from "./pages/admin/AdminStartupManagement.tsx";
import AdminCreatorManagement from "./pages/admin/AdminCreatorManagement.tsx";
import AdminContentModeration from "./pages/admin/AdminContentModeration.tsx";
import AdminEventsMonitoring from "./pages/admin/AdminEventsMonitoring.tsx";
import AdminProjectMonitoring from "./pages/admin/AdminProjectMonitoring.tsx";
import AdminHiringMonitoring from "./pages/admin/AdminHiringMonitoring.tsx";
import AdminCategoriesTags from "./pages/admin/AdminCategoriesTags.tsx";
import AdminSubscriptions from "./pages/admin/AdminSubscriptions.tsx";
import AdminReportsAnalytics from "./pages/admin/AdminReportsAnalytics.tsx";
import AdminNotifications from "./pages/admin/AdminNotifications.tsx";
import AdminSecurityLogs from "./pages/admin/AdminSecurityLogs.tsx";
import AdminPlatformSettings from "./pages/admin/AdminPlatformSettings.tsx";
import CategoryHub from "./pages/CategoryHub.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/feed" element={<Feed />} />
            <Route path="/saved" element={<Saved />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/startup/:id" element={<StartupProfile />} />
            <Route path="/discover" element={<DiscoverStartups />} />
            <Route path="/events" element={<Events />} />
            <Route path="/events/:id" element={<EventDetail />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/category/:slug" element={<ProjectsCategory />} />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            <Route path="/creators" element={<Creators />} />
            <Route path="/creator/:id" element={<CreatorProfile />} />
            <Route path="/category/:slug" element={<CategoryHub />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/trending-events" element={<TrendingEvents />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/role-selection" element={<RoleSelection />} />
            <Route path="/onboarding/free" element={<FreeUserOnboarding />} />
            <Route path="/onboarding/creator" element={<CreatorOnboarding />} />
            <Route path="/onboarding/startup" element={<StartupOnboarding />} />
            <Route path="/dashboard" element={<StartupDashboard />} />
            <Route path="/dashboard/company" element={<CompanyProfile />} />
            <Route path="/dashboard/posts" element={<Posts />} />
            <Route path="/dashboard/events" element={<DashboardEvents />} />
            <Route path="/dashboard/projects" element={<DashboardProjects />} />
            <Route path="/dashboard/hiring" element={<Hiring />} />
            <Route path="/dashboard/analytics" element={<Analytics />} />
            <Route path="/dashboard/messages" element={<DashboardMessages />} />
            <Route path="/dashboard/settings" element={<DashboardSettings />} />
            <Route path="/creator-dashboard" element={<CreatorDashboardOverview />} />
            <Route path="/creator-dashboard/profile" element={<CreatorDashboardProfile />} />
            <Route path="/creator-dashboard/content" element={<CreatorDashboardContent />} />
            <Route path="/creator-dashboard/premium" element={<CreatorPremiumContent />} />
            <Route path="/creator-dashboard/analytics" element={<CreatorAnalytics />} />
            <Route path="/creator-dashboard/messages" element={<CreatorMessages />} />
            <Route path="/creator-dashboard/settings" element={<CreatorSettings />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUserManagement />} />
            <Route path="/admin/startups" element={<AdminStartupManagement />} />
            <Route path="/admin/creators" element={<AdminCreatorManagement />} />
            <Route path="/admin/content" element={<AdminContentModeration />} />
            <Route path="/admin/events" element={<AdminEventsMonitoring />} />
            <Route path="/admin/projects" element={<AdminProjectMonitoring />} />
            <Route path="/admin/hiring" element={<AdminHiringMonitoring />} />
            <Route path="/admin/categories" element={<AdminCategoriesTags />} />
            <Route path="/admin/subscriptions" element={<AdminSubscriptions />} />
            <Route path="/admin/reports" element={<AdminReportsAnalytics />} />
            <Route path="/admin/notifications" element={<AdminNotifications />} />
            <Route path="/admin/security" element={<AdminSecurityLogs />} />
            <Route path="/admin/settings" element={<AdminPlatformSettings />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
