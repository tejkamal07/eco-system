import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { toast } from "sonner";
import {
  Camera, Pencil, Save, X, Plus, Crown, Bookmark, Briefcase, Calendar,
  Linkedin, Github, Globe, Sparkles, Check, Loader2, Inbox, Heart
} from "lucide-react";
import FeedNavbar from "@/components/feed/FeedNavbar";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { useSavedItems } from "@/hooks/useSavedItems";
import { supabase } from "@/integrations/supabase/client";

const INTEREST_OPTIONS = ["AI", "SaaS", "Product Design", "Marketing", "Fintech", "Web3", "ClimateTech", "HealthTech", "EdTech"];
const SKILL_OPTIONS = ["React", "Python", "UI/UX", "Data Analysis", "Product Management", "Machine Learning", "Node.js", "Figma", "SQL"];

const profileSchema = z.object({
  full_name: z.string().trim().max(80, "Name too long").optional(),
  headline: z.string().trim().max(120, "Headline too long").optional(),
  bio: z.string().trim().max(500, "Bio too long").optional(),
  linkedin_url: z.string().trim().url("Invalid URL").max(300).optional().or(z.literal("")),
  github_url: z.string().trim().url("Invalid URL").max(300).optional().or(z.literal("")),
  portfolio_url: z.string().trim().url("Invalid URL").max(300).optional().or(z.literal("")),
});

type ExtendedProfile = {
  full_name: string | null;
  headline: string | null;
  bio: string | null;
  avatar_url: string | null;
  cover_image_url: string | null;
  interests: string[] | null;
  skills: string[] | null;
  linkedin_url: string | null;
  github_url: string | null;
  portfolio_url: string | null;
};

const empty: ExtendedProfile = {
  full_name: "", headline: "", bio: "", avatar_url: "", cover_image_url: "",
  interests: [], skills: [], linkedin_url: "", github_url: "", portfolio_url: "",
};

