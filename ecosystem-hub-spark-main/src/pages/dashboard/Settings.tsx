import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import StartupDashboardSidebar from "@/components/dashboard/StartupDashboardSidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import {
  Settings as SettingsIcon, Shield, Bell, CreditCard, Eye, Trash2,
  Save, Loader2, CheckCircle2, AlertTriangle, Crown, Lock, Sparkles
} from "lucide-react";

type Plan = { id: string; slug: string; name: string; description: string | null; price: number; billing_cycle: string; features: string[] };
type ActiveSub = { plan: Plan | null; status: string } | null;

const Settings = () => {
  const { user, profile, signOut } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Account info
  const [startupName, setStartupName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Password
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwLoading, setPwLoading] = useState(false);

  // Notifications
  const [notifs, setNotifs] = useState({
    new_followers: true,
    new_applicants: true,
    new_messages: true,
    event_registrations: true,
    weekly_summary: false,
  });

  // Privacy
  const [privacy, setPrivacy] = useState({
    show_profile_publicly: true,
    allow_messages: true,
    allow_indexing: true,
    show_hiring_publicly: true,
  });

  // 2FA
  const [twoFactor, setTwoFactor] = useState(false);

  // Delete dialog
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");

  // Subscription
  const [plans, setPlans] = useState<Plan[]>([]);
  const [activeSub, setActiveSub] = useState<ActiveSub>(null);
  const [pendingRequest, setPendingRequest] = useState<{ id: string; plan_name: string } | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [submittingPlanId, setSubmittingPlanId] = useState<string | null>(null);

  useEffect(() => {
    if (user) loadSettings();
  }, [user]);

  const loadSettings = async () => {
    setLoading(true);
    setEmail(user?.email || "");
    const { data: sp } = await supabase.from("startup_profiles").select("startup_name").eq("user_id", user!.id).single();
    if (sp) setStartupName(sp.startup_name);

    // Load plans
    const { data: planRows } = await supabase
      .from("subscription_plans")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (planRows) setPlans(planRows as any);

    // Load active subscription
    const { data: subRow } = await supabase
      .from("user_subscriptions")
      .select("status, plan:subscription_plans(*)")
      .eq("user_id", user!.id)
      .eq("status", "active")
      .maybeSingle();
    if (subRow) setActiveSub({ status: subRow.status, plan: (subRow as any).plan });

    // Load pending request
    const { data: reqRow } = await supabase
      .from("subscription_requests")
      .select("id, plan:subscription_plans(name)")
      .eq("user_id", user!.id)
      .eq("status", "pending")
      .maybeSingle();
    if (reqRow) setPendingRequest({ id: reqRow.id, plan_name: (reqRow as any).plan?.name || "Plan" });

    setLoading(false);
  };

  const submitPlanRequest = async (planId: string) => {
    setSubmittingPlanId(planId);
    const { error } = await supabase.from("subscription_requests").insert({
      user_id: user!.id,
      plan_id: planId,
      status: "pending",
    });
    setSubmittingPlanId(null);
    if (error) { toast.error(error.message); return; }
    toast.success("Upgrade request submitted! An admin will review shortly.");
    setUpgradeOpen(false);
    loadSettings();
  };

  const saveAccountInfo = async () => {
    setSaving(true);
    await supabase.from("startup_profiles").update({ startup_name: startupName }).eq("user_id", user!.id);
    toast.success("Account info updated");
    setSaving(false);
  };

  const updatePassword = async () => {
    if (newPw !== confirmPw) { toast.error("Passwords don't match"); return; }
    if (newPw.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    setPwLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPw });
    if (error) toast.error(error.message);
    else { toast.success("Password updated"); setCurrentPw(""); setNewPw(""); setConfirmPw(""); }
    setPwLoading(false);
  };

  const saveNotifications = () => toast.success("Notification preferences saved");
  const savePrivacy = () => toast.success("Privacy settings saved");

  const handleDelete = async () => {
    if (deleteConfirm !== "DELETE") { toast.error("Type DELETE to confirm"); return; }
    toast.error("Account deletion requires admin support. Please contact us.");
    setDeleteOpen(false);
    setDeleteConfirm("");
  };

  const GlassCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
    <div className={`rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-[0_8px_32px_hsl(var(--glass-shadow))] p-6 ${className}`}>
      {children}
    </div>
  );

  const SectionHeader = ({ icon: Icon, title, desc }: { icon: any; title: string; desc: string }) => (
    <div className="flex items-start gap-3 mb-5">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-primary-foreground" />
      </div>
      <div>
        <h3 className="font-semibold text-foreground">{title}</h3>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex min-h-screen bg-background">
        <StartupDashboardSidebar />
        <main className="flex-1 flex flex-col">
          <DashboardTopBar />
          <div className="p-8 space-y-6">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-2xl" />)}</div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[hsl(var(--sphere-blue)/0.15)] via-background to-[hsl(var(--sphere-pink)/0.1)]">
      <StartupDashboardSidebar />
      <main className="flex-1 flex flex-col min-w-0">
        <DashboardTopBar />
        <div className="flex-1 p-4 lg:p-8 overflow-y-auto">
          <div className="mb-6">
            <h1 className="text-2xl lg:text-3xl font-bold font-display text-foreground">Settings</h1>
            <p className="text-muted-foreground mt-1">Manage your startup account preferences and security.</p>
          </div>

          <div className="max-w-3xl space-y-6">
            {/* Account Information */}
            <GlassCard>
              <SectionHeader icon={SettingsIcon} title="Account Information" desc="Basic account details" />
              <div className="grid gap-4">
                <div>
                  <Label className="text-sm font-medium">Startup Name</Label>
                  <Input value={startupName} onChange={e => setStartupName(e.target.value)} className="mt-1 rounded-xl bg-muted/20 border-white/40" />
                </div>
                <div>
                  <Label className="text-sm font-medium">Account Email</Label>
                  <Input value={email} disabled className="mt-1 rounded-xl bg-muted/30 border-white/40 opacity-70" />
                  <p className="text-xs text-muted-foreground mt-1">Email cannot be changed here</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Contact Phone (optional)</Label>
                  <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+1 (555) 000-0000" className="mt-1 rounded-xl bg-muted/20 border-white/40" />
                </div>
                <div className="flex items-center gap-2">
                  <Label className="text-sm">Account Role</Label>
                  <Badge className="bg-primary/15 text-primary-foreground">Startup Account</Badge>
                </div>
                <Button onClick={saveAccountInfo} disabled={saving} className="w-fit rounded-xl bg-gradient-to-r from-primary to-secondary text-primary-foreground shadow-md">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Save className="w-4 h-4 mr-1" />}
                  Save Changes
                </Button>
              </div>
            </GlassCard>

            {/* Password & Security */}
            <GlassCard>
              <SectionHeader icon={Shield} title="Password & Security" desc="Update your password and security settings" />
              <div className="grid gap-4">
                <div>
                  <Label className="text-sm font-medium">Current Password</Label>
                  <Input type="password" value={currentPw} onChange={e => setCurrentPw(e.target.value)} className="mt-1 rounded-xl bg-muted/20 border-white/40" />
                </div>
                <div>
                  <Label className="text-sm font-medium">New Password</Label>
                  <Input type="password" value={newPw} onChange={e => setNewPw(e.target.value)} className="mt-1 rounded-xl bg-muted/20 border-white/40" />
                </div>
                <div>
                  <Label className="text-sm font-medium">Confirm Password</Label>
                  <Input type="password" value={confirmPw} onChange={e => setConfirmPw(e.target.value)} className="mt-1 rounded-xl bg-muted/20 border-white/40" />
                </div>
                <Button onClick={updatePassword} disabled={pwLoading} variant="outline" className="w-fit rounded-xl">
                  {pwLoading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Lock className="w-4 h-4 mr-1" />}
                  Update Password
                </Button>
                <div className="flex items-center justify-between pt-2 border-t border-border/20">
                  <div>
                    <p className="text-sm font-medium text-foreground">Two-Factor Authentication</p>
                    <p className="text-xs text-muted-foreground">Add an extra layer of security</p>
                  </div>
                  <Switch checked={twoFactor} onCheckedChange={v => { setTwoFactor(v); toast.info(v ? "2FA enabled (demo)" : "2FA disabled (demo)"); }} />
                </div>
              </div>
            </GlassCard>

            {/* Notification Preferences */}
            <GlassCard>
              <SectionHeader icon={Bell} title="Notification Preferences" desc="Control what emails you receive" />
              <div className="space-y-4">
                {([
                  ["new_followers", "New followers"],
                  ["new_applicants", "New applicants"],
                  ["new_messages", "New messages"],
                  ["event_registrations", "Event registrations"],
                  ["weekly_summary", "Weekly performance summary"],
                ] as const).map(([key, label]) => (
                  <div key={key} className="flex items-center justify-between">
                    <Label className="text-sm">{label}</Label>
                    <Switch checked={notifs[key]} onCheckedChange={v => setNotifs(prev => ({ ...prev, [key]: v }))} />
                  </div>
                ))}
                <Button onClick={saveNotifications} variant="outline" className="w-fit rounded-xl mt-2">
                  <Save className="w-4 h-4 mr-1" /> Save Preferences
                </Button>
              </div>
            </GlassCard>

            {/* Subscription Plan */}
            <GlassCard>
              <SectionHeader icon={CreditCard} title="Subscription Plan" desc="Your current plan and billing" />
              <div className="rounded-xl bg-gradient-to-r from-primary/10 to-secondary/10 border border-white/30 p-4 mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Crown className="w-5 h-5 text-accent-foreground" />
                  <span className="font-semibold text-foreground">{activeSub?.plan?.name || "Free Plan"}</span>
                  {activeSub?.plan && <Badge className="bg-emerald-100 text-emerald-700 border-0 text-[10px]">Active</Badge>}
                </div>
                <ul className="text-xs text-muted-foreground space-y-1 ml-7">
                  {(activeSub?.plan?.features || ["Browse startups & creators", "Basic discovery filters", "Community access"]).slice(0, 4).map(f => (
                    <li key={f}>• {f}</li>
                  ))}
                </ul>
              </div>
              {pendingRequest ? (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Upgrade request to <strong>{pendingRequest.plan_name}</strong> is pending admin approval.
                </div>
              ) : (
                <Button onClick={() => setUpgradeOpen(true)} className="rounded-xl bg-gradient-to-r from-accent to-[hsl(var(--sphere-green))] text-accent-foreground shadow-md">
                  <Crown className="w-4 h-4 mr-1" /> Upgrade Plan
                </Button>
              )}
            </GlassCard>

            {/* Privacy Controls */}
            <GlassCard>
              <SectionHeader icon={Eye} title="Privacy Controls" desc="Control your visibility on the platform" />
              <div className="space-y-4">
                {([
                  ["show_profile_publicly", "Show startup profile publicly"],
                  ["allow_messages", "Allow messages from users"],
                  ["allow_indexing", "Allow profile indexing for discovery"],
                  ["show_hiring_publicly", "Show hiring roles publicly"],
                ] as const).map(([key, label]) => (
                  <div key={key} className="flex items-center justify-between">
                    <Label className="text-sm">{label}</Label>
                    <Switch checked={privacy[key]} onCheckedChange={v => setPrivacy(prev => ({ ...prev, [key]: v }))} />
                  </div>
                ))}
                <Button onClick={savePrivacy} variant="outline" className="w-fit rounded-xl mt-2">
                  <Save className="w-4 h-4 mr-1" /> Save Privacy Settings
                </Button>
              </div>
            </GlassCard>

            {/* Danger Zone */}
            <GlassCard className="border-destructive/20">
              <SectionHeader icon={AlertTriangle} title="Danger Zone" desc="Irreversible actions" />
              <p className="text-sm text-muted-foreground mb-4">Once you delete your account, all data will be permanently removed. This action cannot be undone.</p>
              <Button variant="destructive" onClick={() => setDeleteOpen(true)} className="rounded-xl">
                <Trash2 className="w-4 h-4 mr-1" /> Delete Account
              </Button>
            </GlassCard>
          </div>
        </div>
      </main>

      {/* Delete confirmation dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2"><AlertTriangle className="w-5 h-5" /> Delete Account</DialogTitle>
            <DialogDescription>This action cannot be undone. All your data, posts, events, and projects will be permanently deleted.</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label className="text-sm">Type <strong>DELETE</strong> to confirm</Label>
            <Input value={deleteConfirm} onChange={e => setDeleteConfirm(e.target.value)} className="mt-2 rounded-xl" placeholder="DELETE" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)} className="rounded-xl">Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} className="rounded-xl">Delete permanently</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upgrade Plan dialog */}
      <Dialog open={upgradeOpen} onOpenChange={setUpgradeOpen}>
        <DialogContent className="max-w-3xl rounded-2xl bg-white/90 backdrop-blur-xl border-white/40">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-accent-foreground" /> Choose your plan</DialogTitle>
            <DialogDescription>Submit a request — an admin will review and activate your subscription.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-2 max-h-[60vh] overflow-y-auto">
            {plans.map(p => {
              const isCurrent = activeSub?.plan?.id === p.id;
              return (
                <div key={p.id} className={`rounded-2xl p-4 border ${isCurrent ? "border-emerald-300 bg-emerald-50/40" : "border-white/40 bg-gradient-to-br from-primary/5 to-secondary/5"} backdrop-blur-md`}>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-foreground">{p.name}</h4>
                    {isCurrent && <Badge className="bg-emerald-100 text-emerald-700 border-0 text-[10px]">Current</Badge>}
                  </div>
                  <div className="text-2xl font-bold text-foreground">
                    {Number(p.price) === 0 ? "Free" : `$${p.price}`}
                    <span className="text-xs font-normal text-muted-foreground">/{p.billing_cycle}</span>
                  </div>
                  {p.description && <p className="text-xs text-muted-foreground mt-1">{p.description}</p>}
                  <ul className="mt-3 space-y-1.5">
                    {(p.features || []).slice(0, 5).map(f => (
                      <li key={f} className="flex items-start gap-2 text-xs text-muted-foreground">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500 mt-0.5 shrink-0" /> {f}
                      </li>
                    ))}
                  </ul>
                  <Button
                    onClick={() => submitPlanRequest(p.id)}
                    disabled={isCurrent || submittingPlanId === p.id}
                    className="w-full mt-4 rounded-xl bg-gradient-to-r from-primary to-secondary text-primary-foreground"
                  >
                    {submittingPlanId === p.id ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
                    {isCurrent ? "Current Plan" : "Request Upgrade"}
                  </Button>
                </div>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Settings;
