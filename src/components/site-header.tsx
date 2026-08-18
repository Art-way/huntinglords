import Link from "next/link";
import { Compass, Menu, Search } from "lucide-react";
import type { SiteSettings } from "@/lib/models";

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const links=settings.headerLinks.filter(link=>link.enabled);
  return <header className="absolute z-40 w-full border-b border-white/15 text-white">
    <div className="container flex h-20 items-center justify-between">
      <Link href="/" aria-label={`${settings.siteName} home`} className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full border border-white/30"><Compass size={21}/></span>
        <span><b className="serif text-2xl tracking-tight">{settings.siteName}</b><small className="block text-[9px] tracking-[.19em] text-white/65">{settings.headerTagline}</small></span>
      </Link>
      <nav className="desktop-nav flex items-center gap-7 text-sm font-bold">
        {links.map(link=><Link href={link.href} target={link.newTab?"_blank":undefined} rel={link.newTab?"noopener noreferrer":undefined} key={link.id}>{link.label}</Link>)}<Link href="/field-notes" aria-label="Search field notes"><Search size={19}/></Link>
      </nav>
      <details className="relative md:hidden">
        <summary className="grid h-10 w-10 cursor-pointer list-none place-items-center rounded-full border border-white/25" aria-label="Open navigation"><Menu size={20}/></summary>
        <nav className="absolute right-0 top-14 grid w-56 gap-1 rounded-2xl border border-white/10 bg-[#102a22] p-3 shadow-2xl">
          {links.map(link=><Link className="rounded-xl px-4 py-3 hover:bg-white/10" href={link.href} target={link.newTab?"_blank":undefined} rel={link.newTab?"noopener noreferrer":undefined} key={link.id}>{link.label}</Link>)}
        </nav>
      </details>
    </div>
  </header>;
}
