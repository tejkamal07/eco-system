import { useState, useEffect, useMemo } from "react";
import CreatorDashboardSidebar from "@/components/dashboard/CreatorDashboardSidebar";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Camera, Upload, User, Briefcase, Globe, Lightbulb, Eye, Save, ExternalLink,
  MapPin, Clock, DollarSign, MessageSquare, Sparkles, CheckCircle2
} from "lucide-react";
import MediaUpload from "@/components/dashboard/MediaUpload";

const expertiseOptions = [
  "AI Strategy", "Startup Funding", "Product Management", "UX Design",
  "Growth Marketing", "SaaS Strategy", "Venture Capital", "Data Science",
  "Innovation Consulting", "Web3 Strategy"
];
const categoryOptions = [
  "Articles", "Case Studies", "Tutorials", "Research Insights", "Opinion Pieces", "Guides"
];
const industryOptions = [
  "Technology", "Finance", "Healthcare", "Education", "Sustainability"
];
const languageOptions = ["English", "Hindi", "Spanish", "French"];

const CreatorProfile = () => {
  const { user, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    full_name: "", headline: "", short_bio: "",
    expertise_categories: [] as string[], experience_years: "0-2 years",
    location: "", languages: ["English"] as string[],
    current_role: "", company: "", portfolio_link: "",
    linkedin_link: "", website_url: "", twitter_url: "", github_url: "",
    content_types: [] as string[], industries_of_interest: [] as string[],
    mentorship_available: false, consulting_available: false,
    collaboration_available: false, speaking_available: false,
    hourly_rate: "", availability_note: "",
    show_profile_publicly: true, allow_direct_contact: false, show_follower_count: true,
    profile_image_url: "", cover_image_url: "",
  });
  const [profileExists, setProfileExists] = useState(false);

  const completion = useMemo(() => {
    let filled = 0;
    const total = 10;
    if (form.full_name) filled++;
    if (form.headline) filled++;
    if (form.short_bio) filled++;
    if (form.expertise_categories.length) filled++;
    if (form.location) filled++;
    if (form.current_role) filled++;
    if (form.portfolio_link || form.linkedin_link) filled++;
    if (form.content_types.length) filled++;
    if (form.industries_of_interest.length) filled++;
    if (form.languages.length) filled++;
    return Math.round((filled / total) * 100);
  }, [form]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from("creator_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      if (data) {
        setProfileExists(true);
        setForm(prev => ({
          ...prev,
          full_name: (data as any).full_name || "",
          headline: data.headline || "",
          short_bio: data.short_bio || "",
          expertise_categories: data.expertise_categories || [],
          experience_years: (data as any).experience_years || "0-2 years",
          location: (data as any).location || "",
          languages: (data as any).languages || ["English"],
          current_role: (data as any).current_role || "",
          company: (data as any).company || "",
          portfolio_link: data.portfolio_link || "",
          linkedin_link: data.linkedin_link || "",
          website_url: (data as any).website_url || "",
          twitter_url: (data as any).twitter_url || "",
          github_url: (data as any).github_url || "",
          content_types: data.content_types || [],
          industries_of_interest: (data as any).industries_of_interest || [],
          mentorship_available: (data as any).mentorship_available || false,
          consulting_available: (data as any).consulting_available || false,
          collaboration_available: (data as any).collaboration_available || false,
          speaking_available: (data as any).speaking_available || false,
          hourly_rate: (data as any).hourly_rate || "",
          availability_note: (data as any).availability_note || "",
          show_profile_publicly: (data as any).show_profile_publicly ?? true,
          allow_direct_contact: (data as any).allow_direct_contact ?? false,
          show_follower_count: (data as any).show_follower_count ?? true,
          profile_image_url: (data as any).profile_image_url || "",
          cover_image_url: (data as any).cover_image_url || "",
        }));
      }
      setLoading(false);
    })();
  }, [user]);

  const toggleChip = (field: "expertise_categories" | "content_types" | "industries_of_interest" | "languages", val: string) => {
    setForm(prev => ({
      ...prev,
      [field]: prev[field].includes(val) ? prev[field].filter((v: string) => v !== val) : [...prev[field], val]
    }));
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const payload = {
      headline: form.headline,
      short_bio: form.short_bio,
      expertise_categories: form.expertise_categories,
      portfolio_link: form.portfolio_link,
      linkedin_link: form.linkedin_link,
      content_types: form.content_types,
      full_name: form.full_name,
      experience_years: form.experience_years,
      location: form.location,
      languages: form.languages,
      current_role: form.current_role,
      company: form.company,
      website_url: form.website_url,
      twitter_url: form.twitter_url,
      github_url: form.github_url,
      industries_of_interest: form.industries_of_interest,
      mentorship_available: form.mentorship_available,
      consulting_available: form.consulting_available,
      collaboration_available: form.collaboration_available,
      speaking_available: form.speaking_available,
      hourly_rate: form.hourly_rate,
      availability_note: form.availability_note,
      show_profile_publicly: form.show_profile_publicly,
      allow_direct_contact: form.allow_direct_contact,
      show_follower_count: form.show_follower_count,
      profile_image_url: form.profile_image_url || null,
      cover_image_url: form.cover_image_url || null,
      profile_completion_percentage: completion,
    } as any;

    const { error } = profileExists
      ? await supabase.from("creator_profiles").update(payload).eq("user_id", user.id)
      : await supabase.from("creator_profiles").insert({ ...payload, user_id: user.id });

    if (!error) {
      await supabase
        .from("profiles")
        .update({
          full_name: form.full_name || null,
          avatar_url: form.profile_image_url || null,
          cover_image_url: form.cover_image_url || null,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", user.id);
      await refreshProfile();
    }

    setSaving(false);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setProfileExists(true);
      setSaved(true);
      toast({ title: "Profile updated successfully" });
      setTimeout(() => setSaved(false), 3000);
    }
  };

  const GlassCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
    <div className={`rounded-[20px] bg-white/40 backdrop-blur-xl border border-white/50 shadow-lg p-6 ${className}`}>
      {children}
    </div>
  );

  const SectionTitle = ({ icon: Icon, title }: { icon: any; title: string }) => (
    <div className="flex items-center gap-2 mb-4">
      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#B6C6F5] to-[#F5B6E5] flex items-center justify-center">
        <Icon className="w-4 h-4 text-white" />
      </div>
      <h3 className="font-semibold text-foreground">{title}</h3>
    </div>
  );

  const ChipSelector = ({ options, selected, onToggle }: { options: string[]; selected: string[]; onToggle: (v: string) => void }) => (
    <div className="flex flex-wrap gap-2">
      {options.map(opt => (
        <button
          key={opt}
          onClick={() => onToggle(opt)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
            selected.includes(opt)
              ? "bg-gradient-to-r from-[#B6C6F5] to-[#F5B6E5] text-white border-transparent shadow-md"
              : "bg-white/60 text-muted-foreground border-white/60 hover:bg-white/80"
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex bg-gradient-to-br from-[#f0f4ff] via-[#fdf0fa] to-[#f0fdf4]">
        <CreatorDashboardSidebar />
        <main className="flex-1 p-8 flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading profile...</div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-[#f0f4ff] via-[#fdf0fa] to-[#f0fdf4]">
      <CreatorDashboardSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-6 lg:p-8 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Creator Profile</h1>
              <p className="text-muted-foreground text-sm">Build your professional identity and showcase your expertise.</p>
            </div>
            <div className="flex items-center gap-3">
              {saved && (
                <span className="flex items-center gap-1 text-xs text-green-600 animate-in fade-in">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Changes saved
                </span>
              )}
              <Button variant="outline" className="rounded-xl gap-2">
                <Eye className="w-4 h-4" /> Preview Public Profile
              </Button>
              <Button
                onClick={handleSave}
                disabled={saving}
                className="rounded-xl gap-2 bg-gradient-to-r from-[#B6C6F5] to-[#F5B6E5] text-white border-0 hover:opacity-90"
              >
                <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>

          {/* Completion Progress */}
          <GlassCard>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground">Profile Completion</span>
              <span className="text-sm font-semibold text-foreground">{completion}%</span>
            </div>
            <Progress value={completion} className="h-2.5" />
            <p className="text-xs text-muted-foreground mt-2">Complete your profile to increase visibility and attract collaborations.</p>
          </GlassCard>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Profile Header Card */}
              <GlassCard>
                <SectionTitle icon={User} title="Profile Identity" />
                {/* Cover Image */}
                <div className="mb-6">
                  <MediaUpload
                    value={form.cover_image_url}
                    onChange={(url) => setForm(p => ({ ...p, cover_image_url: url }))}
                    folder="creator-cover"
                    label="Cover Image"
                    accept="image"
                  />
                </div>
                {/* Avatar + Name */}
                <div className="flex items-start gap-5 mb-5">
                  <div className="w-32 shrink-0">
                    <MediaUpload
                      value={form.profile_image_url}
                      onChange={(url) => setForm(p => ({ ...p, profile_image_url: url }))}
                      folder="creator-avatar"
                      label="Profile Photo"
                      accept="image"
                    />
                  </div>
                  <div className="flex-1 space-y-3">
                    <div>
                      <Label className="text-xs text-muted-foreground">Full Name</Label>
                      <Input value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} placeholder="Your full name" className="rounded-xl bg-white/50 border-white/60" />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Headline</Label>
                      <Input value={form.headline} onChange={e => setForm(p => ({ ...p, headline: e.target.value }))} placeholder="e.g. AI Product Strategist | Startup Mentor" className="rounded-xl bg-white/50 border-white/60" />
                    </div>
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Short Bio</Label>
                  <Textarea value={form.short_bio} onChange={e => setForm(p => ({ ...p, short_bio: e.target.value }))} placeholder="Describe your expertise, experience, and what value you provide..." className="rounded-xl bg-white/50 border-white/60 min-h-[100px]" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Experience</Label>
                    <Select value={form.experience_years} onValueChange={v => setForm(p => ({ ...p, experience_years: v }))}>
                      <SelectTrigger className="rounded-xl bg-white/50 border-white/60"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {["0-2 years", "2-5 years", "5-10 years", "10+ years"].map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Location</Label>
                    <Input value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} placeholder="City, Country" className="rounded-xl bg-white/50 border-white/60" />
                  </div>
                </div>
                <div className="mt-4">
                  <Label className="text-xs text-muted-foreground mb-2 block">Languages</Label>
                  <ChipSelector options={languageOptions} selected={form.languages} onToggle={v => toggleChip("languages", v)} />
                </div>
              </GlassCard>

              {/* Professional Details */}
              <GlassCard>
                <SectionTitle icon={Briefcase} title="Professional Details" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Current Role</Label>
                    <Input value={form.current_role} onChange={e => setForm(p => ({ ...p, current_role: e.target.value }))} placeholder="e.g. Product Manager" className="rounded-xl bg-white/50 border-white/60" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Company (optional)</Label>
                    <Input value={form.company} onChange={e => setForm(p => ({ ...p, company: e.target.value }))} placeholder="Company name" className="rounded-xl bg-white/50 border-white/60" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Portfolio URL</Label>
                    <Input value={form.portfolio_link} onChange={e => setForm(p => ({ ...p, portfolio_link: e.target.value }))} placeholder="https://..." className="rounded-xl bg-white/50 border-white/60" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">LinkedIn URL</Label>
                    <Input value={form.linkedin_link} onChange={e => setForm(p => ({ ...p, linkedin_link: e.target.value }))} placeholder="https://linkedin.com/in/..." className="rounded-xl bg-white/50 border-white/60" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Website URL</Label>
                    <Input value={form.website_url} onChange={e => setForm(p => ({ ...p, website_url: e.target.value }))} placeholder="https://..." className="rounded-xl bg-white/50 border-white/60" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Twitter URL (optional)</Label>
                    <Input value={form.twitter_url} onChange={e => setForm(p => ({ ...p, twitter_url: e.target.value }))} placeholder="https://twitter.com/..." className="rounded-xl bg-white/50 border-white/60" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">GitHub URL (optional)</Label>
                    <Input value={form.github_url} onChange={e => setForm(p => ({ ...p, github_url: e.target.value }))} placeholder="https://github.com/..." className="rounded-xl bg-white/50 border-white/60" />
                  </div>
                </div>
              </GlassCard>

              {/* Expertise & Topics */}
              <GlassCard>
                <SectionTitle icon={Lightbulb} title="Expertise & Topics" />
                <div className="space-y-4">
                  <div>
                    <Label className="text-xs text-muted-foreground mb-2 block">Primary Expertise</Label>
                    <ChipSelector options={expertiseOptions} selected={form.expertise_categories} onToggle={v => toggleChip("expertise_categories", v)} />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground mb-2 block">Content Categories</Label>
                    <ChipSelector options={categoryOptions} selected={form.content_types} onToggle={v => toggleChip("content_types", v)} />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground mb-2 block">Industries of Interest</Label>
                    <ChipSelector options={industryOptions} selected={form.industries_of_interest} onToggle={v => toggleChip("industries_of_interest", v)} />
                  </div>
                </div>
              </GlassCard>

              {/* Availability */}
              <GlassCard>
                <SectionTitle icon={Clock} title="Creator Availability" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { key: "mentorship_available", label: "Mentorship Available" },
                    { key: "consulting_available", label: "Consulting Available" },
                    { key: "collaboration_available", label: "Collaboration Available" },
                    { key: "speaking_available", label: "Speaking Available" },
                  ].map(item => (
                    <div key={item.key} className="flex items-center justify-between p-3 rounded-xl bg-white/30">
                      <Label className="text-sm">{item.label}</Label>
                      <Switch
                        checked={(form as any)[item.key]}
                        onCheckedChange={v => setForm(p => ({ ...p, [item.key]: v }))}
                      />
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Hourly Rate (optional)</Label>
                    <Input value={form.hourly_rate} onChange={e => setForm(p => ({ ...p, hourly_rate: e.target.value }))} placeholder="e.g. $50/hr" className="rounded-xl bg-white/50 border-white/60" />
                  </div>
                </div>
                <div className="mt-4">
                  <Label className="text-xs text-muted-foreground">Availability Note</Label>
                  <Textarea value={form.availability_note} onChange={e => setForm(p => ({ ...p, availability_note: e.target.value }))} placeholder="e.g. Available for weekend mentorship sessions." className="rounded-xl bg-white/50 border-white/60" />
                </div>
              </GlassCard>

              {/* Visibility */}
              <GlassCard>
                <SectionTitle icon={Eye} title="Profile Visibility" />
                <div className="space-y-3">
                  {[
                    { key: "show_profile_publicly", label: "Show profile publicly" },
                    { key: "allow_direct_contact", label: "Allow followers to contact directly (premium users only)" },
                    { key: "show_follower_count", label: "Display follower count publicly" },
                  ].map(item => (
                    <div key={item.key} className="flex items-center justify-between p-3 rounded-xl bg-white/30">
                      <Label className="text-sm">{item.label}</Label>
                      <Switch
                        checked={(form as any)[item.key]}
                        onCheckedChange={v => setForm(p => ({ ...p, [item.key]: v }))}
                      />
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>

            {/* Right Sidebar Tips */}
            <div className="space-y-6">
              <GlassCard className="border-[#B6F5C6]/40">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-[#B6C6F5]" />
                  <h4 className="font-semibold text-sm text-foreground">Profile Tips</h4>
                </div>
                <ul className="space-y-3 text-xs text-muted-foreground">
                  <li className="flex gap-2"><span className="text-[#F5B6E5]">•</span> Profiles with detailed expertise get higher visibility</li>
                  <li className="flex gap-2"><span className="text-[#B6C6F5]">•</span> Add portfolio links to increase credibility</li>
                  <li className="flex gap-2"><span className="text-[#B6F5C6]">•</span> Enable availability options to receive more collaboration requests</li>
                  <li className="flex gap-2"><span className="text-[#F5E5B6]">•</span> A complete profile ranks higher in creator search results</li>
                </ul>
              </GlassCard>

              <GlassCard>
                <h4 className="font-semibold text-sm text-foreground mb-3">Quick Stats</h4>
                <div className="space-y-3">
                  {[
                    { label: "Profile Views", value: "—", color: "from-[#B6C6F5]" },
                    { label: "Followers", value: "—", color: "from-[#F5B6E5]" },
                    { label: "Content Published", value: "—", color: "from-[#B6F5C6]" },
                  ].map(s => (
                    <div key={s.label} className="flex items-center justify-between p-2.5 rounded-xl bg-white/30">
                      <span className="text-xs text-muted-foreground">{s.label}</span>
                      <span className="text-sm font-semibold text-foreground">{s.value}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CreatorProfile;
