import { useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { toast } from "sonner";
import { Eye, EyeOff, Upload, Check } from "lucide-react";

type AccountType = "free_user" | "creator" | "startup";

const INTEREST_CHIPS = ["Technology", "AI", "Business", "Fashion", "Art", "Health", "Sustainability"];
const CONTENT_TYPES = ["Articles", "Videos", "Tutorials", "Case Studies", "Newsletter", "Webinars"];
const LOOKING_FOR = ["Investors", "Co-founders", "Freelancers", "Customers", "Mentors", "Partnerships"];
const INDUSTRIES = ["Technology", "AI", "Fintech", "HealthTech", "EdTech", "Fashion", "SaaS", "Sustainability"];
const STAGES = ["Idea", "MVP", "Early Stage", "Growth", "Scaling"];
const PURPOSES = ["Learning", "Networking", "Job opportunities", "Explore startups", "Investment discovery"];
const EXPERTISE = ["AI", "Design", "Business", "Marketing", "Development"];

const Signup = () => {
  const navigate = useNavigate();
  const [accountType, setAccountType] = useState<AccountType>("free_user");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);

  // Common fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [country, setCountry] = useState("");

  // Free user
  const [interests, setInterests] = useState<string[]>([]);
  const [purpose, setPurpose] = useState("");

  // Creator
  const [headline, setHeadline] = useState("");
  const [expertise, setExpertise] = useState("");
  const [contentTypes, setContentTypes] = useState<string[]>([]);
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [personalWebsite, setPersonalWebsite] = useState("");
  const [monetization, setMonetization] = useState(false);
  const [shortBio, setShortBio] = useState("");

  // Startup
  const [startupName, setStartupName] = useState("");
  const [tagline, setTagline] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [industry, setIndustry] = useState("");
  const [stage, setStage] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [location, setLocation] = useState("");
  const [lookingFor, setLookingFor] = useState<string[]>([]);
  const [shortDescription, setShortDescription] = useState("");
  const [twitterUrl, setTwitterUrl] = useState("");
  const [pitchDeckUrl, setPitchDeckUrl] = useState("");

  const toggleChip = useCallback((list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, item: string) => {
    setList(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);
  }, []);

  const progress = accountType === "free_user" ? 50 : accountType === "creator" ? 50 : 50;

  const handleGoogleSignup = async () => {
    const { error } = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (error) toast.error("Google signup failed");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) { toast.error("Passwords don't match"); return; }
    if (!agreed) { toast.error("Please agree to Terms and Privacy Policy"); return; }
    if (password.length < 6) { toast.error("Password must be at least 6 characters"); return; }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) { toast.error(error.message); setLoading(false); return; }
    const userId = data.user?.id;
    if (!userId) { toast.error("Signup failed"); setLoading(false); return; }

    // Update profile with role
    await supabase.from("profiles").update({
      role: accountType,
      full_name: fullName,
      country,
      interests: accountType === "free_user" ? interests : null,
      purpose: accountType === "free_user" ? purpose : null,
      onboarding_completed: true,
    }).eq("user_id", userId);

    // Role-specific profile
    if (accountType === "creator") {
      await supabase.from("creator_profiles").insert({
        user_id: userId,
        headline,
        expertise_categories: expertise ? [expertise] : [],
        content_types: contentTypes,
        portfolio_link: portfolioUrl || null,
        linkedin_link: linkedinUrl || null,
        short_bio: shortBio || null,
        interested_in_monetization: monetization,
      });
    } else if (accountType === "startup") {
      await supabase.from("startup_profiles").insert({
        user_id: userId,
        startup_name: startupName,
        tagline: tagline || null,
        website_url: websiteUrl || null,
        industry: industry || null,
        stage: stage || null,
        location: location || null,
        short_description: shortDescription || null,
        looking_for: lookingFor,
      });
    }

    setLoading(false);
    toast.success("Check your email to confirm your account!");
    navigate("/");
  };

  const passwordStrength = password.length === 0 ? 0 : password.length < 6 ? 25 : password.length < 10 ? 50 : /[A-Z]/.test(password) && /\d/.test(password) ? 100 : 75;

  return (
    <div className="min-h-screen gradient-mesh flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background shapes */}
      <div className="absolute top-16 right-16 w-36 h-36 rounded-full bg-secondary/20 blur-2xl animate-float" />
      <div className="absolute bottom-16 left-16 w-28 h-28 rounded-full bg-primary/20 blur-2xl animate-float-slow" />
      <div className="absolute top-1/2 right-1/4 w-24 h-24 rounded-full bg-accent/20 blur-2xl animate-float" />

      <div className="w-full max-w-4xl relative z-10 my-8">
        <div className="glass-card rounded-2xl p-8 md:p-10 space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <Link to="/" className="inline-block">
              <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                Startup<span className="text-gradient">Sphere</span>
              </h1>
            </Link>
            <h2 className="text-xl font-bold text-foreground">Create your StartupSphere account</h2>
            <p className="text-sm text-muted-foreground">Choose how you want to use the platform</p>
          </div>

          {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Account Type</span>
              <span>Profile Details</span>
              <span>Complete</span>
            </div>
            <Progress value={progress} className="h-1.5" />
          </div>

          {/* Google */}
          <Button onClick={handleGoogleSignup} variant="outline" className="w-full h-12 rounded-xl font-medium gap-3 hover:-translate-y-0.5 transition-all duration-300 shadow-sm hover:shadow-md">
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Continue with Google
          </Button>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">or sign up with email</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Account Type Selector */}
            <div className="space-y-2">
              <Label>Select Account Type *</Label>
              <Select value={accountType} onValueChange={(v) => setAccountType(v as AccountType)}>
                <SelectTrigger className="rounded-xl h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="free_user">🌍 Free User — Browse & Explore</SelectItem>
                  <SelectItem value="creator">✍️ Creator — Publish & Grow</SelectItem>
                  <SelectItem value="startup">🚀 Startup — Build & Scale</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Dynamic Form Content */}
            <div key={accountType} className="animate-fade-in">
              {accountType === "free_user" && <FreeUserForm {...{ fullName, setFullName, email, setEmail, password, setPassword, confirmPassword, setConfirmPassword, showPassword, setShowPassword, country, setCountry, interests, toggleChip: (item: string) => toggleChip(interests, setInterests, item), purpose, setPurpose, passwordStrength }} />}
              {accountType === "creator" && <CreatorForm {...{ fullName, setFullName, email, setEmail, password, setPassword, confirmPassword, setConfirmPassword, showPassword, setShowPassword, headline, setHeadline, expertise, setExpertise, contentTypes, toggleContentType: (item: string) => toggleChip(contentTypes, setContentTypes, item), portfolioUrl, setPortfolioUrl, linkedinUrl, setLinkedinUrl, personalWebsite, setPersonalWebsite, monetization, setMonetization, shortBio, setShortBio, passwordStrength }} />}
              {accountType === "startup" && <StartupForm {...{ fullName, setFullName, email, setEmail, password, setPassword, confirmPassword, setConfirmPassword, showPassword, setShowPassword, startupName, setStartupName, tagline, setTagline, websiteUrl, setWebsiteUrl, industry, setIndustry, stage, setStage, teamSize, setTeamSize, location, setLocation, lookingFor, toggleLookingFor: (item: string) => toggleChip(lookingFor, setLookingFor, item), shortDescription, setShortDescription, linkedinUrl, setLinkedinUrl, twitterUrl, setTwitterUrl, pitchDeckUrl, setPitchDeckUrl, passwordStrength }} />}
            </div>

            {/* Terms */}
            <div className="flex items-center gap-2">
              <Checkbox id="terms" checked={agreed} onCheckedChange={(v) => setAgreed(v === true)} />
              <Label htmlFor="terms" className="text-sm font-normal cursor-pointer">
                I agree to <span className="text-primary">Terms</span> and <span className="text-primary">Privacy Policy</span> *
              </Label>
            </div>

            <Button type="submit" disabled={loading || !agreed} className="w-full h-12 rounded-xl font-medium hover:-translate-y-0.5 transition-all duration-300 shadow-md hover:shadow-lg text-base">
              {loading ? "Creating account..." : "Create Account"}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="text-primary font-medium hover:underline">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

/* ─── Shared Components ─── */
const PasswordField = ({ password, setPassword, showPassword, setShowPassword, strength }: any) => (
  <div className="space-y-2">
    <Label>Password *</Label>
    <div className="relative">
      <Input type={showPassword ? "text" : "password"} placeholder="••••••••" value={password} onChange={(e: any) => setPassword(e.target.value)} required className="rounded-xl h-11 pr-10" />
      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
    {password && (
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1 rounded-full bg-muted overflow-hidden">
          <div className={`h-full rounded-full transition-all ${strength >= 75 ? 'bg-[hsl(var(--sphere-green))]' : strength >= 50 ? 'bg-accent' : 'bg-destructive'}`} style={{ width: `${strength}%` }} />
        </div>
        <span className="text-xs text-muted-foreground">{strength >= 75 ? 'Strong' : strength >= 50 ? 'Medium' : 'Weak'}</span>
      </div>
    )}
  </div>
);

const ChipSelector = ({ items, selected, toggle, label }: { items: string[]; selected: string[]; toggle: (item: string) => void; label: string }) => (
  <div className="space-y-2">
    <Label>{label}</Label>
    <div className="flex flex-wrap gap-2">
      {items.map(item => (
        <button key={item} type="button" onClick={() => toggle(item)}
          className={`pill-tag text-xs ${selected.includes(item) ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-muted text-muted-foreground hover:bg-primary/20'}`}>
          {selected.includes(item) && <Check className="inline h-3 w-3 mr-1" />}{item}
        </button>
      ))}
    </div>
  </div>
);

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h3 className="text-sm font-semibold text-foreground border-b border-border/50 pb-2 mb-4">{children}</h3>
);

