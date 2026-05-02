import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  Calendar,
  AtSign,
  Briefcase,
  Rocket,
  Settings2,
  ArrowRight,
  Inbox,
  Trash2,
} from "lucide-react";
import FeedNavbar from "@/components/feed/FeedNavbar";
import FreeUserSidebar from "@/components/feed/FreeUserSidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { NotificationItem, NotificationType, useNotifications } from "@/hooks/useNotifications";

const TABS: { key: "all" | NotificationType | "unread"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "mention", label: "Mentions" },
  { key: "event", label: "Events" },
  { key: "application", label: "Applications" },
  { key: "system", label: "System" },
];

const typeConfig: Record<NotificationType, { label: string; icon: typeof Bell; tone: string; glow: string }> = {
  follow: { label: "Follow", icon: Rocket, tone: "bg-sphere-blue/20", glow: "shadow-[0_0_0_1px_hsl(var(--sphere-blue)/0.25)]" },
  event: { label: "Event", icon: Calendar, tone: "bg-sphere-pink/20", glow: "shadow-[0_0_0_1px_hsl(var(--sphere-pink)/0.25)]" },
  application: { label: "Application", icon: Briefcase, tone: "bg-sphere-green/20", glow: "shadow-[0_0_0_1px_hsl(var(--sphere-green)/0.25)]" },
  post: { label: "Post", icon: Bell, tone: "bg-sphere-yellow/25", glow: "shadow-[0_0_0_1px_hsl(var(--sphere-yellow)/0.3)]" },
  system: { label: "System", icon: Settings2, tone: "bg-muted", glow: "shadow-[0_0_0_1px_hsl(var(--border)/0.7)]" },
  mention: { label: "Mention", icon: AtSign, tone: "bg-sphere-blue/20", glow: "shadow-[0_0_0_1px_hsl(var(--sphere-blue)/0.25)]" },
};

const formatTime = (value: string) => {
  const diff = Date.now() - new Date(value).getTime();
  const hour = 1000 * 60 * 60;
  const day = hour * 24;
  if (diff < hour) return `${Math.max(1, Math.floor(diff / (1000 * 60)))}m ago`;
  if (diff < day) return `${Math.floor(diff / hour)}h ago`;
  return `${Math.floor(diff / day)}d ago`;
};

