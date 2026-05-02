import { Search, Bell, HelpCircle, ChevronDown, User, CreditCard, LogOut, Check, X } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useNotifications } from "@/hooks/useNotifications";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

const DashboardTopBar = () => {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const { items, unreadCount, markAsRead, markAllAsRead, removeOne, loading: notifLoading } = useNotifications();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const initials = profile?.full_name
    ? profile.full_name.split(" ").map((n) => n[0]).join("").toUpperCase()
    : user?.email?.[0]?.toUpperCase() ?? "U";

  // Resolve profile route based on role
  const profileRoute =
    profile?.role === "creator"
      ? "/creator-dashboard/profile"
      : profile?.role === "startup"
      ? "/dashboard/company"
      : "/profile";

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success("You have been logged out");
      setProfileOpen(false);
      navigate("/", { replace: true });
    } catch {
      toast.error("Failed to log out");
    }
  };

  const handleNotifClick = (n: { id: string; redirect_url: string | null; is_read: boolean }) => {
    if (!n.is_read) markAsRead(n.id);
    setNotifOpen(false);
    if (n.redirect_url) navigate(n.redirect_url);
  };

  return (
    <div className="sticky top-0 z-40 h-14 flex items-center justify-between px-6 backdrop-blur-xl bg-white/70 border-b border-white/40 shadow-sm">
      {/* Search */}
      <div className="relative max-w-md w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search dashboard content…"
          className="pl-9 pr-4 py-2 rounded-full bg-muted/60 border border-border text-sm w-full focus:outline-none focus:ring-2 focus:ring-ring/40 transition-all placeholder:text-muted-foreground/60"
        />
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        <button className="p-2 rounded-full hover:bg-muted/60 transition-colors">
          <HelpCircle className="w-[18px] h-[18px] text-muted-foreground" />
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative p-2 rounded-full hover:bg-muted/60 transition-colors"
          >
            <Bell className="w-[18px] h-[18px] text-muted-foreground" />
            {unreadCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 text-[10px] font-bold bg-destructive text-destructive-foreground rounded-full flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full mt-2 w-[360px] max-h-[480px] flex flex-col rounded-2xl bg-white shadow-2xl border border-border z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                <p className="text-sm font-semibold">Notifications</p>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-[11px] font-medium text-primary-foreground bg-primary/15 hover:bg-primary/25 px-2 py-1 rounded-md transition-colors"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="flex-1 overflow-y-auto">
                {notifLoading ? (
                  <div className="p-6 text-center text-xs text-muted-foreground">Loading…</div>
                ) : items.length === 0 ? (
                  <div className="p-6 text-center text-xs text-muted-foreground">
                    <Bell className="w-6 h-6 mx-auto mb-2 opacity-30" />
                    No notifications yet
                  </div>
                ) : (
                  items.slice(0, 8).map((n) => (
                    <div
                      key={n.id}
                      className={`group px-4 py-3 border-b border-border/40 last:border-0 cursor-pointer hover:bg-muted/40 transition-colors ${
                        !n.is_read ? "bg-primary/5" : ""
                      }`}
                      onClick={() => handleNotifClick(n)}
                    >
                      <div className="flex items-start gap-2">
                        {!n.is_read && <span className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-foreground line-clamp-2">{n.title}</p>
                          <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{n.description}</p>
                          <p className="text-[10px] text-muted-foreground/70 mt-1">
                            {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                          </p>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); removeOne(n.id); }}
                          className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-muted transition-all"
                          aria-label="Remove notification"
                        >
                          <X className="w-3 h-3 text-muted-foreground" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <Link
                to="/notifications"
                onClick={() => setNotifOpen(false)}
                className="px-4 py-2.5 text-center text-xs font-medium text-primary-foreground hover:bg-muted/40 border-t border-border transition-colors"
              >
                View all notifications →
              </Link>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 p-1 rounded-full hover:bg-muted/60 transition-colors"
          >
            <Avatar className="w-8 h-8">
              <AvatarImage src={profile?.avatar_url ?? undefined} />
              <AvatarFallback className="bg-primary/20 text-xs font-semibold">{initials}</AvatarFallback>
            </Avatar>
            <ChevronDown className="w-3 h-3 text-muted-foreground" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl p-2 shadow-2xl border border-border z-50">
              <div className="px-3 py-2 border-b border-border mb-1">
                <p className="text-sm font-semibold truncate">{profile?.full_name || "User"}</p>
                <p className="text-[11px] text-muted-foreground truncate">{user?.email}</p>
              </div>
              <Link
                to={profileRoute}
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-foreground hover:bg-muted rounded-xl transition-colors"
              >
                <User className="w-4 h-4" /> Profile
              </Link>
              <Link
                to="/pricing"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-foreground hover:bg-muted rounded-xl transition-colors"
              >
                <CreditCard className="w-4 h-4" /> Subscription
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-destructive hover:bg-destructive/10 rounded-xl transition-colors mt-1"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardTopBar;
