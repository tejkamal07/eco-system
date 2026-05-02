/**
 * Returns a deterministic DiceBear avatar URL for a given seed.
 * Falls back to a generated illustration when no real avatar URL is provided.
 */
export const getAvatarUrl = (
  realUrl: string | null | undefined,
  seed: string,
  style: "avataaars" | "initials" | "shapes" | "thumbs" | "lorelei" | "notionists" = "lorelei",
): string => {
  if (realUrl && realUrl.trim().length > 0) return realUrl;
  const safeSeed = encodeURIComponent(seed || "user");
  // pastel palette aligned with the design system
  const bg = "B6C6F5,F5B6E5,F5E5B6,B6F5C6";
  return `https://api.dicebear.com/7.x/${style}/svg?seed=${safeSeed}&backgroundColor=${bg}&radius=50`;
};