/* ─── Free User Form ─── */
const FreeUserForm = (p: any) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div>
      <SectionTitle>Basic Profile</SectionTitle>
      <div className="space-y-4">
        <div className="space-y-2"><Label>Full Name *</Label><Input placeholder="John Doe" value={p.fullName} onChange={(e: any) => p.setFullName(e.target.value)} required className="rounded-xl h-11" /></div>
        <div className="space-y-2"><Label>Email *</Label><Input type="email" placeholder="you@example.com" value={p.email} onChange={(e: any) => p.setEmail(e.target.value)} required className="rounded-xl h-11" /></div>
        <PasswordField password={p.password} setPassword={p.setPassword} showPassword={p.showPassword} setShowPassword={p.setShowPassword} strength={p.passwordStrength} />
        <div className="space-y-2"><Label>Confirm Password *</Label><Input type="password" placeholder="••••••••" value={p.confirmPassword} onChange={(e: any) => p.setConfirmPassword(e.target.value)} required className="rounded-xl h-11" /></div>
        <div className="space-y-2"><Label>Country</Label><Input placeholder="Your country" value={p.country} onChange={(e: any) => p.setCountry(e.target.value)} className="rounded-xl h-11" /></div>
      </div>
    </div>
    <div>
      <SectionTitle>Interests & Purpose</SectionTitle>
      <div className="space-y-4">
        <ChipSelector items={INTEREST_CHIPS} selected={p.interests} toggle={p.toggleChip} label="Select your interests" />
        <div className="space-y-2">
          <Label>Purpose of joining</Label>
          <Select value={p.purpose} onValueChange={p.setPurpose}>
            <SelectTrigger className="rounded-xl h-11"><SelectValue placeholder="Select purpose" /></SelectTrigger>
            <SelectContent>
              {PURPOSES.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  </div>
);

