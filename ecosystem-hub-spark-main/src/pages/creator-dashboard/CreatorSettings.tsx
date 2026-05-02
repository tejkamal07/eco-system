import { useState, useEffect } from "react";
import CreatorDashboardSidebar from "@/components/dashboard/CreatorDashboardSidebar";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import {
  User, Lock, Bell, Crown, Shield, AlertTriangle, Save, CheckCircle2, Sparkles, Loader2
} from "lucide-react";

type Plan = { id: string; slug: string; name: string; description: string | null; price: number; billing_cycle: string; features: string[] };
type ActiveSub = { plan: Plan | null; status: string } | null;

const GlassCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-[20px] bg-white/40 backdrop-blur-xl border border-white/50 shadow-lg p-6 ${className}`}>{children}</div>
);

const SectionTitle = ({ icon: Icon, title }: { icon: any; title: string }) => (
  <div className="flex items-center gap-2 mb-4">
    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#B6C6F5] to-[#F5B6E5] flex items-center justify-center">
      <Icon className="w-4 h-4 text-white" />
    </div>
    <h3 className="font-semibold text-foreground">{title}</h3>
  </div>
);

const CreatorSettings = () => {
  const { user, profile, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingNotifs, setSavingNotifs] = useState(false);
  const [savingPrivacy, setSavingPrivacy] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [accountForm, setAccountForm] = useState({
    full_name: "",
    email: "",
    phone: "",
  });
  const [passwordForm, setPasswordForm] = useState({ current: "", newPass: "", confirm: "" });
  const [notifications, setNotifications] = useState({
    new_followers: true,
    new_messages: true,
    weekly_summary: false,
    application_updates: true,
    event_reminders: true,
  });
  const [privacy, setPrivacy] = useState({
    show_profile_publicly: true,
    allow_contact: false,
    show_activity_status: true,
    allow_recommendations: true,
  });
  const [settingsId, setSettingsId] = useState<string | null>(null);

  // Subscription
  const [plans, setPlans] = useState<Plan[]>([]);
  const [activeSub, setActiveSub] = useState<ActiveSub>(null);
  const [pendingRequest, setPendingRequest] = useState<{ id: string; plan_name: string } | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [submittingPlanId, setSubmittingPlanId] = useState<string | null>(null);

  useEffect(() => {
    if (user) loadAll();
  }, [user, profile]);

  const loadAll = async () => {
    setLoading(true);
    const { data: creatorProfile } = await supabase
      .from("creator_profiles")
      .select("full_name")
      .eq("user_id", user!.id)
      .maybeSingle();

    setAccountForm({
      full_name: (creatorProfile as any)?.full_name || profile?.full_name || user?.user_metadata?.full_name || "",
      email: user?.email || "",
      phone: "",
    });

    // Load user_settings
    const { data: settings } = await supabase
      .from("user_settings")
      .select("*")
      .eq("user_id", user!.id)
      .maybeSingle();

    if (settings) {
      setSettingsId(settings.id);
      if (settings.phone) setAccountForm(p => ({ ...p, phone: settings.phone || "" }));
      const np = settings.notification_preferences as any;
      if (np) setNotifications(prev => ({ ...prev, ...np }));
      const pr = settings.privacy_settings as any;
      if (pr) setPrivacy(prev => ({ ...prev, ...pr }));
    }

    // Load plans
    const { data: planRows } = await supabase
      .from("subscription_plans").select("*").eq("is_active", true).order("sort_order", { ascending: true });
    if (planRows) setPlans(planRows as any);

    // Active subscription
    const { data: subRow } = await supabase
      .from("user_subscriptions")
      .select("status, plan:subscription_plans(*)")
      .eq("user_id", user!.id).eq("status", "active").maybeSingle();
    if (subRow) setActiveSub({ status: subRow.status, plan: (subRow as any).plan });

    // Pending
    const { data: reqRow } = await supabase
      .from("subscription_requests")
      .select("id, plan:subscription_plans(name)")
      .eq("user_id", user!.id).eq("status", "pending").maybeSingle();
    if (reqRow) setPendingRequest({ id: reqRow.id, plan_name: (reqRow as any).plan?.name || "Plan" });

    setLoading(false);
  };

  const upsertSettings = async (patch: Partial<{ phone: string; notification_preferences: any; privacy_settings: any }>) => {
    const payload = {
        user_id: user!.id,
        phone: patch.phone ?? accountForm.phone ?? null,
        notification_preferences: patch.notification_preferences ?? notifications,
        privacy_settings: patch.privacy_settings ?? privacy,
      };
    const { data, error } = await supabase
      .from("user_settings")
      .upsert(payload as any, { onConflict: "user_id" })
      .select("id")
      .single();
    if (data) setSettingsId(data.id);
    return error;
  };

  const handleAccountSave = async () => {
    setSaving(true);
    const { error: pErr } = await supabase.from("profiles").upsert({
      user_id: user!.id,
      full_name: accountForm.full_name,
    } as any, { onConflict: "user_id" });
    const { data: creatorProfile } = await supabase
      .from("creator_profiles")
      .select("id")
      .eq("user_id", user!.id)
      .maybeSingle();
    const creatorPayload = { user_id: user!.id, full_name: accountForm.full_name || null };
    const { error: cErr } = creatorProfile
      ? await supabase.from("creator_profiles").update(creatorPayload as any).eq("user_id", user!.id)
      : await supabase.from("creator_profiles").insert(creatorPayload as any);
    const sErr = await upsertSettings({ phone: accountForm.phone });
    setSaving(false);
    if (pErr || cErr || sErr) toast.error(pErr?.message || cErr?.message || sErr?.message || "Failed to save");
    else {
      await refreshProfile();
      toast.success("Account info updated");
    }
  };

  const handlePasswordUpdate = async () => {
    if (passwordForm.newPass !== passwordForm.confirm) {
      toast.error("Passwords don't match");
      return;
    }
    if (passwordForm.newPass.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    setPwLoading(true);
    const { error } = await supabase.auth.updateUser({ password: passwordForm.newPass });
    setPwLoading(false);
    if (error) toast.error(error.message);
    else { toast.success("Password updated"); setPasswordForm({ current: "", newPass: "", confirm: "" }); }
  };

  const saveNotifications = async () => {
    setSavingNotifs(true);
    const err = await upsertSettings({ notification_preferences: notifications });
    setSavingNotifs(false);
    if (err) toast.error("Failed to save"); else toast.success("Notification preferences saved");
  };

  const savePrivacy = async () => {
    setSavingPrivacy(true);
    const err = await upsertSettings({ privacy_settings: privacy });
    setSavingPrivacy(false);
    if (err) toast.error("Failed to save"); else toast.success("Privacy settings saved");
  };

  const submitPlanRequest = async (planId: string) => {
    if (!user) return;
    if (pendingRequest) {
      toast.info("You already have an upgrade request pending.");
      return;
    }
    setSubmittingPlanId(planId);
    const { error } = await supabase.from("subscription_requests").insert({
      user_id: user!.id, plan_id: planId, status: "pending",
    });
    setSubmittingPlanId(null);
    if (error) { toast.error(error.message); return; }
    toast.success("Upgrade request submitted! An admin will review shortly.");
    setUpgradeOpen(false);
    loadAll();
  };

  const handleDeleteAccount = async () => {
    toast.error("Account deletion requires admin support. Please contact us.");
    setShowDeleteModal(false);
  };

  const currentPlanName = activeSub?.plan?.name || "Free Plan";

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-[#f0f4ff] via-[#fdf0fa] to-[#f0fdf4]">
      <CreatorDashboardSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto p-6 lg:p-8 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Settings</h1>
            <p className="text-muted-foreground text-sm">Manage account preferences and privacy.</p>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-44 rounded-[20px]" />)}
            </div>
          ) : (
            <>
              {/* Account Info */}
              <GlassCard>
                <SectionTitle icon={User} title="Account Information" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Full Name</Label>
                    <Input value={accountForm.full_name} onChange={e => setAccountForm(p => ({ ...p, full_name: e.target.value }))} className="rounded-xl bg-white/50 border-white/60" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Email</Label>
                    <Input value={accountForm.email} disabled className="rounded-xl bg-white/30 border-white/60" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Phone (optional)</Label>
                    <Input value={accountForm.phone} onChange={e => setAccountForm(p => ({ ...p, phone: e.target.value }))} placeholder="Phone number" className="rounded-xl bg-white/50 border-white/60" />
                  </div>
                  <div className="flex items-end">
                    <Badge variant="secondary" className="rounded-full px-3 py-1.5 text-xs">Creator Account</Badge>
                  </div>
                </div>
                <Button onClick={handleAccountSave} disabled={saving} className="mt-4 rounded-xl gap-2 bg-gradient-to-r from-[#B6C6F5] to-[#F5B6E5] text-white border-0 hover:opacity-90">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              </GlassCard>

              {/* Password */}
              <GlassCard>
                <SectionTitle icon={Lock} title="Password & Security" />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Current Password</Label>
                    <Input type="password" value={passwordForm.current} onChange={e => setPasswordForm(p => ({ ...p, current: e.target.value }))} className="rounded-xl bg-white/50 border-white/60" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">New Password</Label>
                    <Input type="password" value={passwordForm.newPass} onChange={e => setPasswordForm(p => ({ ...p, newPass: e.target.value }))} className="rounded-xl bg-white/50 border-white/60" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Confirm Password</Label>
                    <Input type="password" value={passwordForm.confirm} onChange={e => setPasswordForm(p => ({ ...p, confirm: e.target.value }))} className="rounded-xl bg-white/50 border-white/60" />
                  </div>
                </div>
                <Button onClick={handlePasswordUpdate} disabled={pwLoading} variant="outline" className="mt-4 rounded-xl gap-2">
                  {pwLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                  Update Password
                </Button>
              </GlassCard>

              {/* Notifications */}
              <GlassCard>
                <SectionTitle icon={Bell} title="Notification Preferences" />
                <div className="space-y-3">
                  {[
                    { key: "new_followers", label: "Email notifications for new followers" },
                    { key: "new_messages", label: "Email notifications for new messages" },
                    { key: "application_updates", label: "Notifications for application updates" },
                    { key: "event_reminders", label: "Event reminders" },
                    { key: "weekly_summary", label: "Weekly analytics summary" },
                  ].map(n => (
                    <div key={n.key} className="flex items-center justify-between p-3 rounded-xl bg-white/30">
                      <Label className="text-sm">{n.label}</Label>
                      <Switch checked={(notifications as any)[n.key]} onCheckedChange={v => setNotifications(p => ({ ...p, [n.key]: v }))} />
                    </div>
                  ))}
                </div>
                <Button onClick={saveNotifications} disabled={savingNotifs} className="mt-4 rounded-xl gap-2 bg-gradient-to-r from-[#B6C6F5] to-[#F5B6E5] text-white border-0 hover:opacity-90">
                  {savingNotifs ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Preferences
                </Button>
              </GlassCard>

              {/* Subscription */}
              <GlassCard>
                <SectionTitle icon={Crown} title="Subscription Plan" />
                <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-[#F5E5B6]/20 to-[#F5B6E5]/20 border border-white/40 flex-wrap gap-3">
                  <div>
                    <p className="font-semibold text-foreground">{currentPlanName}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {activeSub?.plan?.description || "Basic content publishing and profile visibility"}
                    </p>
                    {pendingRequest && (
                      <Badge className="mt-2 rounded-full bg-amber-100 text-amber-700 border-0 text-[10px]">
                        Pending: {pendingRequest.plan_name} (awaiting admin approval)
                      </Badge>
                    )}
                  </div>
                  <Button
                    onClick={() => setUpgradeOpen(true)}
                    variant="outline"
                    className="rounded-xl gap-2 border-[#F5E5B6]"
                    disabled={!!pendingRequest}
                  >
                    <Crown className="w-4 h-4 text-[#F5E5B6]" />
                    {pendingRequest ? "Request Pending" : "Upgrade Plan"}
                  </Button>
                </div>
              </GlassCard>

              {/* Privacy */}
              <GlassCard>
                <SectionTitle icon={Shield} title="Privacy Controls" />
                <div className="space-y-3">
                  {[
                    { key: "show_profile_publicly", label: "Show profile publicly" },
                    { key: "allow_contact", label: "Allow direct contact from premium users" },
                    { key: "show_activity_status", label: "Show activity status publicly" },
                    { key: "allow_recommendations", label: "Allow personalized recommendations" },
                  ].map(p => (
                    <div key={p.key} className="flex items-center justify-between p-3 rounded-xl bg-white/30">
                      <Label className="text-sm">{p.label}</Label>
                      <Switch checked={(privacy as any)[p.key]} onCheckedChange={v => setPrivacy(prev => ({ ...prev, [p.key]: v }))} />
                    </div>
                  ))}
                </div>
                <Button onClick={savePrivacy} disabled={savingPrivacy} className="mt-4 rounded-xl gap-2 bg-gradient-to-r from-[#B6C6F5] to-[#F5B6E5] text-white border-0 hover:opacity-90">
                  {savingPrivacy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Privacy
                </Button>
              </GlassCard>

              {/* Danger Zone */}
              <GlassCard className="border-red-200/50">
                <SectionTitle icon={AlertTriangle} title="Danger Zone" />
                <p className="text-sm text-muted-foreground mb-4">Once you delete your account, there is no going back.</p>
                <Button variant="destructive" onClick={() => setShowDeleteModal(true)} className="rounded-xl">Delete Account</Button>
              </GlassCard>
            </>
          )}

          {/* Upgrade Plan Modal */}
          <Dialog open={upgradeOpen} onOpenChange={setUpgradeOpen}>
            <DialogContent className="rounded-2xl max-w-2xl">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#F5E5B6]" /> Choose a Plan
                </DialogTitle>
                <DialogDescription>
                  Submit an upgrade request. An admin will review and activate your plan.
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto py-2">
                {plans.length === 0 && (
                  <p className="text-sm text-muted-foreground col-span-full text-center py-6">No plans available</p>
                )}
                {plans.map(plan => {
                  const isCurrent = activeSub?.plan?.id === plan.id;
                  return (
                    <div key={plan.id} className={`rounded-2xl border p-4 ${isCurrent ? "border-[#F5E5B6] bg-[#F5E5B6]/10" : "border-white/60 bg-white/40"}`}>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">{plan.name}</h4>
                        {isCurrent && <Badge className="bg-[#F5E5B6] text-foreground border-0 text-[10px] rounded-full">Current</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">{plan.description}</p>
                      <p className="text-lg font-bold mb-3">${plan.price}<span className="text-xs font-normal text-muted-foreground">/{plan.billing_cycle}</span></p>
                      <ul className="space-y-1 mb-3">
                        {(plan.features || []).slice(0, 4).map((f, i) => (
                          <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                            <CheckCircle2 className="w-3 h-3 text-green-500 shrink-0 mt-0.5" /> {f}
                          </li>
                        ))}
                      </ul>
                      <Button
                        size="sm"
                        disabled={isCurrent || submittingPlanId === plan.id}
                        onClick={() => submitPlanRequest(plan.id)}
                        className="w-full rounded-xl bg-gradient-to-r from-[#B6C6F5] to-[#F5B6E5] text-white border-0 hover:opacity-90"
                      >
                        {submittingPlanId === plan.id ? <Loader2 className="w-4 h-4 animate-spin" /> : isCurrent ? "Current Plan" : "Request Upgrade"}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </DialogContent>
          </Dialog>

          {/* Delete Modal */}
          <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
            <DialogContent className="rounded-2xl">
              <DialogHeader>
                <DialogTitle>Delete Account?</DialogTitle>
                <DialogDescription>
                  This action cannot be undone. All your content, followers, and data will be permanently removed.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowDeleteModal(false)} className="rounded-xl">Cancel</Button>
                <Button variant="destructive" onClick={handleDeleteAccount} className="rounded-xl">Delete Permanently</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </main>
    </div>
  );
};

export default CreatorSettings;
