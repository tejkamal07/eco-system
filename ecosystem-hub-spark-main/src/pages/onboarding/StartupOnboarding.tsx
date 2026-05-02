import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const industries = ["Technology", "AI", "Fintech", "HealthTech", "Fashion", "SaaS", "EdTech", "Sustainability"];
const stages = ["Idea", "MVP", "Early Stage", "Growth", "Scaling"];
const lookingForOptions = ["Investors", "Cofounders", "Freelancers", "Customers", "Mentors"];

const StartupOnboarding = () => {
  const navigate = useNavigate();
  const { user, refreshProfile } = useAuth();
  const [startupName, setStartupName] = useState("");
  const [tagline, setTagline] = useState("");
  const [industry, setIndustry] = useState("");
  const [stage, setStage] = useState("");
  const [location, setLocation] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [lookingFor, setLookingFor] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const toggleLookingFor = (item: string) => {
    setLookingFor((prev) => prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]);
  };

  const handleFinish = async () => {
    if (!user || !startupName.trim()) {
      toast.error("Startup name is required");
      return;
    }
    setLoading(true);

    const { error: startupError } = await supabase.from("startup_profiles").insert({
      user_id: user.id,
      startup_name: startupName,
      tagline: tagline || null,
      industry: industry || null,
      stage: stage || null,
      location: location || null,
      website_url: websiteUrl || null,
      short_description: shortDescription || null,
      looking_for: lookingFor,
    });

    if (!startupError) {
      await supabase.from("profiles").update({ onboarding_completed: true }).eq("user_id", user.id);
    }

    setLoading(false);
    if (startupError) {
      toast.error("Failed to create startup profile");
      return;
    }
    await refreshProfile();
    toast.success("Startup profile created!");
    navigate("/");
  };

  return (
    <div className="min-h-screen gradient-mesh flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-10 right-20 w-40 h-40 rounded-full bg-accent/20 blur-2xl animate-float" />
      <div className="absolute bottom-10 left-20 w-32 h-32 rounded-full bg-secondary/20 blur-2xl animate-float-slow" />

      <div className="w-full max-w-lg relative z-10">
        <div className="glass-card rounded-2xl p-8 space-y-6 max-h-[90vh] overflow-y-auto">
          <div className="space-y-3">
            <Progress value={80} className="h-2 rounded-full" />
            <p className="text-xs text-muted-foreground text-center">Startup Profile Setup</p>
          </div>

          <div className="text-center space-y-1">
            <h2 className="text-xl font-semibold text-foreground">Create Startup Profile</h2>
            <p className="text-sm text-muted-foreground">Showcase your startup on StartupSphere</p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Startup Name *</Label>
              <Input placeholder="Your startup name" value={startupName} onChange={(e) => setStartupName(e.target.value)} required className="rounded-xl h-11 focus:ring-primary/40 focus:ring-2 transition-shadow" />
            </div>

            <div className="space-y-2">
              <Label>Tagline</Label>
              <Input placeholder="One-liner that describes your startup" value={tagline} onChange={(e) => setTagline(e.target.value)} className="rounded-xl h-11 focus:ring-primary/40 focus:ring-2 transition-shadow" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Industry</Label>
                <Select onValueChange={setIndustry}>
                  <SelectTrigger className="rounded-xl h-11"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {industries.map((i) => <SelectItem key={i} value={i.toLowerCase()}>{i}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Stage</Label>
                <Select onValueChange={setStage}>
                  <SelectTrigger className="rounded-xl h-11"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {stages.map((s) => <SelectItem key={s} value={s.toLowerCase()}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Location</Label>
                <Input placeholder="City, Country" value={location} onChange={(e) => setLocation(e.target.value)} className="rounded-xl h-11 focus:ring-primary/40 focus:ring-2 transition-shadow" />
              </div>
              <div className="space-y-2">
                <Label>Website URL</Label>
                <Input placeholder="https://..." value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} className="rounded-xl h-11 focus:ring-primary/40 focus:ring-2 transition-shadow" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Short Description</Label>
              <Textarea placeholder="What does your startup do?" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} className="rounded-xl focus:ring-primary/40 focus:ring-2 transition-shadow" />
            </div>

            <div className="space-y-2">
              <Label>Looking for</Label>
              <div className="flex flex-wrap gap-2">
                {lookingForOptions.map((item) => (
                  <button key={item} onClick={() => toggleLookingFor(item)} className={`pill-tag text-xs ${lookingFor.includes(item) ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Button onClick={handleFinish} disabled={loading} className="w-full h-11 rounded-xl font-medium hover:-translate-y-0.5 transition-all duration-300 shadow-md hover:shadow-lg">
            {loading ? "Creating..." : "Create Startup Profile"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default StartupOnboarding;
