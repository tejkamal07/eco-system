import { useState } from "react";
import { Check, Star, Rocket, Users, Sparkles, Zap, Shield, Eye, MessageCircle, BarChart3 } from "lucide-react";
import FeedNavbar from "@/components/feed/FeedNavbar";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const benefits = [
  { icon: Zap, title: "Early Access to High-Impact Startups", desc: "Get first look at breakthrough startups before they trend.", color: "sphere-blue" },
  { icon: Star, title: "Exclusive Events & Founder Sessions", desc: "Attend invite-only pitch nights, workshops, and dinners.", color: "sphere-yellow" },
  { icon: MessageCircle, title: "Direct Contact with Creators & Experts", desc: "Message mentors, advisors, and industry leaders directly.", color: "sphere-pink" },
  { icon: BarChart3, title: "Advanced Filters & Insights Dashboard", desc: "Unlock analytics, trend data, and personalized recommendations.", color: "sphere-green" },
  { icon: Eye, title: "Priority Application Visibility", desc: "Your project applications and profile get highlighted first.", color: "sphere-blue" },
  { icon: Shield, title: "Ad-Free Experience", desc: "Browse and discover without distractions or promoted content.", color: "sphere-pink" },
];

// Monthly prices in USD; yearly is computed at 20% off (rounded to nearest dollar).
const YEARLY_DISCOUNT = 0.2;
const plans = [
  {
    name: "Free",
    monthly: 0,
    desc: "Get started exploring the ecosystem.",
    color: "sphere-green",
    icon: Users,
    features: ["Browse startups & events", "Bookmark content", "Register for free events", "Submit content for review", "Basic search & discovery"],
    cta: "Get Started",
    popular: false,
  },
  {
    name: "Premium User",
    monthly: 12,
    desc: "Unlock the full discovery experience.",
    color: "sphere-blue",
    icon: Star,
    features: ["Everything in Free", "Premium insights & analytics", "Exclusive invite-only events", "Advanced search filters", "Personalized recommendations", "Direct messaging to creators"],
    cta: "Upgrade Now",
    popular: true,
  },
  {
    name: "Creator",
    monthly: 24,
    desc: "Publish, grow, and monetize your expertise.",
    color: "sphere-pink",
    icon: Sparkles,
    features: ["Everything in Premium", "Direct publishing tools", "Premium audience access", "Analytics dashboard", "Monetization tools", "Verified creator badge"],
    cta: "Start Creating",
    popular: false,
  },
  {
    name: "Startup Pro",
    monthly: 49,
    desc: "Showcase and scale your startup brand.",
    color: "sphere-yellow",
    icon: Rocket,
    features: ["Everything in Premium", "Featured startup listing", "Post events & challenges", "Post jobs & collaborations", "Startup analytics suite", "Priority support"],
    cta: "Launch Pro",
    popular: false,
  },
];

const faqs = [
  { q: "Can I switch plans later?", a: "Yes, you can upgrade or downgrade your plan at any time. Changes take effect at the start of your next billing period." },
  { q: "Is there a free trial for premium plans?", a: "Yes, all paid plans include a 14-day free trial. No credit card required to start." },
  { q: "What payment methods are accepted?", a: "We accept all major credit cards, PayPal, and bank transfers for annual plans." },
  { q: "Can I cancel anytime?", a: "Absolutely. There are no long-term contracts. Cancel anytime from your account settings." },
  { q: "Do you offer team or enterprise pricing?", a: "Yes, contact us for custom pricing for teams of 10+ members." },
];

const fmt = (n: number) => n.toLocaleString("en-US");

