import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { toast } from "sonner";
import {
  Bell,
  CheckCircle2,
  Crown,
  Download,
  Eye,
  Loader2,
  Lock,
  Save,
  Settings2,
  Shield,
  Trash2,
  User,
} from "lucide-react";
import FeedNavbar from "@/components/feed/FeedNavbar";
import FreeUserSidebar from "@/components/feed/FreeUserSidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const accountSchema = z.object({
  full_name: z.string().trim().min(1, "Name is required").max(80, "Name is too long"),
  phone: z.string().trim().max(30, "Phone is too long").optional().or(z.literal("")),
});

const passwordSchema = z
  .object({
    currentPw: z.string().trim().min(1, "Enter your current password"),
    newPw: z.string().min(8, "Password must be at least 8 characters"),
    confirmPw: z.string().min(8, "Confirm your password"),
  })
  .refine((data) => data.newPw === data.confirmPw, { message: "Passwords do not match", path: ["confirmPw"] });

type SettingsRecord = {
  phone: string;
  two_factor_enabled: boolean;
  notification_preferences: {
    new_followers: boolean;
    new_messages: boolean;
    event_reminders: boolean;
    application_updates: boolean;
    weekly_summary: boolean;
  };
  privacy_settings: {
    show_profile_publicly: boolean;
    allow_contact: boolean;
    show_activity_status: boolean;
    allow_recommendations: boolean;
  };
  subscription_plan: "free" | "premium";
};

const defaultSettings: SettingsRecord = {
  phone: "",
  two_factor_enabled: false,
  notification_preferences: {
    new_followers: true,
    new_messages: true,
    event_reminders: true,
    application_updates: true,
    weekly_summary: false,
  },
  privacy_settings: {
    show_profile_publicly: true,
    allow_contact: true,
    show_activity_status: true,
    allow_recommendations: true,
  },
  subscription_plan: "free",
};

const cardClass = "glass-card rounded-2xl p-5 sm:p-6 space-y-5";