const Profile = () => {
  const { user, loading: authLoading, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { items: savedItems } = useSavedItems();

  const [profile, setProfile] = useState<ExtendedProfile>(empty);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [skillInput, setSkillInput] = useState("");
  const [activity, setActivity] = useState({ applications: 0, events: 0, likes: 0 });
  const [savedPreview, setSavedPreview] = useState<{ type: string; title: string }[]>([]);
  const [applications, setApplications] = useState<{ title: string; status: string; date: string }[]>([]);
  const [likedPosts, setLikedPosts] = useState<{ id: string; title: string; type: string; link: string }[]>([]);

  useEffect(() => {
    if (!authLoading && !user) navigate("/login");
  }, [authLoading, user, navigate]);

  // Fetch profile
  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const { data } = await supabase.from("profiles").select("*").eq("user_id", user.id).single();
      if (data) {
        setProfile({
          full_name: data.full_name ?? "",
          headline: (data as any).headline ?? "",
          bio: (data as any).bio ?? "",
          avatar_url: data.avatar_url ?? "",
          cover_image_url: (data as any).cover_image_url ?? "",
          interests: data.interests ?? [],
          skills: (data as any).skills ?? [],
          linkedin_url: (data as any).linkedin_url ?? "",
          github_url: (data as any).github_url ?? "",
          portfolio_url: (data as any).portfolio_url ?? "",
        });
      }
      setLoading(false);
    })();
  }, [user]);

  // Activity counts
  useEffect(() => {
    if (!user) return;
    (async () => {
      const [apps, regs, projApps, likes] = await Promise.all([
        supabase.from("job_applicants").select("id, applied_at, role_id, status", { count: "exact" }).eq("user_id", user.id).order("applied_at", { ascending: false }).limit(5),
        supabase.from("event_registrations").select("id", { count: "exact", head: true }).eq("user_id", user.id),
        supabase.from("project_applicants").select("id, applied_at, project_id, status", { count: "exact" }).eq("user_id", user.id).order("applied_at", { ascending: false }).limit(5),
        supabase.from("post_likes").select("id, item_id, item_type, created_at", { count: "exact" }).eq("user_id", user.id).order("created_at", { ascending: false }).limit(8),
      ]);
      setActivity({
        applications: (apps.count ?? 0) + (projApps.count ?? 0),
        events: regs.count ?? 0,
        likes: likes.count ?? 0,
      });

      // Application history (titles)
      const roleIds = (apps.data ?? []).map((a: any) => a.role_id);
      const projectIds = (projApps.data ?? []).map((a: any) => a.project_id);
      const [roles, projects] = await Promise.all([
        roleIds.length ? supabase.from("startup_job_roles").select("id,title").in("id", roleIds) : Promise.resolve({ data: [] as any[] }),
        projectIds.length ? supabase.from("startup_projects").select("id,title").in("id", projectIds) : Promise.resolve({ data: [] as any[] }),
      ]);
      const roleMap = new Map((roles.data ?? []).map((r: any) => [r.id, r.title]));
      const projectMap = new Map((projects.data ?? []).map((p: any) => [p.id, p.title]));
      const merged = [
        ...(apps.data ?? []).map((a: any) => ({ title: roleMap.get(a.role_id) || "Job role", status: a.status || "Pending", date: new Date(a.applied_at).toLocaleDateString() })),
        ...(projApps.data ?? []).map((a: any) => ({ title: projectMap.get(a.project_id) || "Project", status: a.status || "Pending", date: new Date(a.applied_at).toLocaleDateString() })),
      ].slice(0, 5);
      setApplications(merged);

      // Liked posts: fetch titles
      const likeRows = likes.data ?? [];
      const postIds = likeRows.filter((l: any) => l.item_type === "startup_post").map((l: any) => l.item_id);
      const contentIds = likeRows.filter((l: any) => l.item_type === "creator_content").map((l: any) => l.item_id);
      const [postTitles, contentTitles] = await Promise.all([
        postIds.length ? supabase.from("startup_posts").select("id,title,startup_id").in("id", postIds) : Promise.resolve({ data: [] as any[] }),
        contentIds.length ? supabase.from("creator_content").select("id,title,creator_id").in("id", contentIds) : Promise.resolve({ data: [] as any[] }),
      ]);
      const postMap = new Map((postTitles.data ?? []).map((p: any) => [p.id, p]));
      const contentMap = new Map((contentTitles.data ?? []).map((c: any) => [c.id, c]));
      const likedItems = likeRows
        .map((l: any) => {
          if (l.item_type === "startup_post") {
            const p: any = postMap.get(l.item_id);
            if (!p) return null;
            return { id: l.item_id, title: p.title, type: "Post", link: `/startup/${p.startup_id}` };
          }
          const c: any = contentMap.get(l.item_id);
          if (!c) return null;
          return { id: l.item_id, title: c.title, type: "Article", link: `/creators` };
        })
        .filter(Boolean) as { id: string; title: string; type: string; link: string }[];
      setLikedPosts(likedItems);
    })();
  }, [user]);

  // Saved highlights enrichment
  useEffect(() => {
    (async () => {
      const top = savedItems.slice(0, 3);
      if (!top.length) { setSavedPreview([]); return; }
      const enriched = await Promise.all(top.map(async (s) => {
        let title = "Saved item";
        if (s.item_type === "startup") {
          const { data } = await supabase.from("startup_profiles").select("startup_name").eq("id", s.item_id).maybeSingle();
          title = data?.startup_name || title;
        } else if (s.item_type === "event") {
          const { data } = await supabase.from("startup_events").select("title").eq("id", s.item_id).maybeSingle();
          title = data?.title || title;
        } else if (s.item_type === "creator") {
          const { data } = await supabase.from("creator_profiles").select("full_name").eq("id", s.item_id).maybeSingle();
          title = data?.full_name || title;
        } else if (s.item_type === "project") {
          const { data } = await supabase.from("startup_projects").select("title").eq("id", s.item_id).maybeSingle();
          title = data?.title || title;
        } else if (s.item_type === "post") {
          const { data } = await supabase.from("startup_posts").select("title").eq("id", s.item_id).maybeSingle();
          title = data?.title || title;
        }
        return { type: s.item_type, title };
      }));
      setSavedPreview(enriched);
    })();
  }, [savedItems]);

  const update = (field: keyof ExtendedProfile, value: any) =>
    setProfile((p) => ({ ...p, [field]: value }));

  const toggleArr = (field: "interests" | "skills", value: string) => {
    const cur = profile[field] || [];
    const next = cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value];
    update(field, next);
  };

  const addSkill = () => {
    const v = skillInput.trim();
    if (!v) return;
    if ((profile.skills || []).includes(v)) { setSkillInput(""); return; }
    update("skills", [...(profile.skills || []), v]);
    setSkillInput("");
  };

  const handleImageUpload = async (file: File, kind: "avatar" | "cover") => {
    if (!user) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Image must be under 5MB"); return; }
    const path = `${user.id}/${kind}-${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
    const { error } = await supabase.storage.from("startup-assets").upload(path, file, { upsert: true });
    if (error) { toast.error("Upload failed"); return; }
    const { data: { publicUrl } } = supabase.storage.from("startup-assets").getPublicUrl(path);
    update(kind === "avatar" ? "avatar_url" : "cover_image_url", publicUrl);
    toast.success(`${kind === "avatar" ? "Avatar" : "Cover"} uploaded`);
  };

  const handleSave = async () => {
    if (!user) return;
    const parsed = profileSchema.safeParse({
      full_name: profile.full_name ?? undefined,
      headline: profile.headline ?? undefined,
      bio: profile.bio ?? undefined,
      linkedin_url: profile.linkedin_url ?? "",
      github_url: profile.github_url ?? "",
      portfolio_url: profile.portfolio_url ?? "",
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Invalid input");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("profiles").update({
      full_name: profile.full_name,
      headline: profile.headline,
      bio: profile.bio,
      avatar_url: profile.avatar_url,
      cover_image_url: profile.cover_image_url,
      interests: profile.interests,
      skills: profile.skills,
      linkedin_url: profile.linkedin_url || null,
      github_url: profile.github_url || null,
      portfolio_url: profile.portfolio_url || null,
    }).eq("user_id", user.id);
    setSaving(false);
    if (error) { toast.error("Save failed"); return; }
    toast.success("Profile updated");
    setEditing(false);
    refreshProfile();
  };

  const completion = (() => {
    let score = 0;
    const fields = [profile.full_name, profile.headline, profile.bio, profile.avatar_url, profile.cover_image_url];
    fields.forEach((f) => f && (score += 12));
    if ((profile.interests || []).length) score += 15;
    if ((profile.skills || []).length) score += 15;
    if (profile.linkedin_url || profile.github_url || profile.portfolio_url) score += 10;
    return Math.min(100, score);
  })();

  const initials = (profile.full_name || user?.email || "U").slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-muted/40 gradient-mesh">
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-sphere-blue/10 blur-3xl animate-float-slow" />
        <div className="absolute top-60 right-20 w-64 h-64 rounded-full bg-sphere-pink/10 blur-3xl animate-float" />
        <div className="absolute bottom-40 left-1/3 w-80 h-80 rounded-full bg-sphere-yellow/10 blur-3xl animate-float-slow" />
      </div>

      <FeedNavbar />

      <main className="max-w-[1100px] mx-auto px-4 lg:px-6 py-8 space-y-5">
        {loading ? (
          <Skeleton className="h-64 w-full rounded-2xl" />
        ) : (
          <>
            {/* Profile header */}
            <section className="glass-card rounded-2xl overflow-hidden animate-fade-in">
              {/* Cover */}
              <div className="relative h-44 sm:h-52 bg-gradient-to-br from-sphere-blue via-sphere-pink to-sphere-yellow">
                {profile.cover_image_url && (
                  <img src={profile.cover_image_url} alt="Cover" className="absolute inset-0 w-full h-full object-cover" />
                )}
                <label className="absolute top-3 right-3 cursor-pointer bg-white/80 backdrop-blur p-2 rounded-full shadow-md hover:bg-white transition-all">
                  <Camera className="w-4 h-4" />
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], "cover")} />
                </label>
              </div>

              {/* Avatar + name */}
              <div className="px-5 sm:px-8 pb-6 -mt-12">
                <div className="flex flex-col sm:flex-row sm:items-end gap-4 sm:justify-between">
                  <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                    <div className="relative w-24 h-24 rounded-2xl border-4 border-white shadow-lg bg-gradient-to-br from-sphere-blue to-sphere-pink flex items-center justify-center text-2xl font-display font-bold text-white overflow-hidden group">
                      {profile.avatar_url ? (
                        <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                      ) : initials}
                      <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                        <Camera className="w-5 h-5 text-white" />
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], "avatar")} />
                      </label>
                    </div>
                    <div className="flex-1 min-w-0 space-y-1 sm:pb-2">
                      {editing ? (
                        <input
                          value={profile.full_name || ""}
                          onChange={(e) => update("full_name", e.target.value)}
                          placeholder="Your name"
                          maxLength={80}
                          className="w-full font-display font-bold text-xl bg-white/70 backdrop-blur border border-white/60 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-sphere-blue/40"
                        />
                      ) : (
                        <h1 className="font-display font-bold text-2xl">{profile.full_name || "Your Name"}</h1>
                      )}
                      {editing ? (
                        <input
                          value={profile.headline || ""}
                          onChange={(e) => update("headline", e.target.value)}
                          placeholder="Aspiring Product Manager | AI Enthusiast"
                          maxLength={120}
                          className="w-full text-sm bg-white/70 backdrop-blur border border-white/60 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-sphere-blue/40"
                        />
                      ) : (
                        <p className="text-sm text-muted-foreground">{profile.headline || "Add a headline to introduce yourself"}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 sm:pb-2">
                    {editing ? (
                      <>
                        <button onClick={() => setEditing(false)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium bg-muted hover:bg-muted/80 transition-colors">
                          <X className="w-3.5 h-3.5" /> Cancel
                        </button>
                        <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[12px] font-semibold bg-foreground text-background hover:opacity-90 transition-opacity disabled:opacity-50">
                          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                          Save
                        </button>
                      </>
                    ) : (
                      <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[12px] font-semibold bg-foreground text-background hover:opacity-90 transition-opacity">
                        <Pencil className="w-3.5 h-3.5" /> Edit Profile
                      </button>
                    )}
                  </div>
                </div>

                {/* Bio */}
                <div className="mt-4">
                  {editing ? (
                    <textarea
                      value={profile.bio || ""}
                      onChange={(e) => update("bio", e.target.value)}
                      placeholder="Tell others about your interests and goals."
                      maxLength={500}
                      rows={3}
                      className="w-full text-sm bg-white/70 backdrop-blur border border-white/60 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sphere-blue/40 resize-none"
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {profile.bio || "Tell others about your interests and goals."}
                    </p>
                  )}
                </div>

                {/* Completion */}
                {completion < 80 && (
                  <div className="mt-4 p-3 rounded-xl bg-sphere-yellow/15 border border-sphere-yellow/30 flex items-center gap-3">
                    <Sparkles className="w-4 h-4 text-sphere-yellow shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-medium">Complete your profile to get better recommendations</p>
                      <div className="mt-1.5 h-1.5 bg-white/60 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-sphere-blue to-sphere-pink transition-all" style={{ width: `${completion}%` }} />
                      </div>
                    </div>
                    <span className="text-[11px] font-bold">{completion}%</span>
                  </div>
                )}
              </div>
            </section>

            {/* Two-column grid */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">
              <div className="space-y-5">
                {/* Interests */}
                <section className="glass-card rounded-2xl p-5 space-y-3 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-base">Your Interests</h2>
                    <span className="text-[10px] text-muted-foreground">Drives your feed</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {INTEREST_OPTIONS.map((opt) => {
                      const active = (profile.interests || []).includes(opt);
                      return (
                        <button
                          key={opt}
                          onClick={() => editing && toggleArr("interests", opt)}
                          disabled={!editing}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-medium transition-all ${
                            active ? "bg-sphere-blue/30 text-foreground shadow-sm" : "bg-white/60 text-muted-foreground hover:bg-white/80"
                          } ${editing ? "cursor-pointer" : "cursor-default"}`}
                        >
                          {active && <Check className="inline w-3 h-3 mr-1" />}
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Skills */}
                <section className="glass-card rounded-2xl p-5 space-y-3 animate-fade-in">
                  <h2 className="font-display font-bold text-base">Skills</h2>
                  <div className="flex flex-wrap gap-1.5">
                    {(profile.skills || []).map((s) => (
                      <span key={s} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-medium bg-sphere-green/25">
                        {s}
                        {editing && (
                          <button onClick={() => update("skills", (profile.skills || []).filter((x) => x !== s))}>
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </span>
                    ))}
                    {(profile.skills || []).length === 0 && !editing && (
                      <p className="text-[12px] text-muted-foreground">No skills added yet</p>
                    )}
                  </div>
                  {editing && (
                    <>
                      <div className="flex gap-2">
                        <input
                          value={skillInput}
                          onChange={(e) => setSkillInput(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                          placeholder="Add a skill (e.g. React)"
                          maxLength={40}
                          className="flex-1 text-sm bg-white/70 backdrop-blur border border-white/60 rounded-full px-4 py-1.5 focus:outline-none focus:ring-2 focus:ring-sphere-blue/40"
                        />
                        <button onClick={addSkill} className="px-3 py-1.5 rounded-full bg-foreground text-background text-[12px] font-semibold hover:opacity-90 transition-opacity">
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {SKILL_OPTIONS.filter((s) => !(profile.skills || []).includes(s)).map((s) => (
                          <button
                            key={s}
                            onClick={() => update("skills", [...(profile.skills || []), s])}
                            className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-white/50 text-muted-foreground hover:bg-white/80 transition-colors"
                          >
                            + {s}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </section>

                {/* Application history */}
                <section className="glass-card rounded-2xl p-5 space-y-3 animate-fade-in">
                  <h2 className="font-display font-bold text-base">Application History</h2>
                  {applications.length === 0 ? (
                    <div className="text-center py-6 text-muted-foreground">
                      <Inbox className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-[12px]">No applications yet</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {applications.map((a, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/50 hover:bg-white/70 transition-colors">
                          <div className="w-9 h-9 rounded-lg bg-sphere-blue/25 flex items-center justify-center shrink-0">
                            <Briefcase className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold truncate">{a.title}</p>
                            <p className="text-[10px] text-muted-foreground">Applied {a.date}</p>
                          </div>
                          <span className={`text-[10px] font-medium px-2.5 py-1 rounded-full ${
                            a.status === "Accepted" ? "bg-sphere-green/30" :
                            a.status === "Rejected" ? "bg-destructive/15 text-destructive" :
                            "bg-sphere-yellow/30"
                          }`}>
                            {a.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Liked posts */}
                <section className="glass-card rounded-2xl p-5 space-y-3 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-base">Liked Posts</h2>
                    <span className="text-[10px] text-muted-foreground">{likedPosts.length} recent</span>
                  </div>
                  {likedPosts.length === 0 ? (
                    <div className="text-center py-6 text-muted-foreground">
                      <Heart className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-[12px]">Posts you like will appear here</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {likedPosts.map((p) => (
                        <Link
                          key={p.id}
                          to={p.link}
                          className="flex items-center gap-3 p-3 rounded-xl bg-white/50 hover:bg-white/70 transition-colors"
                        >
                          <div className="w-9 h-9 rounded-lg bg-sphere-pink/25 flex items-center justify-center shrink-0">
                            <Heart className="w-4 h-4 fill-sphere-pink text-sphere-pink" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold truncate">{p.title}</p>
                            <p className="text-[10px] text-muted-foreground">{p.type}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </section>

                {/* Social links */}
                <section className="glass-card rounded-2xl p-5 space-y-3 animate-fade-in">
                  <h2 className="font-display font-bold text-base">Social Links</h2>
                  <div className="space-y-2">
                    {[
                      { icon: Linkedin, key: "linkedin_url" as const, placeholder: "LinkedIn URL" },
                      { icon: Github, key: "github_url" as const, placeholder: "GitHub URL" },
                      { icon: Globe, key: "portfolio_url" as const, placeholder: "Portfolio URL" },
                    ].map(({ icon: Icon, key, placeholder }) => (
                      <div key={key} className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/50">
                        <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
                        {editing ? (
                          <input
                            value={(profile[key] as string) || ""}
                            onChange={(e) => update(key, e.target.value)}
                            placeholder={placeholder}
                            maxLength={300}
                            className="flex-1 text-sm bg-transparent border-none focus:outline-none placeholder:text-muted-foreground/60"
                          />
                        ) : profile[key] ? (
                          <a href={profile[key] as string} target="_blank" rel="noopener noreferrer" className="text-sm text-sphere-blue hover:underline truncate">
                            {profile[key]}
                          </a>
                        ) : (
                          <span className="text-sm text-muted-foreground/60">{placeholder}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Right column */}
              <aside className="space-y-5">
                {/* Activity */}
                <section className="glass-card rounded-2xl p-5 space-y-3 animate-fade-in">
                  <h2 className="font-display font-bold text-base">Activity Summary</h2>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: "Saved", value: savedItems.length, icon: Bookmark, color: "bg-sphere-yellow/25" },
                      { label: "Applied", value: activity.applications, icon: Briefcase, color: "bg-sphere-blue/25" },
                      { label: "Events", value: activity.events, icon: Calendar, color: "bg-sphere-pink/25" },
                      { label: "Likes", value: activity.likes, icon: Heart, color: "bg-sphere-green/25" },
                    ].map((m) => (
                      <div key={m.label} className={`${m.color} rounded-xl p-3 text-center`}>
                        <m.icon className="w-4 h-4 mx-auto mb-1 text-foreground/70" />
                        <p className="font-display font-bold text-lg">{m.value}</p>
                        <p className="text-[10px] text-muted-foreground">{m.label}</p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Saved highlights */}
                <section className="glass-card rounded-2xl p-5 space-y-3 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-base">Saved Highlights</h2>
                    <Link to="/saved" className="text-[10px] text-sphere-blue hover:underline">See all</Link>
                  </div>
                  {savedPreview.length === 0 ? (
                    <p className="text-[12px] text-muted-foreground">Nothing saved yet</p>
                  ) : (
                    <div className="space-y-2">
                      {savedPreview.map((s, i) => (
                        <div key={i} className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/50 hover:bg-white/70 transition-colors">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sphere-blue to-sphere-pink flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {s.title[0]?.toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[12px] font-semibold truncate">{s.title}</p>
                            <p className="text-[10px] text-muted-foreground capitalize">{s.type}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Premium CTA */}
                <section className="glass-card rounded-2xl p-5 space-y-3 bg-gradient-to-br from-sphere-yellow/20 via-sphere-pink/15 to-sphere-blue/15 animate-fade-in">
                  <div className="flex items-center gap-2">
                    <Crown className="w-4 h-4 text-sphere-yellow" />
                    <h2 className="font-display font-bold text-sm">Upgrade to Premium</h2>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Contact creators directly, unlock premium content, and access advanced filters.
                  </p>
                  <Link to="/pricing" className="block text-center text-[11px] font-semibold bg-foreground text-background py-2 rounded-full hover:opacity-90 transition-opacity shadow-md">
                    Explore Premium
                  </Link>
                </section>
              </aside>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Profile;