const NotificationCard = ({
  item,
  onView,
  onRemove,
}: {
  item: NotificationItem;
  onView: (item: NotificationItem) => void;
  onRemove: (id: string) => void;
}) => {
  const cfg = typeConfig[item.type];
  const Icon = cfg.icon;

  return (
    <article
      className={`glass-card rounded-2xl p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl animate-fade-in ${
        item.is_read ? "border-white/40" : `ring-1 ring-white/50 ${cfg.glow} bg-white/80`
      }`}
    >
      <div className="flex items-start gap-4">
        <div className={`w-12 h-12 rounded-2xl ${cfg.tone} flex items-center justify-center shrink-0`}>
          <Icon className="w-5 h-5 text-foreground" />
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{cfg.label}</span>
            {!item.is_read && <span className="w-2 h-2 rounded-full bg-sphere-pink animate-pulse" />}
            <span className="text-xs text-muted-foreground">{formatTime(item.created_at)}</span>
          </div>
          <h2 className="font-display font-bold text-base leading-snug">{item.title}</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
        </div>

        <div className="shrink-0 flex flex-col gap-2 items-end">
          <button
            onClick={() => onView(item)}
            className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-2 text-xs font-semibold text-background transition-opacity hover:opacity-90"
          >
            View
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onRemove(item.id)}
            aria-label="Remove notification"
            className="p-1.5 rounded-full bg-white/60 hover:bg-destructive/20 hover:text-destructive transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};

const Notifications = () => {
  const { user, loading: authLoading } = useAuth();
  const { items, loading, unreadCount, markAsRead, markAllAsRead, removeOne, clearAll } = useNotifications();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("all");
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (tab === "unread") return !item.is_read;
      if (tab === "all") return true;
      return item.type === tab;
    });
  }, [items, tab]);

  const tabCounts = useMemo(() => {
    const counts: Record<string, number> = { all: items.length, unread: items.filter((i) => !i.is_read).length };
    for (const t of ["mention", "event", "application", "system", "follow", "post"]) {
      counts[t] = items.filter((i) => i.type === t).length;
    }
    return counts;
  }, [items]);

  const handleView = async (item: NotificationItem) => {
    if (!item.is_read) await markAsRead(item.id);
    navigate(item.redirect_url || "/feed");
  };

  return (
    <div className="min-h-screen bg-muted/40 gradient-mesh">
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-16 left-10 h-72 w-72 rounded-full bg-sphere-blue/10 blur-3xl animate-float-slow" />
        <div className="absolute top-56 right-24 h-72 w-72 rounded-full bg-sphere-pink/10 blur-3xl animate-float" />
        <div className="absolute bottom-28 left-1/3 h-80 w-80 rounded-full bg-sphere-green/10 blur-3xl animate-float-slow" />
      </div>

      <FeedNavbar />

      <main className="mx-auto max-w-[1200px] px-4 py-8 lg:px-6">
        {!authLoading && !user ? (
          <div className="glass-card rounded-2xl p-10 text-center space-y-4">
            <Bell className="mx-auto h-10 w-10 text-sphere-blue" />
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl font-bold">Log in to view notifications</h1>
              <p className="text-sm text-muted-foreground">Your alerts, reminders, and updates will appear here once you're signed in.</p>
            </div>
            <Link to="/login" className="inline-flex rounded-full bg-foreground px-5 py-2 text-sm font-semibold text-background transition-opacity hover:opacity-90">
              Go to login
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
            <div className="hidden lg:block">
              <FreeUserSidebar />
            </div>

            <div className="space-y-6">
              <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
                    <Bell className="h-3.5 w-3.5 text-sphere-blue" />
                    {unreadCount} unread
                  </div>
                  <div>
                    <h1 className="font-display text-3xl font-bold text-foreground">Notifications</h1>
                    <p className="mt-1 text-sm text-muted-foreground">Stay updated with your activity and interactions.</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start">
                  <button
                    onClick={markAllAsRead}
                    disabled={unreadCount === 0}
                    className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <CheckCheck className="h-4 w-4" />
                    Mark all as read
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm("Clear all notifications? This cannot be undone.")) clearAll();
                    }}
                    disabled={items.length === 0}
                    className="inline-flex items-center gap-2 rounded-full glass-card px-4 py-2 text-sm font-semibold text-foreground hover:text-destructive hover:bg-destructive/10 transition-all disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Clear all
                  </button>
                </div>
              </header>

              <div className="flex flex-wrap gap-2">
                {TABS.map((item) => {
                  const active = tab === item.key;
                  const count = tabCounts[item.key] ?? 0;
                  return (
                    <button
                      key={item.key}
                      onClick={() => setTab(item.key)}
                      className={`rounded-full px-4 py-2 text-xs font-semibold transition-all flex items-center gap-1.5 ${
                        active ? "bg-foreground text-background shadow-md" : "glass-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {item.label}
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${active ? "bg-background/20" : "bg-muted"}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {loading ? (
                <div className="space-y-4">
                  {[0, 1, 2, 3].map((idx) => (
                    <div key={idx} className="glass-card rounded-2xl p-5 space-y-3">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-2/3" />
                    </div>
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <div className="glass-card rounded-2xl p-12 text-center space-y-4">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sphere-green/20">
                    <Inbox className="h-8 w-8 text-sphere-green" />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="font-display text-xl font-bold">
                      {tab === "all" ? "You're all caught up. No new notifications." : `No ${tab} notifications`}
                    </h2>
                    <p className="text-sm text-muted-foreground">New follows, reminders, and application updates will show up here in real time.</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {filtered.map((item) => (
                    <NotificationCard key={item.id} item={item} onView={handleView} onRemove={removeOne} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Notifications;
