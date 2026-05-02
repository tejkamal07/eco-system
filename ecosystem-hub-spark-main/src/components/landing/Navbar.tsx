import { Search, Menu, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

const links = [
  { label: "Home", to: "/" },
  { label: "Feed", to: "/feed" },
  { label: "Discover Startups", to: "/discover" },
  { label: "Events", to: "/events" },
  { label: "Projects", to: "/projects" },
  { label: "Creators", to: "/creators" },
  { label: "Pricing", to: "/pricing" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-white/70 border-b border-white/40">
      <div className="section-padding flex items-center justify-between h-16">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sphere-blue to-sphere-pink flex items-center justify-center">
            <span className="text-white font-display font-bold text-sm">S</span>
          </div>
          <span className="font-display font-bold text-lg text-foreground">StartupSphere</span>
        </div>

        <div className="hidden lg:flex items-center gap-6">
          {links.map((l) => (
            <Link key={l.label} to={l.to} className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200">
              {l.label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search startups, events…"
              className="pl-9 pr-4 py-2 rounded-full bg-muted/60 border border-border text-sm w-52 focus:outline-none focus:ring-2 focus:ring-sphere-blue/40 transition-all duration-200"
            />
          </div>
          <Link to="/login" className="text-sm font-medium text-foreground hover:text-sphere-blue transition-colors duration-200 px-4 py-2">
            Log in
          </Link>
          <Link to="/signup" className="text-sm font-semibold bg-foreground text-background px-5 py-2 rounded-full hover:opacity-90 transition-opacity duration-200 active:scale-[0.97]">
            Join for Free
          </Link>
        </div>

        <button className="lg:hidden p-2" onClick={() => setOpen(!open)}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden glass-card border-t border-white/30 px-4 pb-4 pt-2 space-y-3">
          {links.map((l) => (
            <Link key={l.label} to={l.to} className="block text-sm text-muted-foreground py-1" onClick={() => setOpen(false)}>{l.label}</Link>
          ))}
          <div className="flex gap-2 pt-2">
            <Link to="/login" className="text-sm font-medium px-4 py-2 rounded-full border border-border" onClick={() => setOpen(false)}>Log in</Link>
            <Link to="/signup" className="text-sm font-semibold bg-foreground text-background px-5 py-2 rounded-full" onClick={() => setOpen(false)}>Join for Free</Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