/* ─── Creator Form ─── */
const CreatorForm = (p: any) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    <div>
      <SectionTitle>Creator Identity</SectionTitle>
      <div className="space-y-4">
        <div className="space-y-2"><Label>Full Name *</Label><Input placeholder="Jane Creator" value={p.fullName} onChange={(e: any) => p.setFullName(e.target.value)} required className="rounded-xl h-11" /></div>
        <div className="space-y-2"><Label>Email *</Label><Input type="email" placeholder="you@example.com" value={p.email} onChange={(e: any) => p.setEmail(e.target.value)} required className="rounded-xl h-11" /></div>
        <PasswordField password={p.password} setPassword={p.setPassword} showPassword={p.showPassword} setShowPassword={p.setShowPassword} strength={p.passwordStrength} />
        <div className="space-y-2"><Label>Confirm Password *</Label><Input type="password" placeholder="••••••••" value={p.confirmPassword} onChange={(e: any) => p.setConfirmPassword(e.target.value)} required className="rounded-xl h-11" /></div>
        <div className="space-y-2"><Label>Headline</Label><Input placeholder="AI Educator, Product Designer" value={p.headline} onChange={(e: any) => p.setHeadline(e.target.value)} className="rounded-xl h-11" /></div>
        <div className="space-y-2">
          <Label>Primary Expertise</Label>
          <Select value={p.expertise} onValueChange={p.setExpertise}>
            <SelectTrigger className="rounded-xl h-11"><SelectValue placeholder="Select expertise" /></SelectTrigger>
            <SelectContent>{EXPERTISE.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
    </div>
    <div>
      <SectionTitle>Content Profile</SectionTitle>
      <div className="space-y-4">
        <ChipSelector items={CONTENT_TYPES} selected={p.contentTypes} toggle={p.toggleContentType} label="Content Types" />
        <div className="space-y-2"><Label>Portfolio URL</Label><Input placeholder="https://portfolio.com" value={p.portfolioUrl} onChange={(e: any) => p.setPortfolioUrl(e.target.value)} className="rounded-xl h-11" /></div>
        <div className="space-y-2"><Label>LinkedIn URL</Label><Input placeholder="https://linkedin.com/in/you" value={p.linkedinUrl} onChange={(e: any) => p.setLinkedinUrl(e.target.value)} className="rounded-xl h-11" /></div>
        <div className="space-y-2"><Label>Personal Website</Label><Input placeholder="https://yoursite.com" value={p.personalWebsite} onChange={(e: any) => p.setPersonalWebsite(e.target.value)} className="rounded-xl h-11" /></div>
      </div>
    </div>
    <div>
      <SectionTitle>Creator Preferences</SectionTitle>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label>Interested in monetization</Label>
          <Switch checked={p.monetization} onCheckedChange={p.setMonetization} />
        </div>
        <div className="space-y-2">
          <Label>Short Bio <span className="text-muted-foreground text-xs">({p.shortBio.length}/300)</span></Label>
          <Textarea placeholder="Tell us about yourself..." value={p.shortBio} onChange={(e: any) => p.setShortBio(e.target.value.slice(0, 300))} className="rounded-xl min-h-[120px]" />
        </div>
      </div>
    </div>
  </div>
);

