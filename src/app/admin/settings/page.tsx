import type { Metadata } from "next";
import { SiteSettingsForm } from "@/components/site-settings-form";
import { getSiteSettings } from "@/lib/site-settings";

export const metadata: Metadata = { title: "Site settings" };

export default async function SiteSettingsPage() {
  const settings = await getSiteSettings();
  const initial = {
    siteName: settings.siteName,
    headerTagline: settings.headerTagline,
    footerDescription: settings.footerDescription,
    copyrightSuffix: settings.copyrightSuffix,
    headerLinks: settings.headerLinks,
    footerColumns: settings.footerColumns,
  };

  return (
    <div className="mx-auto max-w-6xl">
      <div className="eyebrow">Appearance and navigation</div>
      <h1 className="serif mt-2 text-4xl text-[var(--forest)]">Site settings</h1>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-500">
        Manage the independent Huntinglords identity, public header navigation and footer without editing code.
      </p>
      <div className="mt-8">
        <SiteSettingsForm initial={initial} />
      </div>
    </div>
  );
}
