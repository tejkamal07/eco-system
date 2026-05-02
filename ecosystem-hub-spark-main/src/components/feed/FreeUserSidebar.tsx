import { Bell, Bookmark, Home, Settings, User } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useNotifications } from "@/hooks/useNotifications";

const navItems = [
  { icon: Home, label: "Home", to: "/feed" },
  { icon: Bookmark, label: "Saved", to: "/saved" },
  { icon: Bell, label: "Notifications", to: "/notifications" },
  { icon: User, label: "Profile", to: "/profile" },
  { icon: Settings, label: "Settings", to: "/settings" },
];

const FreeUserSidebar = () => {
  const location = useLocation();
  const { unreadCount } = useNotifications();

  return (
    <aside className="sticky top-20 space-y-4">
      <div className="glass-card rounded-2xl p-3">
        <div className="mb-2 px-3 pt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
          Workspace
        </div>
        <div className="space-y-1">
          {navItems.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all ${
                  active ? "bg-foreground text-background shadow-md" : "text-muted-foreground hover:bg-white/50 hover:text-foreground"
                }`}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.label}</span>
                {item.to === "/notifications" && unreadCount > 0 && (
                  <span
                    className={`ml-auto min-w-5 rounded-full px-1.5 py-0.5 text-center text-[10px] font-semibold ${
                      active ? "bg-background/20 text-background" : "bg-destructive text-destructive-foreground"
                    }`}
                  >
                    {Math.min(unreadCount, 9)}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="glass-card rounded-2xl p-5 space-y-3">
        <h3 className="font-display text-sm font-bold">Stay in sync</h3>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Your alerts, saved items, and settings sync live across devices so your feed adapts instantly.
        </p>
      </div>
    </aside>
  );
};

export default FreeUserSidebar;
