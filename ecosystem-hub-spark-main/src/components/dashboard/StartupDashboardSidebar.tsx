import {
  LayoutDashboard, Building2, FileText, CalendarDays, FolderKanban,
  Users, BarChart3, MessageSquare, Settings, LogOut
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", to: "/dashboard" },
  { icon: Building2, label: "Company Profile", to: "/dashboard/company" },
  { icon: FileText, label: "Posts", to: "/dashboard/posts" },
  { icon: CalendarDays, label: "Events", to: "/dashboard/events" },
  { icon: FolderKanban, label: "Projects", to: "/dashboard/projects" },
  { icon: Users, label: "Hiring", to: "/dashboard/hiring" },
  { icon: BarChart3, label: "Analytics", to: "/dashboard/analytics" },
  { icon: MessageSquare, label: "Messages", to: "/dashboard/messages" },
  { icon: Settings, label: "Settings", to: "/dashboard/settings" },
];

const StartupDashboardSidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut();
      toast.success("You have been logged out");
      navigate("/", { replace: true });
    } catch {
      toast.error("Failed to log out");
    } finally {
      setLoggingOut(false);
      setLogoutOpen(false);
    }
  };

  return (
    <aside
      className={`sticky top-0 h-screen flex flex-col bg-white/60 backdrop-blur-xl border-r border-white/40 transition-all duration-300 ${
        collapsed ? "w-[68px]" : "w-[220px]"
      }`}
    >
      {/* Logo - click to toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center gap-2 px-4 h-14 border-b border-border/30 shrink-0 hover:bg-muted/40 transition-colors w-full text-left"
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        <div className="w-8 h-8 rounded-full animate-gradient bg-gradient-to-br from-sphere-blue via-sphere-pink to-sphere-green bg-[length:200%_200%] flex items-center justify-center shadow-md shrink-0">
          <span className="text-white font-display font-bold text-sm drop-shadow">S</span>
        </div>
        {!collapsed && <span className="font-display font-bold text-base text-foreground">StartupSphere</span>}
      </button>

      {/* Nav */}
      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const active = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                active
                  ? "bg-primary/15 text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className={`w-[18px] h-[18px] shrink-0 transition-colors ${active ? "text-primary-foreground" : "group-hover:text-foreground"}`} />
              {!collapsed && <span>{item.label}</span>}
              {active && !collapsed && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-foreground" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-2 pb-3 space-y-1 border-t border-border/30 pt-2 shrink-0">
        <button
          onClick={() => setLogoutOpen(true)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all w-full"
          title={collapsed ? "Logout" : undefined}
        >
          <LogOut className="w-[18px] h-[18px] shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>

      <AlertDialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure you want to logout?</AlertDialogTitle>
            <AlertDialogDescription>
              You will be returned to the home page and your session will end.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl" disabled={loggingOut}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleLogout(); }}
              disabled={loggingOut}
              className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {loggingOut ? "Logging out..." : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </aside>
  );
};

export default StartupDashboardSidebar;