/* ─── Startup Form ─── */
const StartupForm = (p: any) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    <div>
      <SectionTitle>Startup Information</SectionTitle>
      <div className="space-y-4">
        <div className="space-y-2"><Label>Full Name *</Label><Input placeholder="Founder Name" value={p.fullName} onChange={(e: any) => p.setFullName(e.target.value)} required className="rounded-xl h-11" /></div>
        <div className="space-y-2"><Label>Email *</Label><Input type="email" placeholder="you@example.com" value={p.email} onChange={(e: any) => p.setEmail(e.target.value)} required className="rounded-xl h-11" /></div>
        <PasswordField password={p.password} setPassword={p.setPassword} showPassword={p.showPassword} setShowPassword={p.setShowPassword} strength={p.passwordStrength} />
        <div className="space-y-2"><Label>Confirm Password *</Label><Input type="password" placeholder="••••••••" value={p.confirmPassword} onChange={(e: any) => p.setConfirmPassword(e.target.value)} required className="rounded-xl h-11" /></div>
        <div className="space-y-2"><Label>Startup Name *</Label><Input placeholder="Your Startup" value={p.startupName} onChange={(e: any) => p.setStartupName(e.target.value)} required className="rounded-xl h-11" /></div>
        <div className="space-y-2"><Label>Tagline</Label><Input placeholder="One-line pitch" value={p.tagline} onChange={(e: any) => p.setTagline(e.target.value)} className="rounded-xl h-11" /></div>
        <div className="space-y-2"><Label>Website URL</Label><Input placeholder="https://startup.com" value={p.websiteUrl} onChange={(e: any) => p.setWebsiteUrl(e.target.value)} className="rounded-xl h-11" /></div>
        <div className="space-y-2">
          <Label>Industry</Label>
          <Select value={p.industry} onValueChange={p.setIndustry}>
            <SelectTrigger className="rounded-xl h-11"><SelectValue placeholder="Select industry" /></SelectTrigger>
            <SelectContent>{INDUSTRIES.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
    </div>
    <div>
      <SectionTitle>Business Details</SectionTitle>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Startup Stage</Label>
          <Select value={p.stage} onValueChange={p.setStage}>
            <SelectTrigger className="rounded-xl h-11"><SelectValue placeholder="Select stage" /></SelectTrigger>
            <SelectContent>{STAGES.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-2"><Label>Team Size</Label><Input placeholder="e.g. 5" value={p.teamSize} onChange={(e: any) => p.setTeamSize(e.target.value)} className="rounded-xl h-11" /></div>
        <div className="space-y-2"><Label>Location</Label><Input placeholder="City, Country" value={p.location} onChange={(e: any) => p.setLocation(e.target.value)} className="rounded-xl h-11" /></div>
        <div className="space-y-2">
          <Label>Short Description</Label>
          <Textarea placeholder="What does your startup do?" value={p.shortDescription} onChange={(e: any) => p.setShortDescription(e.target.value)} className="rounded-xl min-h-[100px]" />
        </div>
      </div>
    </div>
    <div>
      <SectionTitle>Goals & Links</SectionTitle>
      <div className="space-y-4">
        <ChipSelector items={LOOKING_FOR} selected={p.lookingFor} toggle={p.toggleLookingFor} label="Looking for" />
        <div className="space-y-2"><Label>LinkedIn</Label><Input placeholder="https://linkedin.com/company/..." value={p.linkedinUrl} onChange={(e: any) => p.setLinkedinUrl(e.target.value)} className="rounded-xl h-11" /></div>
        <div className="space-y-2"><Label>Twitter</Label><Input placeholder="https://twitter.com/..." value={p.twitterUrl} onChange={(e: any) => p.setTwitterUrl(e.target.value)} className="rounded-xl h-11" /></div>
        <div className="space-y-2"><Label>Pitch Deck URL</Label><Input placeholder="https://deck.com/..." value={p.pitchDeckUrl} onChange={(e: any) => p.setPitchDeckUrl(e.target.value)} className="rounded-xl h-11" /></div>
      </div>
    </div>
  </div>
);

export default Signup;
