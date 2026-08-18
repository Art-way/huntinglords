import { unstable_cache } from "next/cache";
import { getDb } from "./db";
import type { SiteSettings } from "./models";

const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/;
const SAFE_FRAGMENT = /^#[A-Za-z][\w:.-]*$/;
const SAFE_PHONE = /^\+?[0-9(). -]{5,25}$/;
const MOJIBAKE_BULLET = "\u00e2\u20ac\u00a2";

export const isAllowedNavigationHref = (value: string) => {
  const href = value.trim();
  if (!href || CONTROL_CHARACTERS.test(href) || href.includes("\\")) return false;

  if (href.startsWith("/")) {
    if (href.startsWith("//")) return false;
    return !/^\/(?:admin|api)(?:[/?#]|$)/i.test(href);
  }

  if (href.startsWith("#")) return SAFE_FRAGMENT.test(href);

  if (href.toLowerCase().startsWith("mailto:")) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(href.slice(7));
  }

  if (href.toLowerCase().startsWith("tel:")) {
    return SAFE_PHONE.test(href.slice(4));
  }

  try {
    const url = new URL(href);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
};

export const defaultSiteSettings: SiteSettings = {
  key: "global",
  siteName: "Huntinglords",
  headerTagline: "FIELD NOTES • RECOVERY INTELLIGENCE",
  footerDescription: "An editorially independent guide to careful deer recovery, blood tracking and practical field equipment.",
  copyrightSuffix: "Built for the trail.",
  headerLinks: [
    { id: "deer-recovery", label: "Deer Recovery", href: "/deer-recovery", enabled: true, newTab: false },
    { id: "tracking-gear", label: "Tracking Gear", href: "/tracking-gear", enabled: true, newTab: false },
    { id: "rifle-carry", label: "Rifle Carry", href: "/rifle-carry", enabled: true, newTab: false },
    { id: "field-notes", label: "Field Notes", href: "/field-notes", enabled: true, newTab: false },
  ],
  footerColumns: [
    { id: "explore", title: "Explore", links: [
      { id: "deer-recovery", label: "Deer Recovery", href: "/deer-recovery", enabled: true, newTab: false },
      { id: "tracking-gear", label: "Tracking Gear", href: "/tracking-gear", enabled: true, newTab: false },
      { id: "rifle-carry", label: "Rifle Carry", href: "/rifle-carry", enabled: true, newTab: false },
    ] },
    { id: "trust", title: "Trust", links: [
      { id: "about", label: "About", href: "/about", enabled: true, newTab: false },
      { id: "how-we-test", label: "How We Evaluate Gear", href: "/how-we-test", enabled: true, newTab: false },
      { id: "editorial-policy", label: "Editorial Policy", href: "/editorial-policy", enabled: true, newTab: false },
      { id: "disclosure", label: "Disclosure", href: "/disclosure", enabled: true, newTab: false },
    ] },
  ],
  version: 1,
  updatedAt: new Date("2026-08-14T00:00:00.000Z"),
  updatedBy: null,
};

const repairTagline = (value: string) => value.replaceAll(MOJIBAKE_BULLET, "•");

const normalize = (stored?: Partial<SiteSettings> | null): SiteSettings => {
  const settings = { ...defaultSiteSettings, ...stored };
  return {
    ...settings,
    headerTagline: repairTagline(settings.headerTagline),
    headerLinks: stored?.headerLinks?.length ? stored.headerLinks : defaultSiteSettings.headerLinks,
    footerColumns: stored?.footerColumns?.length ? stored.footerColumns : defaultSiteSettings.footerColumns,
  };
};

const loadSiteSettings = unstable_cache(async () => {
  try {
    const settings = await (await getDb()).collection<SiteSettings>("site_settings").findOne({ key: "global" });
    return normalize(settings);
  } catch {
    return defaultSiteSettings;
  }
}, ["site-settings"], { tags: ["site-settings"] });

export const getSiteSettings = () => loadSiteSettings();
