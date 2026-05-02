import {
  LayoutDashboard, Users, Building2, Palette, FileWarning, CalendarCheck,
  FolderKanban, Briefcase, Tags, CreditCard, BarChart3, Bell,
  ShieldCheck, Settings, LogOut, ChevronLeft, ChevronRight
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", to: "/admin" },
  { icon: Users, label: "User Management", to: "/admin/users" },
  { icon: Building2, label: "Startup Management", to: "/admin/startups" },
  { icon: Palette, label: "Creator Management", to: "/admin/creators" },
  { icon: FileWarning, label: "Content Moderation", to: "/admin/content" },
  { icon: CalendarCheck, label: "Events Monitoring", to: "/admin/events" },
  { icon: FolderKanban, label: "Project Monitoring", to: "/admin/projects" },
  { icon: Briefcase, label: "Hiring Monitoring", to: "/admin/hiring" },
  { icon: Tags, label: "Categories & Tags", to: "/admin/categories" },
  { icon: CreditCard, label: "Subscriptions", to: "/admin/subscriptions" },
  { icon: BarChart3, label: "Reports & Analytics", to: "/admin/reports" },
  { icon: Bell, label: "Notifications", to: "/admin/notifications" },
  { icon: ShieldCheck, label: "Security Logs", to: "/admin/security" },
  { icon: Settings, label: "Platform Settings", to: "/admin/settings" },
];

const AdminDashboardSidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { signOut } = useAuth();

  return (
    <aside
      className={`sticky top-0 h-screen flex flex-col bg-white/60 backdrop-blur-xl border-r border-white/40 transition-all duration-300 ${
        collapsed ? "w-[68px]" : "w-[240px]"
      }`}
    >
      <div className="flex items-center gap-2 px-4 h-14 border-b border-border/30 shrink-0">
        <div className="w-8 h-8 rounded-full animate-gradient bg-gradient-to-br from-sphere-blue via-sphere-pink to-sphere-green bg-[length:200%_200%] flex items-center justify-center shadow-md shrink-0">
          <span className="text-white font-display font-bold text-sm drop-shadow">S</span>
        </div>
        {!collapsed && (
          <div className="flex flex-col">
            <span className="font-display font-bold text-sm text-foreground leading-tight">StartupSphere</span>
            <span className="text-[10px] text-muted-foreground font-medium">Admin Panel</span>
          </div>
        )}
      </div>

      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto scrollbar-thin">
        {navItems.map((item) => {
          const active = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium transition-all duration-200 group ${
                active
                  ? "bg-primary/15 text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className={`w-[17px] h-[17px] shrink-0 transition-colors ${active ? "text-primary-foreground" : "group-hover:text-foreground"}`} />
              {!collapsed && <span className="truncate">{item.label}</span>}
              {active && !collapsed && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-foreground shrink-0" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="px-2 pb-3 space-y-1 border-t border-border/30 pt-2 shrink-0">
        <button
          onClick={signOut}
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all w-full"
          title={collapsed ? "Logout" : undefined}
        >
          <LogOut className="w-[17px] h-[17px] shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center w-full py-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
};

export default AdminDashboardSidebar;
