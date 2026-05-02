import { Search, Menu, X, Bell, MessageCircle, ChevronDown, User, Bookmark, Settings, LogOut } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getAvatarUrl } from "@/lib/avatar";

const links = [
  { label: "Home", to: "/" },
  { label: "Feed", to: "/feed" },
  { label: "Discover Startups", to: "/discover" },
  { label: "Events", to: "/events" },
  { label: "Projects", to: "/projects" },
  { label: "Creators", to: "/creators" },
  { label: "Pricing", to: "/pricing" },
];

const DashboardNavbar = () => {
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const { user, profile, signOut } = useAuth();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const initials = profile?.full_name
    ? profile.full_name.split(" ").map((n) => n[0]).join("").toUpperCase()
    : user?.email?.[0]?.toUpperCase() ?? "U";

  const avatarSrc = getAvatarUrl(profile?.avatar_url, user?.id ?? user?.email ?? "user");

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 border-b border-white/40 shadow-sm">
      <div className="max-w-[1400px] mx-auto flex items-center justify-between h-14 px-4 lg:px-6">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-full animate-gradient bg-gradient-to-br from-sphere-blue via-sphere-pink to-sphere-green bg-[length:200%_200%] flex items-center justify-center shadow-md">
            <span className="text-white font-display font-bold text-sm drop-shadow">S</span>
          </div>
          <span className="font-display font-bold text-lg text-foreground">StartupSphere</span>
        </Link>

        <div className="hidden xl:flex items-center gap-5 ml-8">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`text-[13px] font-medium transition-colors duration-200 ${
                location.pathname === l.to ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3 ml-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search startups, events…"
              className="pl-9 pr-4 py-2 rounded-full bg-muted/60 border border-border text-sm w-52 focus:outline-none focus:ring-2 focus:ring-sphere-blue/40 transition-all duration-200 placeholder:text-muted-foreground/60"
            />
          </div>

          {user ? (
            <>
              <Link to="/notifications" className="p-2 rounded-full hover:bg-muted/60 transition-colors">
                <Bell className="w-[18px] h-[18px] text-muted-foreground" />
              </Link>
              <button className="p-2 rounded-full hover:bg-muted/60 transition-colors">
                <MessageCircle className="w-[18px] h-[18px] text-muted-foreground" />
              </button>

              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-1.5 p-1 rounded-full hover:bg-muted/60 transition-colors"
                >
                  <Avatar className="w-8 h-8 ring-2 ring-white/60">
                    <AvatarImage src={avatarSrc} />
                    <AvatarFallback className="bg-sphere-blue/30 text-xs font-semibold">{initials}</AvatarFallback>
                  </Avatar>
                  <ChevronDown className="w-3 h-3 text-muted-foreground" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl p-2 shadow-2xl border border-border/60 z-50 bg-card/95 backdrop-blur-2xl">
                    <div className="px-3 py-2 border-b border-border/60 mb-1">
                      <p className="text-sm font-semibold truncate text-foreground">{profile?.full_name || "User"}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
                    </div>
                    {[
                      { icon: User, label: "Profile", to: "/profile" },
                      { icon: Bookmark, label: "Saved Items", to: "/saved" },
                      { icon: Bell, label: "Notifications", to: "/notifications" },
                      { icon: Settings, label: "Settings", to: "/settings" },
                    ].map((item) => (
                      <Link
                        key={item.label}
                        to={item.to}
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-sm text-foreground/80 hover:text-foreground hover:bg-muted rounded-xl transition-colors"
                      >
                        <item.icon className="w-4 h-4" />
                        {item.label}
                      </Link>
                    ))}
                    <button
                      onClick={() => { signOut(); setProfileOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-destructive hover:bg-destructive/10 rounded-xl transition-colors mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-foreground hover:text-sphere-blue transition-colors duration-200 px-4 py-2">
                Log in
              </Link>
              <Link to="/signup" className="text-sm font-semibold bg-foreground text-background px-5 py-2 rounded-full hover:opacity-90 transition-all duration-200 active:scale-[0.97] shadow-md">
                Join for Free
              </Link>
            </>
          )}
        </div>

        <button className="xl:hidden p-2" onClick={() => setOpen(!open)}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="xl:hidden bg-card/95 backdrop-blur-2xl border-t border-border/60 px-4 pb-4 pt-2 space-y-2">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className={`block text-sm py-1.5 transition-colors ${location.pathname === l.to ? "text-foreground font-medium" : "text-muted-foreground hover:text-foreground"}`}
            >
              {l.label}
            </Link>
          ))}
          <div className="flex gap-2 pt-2">
            {user ? (
              <button onClick={() => { signOut(); setOpen(false); }} className="text-sm font-medium px-4 py-2 rounded-full border border-border">Logout</button>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium px-4 py-2 rounded-full border border-border" onClick={() => setOpen(false)}>Log in</Link>
                <Link to="/signup" className="text-sm font-semibold bg-foreground text-background px-5 py-2 rounded-full" onClick={() => setOpen(false)}>Join for Free</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default DashboardNavbar;
