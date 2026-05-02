import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import StartupDashboardSidebar from "@/components/dashboard/StartupDashboardSidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Camera, Upload, Plus, Trash2, Globe, Linkedin, Twitter, Github,
  Lightbulb, CheckCircle2, Save, Loader2, Image as ImageIcon, X
} from "lucide-react";

const INDUSTRIES = ["AI", "SaaS", "Fintech", "HealthTech", "EdTech", "ClimateTech", "FashionTech", "Web3", "Robotics"];
const STAGES = ["Idea", "MVP", "Seed", "Series A", "Growth"];
const TEAM_SIZES = ["1–10", "11–50", "51–200", "200+"];

type Founder = { id?: string; name: string; role: string; linkedin_url: string; image_url: string };
type Product = { id?: string; product_name: string; description: string; media_url: string };

const CompanyProfile = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const [profile, setProfile] = useState({
    id: "", startup_name: "", tagline: "", description: "", industry: "",
    stage: "", team_size: "", founded_year: "", location: "",
    logo_url: "", cover_image_url: "", website_url: "",
    linkedin_url: "", twitter_url: "", github_url: "",
  });

  const [founders, setFounders] = useState<Founder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [startupId, setStartupId] = useState("");

  const completion = (() => {
    const fields = [profile.startup_name, profile.tagline, profile.description, profile.industry, profile.stage, profile.location, profile.logo_url, profile.website_url];
    const filled = fields.filter(Boolean).length;
    const founderBonus = founders.length > 0 ? 1 : 0;
    const productBonus = products.length > 0 ? 1 : 0;
    return Math.round(((filled + founderBonus + productBonus) / (fields.length + 2)) * 100);
  })();

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      const { data: sp } = await supabase
        .from("startup_profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (sp) {
        setStartupId(sp.id);
        setProfile({
          id: sp.id,
          startup_name: sp.startup_name || "",
          tagline: sp.tagline || "",
          description: (sp as any).description || "",
          industry: sp.industry || "",
          stage: sp.stage || "",
          team_size: (sp as any).team_size || "",
          founded_year: (sp as any).founded_year?.toString() || "",
          location: sp.location || "",
          logo_url: sp.logo_url || "",
          cover_image_url: (sp as any).cover_image_url || "",
          website_url: sp.website_url || "",
          linkedin_url: (sp as any).linkedin_url || "",
          twitter_url: (sp as any).twitter_url || "",
          github_url: (sp as any).github_url || "",
        });

        const { data: f } = await supabase.from("startup_founders").select("*").eq("startup_id", sp.id);
        if (f) setFounders(f.map((x: any) => ({ id: x.id, name: x.name, role: x.role, linkedin_url: x.linkedin_url || "", image_url: x.image_url || "" })));

        const { data: p } = await supabase.from("startup_products").select("*").eq("startup_id", sp.id);
        if (p) setProducts(p.map((x: any) => ({ id: x.id, product_name: x.product_name, description: x.description || "", media_url: x.media_url || "" })));
      }
      setLoading(false);
    };
    load();
  }, [user]);

  const autoSave = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setSaved(false);
    }, 500);
  }, []);

  const updateField = (key: string, val: string) => {
    setProfile((p) => ({ ...p, [key]: val }));
    autoSave();
  };

  const handleSave = async () => {
    if (!user || !startupId) return;
    setSaving(true);
    const { error } = await supabase.from("startup_profiles").update({
      startup_name: profile.startup_name,
      tagline: profile.tagline,
      description: profile.description,
      industry: profile.industry,
      stage: profile.stage,
      team_size: profile.team_size,
      founded_year: profile.founded_year ? parseInt(profile.founded_year) : null,
      location: profile.location,
      logo_url: profile.logo_url,
      cover_image_url: profile.cover_image_url,
      website_url: profile.website_url,
      linkedin_url: profile.linkedin_url,
      twitter_url: profile.twitter_url,
      github_url: profile.github_url,
      profile_completion_percentage: completion,
    } as any).eq("id", startupId);

    if (error) toast.error("Failed to save profile");
    else { setSaved(true); toast.success("Profile saved successfully"); }
    setSaving(false);
  };

  const uploadFile = async (file: File, folder: string) => {
    if (!user) return null;
    const ext = file.name.split(".").pop();
    const path = `${user.id}/${folder}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("startup-assets").upload(path, file);
    if (error) { toast.error("Upload failed"); return null; }
    const { data } = supabase.storage.from("startup-assets").getPublicUrl(path);
    return data.publicUrl;
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadFile(file, "logos");
    if (url) updateField("logo_url", url);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadFile(file, "covers");
    if (url) updateField("cover_image_url", url);
  };

  const addFounder = async () => {
    if (!user || !startupId) return;
    const { data, error } = await supabase.from("startup_founders").insert({ startup_id: startupId, user_id: user.id, name: "", role: "" }).select().single();
    if (data) setFounders([...founders, { id: data.id, name: "", role: "", linkedin_url: "", image_url: "" }]);
  };

  const updateFounder = async (idx: number, key: keyof Founder, val: string) => {
    const updated = [...founders];
    (updated[idx] as any)[key] = val;
    setFounders(updated);
    const f = updated[idx];
    if (f.id) await supabase.from("startup_founders").update({ [key]: val } as any).eq("id", f.id);
  };

  const removeFounder = async (idx: number) => {
    const f = founders[idx];
    if (f.id) await supabase.from("startup_founders").delete().eq("id", f.id);
    setFounders(founders.filter((_, i) => i !== idx));
  };

  const addProduct = async () => {
    if (!user || !startupId) return;
    const { data } = await supabase.from("startup_products").insert({ startup_id: startupId, user_id: user.id, product_name: "", description: "" }).select().single();
    if (data) setProducts([...products, { id: data.id, product_name: "", description: "", media_url: "" }]);
  };

  const updateProduct = async (idx: number, key: keyof Product, val: string) => {
    const updated = [...products];
    (updated[idx] as any)[key] = val;
    setProducts(updated);
    const p = updated[idx];
    if (p.id) await supabase.from("startup_products").update({ [key]: val } as any).eq("id", p.id);
  };

  const removeProduct = async (idx: number) => {
    const p = products[idx];
    if (p.id) await supabase.from("startup_products").delete().eq("id", p.id);
    setProducts(products.filter((_, i) => i !== idx));
  };

  return (
    <div className="flex min-h-screen bg-muted/40">
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-24 left-16 w-72 h-72 rounded-full bg-[hsl(var(--sphere-blue)/0.08)] blur-3xl animate-float-slow" />
        <div className="absolute top-72 right-16 w-60 h-60 rounded-full bg-[hsl(var(--sphere-pink)/0.06)] blur-3xl animate-float" />
        <div className="absolute bottom-32 left-1/4 w-80 h-80 rounded-full bg-[hsl(var(--sphere-yellow)/0.05)] blur-3xl animate-float-slow" />
      </div>

      <StartupDashboardSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopBar />

        <main className="flex-1 px-6 py-6 overflow-y-auto">
          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-64" />
              <Skeleton className="h-60 w-full rounded-2xl" />
              <Skeleton className="h-40 w-full rounded-2xl" />
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-6">
              {/* Main content */}
              <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="font-display text-xl font-bold text-foreground">Company Profile</h1>
                    <p className="text-sm text-muted-foreground">Manage how your startup appears to users, investors, and collaborators.</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {saved && <span className="text-xs text-[hsl(var(--sphere-green))] font-medium flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Changes saved</span>}
                    <Button onClick={handleSave} disabled={saving} className="rounded-xl gap-2 bg-gradient-to-r from-primary to-secondary text-foreground hover:opacity-90 shadow-md">
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Changes
                    </Button>
                  </div>
                </div>

                {/* Profile Completion */}
                <div className="glass-card rounded-2xl p-4 flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-foreground">Profile Completion</span>
                      <span className="text-xs font-bold text-foreground">{completion}%</span>
                    </div>
                    <Progress value={completion} className="h-2.5" />
                  </div>
                </div>

                {/* Cover & Logo Card */}
                <div className="glass-card rounded-2xl overflow-hidden">
                  {/* Cover */}
                  <div className="relative h-44 bg-gradient-to-br from-[hsl(var(--sphere-blue)/0.2)] via-[hsl(var(--sphere-pink)/0.15)] to-[hsl(var(--sphere-yellow)/0.1)] group">
                    {profile.cover_image_url && (
                      <img src={profile.cover_image_url} alt="Cover" className="absolute inset-0 w-full h-full object-cover" />
                    )}
                    <label className="absolute inset-0 flex items-center justify-center bg-foreground/0 group-hover:bg-foreground/10 transition-colors cursor-pointer">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-background/80 backdrop-blur-sm rounded-xl px-4 py-2 flex items-center gap-2 text-sm font-medium">
                        <Upload className="w-4 h-4" /> Upload Cover
                      </div>
                      <input type="file" className="hidden" accept="image/*" onChange={handleCoverUpload} />
                    </label>
                  </div>

                  <div className="px-6 pb-6 -mt-10 relative">
                    {/* Logo */}
                    <label className="relative w-20 h-20 rounded-full border-4 border-background bg-muted flex items-center justify-center cursor-pointer group overflow-hidden shadow-lg">
                      {profile.logo_url ? (
                        <img src={profile.logo_url} alt="Logo" className="w-full h-full object-cover rounded-full" />
                      ) : (
                        <Camera className="w-6 h-6 text-muted-foreground" />
                      )}
                      <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/20 rounded-full transition-colors flex items-center justify-center">
                        <Camera className="w-4 h-4 text-background opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                    </label>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
                      <div className="space-y-1.5">
                        <Label className="text-xs">Company Name</Label>
                        <Input value={profile.startup_name} onChange={(e) => updateField("startup_name", e.target.value)} placeholder="Your startup name" className="rounded-xl focus:ring-2 focus:ring-ring/40" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Tagline</Label>
                        <Input value={profile.tagline} onChange={(e) => updateField("tagline", e.target.value)} placeholder="Short one-line description of your startup" className="rounded-xl focus:ring-2 focus:ring-ring/40" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Industry</Label>
                        <Select value={profile.industry} onValueChange={(v) => updateField("industry", v)}>
                          <SelectTrigger className="rounded-xl"><SelectValue placeholder="Select industry" /></SelectTrigger>
                          <SelectContent>{INDUSTRIES.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Stage</Label>
                        <Select value={profile.stage} onValueChange={(v) => updateField("stage", v)}>
                          <SelectTrigger className="rounded-xl"><SelectValue placeholder="Select stage" /></SelectTrigger>
                          <SelectContent>{STAGES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Team Size</Label>
                        <Select value={profile.team_size} onValueChange={(v) => updateField("team_size", v)}>
                          <SelectTrigger className="rounded-xl"><SelectValue placeholder="Select team size" /></SelectTrigger>
                          <SelectContent>{TEAM_SIZES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Founded Year</Label>
                        <Input type="number" value={profile.founded_year} onChange={(e) => updateField("founded_year", e.target.value)} placeholder="2024" className="rounded-xl" />
                      </div>
                      <div className="md:col-span-2 space-y-1.5">
                        <Label className="text-xs">Location</Label>
                        <Input value={profile.location} onChange={(e) => updateField("location", e.target.value)} placeholder="City, Country" className="rounded-xl" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* About */}
                <div className="glass-card rounded-2xl p-6 space-y-3">
                  <h2 className="font-display font-semibold text-base">About Company</h2>
                  <Textarea value={profile.description} onChange={(e) => updateField("description", e.target.value)} placeholder="Explain what problem your startup solves and who it helps." rows={5} className="rounded-xl focus:ring-2 focus:ring-ring/40 resize-none" />
                  <p className="text-[10px] text-muted-foreground">Explain what problem your startup solves and who it helps.</p>
                </div>

                {/* Founders */}
                <div className="glass-card rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-semibold text-base">Founders & Team</h2>
                    <Button size="sm" variant="outline" onClick={addFounder} className="rounded-xl gap-1.5 text-xs"><Plus className="w-3 h-3" /> Add Founder</Button>
                  </div>
                  {founders.length === 0 && <p className="text-xs text-muted-foreground">No founders added yet. Add your team to improve credibility.</p>}
                  {founders.map((f, i) => (
                    <div key={f.id || i} className="flex gap-3 items-start p-3 rounded-xl bg-muted/30 border border-border/30">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[hsl(var(--sphere-blue)/0.2)] to-[hsl(var(--sphere-pink)/0.2)] flex items-center justify-center shrink-0">
                        {f.image_url ? <img src={f.image_url} className="w-full h-full rounded-full object-cover" /> : <span className="text-sm font-bold text-foreground">{f.name?.[0] || "?"}</span>}
                      </div>
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <Input value={f.name} onChange={(e) => updateFounder(i, "name", e.target.value)} placeholder="Name" className="rounded-xl text-sm h-9" />
                        <Input value={f.role} onChange={(e) => updateFounder(i, "role", e.target.value)} placeholder="Role" className="rounded-xl text-sm h-9" />
                        <Input value={f.linkedin_url} onChange={(e) => updateFounder(i, "linkedin_url", e.target.value)} placeholder="LinkedIn URL" className="rounded-xl text-sm h-9" />
                      </div>
                      <Button size="icon" variant="ghost" onClick={() => removeFounder(i)} className="shrink-0 text-destructive hover:bg-destructive/10 rounded-xl h-9 w-9">
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>

                {/* Products */}
                <div className="glass-card rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-semibold text-base">Products & Solutions</h2>
                    <Button size="sm" variant="outline" onClick={addProduct} className="rounded-xl gap-1.5 text-xs"><Plus className="w-3 h-3" /> Add Product</Button>
                  </div>
                  {products.length === 0 && <p className="text-xs text-muted-foreground">No products added yet. Showcase what you're building.</p>}
                  {products.map((p, i) => (
                    <div key={p.id || i} className="p-4 rounded-xl bg-muted/30 border border-border/30 space-y-3">
                      <div className="flex items-center justify-between">
                        <Input value={p.product_name} onChange={(e) => updateProduct(i, "product_name", e.target.value)} placeholder="Product name" className="rounded-xl text-sm h-9 max-w-xs" />
                        <Button size="icon" variant="ghost" onClick={() => removeProduct(i)} className="text-destructive hover:bg-destructive/10 rounded-xl h-9 w-9">
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                      <Textarea value={p.description} onChange={(e) => updateProduct(i, "description", e.target.value)} placeholder="Describe this product" rows={3} className="rounded-xl text-sm resize-none" />
                    </div>
                  ))}
                </div>

                {/* Social Links */}
                <div className="glass-card rounded-2xl p-6 space-y-4">
                  <h2 className="font-display font-semibold text-base">Social Links</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { key: "website_url", icon: Globe, placeholder: "https://yoursite.com", label: "Website" },
                      { key: "linkedin_url", icon: Linkedin, placeholder: "LinkedIn URL", label: "LinkedIn" },
                      { key: "twitter_url", icon: Twitter, placeholder: "Twitter / X URL", label: "Twitter" },
                      { key: "github_url", icon: Github, placeholder: "GitHub URL", label: "GitHub" },
                    ].map((s) => (
                      <div key={s.key} className="space-y-1.5">
                        <Label className="text-xs flex items-center gap-1.5"><s.icon className="w-3.5 h-3.5" /> {s.label}</Label>
                        <Input value={(profile as any)[s.key]} onChange={(e) => updateField(s.key, e.target.value)} placeholder={s.placeholder} className="rounded-xl" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right sidebar tips */}
              <div className="space-y-4">
                <div className="glass-card rounded-2xl p-5 space-y-4 sticky top-20">
                  <h3 className="font-display font-semibold text-sm flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-accent-foreground" /> Profile Tips
                  </h3>
                  {[
                    "Profiles with detailed descriptions get 3x more visibility",
                    "Add product screenshots to build trust",
                    "Include founder details to improve credibility",
                    "Complete social links to boost discoverability",
                  ].map((tip) => (
                    <div key={tip} className="flex items-start gap-2 text-[11px] text-muted-foreground">
                      <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[hsl(var(--sphere-green))]" />
                      {tip}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default CompanyProfile;
