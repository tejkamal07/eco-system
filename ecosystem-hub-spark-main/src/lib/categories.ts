// Central category registry powering the dynamic /category/:slug hub.
// Each category exposes a slug used in routing, plus `matchTerms` used for
// case-insensitive matching against tag arrays / industry / skills fields
// across startups, posts, events, projects, and creators.

import {
  Globe,
  Palette,
  Brain,
  Megaphone,
  Blocks,
  Banknote,
  HeartPulse,
  Cloud,
  Layers,
  BarChart3,
  type LucideIcon,
} from "lucide-react";

export type CategoryAccent = "sphere-blue" | "sphere-pink" | "sphere-yellow" | "sphere-green";

export interface CategoryDef {
  slug: string;
  name: string;
  description: string;
  icon: LucideIcon;
  accent: CategoryAccent;
  /** Lower-case tokens that we attempt to match against tag arrays / fields. */
  matchTerms: string[];
}

export const CATEGORIES: CategoryDef[] = [
  {
    slug: "web-development",
    name: "Web Development",
    description: "Frontend, backend, and full-stack web innovation.",
    icon: Globe,
    accent: "sphere-blue",
    matchTerms: ["web development", "web", "frontend", "backend", "full stack", "fullstack", "react", "next.js", "nextjs", "node", "saas dashboard"],
  },
  {
    slug: "design-creative",
    name: "Design & Creative",
    description: "UI/UX, branding, and creative product design.",
    icon: Palette,
    accent: "sphere-pink",
    matchTerms: ["design", "design & creative", "ui", "ux", "ui/ux", "ui ux", "product design", "branding", "creative", "graphic design"],
  },
  {
    slug: "ai-machine-learning",
    name: "AI & Machine Learning",
    description: "Applied AI, ML, and data-driven products.",
    icon: Brain,
    accent: "sphere-green",
    matchTerms: ["ai", "artificial intelligence", "ai & machine learning", "machine learning", "ml", "deep learning", "nlp", "data science", "generative ai"],
  },
  {
    slug: "social-media-marketing",
    name: "Social Media Marketing",
    description: "Growth, social, and creator marketing strategies.",
    icon: Megaphone,
    accent: "sphere-yellow",
    matchTerms: ["social media", "social media marketing", "marketing", "growth", "growth marketing", "content marketing", "seo"],
  },
  {
    slug: "blockchain",
    name: "Blockchain",
    description: "Web3, crypto, and decentralized systems.",
    icon: Blocks,
    accent: "sphere-blue",
    matchTerms: ["blockchain", "web3", "crypto", "defi", "nft", "smart contracts"],
  },
  {
    slug: "fintech",
    name: "Fintech",
    description: "Finance, payments, and banking innovation.",
    icon: Banknote,
    accent: "sphere-green",
    matchTerms: ["fintech", "finance", "payments", "banking", "investing"],
  },
  {
    slug: "healthtech",
    name: "HealthTech",
    description: "Health, wellness, and medical technology.",
    icon: HeartPulse,
    accent: "sphere-pink",
    matchTerms: ["healthtech", "health", "medical", "wellness", "biotech"],
  },
  {
    slug: "saas",
    name: "SaaS",
    description: "B2B software-as-a-service products.",
    icon: Cloud,
    accent: "sphere-blue",
    matchTerms: ["saas", "b2b", "software", "platform"],
  },
  {
    slug: "product-management",
    name: "Product Management",
    description: "Product strategy, roadmap, and discovery.",
    icon: Layers,
    accent: "sphere-yellow",
    matchTerms: ["product management", "product", "pm", "product strategy", "product manager"],
  },
  {
    slug: "marketing-analytics",
    name: "Marketing Analytics",
    description: "Data, attribution, and performance analytics.",
    icon: BarChart3,
    accent: "sphere-pink",
    matchTerms: ["marketing analytics", "analytics", "data analytics", "performance marketing", "attribution"],
  },
];

export const getCategoryBySlug = (slug?: string) =>
  CATEGORIES.find((c) => c.slug === slug);

/**
 * Returns true if any provided value (string or array of strings)
 * contains any of the category's match terms.
 */
export const matchesCategory = (
  category: CategoryDef,
  ...values: Array<string | null | undefined | string[]>
): boolean => {
  const haystack = values
    .flatMap((v) => (Array.isArray(v) ? v : v ? [v] : []))
    .map((v) => v.toLowerCase());
  if (!haystack.length) return false;
  return category.matchTerms.some((term) =>
    haystack.some((h) => h.includes(term))
  );
};
