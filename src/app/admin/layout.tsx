import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Compass,
  ExternalLink,
  Files,
  FolderTree,
  LogOut,
  Plus,
  Settings,
} from "lucide-react";
import { getUser } from "@/lib/auth";
import { logoutAction } from "./actions";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Huntinglords Admin" },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
};

const navigationItems = [
  { Icon: BarChart3, label: "Overview", href: "/admin", external: false },
  { Icon: BookOpen, label: "Posts", href: "/admin/posts", external: false },
  { Icon: Plus, label: "New post", href: "/admin/posts/new", external: false },
  { Icon: Files, label: "Pages", href: "/admin/pages", external: false },
  { Icon: FolderTree, label: "Categories", href: "/admin/categories", external: false },
  { Icon: Settings, label: "Settings", href: "/admin/settings", external: false },
  { Icon: ExternalLink, label: "View site", href: "/", external: true },
] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (!user) redirect("/admin/login");

  return (
    <div data-private-shell className="min-h-screen bg-[#f1eee6]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-[#102a22] p-6 text-white lg:block">
        <Link href="/admin" className="flex items-center gap-3" aria-label="Huntinglords admin overview">
          <Compass aria-hidden="true" />
          <b className="serif text-xl">Huntinglords</b>
        </Link>
        <nav aria-label="Admin navigation" className="mt-10 grid gap-2 text-sm">
          {navigationItems.map(({ Icon, label, href, external }) => (
            <Link
              key={label}
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-white/70 transition hover:bg-white/10 hover:text-white focus-visible:bg-white/10 focus-visible:text-white"
            >
              <Icon aria-hidden="true" size={18} />
              {label}
            </Link>
          ))}
        </nav>
        <form action={logoutAction} className="absolute bottom-6">
          <button className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/55 hover:bg-white/10 hover:text-white">
            <LogOut aria-hidden="true" size={17} /> Sign out
          </button>
        </form>
      </aside>

      <main className="min-h-screen lg:ml-64">
        <header className="flex min-h-20 items-center justify-between gap-4 border-b border-[#d8d4c8] bg-white px-4 py-4 sm:px-7">
          <div className="min-w-0">
            <b className="block text-sm sm:inline">Editorial Desk</b>
            <small className="block truncate text-slate-400 sm:ml-3 sm:inline">{user.name}</small>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link href="/admin/posts/new" className="btn btn-dark px-3 text-xs sm:px-5 sm:text-sm">
              <Plus aria-hidden="true" size={16} /> <span className="hidden sm:inline">New post</span><span className="sm:hidden">New</span>
            </Link>
            <form action={logoutAction} className="lg:hidden">
              <button aria-label="Sign out" title="Sign out" className="grid size-10 place-items-center rounded-full border border-[#d8d4c8] text-slate-500 hover:bg-[#f5f2eb]">
                <LogOut aria-hidden="true" size={17} />
              </button>
            </form>
          </div>
        </header>

        <nav aria-label="Mobile admin navigation" className="overflow-x-auto border-b border-[#27483e] bg-[#102a22] text-white lg:hidden">
          <div className="flex min-w-max items-center gap-1 px-3 py-2">
            {navigationItems.map(({ Icon, label, href, external }) => (
              <Link
                key={label}
                href={href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-white/75 hover:bg-white/10 hover:text-white"
              >
                <Icon aria-hidden="true" size={15} /> {label}
              </Link>
            ))}
          </div>
        </nav>

        <div className="p-4 sm:p-6 lg:p-10">{children}</div>
      </main>
    </div>
  );
}