const Settings = () => {
  const { user, profile, loading: authLoading, refreshProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [savingAccount, setSavingAccount] = useState(false);
  const [savingSection, setSavingSection] = useState<null | "notifications" | "privacy">(null);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [account, setAccount] = useState({ full_name: "", email: "", phone: "" });
  const [settings, setSettings] = useState<SettingsRecord>(defaultSettings);
  const [passwords, setPasswords] = useState({ currentPw: "", newPw: "", confirmPw: "" });

  useEffect(() => {
    if (!authLoading && !user) navigate("/login");
  }, [authLoading, navigate, user]);

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      setLoading(true);
      setAccount({
        full_name: profile?.full_name || "",
        email: user.email || "",
        phone: "",
      });

      const { data, error } = await supabase.from("user_settings").select("*").eq("user_id", user.id).maybeSingle();

      if (error) {
        toast.error("Failed to load settings");
        setLoading(false);
        return;
      }

      if (!data) {
        const { error: insertError, data: inserted } = await supabase
          .from("user_settings")
          .insert({ user_id: user.id })
          .select("*")
          .single();

        if (insertError || !inserted) {
          toast.error("Failed to initialize settings");
          setLoading(false);
          return;
        }

        setSettings({
          phone: inserted.phone || "",
          two_factor_enabled: inserted.two_factor_enabled,
          notification_preferences: inserted.notification_preferences as SettingsRecord["notification_preferences"],
          privacy_settings: inserted.privacy_settings as SettingsRecord["privacy_settings"],
          subscription_plan: inserted.subscription_plan,
        });
        setAccount((prev) => ({ ...prev, phone: inserted.phone || "" }));
      } else {
        setSettings({
          phone: data.phone || "",
          two_factor_enabled: data.two_factor_enabled,
          notification_preferences: data.notification_preferences as SettingsRecord["notification_preferences"],
          privacy_settings: data.privacy_settings as SettingsRecord["privacy_settings"],
          subscription_plan: data.subscription_plan,
        });
        setAccount((prev) => ({ ...prev, phone: data.phone || "" }));
      }

      setLoading(false);
    };

    load();
  }, [profile?.full_name, user]);

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`user_settings:${user.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "user_settings", filter: `user_id=eq.${user.id}` },
        async () => {
          const { data } = await supabase.from("user_settings").select("*").eq("user_id", user.id).maybeSingle();
          if (data) {
            setSettings({
              phone: data.phone || "",
              two_factor_enabled: data.two_factor_enabled,
              notification_preferences: data.notification_preferences as SettingsRecord["notification_preferences"],
              privacy_settings: data.privacy_settings as SettingsRecord["privacy_settings"],
              subscription_plan: data.subscription_plan,
            });
            setAccount((prev) => ({ ...prev, phone: data.phone || "" }));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const planLabel = useMemo(() => (settings.subscription_plan === "premium" ? "Premium Plan" : "Free Plan"), [settings.subscription_plan]);

  const saveAccount = async () => {
    if (!user) return;
    const parsed = accountSchema.safeParse({ full_name: account.full_name, phone: account.phone });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Invalid input");
      return;
    }

    setSavingAccount(true);
    const [profileUpdate, settingsUpdate] = await Promise.all([
      supabase.from("profiles").update({ full_name: parsed.data.full_name }).eq("user_id", user.id),
      supabase.from("user_settings").update({ phone: parsed.data.phone || null }).eq("user_id", user.id),
    ]);
    setSavingAccount(false);

    if (profileUpdate.error || settingsUpdate.error) {
      toast.error("Couldn't save account details");
      return;
    }

    await refreshProfile();
    toast.success("Settings updated successfully");
  };

  const updatePassword = async () => {
    const parsed = passwordSchema.safeParse(passwords);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Invalid password");
      return;
    }

    setPasswordLoading(true);
    const { error } = await supabase.auth.updateUser({ password: parsed.data.newPw });
    setPasswordLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setPasswords({ currentPw: "", newPw: "", confirmPw: "" });
    toast.success("Password updated successfully");
  };

  const saveNotifications = async () => {
    if (!user) return;
    setSavingSection("notifications");
    const { error } = await supabase
      .from("user_settings")
      .update({
        two_factor_enabled: settings.two_factor_enabled,
        notification_preferences: settings.notification_preferences,
      })
      .eq("user_id", user.id);
    setSavingSection(null);

    if (error) toast.error("Couldn't save notification preferences");
    else toast.success("Notification preferences saved");
  };

  const savePrivacy = async () => {
    if (!user) return;
    setSavingSection("privacy");
    const { error } = await supabase
      .from("user_settings")
      .update({ privacy_settings: settings.privacy_settings })
      .eq("user_id", user.id);
    setSavingSection(null);

    if (error) toast.error("Couldn't save privacy settings");
    else toast.success("Privacy settings saved");
  };

  const downloadData = async () => {
    toast.success("Your data export will be available soon.");
  };

  const deleteAccount = async () => {
    toast.error("Account deletion currently requires support verification.");
  };

  const notifToggles: { key: keyof SettingsRecord["notification_preferences"]; label: string }[] = [
    { key: "new_followers", label: "Email notifications for new followers" },
    { key: "new_messages", label: "Email notifications for new messages" },
    { key: "event_reminders", label: "Event reminders" },
    { key: "application_updates", label: "Application updates" },
    { key: "weekly_summary", label: "Weekly summary" },
  ];

  const privacyToggles: { key: keyof SettingsRecord["privacy_settings"]; label: string }[] = [
    { key: "show_profile_publicly", label: "Show profile publicly" },
    { key: "allow_contact", label: "Allow others to contact you" },
    { key: "show_activity_status", label: "Show activity status" },
    { key: "allow_recommendations", label: "Allow recommendations based on activity" },
  ];

  return (
    <div className="min-h-screen bg-muted/40 gradient-mesh">
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-16 left-10 h-72 w-72 rounded-full bg-sphere-blue/10 blur-3xl animate-float-slow" />
        <div className="absolute top-64 right-20 h-80 w-80 rounded-full bg-sphere-pink/10 blur-3xl animate-float" />
        <div className="absolute bottom-32 left-1/3 h-80 w-80 rounded-full bg-sphere-yellow/10 blur-3xl animate-float-slow" />
      </div>

      <FeedNavbar />

      <main className="mx-auto max-w-[1240px] px-4 py-8 lg:px-6">
        {!authLoading && !user ? (
          <div className="glass-card rounded-2xl p-10 text-center space-y-4">
            <Settings2 className="mx-auto h-10 w-10 text-sphere-blue" />
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl font-bold">Log in to manage settings</h1>
              <p className="text-sm text-muted-foreground">Account, privacy, and notification preferences live here once you're signed in.</p>
            </div>
            <Link to="/login" className="inline-flex rounded-full bg-foreground px-5 py-2 text-sm font-semibold text-background transition-opacity hover:opacity-90">
              Go to login
            </Link>
          </div>
        ) : loading ? (
          <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
            <div className="hidden lg:block">
              <FreeUserSidebar />
            </div>
            <div className="space-y-5">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className={`${cardClass} space-y-3`}>
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
            <div className="hidden lg:block">
              <FreeUserSidebar />
            </div>

            <div className="space-y-6">
              <header className="space-y-2">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
                  <Shield className="h-3.5 w-3.5 text-sphere-green" />
                  Synced across devices
                </div>
                <div>
                  <h1 className="font-display text-3xl font-bold">Settings</h1>
                  <p className="mt-1 text-sm text-muted-foreground">Manage your account, privacy, and preferences.</p>
                </div>
              </header>

              <section className={cardClass}>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sphere-blue/20">
                    <User className="h-5 w-5 text-foreground" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold">Account Information</h2>
                    <p className="text-sm text-muted-foreground">Keep your core account details up to date.</p>
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2 md:col-span-2">
                    <Label>Full Name</Label>
                    <Input value={account.full_name} onChange={(e) => setAccount((prev) => ({ ...prev, full_name: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input value={account.email} disabled className="opacity-70" />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone Number</Label>
                    <Input value={account.phone} onChange={(e) => setAccount((prev) => ({ ...prev, phone: e.target.value }))} placeholder="Optional" />
                  </div>
                </div>
                <Button onClick={saveAccount} disabled={savingAccount} className="rounded-full">
                  {savingAccount ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Save Changes
                </Button>
              </section>

              <section className={cardClass}>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sphere-green/20">
                    <Lock className="h-5 w-5 text-foreground" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold">Password & Security</h2>
                    <p className="text-sm text-muted-foreground">Protect your account and update your credentials.</p>
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label>Current Password</Label>
                    <Input type="password" value={passwords.currentPw} onChange={(e) => setPasswords((prev) => ({ ...prev, currentPw: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>New Password</Label>
                    <Input type="password" value={passwords.newPw} onChange={(e) => setPasswords((prev) => ({ ...prev, newPw: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Confirm Password</Label>
                    <Input type="password" value={passwords.confirmPw} onChange={(e) => setPasswords((prev) => ({ ...prev, confirmPw: e.target.value }))} />
                  </div>
                </div>
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-3 rounded-2xl bg-white/50 p-4">
                    <Shield className="h-5 w-5 text-sphere-blue" />
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold">Enable Two-Factor Authentication</p>
                      <p className="text-xs text-muted-foreground">Add another layer of login protection.</p>
                    </div>
                    <Switch
                      checked={settings.two_factor_enabled}
                      onCheckedChange={(value) => setSettings((prev) => ({ ...prev, two_factor_enabled: value }))}
                      className="ml-auto"
                    />
                  </div>
                  <Button onClick={updatePassword} disabled={passwordLoading} variant="outline" className="rounded-full">
                    {passwordLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                    Update Password
                  </Button>
                </div>
              </section>

              <section className={cardClass}>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sphere-pink/20">
                    <Bell className="h-5 w-5 text-foreground" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold">Notification Preferences</h2>
                    <p className="text-sm text-muted-foreground">Choose what should land in your inbox.</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {notifToggles.map((item) => (
                    <div key={item.key} className="flex items-center justify-between rounded-2xl bg-white/50 px-4 py-3">
                      <p className="text-sm font-medium">{item.label}</p>
                      <Switch
                        checked={settings.notification_preferences[item.key]}
                        onCheckedChange={(value) =>
                          setSettings((prev) => ({
                            ...prev,
                            notification_preferences: { ...prev.notification_preferences, [item.key]: value },
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
                <Button onClick={saveNotifications} disabled={savingSection === "notifications"} className="rounded-full" variant="outline">
                  {savingSection === "notifications" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Save Preferences
                </Button>
              </section>

              <section className={cardClass}>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sphere-yellow/25">
                    <Eye className="h-5 w-5 text-foreground" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold">Privacy Settings</h2>
                    <p className="text-sm text-muted-foreground">Control how visible and discoverable your account is.</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {privacyToggles.map((item) => (
                    <div key={item.key} className="flex items-center justify-between rounded-2xl bg-white/50 px-4 py-3">
                      <p className="text-sm font-medium">{item.label}</p>
                      <Switch
                        checked={settings.privacy_settings[item.key]}
                        onCheckedChange={(value) =>
                          setSettings((prev) => ({
                            ...prev,
                            privacy_settings: { ...prev.privacy_settings, [item.key]: value },
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
                <Button onClick={savePrivacy} disabled={savingSection === "privacy"} className="rounded-full" variant="outline">
                  {savingSection === "privacy" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Save Privacy Settings
                </Button>
              </section>

              <section className={cardClass}>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sphere-blue/20">
                    <Crown className="h-5 w-5 text-foreground" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold">Subscription</h2>
                    <p className="text-sm text-muted-foreground">Your current access and upgrade options.</p>
                  </div>
                </div>
                <div className="rounded-2xl border border-white/50 bg-gradient-to-br from-sphere-blue/10 via-white/40 to-sphere-pink/10 p-5">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-1">
                      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">Current plan</p>
                      <h3 className="font-display text-2xl font-bold">{planLabel}</h3>
                      <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                        <li>• Basic access to startups and creators</li>
                        <li>• Save items</li>
                        <li>• Apply to projects</li>
                      </ul>
                    </div>
                    <Link to="/pricing" className="inline-flex rounded-full bg-foreground px-5 py-2 text-sm font-semibold text-background transition-opacity hover:opacity-90">
                      Upgrade to Premium
                    </Link>
                  </div>
                </div>
              </section>

              <section className={cardClass}>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-destructive/15">
                    <Trash2 className="h-5 w-5 text-destructive" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold">Data & Account Control</h2>
                    <p className="text-sm text-muted-foreground">Export your data or request account removal.</p>
                  </div>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button onClick={downloadData} variant="outline" className="rounded-full">
                    <Download className="mr-2 h-4 w-4" />
                    Download your data
                  </Button>
                  <Button onClick={deleteAccount} variant="destructive" className="rounded-full">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete account
                  </Button>
                  <Button onClick={() => signOut()} variant="ghost" className="rounded-full sm:ml-auto">
                    Sign out
                  </Button>
                </div>
                <p className="rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-muted-foreground">
                  This action is irreversible.
                </p>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Settings;
