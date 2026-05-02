import { useState, FormEvent } from "react";
import { Link } from "react-router-dom";
import { Mail, Linkedin, Twitter, Instagram, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { toast } from "sonner";
import { z } from "zod";

const quickLinks = [
  { label: "Home", to: "/" },
  { label: "Discover Startups", to: "/discover" },
  { label: "Events", to: "/events" },
  { label: "Projects", to: "/projects" },
  { label: "Top Creators", to: "/creators" },
  { label: "Explore Premium", to: "/pricing" },
];

const resourceLinks = [
  { label: "Blog", to: "#" },
  { label: "Help Center", to: "#" },
  { label: "Privacy Policy", to: "#" },
  { label: "Terms of Service", to: "#" },
  { label: "FAQs", to: "#" },
];

const socials = [
  { Icon: Linkedin, href: "#", label: "LinkedIn" },
  { Icon: Twitter, href: "#", label: "Twitter" },
  { Icon: Instagram, href: "#", label: "Instagram" },
];

const emailSchema = z.string().trim().email({ message: "Please enter a valid email address" }).max(255);

const Footer = () => {
  const { ref, visible } = useScrollReveal(0.1);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    const result = emailSchema.safeParse(email);
    if (!result.success) {
      toast.error(result.error.issues[0].message);
      return;
    }
    setSubmitting(true);
    // Simulated POST /newsletter/subscribe
    await new Promise((r) => setTimeout(r, 600));
    setSubmitting(false);
    setEmail("");
    toast.success("Subscribed successfully!");
  };

  return (
    <footer
      ref={ref}
      className={`relative transition-all duration-700 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      }`}
    >
      {/* Gradient blur background */}
      <div className="absolute inset-0 -z-10 overflow-hidden rounded-t-[28px]">
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, hsl(var(--sphere-blue) / 0.25) 0%, hsl(var(--sphere-pink) / 0.20) 35%, hsl(var(--sphere-yellow) / 0.18) 70%, hsl(var(--sphere-green) / 0.22) 100%)",
          }}
        />
        <div className="absolute inset-0 bg-white/40 backdrop-blur-2xl" />
      </div>

      <div className="border-t border-white/40 rounded-t-[28px]">
        <div className="section-padding py-14">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {/* Brand */}
            <div className="space-y-4 group">
              <Link to="/" className="flex items-center gap-2.5">
                <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-br from-sphere-blue via-sphere-pink to-sphere-yellow flex items-center justify-center shadow-lg transition-all duration-300 group-hover:shadow-[0_0_24px_hsl(var(--sphere-pink)/0.6)] group-hover:scale-105">
                  <Sparkles className="w-5 h-5 text-white" strokeWidth={2.5} />
                </div>
                <span className="font-display font-bold text-lg">StartupSphere</span>
              </Link>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
                Connecting startups, creators, and opportunities in one ecosystem.
              </p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Mail className="w-3.5 h-3.5" />
                <a
                  href="mailto:support@startupsphere.com"
                  className="hover:text-foreground transition-colors"
                >
                  support@startupsphere.com
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-display font-semibold text-sm mb-4 tracking-wide">Quick Links</h4>
              <ul className="space-y-2.5">
                {quickLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="group inline-flex text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                    >
                      <span className="relative">
                        {link.label}
                        <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-gradient-to-r from-sphere-blue to-sphere-pink transition-all duration-300 group-hover:w-full" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h4 className="font-display font-semibold text-sm mb-4 tracking-wide">Resources</h4>
              <ul className="space-y-2.5">
                {resourceLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="group inline-flex text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                    >
                      <span className="relative">
                        {link.label}
                        <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-gradient-to-r from-sphere-pink to-sphere-yellow transition-all duration-300 group-hover:w-full" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Community + Newsletter */}
            <div className="space-y-5">
              <div>
                <h4 className="font-display font-semibold text-sm mb-2 tracking-wide">Stay in the loop</h4>
                <p className="text-xs text-muted-foreground mb-3">
                  Reach out for partnerships or get weekly ecosystem updates.
                </p>
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="h-10 bg-white/60 backdrop-blur border-white/60 rounded-xl text-sm focus-visible:ring-sphere-blue/50"
                    aria-label="Email address"
                  />
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="h-10 px-4 rounded-xl bg-gradient-to-r from-sphere-blue to-sphere-pink text-foreground hover:shadow-[0_0_20px_hsl(var(--sphere-pink)/0.5)] hover:scale-[1.03] transition-all duration-200 border-0"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              </div>

              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2.5">Follow us</p>
                <div className="flex gap-2.5">
                  {socials.map(({ Icon, href, label }) => (
                    <a
                      key={label}
                      href={href}
                      aria-label={label}
                      className="w-9 h-9 rounded-full bg-white/60 backdrop-blur border border-white/60 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-white/80 hover:shadow-[0_0_16px_hsl(var(--sphere-blue)/0.5)] hover:scale-110 transition-all duration-200"
                    >
                      <Icon className="w-4 h-4" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-12 pt-6 border-t border-white/50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground">
              © 2026 StartupSphere. All rights reserved.
            </p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <Link to="#" className="hover:text-foreground transition-colors">Privacy</Link>
              <span className="opacity-40">|</span>
              <Link to="#" className="hover:text-foreground transition-colors">Terms</Link>
              <span className="opacity-40">|</span>
              <Link to="#" className="hover:text-foreground transition-colors">Cookies</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
