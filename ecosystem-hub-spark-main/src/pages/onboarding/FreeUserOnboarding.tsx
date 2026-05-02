import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const interestOptions = ["Technology", "AI", "Fashion", "Art", "Business", "Health", "Sustainability"];
const purposeOptions = ["Learning", "Networking", "Job Opportunities", "Investment Discovery"];

const FreeUserOnboarding = () => {
  const navigate = useNavigate();
  const { user, refreshProfile } = useAuth();
  const [interests, setInterests] = useState<string[]>([]);
  const [country, setCountry] = useState("");
  const [purpose, setPurpose] = useState("");
  const [loading, setLoading] = useState(false);

  const toggleInterest = (interest: string) => {
    setInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const handleFinish = async () => {
    if (!user) return;
    setLoading(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        country: country || null,
        interests,
        purpose: purpose || null,
        onboarding_completed: true,
      })
      .eq("user_id", user.id);
    setLoading(false);
    if (error) {
      toast.error("Failed to save profile");
      return;
    }
    await refreshProfile();
    toast.success("Welcome to StartupSphere!");
    navigate("/");
  };

  return (
    <div className="min-h-screen gradient-mesh flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-20 right-10 w-32 h-32 rounded-full bg-primary/20 blur-2xl animate-float" />
      <div className="absolute bottom-20 left-10 w-36 h-36 rounded-full bg-accent/20 blur-2xl animate-float-slow" />

      <div className="w-full max-w-lg relative z-10">
        <div className="glass-card rounded-2xl p-8 space-y-6">
          <div className="space-y-3">
            <Progress value={66} className="h-2 rounded-full" />
            <p className="text-xs text-muted-foreground text-center">Step 2 of 3</p>
          </div>

          <div className="text-center space-y-1">
            <h2 className="text-xl font-semibold text-foreground">Personalize your experience</h2>
            <p className="text-sm text-muted-foreground">Help us show you the most relevant content</p>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <Label>Country</Label>
              <input
                type="text"
                placeholder="e.g. United States"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
            </div>

            <div className="space-y-2">
              <Label>Interests</Label>
              <div className="flex flex-wrap gap-2">
                {interestOptions.map((interest) => (
                  <button
                    key={interest}
                    onClick={() => toggleInterest(interest)}
                    className={`pill-tag text-xs ${
                      interests.includes(interest)
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Purpose</Label>
              <Select onValueChange={setPurpose}>
                <SelectTrigger className="rounded-xl h-11">
                  <SelectValue placeholder="What brings you here?" />
                </SelectTrigger>
                <SelectContent>
                  {purposeOptions.map((opt) => (
                    <SelectItem key={opt} value={opt.toLowerCase()}>{opt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            onClick={handleFinish}
            disabled={loading}
            className="w-full h-11 rounded-xl font-medium hover:-translate-y-0.5 transition-all duration-300 shadow-md hover:shadow-lg"
          >
            {loading ? "Saving..." : "Finish Setup"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FreeUserOnboarding;
