import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const formatDate = (value?: Date | null) => value ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(value) : "Draft";
export const slugify = (v: string) => v.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const articleCategorySlugs = new Set(["deer-recovery", "tracking-gear", "rifle-carry"]);

export const articleBasePath = (categorySlug?: string | null) =>
  articleCategorySlugs.has(categorySlug ?? "") ? `/${categorySlug}` : "/field-notes";

export const articlePath = (slug: string, categorySlug?: string | null) =>
  `${articleBasePath(categorySlug)}/${slug}`;

export const safeCanonicalPath = (value: FormDataEntryValue | null) => {
  const canonical = String(value ?? "").trim();
  if (!canonical) return null;
  if (!canonical.startsWith("/") || canonical.startsWith("//")) return null;

  try {
    const parsed = new URL(canonical, siteUrl);
    const configuredOrigin = new URL(siteUrl).origin;
    if (parsed.origin !== configuredOrigin || parsed.username || parsed.password || parsed.hash) return null;
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return null;
  }
};