const Pricing = () => {
  const [yearly, setYearly] = useState<boolean>(() => {
    try { return localStorage.getItem("pricing_billing_cycle") === "yearly"; } catch { return false; }
  });

  const handleToggle = (next: boolean) => {
    setYearly(next);
    try { localStorage.setItem("pricing_billing_cycle", next ? "yearly" : "monthly"); } catch {}
  };

  // Total annual savings across paid plans (used for the headline pill)
  const totalSavings = plans.reduce((sum, p) => {
    if (p.monthly === 0) return sum;
    const yearlyMonthly = Math.round(p.monthly * (1 - YEARLY_DISCOUNT));
    return sum + (p.monthly * 12 - yearlyMonthly * 12);
  }, 0);

  return (
    <div className="min-h-screen bg-muted/40 gradient-mesh">
      {/* Background shapes */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-24 left-16 w-72 h-72 rounded-full bg-[hsl(var(--sphere-blue)/0.1)] blur-3xl animate-float-slow" />
        <div className="absolute top-72 right-16 w-60 h-60 rounded-full bg-[hsl(var(--sphere-pink)/0.08)] blur-3xl animate-float" />
        <div className="absolute bottom-32 left-1/4 w-80 h-80 rounded-full bg-[hsl(var(--sphere-yellow)/0.06)] blur-3xl animate-float-slow" />
      </div>

      <FeedNavbar />

      {/* Hero */}
      <div className="py-16 lg:py-20 text-center">
        <div className="max-w-[800px] mx-auto px-4">
          <h1 className="text-3xl lg:text-4xl font-display font-bold text-foreground leading-[1.1]">
            Unlock Premium Access to the Startup Ecosystem
          </h1>
          <p className="mt-3 text-muted-foreground text-[15px] max-w-lg mx-auto">
            Get exclusive insights, private events, and advanced collaboration opportunities.
          </p>

          {/* Toggle */}
          <div className="flex flex-col items-center gap-2 mt-8">
            <div className="inline-flex items-center gap-1 p-1 rounded-full glass-card">
              <button
                onClick={() => handleToggle(false)}
                className={`px-5 py-1.5 rounded-full text-sm font-medium transition-all ${
                  !yearly ? "bg-foreground text-background shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => handleToggle(true)}
                className={`px-5 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-1.5 ${
                  yearly ? "bg-foreground text-background shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Yearly
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${yearly ? "bg-sphere-green text-foreground" : "bg-sphere-green/40 text-foreground"}`}>
                  −20%
                </span>
              </button>
            </div>
            <p
              key={yearly ? "y" : "m"}
              className="text-[12px] text-muted-foreground animate-fade-in"
            >
              {yearly
                ? `🎉 Save up to $${fmt(totalSavings)}/yr across all paid plans · 2 months free`
                : "Switch to yearly and save up to 20%"}
            </p>
          </div>
        </div>
      </div>

      {/* Feature benefit cards */}
      <div className="max-w-[1100px] mx-auto px-4 lg:px-6 pb-12">
        <h2 className="font-display font-bold text-xl text-foreground text-center mb-6">What You Get with Premium</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {benefits.map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="glass-card rounded-2xl p-5 flex gap-3 hover:shadow-lg transition-shadow">
                <div className={`w-10 h-10 shrink-0 rounded-xl bg-${b.color}/20 flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 text-${b.color}`} />
                </div>
                <div>
                  <h4 className="font-display font-semibold text-sm text-foreground">{b.title}</h4>
                  <p className="text-[12px] text-muted-foreground mt-0.5">{b.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pricing cards */}
      <div className="max-w-[1200px] mx-auto px-4 lg:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {plans.map((p, i) => {
            const Icon = p.icon;
            const monthlyPrice = p.monthly;
            const yearlyMonthly = Math.round(p.monthly * (1 - YEARLY_DISCOUNT));
            const displayPrice = yearly ? yearlyMonthly : monthlyPrice;
            const yearlyTotal = yearlyMonthly * 12;
            const monthlyTotal = monthlyPrice * 12;
            const savings = monthlyTotal - yearlyTotal;
            return (
              <div
                key={p.name}
                className={`glass-card-hover rounded-2xl p-6 flex flex-col ${p.popular ? "ring-2 ring-sphere-blue/40 shadow-lg relative" : ""}`}
                style={{ animationDelay: `${i * 100}ms` }}
              >
                {p.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-bold px-3 py-1 rounded-full bg-sphere-blue text-white shadow-md">Most Popular</span>
                )}
                <div className={`w-10 h-10 rounded-xl bg-${p.color}/20 flex items-center justify-center mb-4`}>
                  <Icon className={`w-5 h-5 text-${p.color}`} />
                </div>
                <h3 className="font-display font-bold text-lg text-foreground">{p.name}</h3>
                <p className="text-sm text-muted-foreground mt-1 mb-4">{p.desc}</p>
                <div className="mb-4 min-h-[68px]">
                  <div className="flex items-baseline gap-1.5">
                    <span
                      key={`${p.name}-${yearly ? "y" : "m"}`}
                      className="text-3xl font-display font-bold text-foreground tabular-nums animate-fade-in"
                    >
                      ${fmt(displayPrice)}
                    </span>
                    {yearly && p.monthly > 0 && (
                      <span className="text-sm text-muted-foreground line-through tabular-nums">
                        ${fmt(monthlyPrice)}
                      </span>
                    )}
                    <span className="text-sm text-muted-foreground">{p.monthly === 0 ? "/forever" : "/mo"}</span>
                  </div>
                  {yearly && p.monthly > 0 && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 animate-fade-in">
                      <span className="text-[11px] text-muted-foreground">
                        ${fmt(yearlyTotal)}/yr billed annually
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sphere-green/30 text-foreground">
                        Save ${fmt(savings)}
                      </span>
                    </div>
                  )}
                  {!yearly && p.monthly > 0 && (
                    <div className="mt-1.5 text-[11px] text-muted-foreground">
                      Billed monthly · cancel anytime
                    </div>
                  )}
                </div>
                <ul className="space-y-2 mb-6 flex-1">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check className={`w-4 h-4 text-${p.color} shrink-0 mt-0.5`} />
                      {f}
                    </li>
                  ))}
                </ul>
                <button className={`w-full text-sm font-semibold py-2.5 rounded-full transition-all active:scale-[0.97] ${p.popular ? "bg-foreground text-background hover:opacity-90 shadow-md" : "border border-border hover:bg-muted/60"}`}>
                  {p.cta}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* FAQ */}
      <div className="max-w-[700px] mx-auto px-4 lg:px-6 py-16">
        <h2 className="font-display font-bold text-2xl text-foreground text-center mb-8">Frequently Asked Questions</h2>
        <Accordion type="single" collapsible className="space-y-2">
          {faqs.map((f, i) => (
            <AccordionItem key={i} value={`faq-${i}`} className="glass-card rounded-xl border-0 px-4">
              <AccordionTrigger className="text-sm font-medium text-foreground hover:no-underline">{f.q}</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
};

export default Pricing;
