import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Compass, PenTool, Rocket } from "lucide-react";

const roles = [
  {
    key: "free_user" as const,
    title: "Explore (Free User)",
    description: "Browse startups, events, opportunities and insights",
    button: "Continue as Explorer",
    icon: Compass,
    accent: "bg-primary/20 border-primary/30",
    iconColor: "text-primary-foreground bg-primary/60",
    route: "/onboarding/free",
  },
  {
    key: "creator" as const,
    title: "Creator",
    description: "Publish articles, videos, insights and build audience",
    button: "Join as Creator",
    icon: PenTool,
    accent: "bg-secondary/20 border-secondary/30",
    iconColor: "text-secondary-foreground bg-secondary/60",
    route: "/onboarding/creator",
  },
  {
    key: "startup" as const,
    title: "Startup",
    description: "Showcase your startup, post opportunities and grow network",
    button: "Register Startup",
    icon: Rocket,
    accent: "bg-accent/20 border-accent/30",
    iconColor: "text-accent-foreground bg-accent/60",
    route: "/onboarding/startup",
  },
];

const RoleSelection = () => {
  const navigate = useNavigate();
  const { user, refreshProfile } = useAuth();

  const selectRole = async (role: typeof roles[number]) => {
    if (!user) {
      toast.error("Please log in first");
      navigate("/login");
      return;
    }
    const { error } = await supabase
      .from("profiles")
      .update({ role: role.key })
      .eq("user_id", user.id);

    if (error) {
      toast.error("Failed to set role");
      return;
    }
    await refreshProfile();
    navigate(role.route);
  };

  return (
    <div className="min-h-screen gradient-mesh flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-10 left-20 w-40 h-40 rounded-full bg-primary/15 blur-3xl animate-float" />
      <div className="absolute bottom-10 right-20 w-48 h-48 rounded-full bg-secondary/15 blur-3xl animate-float-slow" />
      <div className="absolute top-1/3 right-1/3 w-32 h-32 rounded-full bg-accent/15 blur-3xl animate-float" />

      <div className="w-full max-w-3xl relative z-10 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            How do you want to use StartupSphere?
          </h1>
          <p className="text-muted-foreground">Choose your primary role. You can upgrade later.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {roles.map((role) => (
            <div
              key={role.key}
              className={`glass-card-hover rounded-2xl p-6 border ${role.accent} flex flex-col items-center text-center space-y-4 cursor-pointer group`}
              onClick={() => selectRole(role)}
            >
              <div className={`w-14 h-14 rounded-xl ${role.iconColor} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                <role.icon className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">{role.title}</h3>
              <p className="text-sm text-muted-foreground flex-1">{role.description}</p>
              <Button className="w-full rounded-xl hover:-translate-y-0.5 transition-all duration-300">
                {role.button}
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;
