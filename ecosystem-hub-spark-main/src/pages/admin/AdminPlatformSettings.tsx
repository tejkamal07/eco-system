import { useState, useEffect } from "react";
import { Settings, Globe, ToggleLeft, Lock, FileText, Server, Mail, Wrench, Database, Save, Info, Loader2 } from "lucide-react";
import AdminDashboardSidebar from "@/components/dashboard/AdminDashboardSidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { supabase } from "@/integrations/supabase/client";
import { useAdminGuard } from "@/hooks/useAdminGuard";

const glassCard = "rounded-[20px] bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg";

const SETTING_KEYS = [
  "identity", "features", "limits", "approvals", "content_rules",
  "system", "email", "maintenance", "backup",
] as const;

type SettingsState = Record<string, any>;

const AdminPlatformSettings = () => {
  const { isAdmin, checking: guardLoading } = useAdminGuard();
  const [settings, setSettings] = useState<SettingsState>({
    identity: { platform_name: "StartupSphere", support_email: "", contact_phone: "", company_address: "" },
    features: { creator: true, startup: true, premium: true, messaging: true, events: true, projects: true, hiring: true, analytics: true },
    limits: { max_projects: "10", max_events: "15", max_jobs: "20", max_articles: "50" },
    approvals: { startups: false, creators: false, posts: false },
    content_rules: { guidelines: "", restricted_keywords: "" },
    system: { language: "en", timezone: "UTC", currency: "USD" },
    email: { smtp_host: "", smtp_port: "587", sender_email: "", enabled: true },
    maintenance: { enabled: false },
    backup: { frequency: "daily" },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;
    (async () => {
      const { data } = await supabase.from("platform_settings").select("key, value").in("key", SETTING_KEYS as any);
      if (data) {
        const next: SettingsState = { ...settings };
        for (const row of data) {
          next[row.key] = { ...(next[row.key] || {}), ...((row.value as any) || {}) };
        }
        setSettings(next);
      }
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  const updateSection = (section: string, patch: Record<string, any>) => {
    setSettings(prev => ({ ...prev, [section]: { ...prev[section], ...patch } }));
  };

  const handleSave = async () => {
    setSaving(true);
    const { data: userData } = await supabase.auth.getUser();
    const updatedBy = userData.user?.id;
    const rows = SETTING_KEYS.map(k => ({ key: k, value: settings[k], updated_by: updatedBy }));
    const { error } = await supabase.from("platform_settings").upsert(rows, { onConflict: "key" });
    setSaving(false);
    if (error) toast.error(error.message);
    else toast.success("Settings saved");
  };

  const FeatureToggle = ({ label, tip, checked, onChange }: { label: string; tip: string; checked: boolean; onChange: (v: boolean) => void }) => (
    <div className="flex items-center justify-between py-2.5 border-b border-border/20 last:border-0">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <Tooltip><TooltipTrigger><Info className="w-3.5 h-3.5 text-muted-foreground" /></TooltipTrigger>
          <TooltipContent><p className="text-xs max-w-[200px]">{tip}</p></TooltipContent>
        </Tooltip>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );

  if (guardLoading || !isAdmin || loading) {
    return <div className="min-h-screen flex items-center justify-center bg-muted/30"><div className="animate-pulse text-muted-foreground">Loading…</div></div>;
  }

  const id = settings.identity;
  const f = settings.features;
  const lim = settings.limits;
  const ap = settings.approvals;
  const cr = settings.content_rules;
  const sys = settings.system;
  const em = settings.email;
  const mt = settings.maintenance;
  const bk = settings.backup;

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
      <AdminDashboardSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopBar />
        <main className="flex-1 p-4 md:p-6 space-y-6 overflow-y-auto">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Platform Settings</h1>
            <p className="text-sm text-muted-foreground mt-1">Configure global system behaviour and platform features.</p>
          </div>

          <div className={`${glassCard} p-6`}>
            <div className="flex items-center gap-2 mb-5"><Globe className="w-5 h-5 text-[#B6C6F5]" />
              <h2 className="text-lg font-semibold text-foreground">Platform Identity</h2></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="text-sm font-medium mb-1 block">Platform Name</label><Input value={id.platform_name || ""} onChange={e => updateSection("identity", { platform_name: e.target.value })} className="rounded-xl bg-white/70" /></div>
              <div><label className="text-sm font-medium mb-1 block">Support Email</label><Input value={id.support_email || ""} onChange={e => updateSection("identity", { support_email: e.target.value })} className="rounded-xl bg-white/70" /></div>
              <div><label className="text-sm font-medium mb-1 block">Contact Phone (optional)</label><Input value={id.contact_phone || ""} onChange={e => updateSection("identity", { contact_phone: e.target.value })} placeholder="+1 (555) 000-0000" className="rounded-xl bg-white/70" /></div>
              <div><label className="text-sm font-medium mb-1 block">Company Address</label><Textarea value={id.company_address || ""} onChange={e => updateSection("identity", { company_address: e.target.value })} placeholder="Enter company address" className="rounded-xl bg-white/70 min-h-[80px]" /></div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className={`${glassCard} p-6`}>
              <div className="flex items-center gap-2 mb-4"><ToggleLeft className="w-5 h-5 text-[#F5B6E5]" />
                <h2 className="text-lg font-semibold text-foreground">Feature Toggles</h2></div>
              <FeatureToggle label="Creator Module" tip="Enable/disable creator features" checked={!!f.creator} onChange={v => updateSection("features", { creator: v })} />
              <FeatureToggle label="Startup Module" tip="Enable/disable startup features" checked={!!f.startup} onChange={v => updateSection("features", { startup: v })} />
              <FeatureToggle label="Premium Subscriptions" tip="Enable/disable premium plan purchases" checked={!!f.premium} onChange={v => updateSection("features", { premium: v })} />
              <FeatureToggle label="Messaging System" tip="Enable/disable direct messaging" checked={!!f.messaging} onChange={v => updateSection("features", { messaging: v })} />
              <FeatureToggle label="Events Feature" tip="Enable/disable events module" checked={!!f.events} onChange={v => updateSection("features", { events: v })} />
              <FeatureToggle label="Projects Feature" tip="Enable/disable projects module" checked={!!f.projects} onChange={v => updateSection("features", { projects: v })} />
              <FeatureToggle label="Hiring Feature" tip="Enable/disable job postings" checked={!!f.hiring} onChange={v => updateSection("features", { hiring: v })} />
              <FeatureToggle label="Analytics Dashboard" tip="Enable/disable analytics" checked={!!f.analytics} onChange={v => updateSection("features", { analytics: v })} />
            </div>

            <div className={`${glassCard} p-6`}>
              <div className="flex items-center gap-2 mb-4"><Lock className="w-5 h-5 text-[#F5E5B6]" />
                <h2 className="text-lg font-semibold text-foreground">Access Control Rules</h2></div>
              <div className="space-y-3 mb-4">
                <div><label className="text-xs font-medium mb-1 block">Max Projects per Startup</label><Input type="number" value={lim.max_projects || ""} onChange={e => updateSection("limits", { max_projects: e.target.value })} className="rounded-xl bg-white/70" /></div>
                <div><label className="text-xs font-medium mb-1 block">Max Events per Startup</label><Input type="number" value={lim.max_events || ""} onChange={e => updateSection("limits", { max_events: e.target.value })} className="rounded-xl bg-white/70" /></div>
                <div><label className="text-xs font-medium mb-1 block">Max Job Posts per Startup</label><Input type="number" value={lim.max_jobs || ""} onChange={e => updateSection("limits", { max_jobs: e.target.value })} className="rounded-xl bg-white/70" /></div>
                <div><label className="text-xs font-medium mb-1 block">Max Articles per Creator</label><Input type="number" value={lim.max_articles || ""} onChange={e => updateSection("limits", { max_articles: e.target.value })} className="rounded-xl bg-white/70" /></div>
              </div>
              <div className="border-t border-border/20 pt-3 space-y-2">
                <FeatureToggle label="Require approval for startups" tip="New startups need admin approval" checked={!!ap.startups} onChange={v => updateSection("approvals", { startups: v })} />
                <FeatureToggle label="Require approval for creators" tip="New creators need admin approval" checked={!!ap.creators} onChange={v => updateSection("approvals", { creators: v })} />
                <FeatureToggle label="Require moderation for posts" tip="Posts need admin review before publishing" checked={!!ap.posts} onChange={v => updateSection("approvals", { posts: v })} />
              </div>
            </div>
          </div>

          <div className={`${glassCard} p-6`}>
            <div className="flex items-center gap-2 mb-4"><FileText className="w-5 h-5 text-[#B6F5C6]" />
              <h2 className="text-lg font-semibold text-foreground">Content Rules</h2></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="text-sm font-medium mb-1 block">Allowed Content Guidelines</label><Textarea value={cr.guidelines || ""} onChange={e => updateSection("content_rules", { guidelines: e.target.value })} placeholder="Define content quality standards" className="rounded-xl bg-white/70 min-h-[100px]" /></div>
              <div><label className="text-sm font-medium mb-1 block">Restricted Content Keywords</label><Textarea value={cr.restricted_keywords || ""} onChange={e => updateSection("content_rules", { restricted_keywords: e.target.value })} placeholder="Enter blocked keywords separated by comma" className="rounded-xl bg-white/70 min-h-[100px]" /></div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className={`${glassCard} p-6`}>
              <div className="flex items-center gap-2 mb-4"><Server className="w-5 h-5 text-[#B6C6F5]" />
                <h2 className="text-lg font-semibold text-foreground">System Configuration</h2></div>
              <div className="space-y-3">
                <div><label className="text-xs font-medium mb-1 block">Default Language</label>
                  <Select value={sys.language || "en"} onValueChange={v => updateSection("system", { language: v })}><SelectTrigger className="rounded-xl bg-white/70"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="en">English</SelectItem><SelectItem value="hi">Hindi</SelectItem><SelectItem value="es">Spanish</SelectItem></SelectContent></Select></div>
                <div><label className="text-xs font-medium mb-1 block">Timezone</label>
                  <Select value={sys.timezone || "UTC"} onValueChange={v => updateSection("system", { timezone: v })}><SelectTrigger className="rounded-xl bg-white/70"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="UTC">UTC</SelectItem><SelectItem value="EST">EST</SelectItem><SelectItem value="PST">PST</SelectItem><SelectItem value="IST">IST</SelectItem></SelectContent></Select></div>
                <div><label className="text-xs font-medium mb-1 block">Currency</label>
                  <Select value={sys.currency || "USD"} onValueChange={v => updateSection("system", { currency: v })}><SelectTrigger className="rounded-xl bg-white/70"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="USD">USD</SelectItem><SelectItem value="INR">INR</SelectItem><SelectItem value="EUR">EUR</SelectItem></SelectContent></Select></div>
              </div>
            </div>

            <div className={`${glassCard} p-6`}>
              <div className="flex items-center gap-2 mb-4"><Mail className="w-5 h-5 text-[#F5B6E5]" />
                <h2 className="text-lg font-semibold text-foreground">Email Settings</h2></div>
              <div className="space-y-3">
                <div><label className="text-xs font-medium mb-1 block">SMTP Host</label><Input value={em.smtp_host || ""} onChange={e => updateSection("email", { smtp_host: e.target.value })} placeholder="smtp.example.com" className="rounded-xl bg-white/70" /></div>
                <div><label className="text-xs font-medium mb-1 block">SMTP Port</label><Input value={em.smtp_port || ""} onChange={e => updateSection("email", { smtp_port: e.target.value })} className="rounded-xl bg-white/70" /></div>
                <div><label className="text-xs font-medium mb-1 block">Sender Email</label><Input value={em.sender_email || ""} onChange={e => updateSection("email", { sender_email: e.target.value })} placeholder="noreply@startupsphere.com" className="rounded-xl bg-white/70" /></div>
                <FeatureToggle label="Enable Email Notifications" tip="Toggle all outgoing email notifications" checked={!!em.enabled} onChange={v => updateSection("email", { enabled: v })} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className={`${glassCard} p-6`}>
              <div className="flex items-center gap-2 mb-4"><Wrench className="w-5 h-5 text-[#F5E5B6]" />
                <h2 className="text-lg font-semibold text-foreground">Maintenance Controls</h2></div>
              <FeatureToggle label="Maintenance Mode" tip="Platform will be temporarily unavailable to users" checked={!!mt.enabled} onChange={v => updateSection("maintenance", { enabled: v })} />
              {mt.enabled && (
                <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3">
                  <p className="text-xs text-amber-700 font-medium">⚠️ Platform will be temporarily unavailable to users.</p>
                </div>
              )}
            </div>

            <div className={`${glassCard} p-6`}>
              <div className="flex items-center gap-2 mb-4"><Database className="w-5 h-5 text-[#B6F5C6]" />
                <h2 className="text-lg font-semibold text-foreground">Backup & Data Controls</h2></div>
              <div className="space-y-3">
                <div><label className="text-xs font-medium mb-1 block">Auto Backup Frequency</label>
                  <Select value={bk.frequency || "daily"} onValueChange={v => updateSection("backup", { frequency: v })}><SelectTrigger className="rounded-xl bg-white/70"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="daily">Daily</SelectItem><SelectItem value="weekly">Weekly</SelectItem><SelectItem value="monthly">Monthly</SelectItem></SelectContent></Select></div>
                <Button variant="outline" className="rounded-xl w-full" onClick={async () => {
                  const { data: u } = await supabase.auth.getUser();
                  await supabase.from("audit_logs").insert({ actor_user_id: u.user?.id, action: "manual_backup", target_type: "platform" });
                  toast.success("Manual backup logged");
                }}>
                  <Database className="w-4 h-4 mr-2" /> Trigger Manual Backup
                </Button>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving} className="rounded-xl bg-gradient-to-r from-[#B6C6F5] via-[#F5B6E5] to-[#B6F5C6] text-foreground font-semibold px-8 hover:shadow-lg transition-all">
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />} Save Settings
            </Button>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminPlatformSettings;
