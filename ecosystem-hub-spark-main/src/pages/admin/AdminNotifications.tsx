import { useState, useEffect } from "react";
import { Bell, Mail, AlertTriangle, Clock, Send, Info, Users, Building2, Palette, ShieldCheck, Loader2 } from "lucide-react";
import AdminDashboardSidebar from "@/components/dashboard/AdminDashboardSidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { supabase } from "@/integrations/supabase/client";
import { useAdminGuard } from "@/hooks/useAdminGuard";
import { useRealtimeCount, useRealtimeTable } from "@/hooks/useRealtimeTable";

const glassCard = "rounded-[20px] bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg";

interface ToggleSettingProps { label: string; tooltip: string; checked: boolean; onChange: (v: boolean) => void; }
const ToggleSetting = ({ label, tooltip, checked, onChange }: ToggleSettingProps) => (
  <div className="flex items-center justify-between py-3 border-b border-border/20 last:border-0">
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <Tooltip>
        <TooltipTrigger><Info className="w-3.5 h-3.5 text-muted-foreground" /></TooltipTrigger>
        <TooltipContent><p className="text-xs max-w-[200px]">{tooltip}</p></TooltipContent>
      </Tooltip>
    </div>
    <Switch checked={checked} onCheckedChange={onChange} />
  </div>
);

