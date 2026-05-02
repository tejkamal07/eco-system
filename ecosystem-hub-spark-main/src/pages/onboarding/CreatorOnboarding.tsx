import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const expertiseOptions = ["AI", "Business", "Design", "Marketing", "Development", "Productivity"];
const contentTypeOptions = ["Articles", "Videos", "Tutorials", "Case Studies", "Newsletter"];

const CreatorOnboarding = () => {
  const navigate = useNavigate();
  const { user, refreshProfile } = useAuth();
  const [headline, setHeadline] = useState("");
  const [expertise, setExpertise] = useState<string[]>([]);
  const [shortBio, setShortBio] = useState("");
  const [portfolioLink, setPortfolioLink] = useState("");
  const [linkedinLink, setLinkedinLink] = useState("");
  const [contentTypes, setContentTypes] = useState<string[]>([]);
  const [monetization, setMonetization] = useState(false);
  const [loading, setLoading] = useState(false);

  const toggleExpertise = (item: string) => {
    setExpertise((prev) => prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]);
  };

  const toggleContentType = (item: string) => {
    setContentTypes((prev) => prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]);
  };

  const handleFinish = async () => {
    if (!user) return;
    setLoading(true);

    const { error: creatorError } = await supabase.from("creator_profiles").insert({
      user_id: user.id,
      headline,
      expertise_categories: expertise,
      short_bio: shortBio,
      portfolio_link: portfolioLink || null,
      linkedin_link: linkedinLink || null,
      content_types: contentTypes,
      interested_in_monetization: monetization,
    });

    if (!creatorError) {
      await supabase.from("profiles").update({ onboarding_completed: true }).eq("user_id", user.id);
    }

    setLoading(false);
    if (creatorError) {
      toast.error("Failed to save creator profile");
      return;
    }
    await refreshProfile();
    toast.success("Creator profile created!");
    navigate("/");
  };

  return (
    <div className="min-h-screen gradient-mesh flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-16 left-16 w-36 h-36 rounded-full bg-secondary/20 blur-2xl animate-float" />
      <div className="absolute bottom-16 right-16 w-28 h-28 rounded-full bg-primary/20 blur-2xl animate-float-slow" />

      <div className="w-full max-w-lg relative z-10">
        <div className="glass-card rounded-2xl p-8 space-y-6 max-h-[90vh] overflow-y-auto">
          <div className="space-y-3">
            <Progress value={80} className="h-2 rounded-full" />
            <p className="text-xs text-muted-foreground text-center">Creator Profile Setup</p>
          </div>

          <div className="text-center space-y-1">
            <h2 className="text-xl font-semibold text-foreground">Complete Creator Profile</h2>
            <p className="text-sm text-muted-foreground">Set up your creator presence on StartupSphere</p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Headline</Label>
              <Input placeholder="e.g. AI educator, product designer" value={headline} onChange={(e) => setHeadline(e.target.value)} className="rounded-xl h-11 focus:ring-primary/40 focus:ring-2 transition-shadow" />
            </div>

            <div className="space-y-2">
              <Label>Expertise Categories</Label>
              <div className="flex flex-wrap gap-2">
                {expertiseOptions.map((item) => (
                  <button key={item} onClick={() => toggleExpertise(item)} className={`pill-tag text-xs ${expertise.includes(item) ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Short Bio</Label>
              <Textarea placeholder="Tell us about yourself..." value={shortBio} onChange={(e) => setShortBio(e.target.value)} className="rounded-xl focus:ring-primary/40 focus:ring-2 transition-shadow" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Portfolio Link</Label>
                <Input placeholder="https://..." value={portfolioLink} onChange={(e) => setPortfolioLink(e.target.value)} className="rounded-xl h-11 focus:ring-primary/40 focus:ring-2 transition-shadow" />
              </div>
              <div className="space-y-2">
                <Label>LinkedIn</Label>
                <Input placeholder="https://linkedin.com/in/..." value={linkedinLink} onChange={(e) => setLinkedinLink(e.target.value)} className="rounded-xl h-11 focus:ring-primary/40 focus:ring-2 transition-shadow" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Content Types</Label>
              <div className="flex flex-wrap gap-2">
                {contentTypeOptions.map((item) => (
                  <button key={item} onClick={() => toggleContentType(item)} className={`pill-tag text-xs ${contentTypes.includes(item) ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox id="monetization" checked={monetization} onCheckedChange={(v) => setMonetization(v === true)} />
              <Label htmlFor="monetization" className="text-sm font-normal cursor-pointer">Interested in monetization tools</Label>
            </div>
          </div>

          <Button onClick={handleFinish} disabled={loading} className="w-full h-11 rounded-xl font-medium hover:-translate-y-0.5 transition-all duration-300 shadow-md hover:shadow-lg">
            {loading ? "Saving..." : "Complete Creator Profile"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CreatorOnboarding;
