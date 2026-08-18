import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getSiteSettings } from "@/lib/site-settings";

export async function PublicChrome({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  return <><a className="skip-link" href="#main-content">Skip to content</a><SiteHeader settings={settings}/><div id="main-content">{children}</div><SiteFooter settings={settings}/></>;
}