const AdminNotifications = () => {
  const { isAdmin, checking } = useAdminGuard();

  // Live metrics
  const { count: totalNotifications } = useRealtimeCount("notifications");
  const { count: pendingFlags } = useRealtimeCount("content_reports", q => q.eq("status", "pending"));
  const { count: securityHigh } = useRealtimeCount("security_events", q => q.eq("risk_level", "high"));
  const { rows: broadcasts } = useRealtimeTable<any>({ table: "broadcast_notifications", orderBy: { column: "created_at" }, limit: 10 });

  // Settings (stored in platform_settings under key 'notification_prefs')
  const [prefs, setPrefs] = useState<any>({
    user: { newFollower: true, newMessage: true, eventReminder: true, applicationStatus: true, weeklySummary: false },
    startup: { newFollowers: true, newApplicants: true, projectApplications: true, eventRegistrations: true },
    creator: { newFollowers: true, premiumPurchases: true, engagementMilestones: false },
    system: { flaggedContent: true, failedPayments: true, suspiciousActivity: true, serverIssues: true },
  });
  const [savingPrefs, setSavingPrefs] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;
    (async () => {
      const { data } = await supabase.from("platform_settings").select("value").eq("key", "notification_prefs").maybeSingle();
      if (data?.value) setPrefs((data.value as any));
    })();
  }, [isAdmin]);

  const savePrefs = async (next: any) => {
    setPrefs(next);
    setSavingPrefs(true);
    const { data: u } = await supabase.auth.getUser();
    await supabase.from("platform_settings").upsert({ key: "notification_prefs", value: next, updated_by: u.user?.id }, { onConflict: "key" });
    setSavingPrefs(false);
  };

  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [targetAudience, setTargetAudience] = useState("all_users");
  const [sending, setSending] = useState(false);

  const handleSendBroadcast = async () => {
    if (!broadcastTitle.trim() || !broadcastMessage.trim()) {
      toast.error("Please fill in title and message");
      return;
    }
    setSending(true);
    const { data, error } = await supabase.rpc("admin_send_broadcast", {
      _title: broadcastTitle, _message: broadcastMessage, _audience: targetAudience,
    });
    setSending(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`Broadcast delivered to ${data ?? 0} users`);
    setBroadcastTitle(""); setBroadcastMessage("");
  };

  const metrics = [
    { label: "Total Notifications Sent", value: totalNotifications.toLocaleString(), icon: Bell, color: "from-[#B6C6F5] to-[#93A8F0]" },
    { label: "Broadcasts Sent", value: broadcasts.length.toString(), icon: Mail, color: "from-[#F5B6E5] to-[#E893D0]" },
    { label: "High-Risk Security", value: securityHigh.toString(), icon: AlertTriangle, color: "from-[#F5E5B6] to-[#E8D093]" },
    { label: "Pending Reports", value: pendingFlags.toString(), icon: Clock, color: "from-[#B6F5C6] to-[#93E8A8]" },
  ];

  if (checking || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center bg-muted/30"><div className="animate-pulse text-muted-foreground">Loading…</div></div>;
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
      <AdminDashboardSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopBar />
        <main className="flex-1 p-4 md:p-6 space-y-6 overflow-y-auto">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Notifications Control</h1>
            <p className="text-sm text-muted-foreground mt-1">Configure platform alerts and broadcast announcements.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {metrics.map((m) => (
              <div key={m.label} className={`${glassCard} p-5`}>
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${m.color} flex items-center justify-center shadow-md`}>
                    <m.icon className="w-5 h-5 text-white" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-foreground">{m.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{m.label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className={`${glassCard} p-6`}>
              <div className="flex items-center gap-2 mb-4"><Users className="w-5 h-5 text-[#B6C6F5]" />
                <h2 className="text-lg font-semibold text-foreground">User Notifications</h2>
                {savingPrefs && <Loader2 className="w-3 h-3 ml-auto animate-spin text-muted-foreground" />}
              </div>
              <ToggleSetting label="New follower notifications" tooltip="Notify users when someone follows them" checked={prefs.user.newFollower} onChange={(v) => savePrefs({ ...prefs, user: { ...prefs.user, newFollower: v } })} />
              <ToggleSetting label="New message alerts" tooltip="Alert users about new messages" checked={prefs.user.newMessage} onChange={(v) => savePrefs({ ...prefs, user: { ...prefs.user, newMessage: v } })} />
              <ToggleSetting label="Event reminders" tooltip="Remind users about upcoming events" checked={prefs.user.eventReminder} onChange={(v) => savePrefs({ ...prefs, user: { ...prefs.user, eventReminder: v } })} />
              <ToggleSetting label="Application status notifications" tooltip="Notify about application updates" checked={prefs.user.applicationStatus} onChange={(v) => savePrefs({ ...prefs, user: { ...prefs.user, applicationStatus: v } })} />
              <ToggleSetting label="Weekly activity summary emails" tooltip="Send weekly digest email to users" checked={prefs.user.weeklySummary} onChange={(v) => savePrefs({ ...prefs, user: { ...prefs.user, weeklySummary: v } })} />
            </div>

            <div className={`${glassCard} p-6`}>
              <div className="flex items-center gap-2 mb-4"><Building2 className="w-5 h-5 text-[#F5B6E5]" />
                <h2 className="text-lg font-semibold text-foreground">Startup Notifications</h2></div>
              <ToggleSetting label="Notify on new followers" tooltip="Alert startups when they gain followers" checked={prefs.startup.newFollowers} onChange={(v) => savePrefs({ ...prefs, startup: { ...prefs.startup, newFollowers: v } })} />
              <ToggleSetting label="Notify on new applicants" tooltip="Alert about new job applicants" checked={prefs.startup.newApplicants} onChange={(v) => savePrefs({ ...prefs, startup: { ...prefs.startup, newApplicants: v } })} />
              <ToggleSetting label="Notify on project applications" tooltip="Alert about project collaboration requests" checked={prefs.startup.projectApplications} onChange={(v) => savePrefs({ ...prefs, startup: { ...prefs.startup, projectApplications: v } })} />
              <ToggleSetting label="Notify on event registrations" tooltip="Alert when users register for events" checked={prefs.startup.eventRegistrations} onChange={(v) => savePrefs({ ...prefs, startup: { ...prefs.startup, eventRegistrations: v } })} />
            </div>

            <div className={`${glassCard} p-6`}>
              <div className="flex items-center gap-2 mb-4"><Palette className="w-5 h-5 text-[#F5E5B6]" />
                <h2 className="text-lg font-semibold text-foreground">Creator Notifications</h2></div>
              <ToggleSetting label="Notify on new followers" tooltip="Alert creators about new followers" checked={prefs.creator.newFollowers} onChange={(v) => savePrefs({ ...prefs, creator: { ...prefs.creator, newFollowers: v } })} />
              <ToggleSetting label="Notify on premium purchases" tooltip="Alert when premium content is purchased" checked={prefs.creator.premiumPurchases} onChange={(v) => savePrefs({ ...prefs, creator: { ...prefs.creator, premiumPurchases: v } })} />
              <ToggleSetting label="Notify on engagement milestones" tooltip="Alert at content engagement milestones" checked={prefs.creator.engagementMilestones} onChange={(v) => savePrefs({ ...prefs, creator: { ...prefs.creator, engagementMilestones: v } })} />
            </div>

            <div className={`${glassCard} p-6`}>
              <div className="flex items-center gap-2 mb-4"><ShieldCheck className="w-5 h-5 text-[#B6F5C6]" />
                <h2 className="text-lg font-semibold text-foreground">System Notifications</h2></div>
              <ToggleSetting label="Flagged content alerts" tooltip="Notify admin when content is flagged" checked={prefs.system.flaggedContent} onChange={(v) => savePrefs({ ...prefs, system: { ...prefs.system, flaggedContent: v } })} />
              <ToggleSetting label="Failed payment alerts" tooltip="Notify admin on payment failures" checked={prefs.system.failedPayments} onChange={(v) => savePrefs({ ...prefs, system: { ...prefs.system, failedPayments: v } })} />
              <ToggleSetting label="Suspicious activity alerts" tooltip="Alert on unusual platform activity" checked={prefs.system.suspiciousActivity} onChange={(v) => savePrefs({ ...prefs, system: { ...prefs.system, suspiciousActivity: v } })} />
              <ToggleSetting label="Server issue alerts" tooltip="Notify admin about server problems" checked={prefs.system.serverIssues} onChange={(v) => savePrefs({ ...prefs, system: { ...prefs.system, serverIssues: v } })} />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className={`${glassCard} p-6 lg:col-span-2`}>
              <div className="flex items-center gap-2 mb-4"><Send className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">Broadcast Notification</h2></div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-1 block">Title</label>
                  <Input placeholder="Enter notification title" value={broadcastTitle} onChange={(e) => setBroadcastTitle(e.target.value)} className="rounded-xl bg-white/70" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1 block">Message</label>
                  <Textarea placeholder="Enter announcement message" value={broadcastMessage} onChange={(e) => setBroadcastMessage(e.target.value)} className="rounded-xl bg-white/70 min-h-[100px]" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1 block">Target Audience</label>
                  <Select value={targetAudience} onValueChange={setTargetAudience}>
                    <SelectTrigger className="rounded-xl bg-white/70"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all_users">All Users</SelectItem>
                      <SelectItem value="creators">Creators</SelectItem>
                      <SelectItem value="startups">Startups</SelectItem>
                      <SelectItem value="free_users">Free Users</SelectItem>
                      <SelectItem value="premium_users">Premium Users</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button disabled={sending} onClick={handleSendBroadcast} className="rounded-xl bg-gradient-to-r from-[#B6C6F5] to-[#F5B6E5] text-foreground font-semibold hover:shadow-lg transition-all">
                  {sending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />} Send Notification
                </Button>
              </div>

              {broadcasts.length > 0 && (
                <div className="mt-6 pt-4 border-t border-border/30">
                  <h3 className="text-sm font-semibold text-foreground mb-3">Recent Broadcasts</h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {broadcasts.map((b) => (
                      <div key={b.id} className="rounded-xl bg-white/60 border border-white/40 p-3">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold">{b.title}</p>
                          <span className="text-[10px] text-muted-foreground">{new Date(b.created_at).toLocaleString()}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{b.message}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#B6C6F5]/30 text-foreground font-medium">{b.audience}</span>
                          <span className="text-[10px] text-muted-foreground">→ {b.recipient_count} recipients</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className={`${glassCard} p-6`}>
              <h3 className="text-sm font-semibold text-foreground mb-4">Notification Preview</h3>
              <div className="rounded-2xl bg-white/80 border border-white/50 p-4 shadow-sm space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#B6C6F5] to-[#F5B6E5] flex items-center justify-center">
                    <Bell className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{broadcastTitle || "Notification Title"}</p>
                    <p className="text-[10px] text-muted-foreground">Just now</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{broadcastMessage || "Your notification message will appear here..."}</p>
                <div className="flex items-center gap-1 pt-1">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#B6C6F5]/30 text-foreground font-medium">
                    {targetAudience.replace(/_/g, " ")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminNotifications;
