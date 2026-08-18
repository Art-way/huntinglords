import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Compass } from "lucide-react";
import { getUser } from "@/lib/auth";
import { loginAction } from "@/app/admin/actions";

export const metadata: Metadata = { title: "Editorial Desk", robots: { index: false, follow: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getUser()) redirect("/admin");
  const { error } = await searchParams;
  return <main data-private-shell className="grid min-h-screen place-items-center bg-[#102a22] px-5"><form action={loginAction} className="w-full max-w-md rounded-3xl bg-[#f7f4ec] p-9 shadow-2xl"><Compass className="text-[var(--copper)]" size={34}/><div className="eyebrow mt-6">Editorial desk</div><h1 className="serif mt-2 text-4xl text-[var(--forest)]">Welcome back.</h1><p className="mt-2 text-sm text-slate-500">Manage the Huntinglords publishing system.</p>{error?<p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">Invalid email or password.</p>:null}<div className="mt-7 grid gap-4"><label className="admin-label">Email<input className="field" name="email" type="email" autoComplete="email" required/></label><label className="admin-label">Password<input className="field" name="password" type="password" autoComplete="current-password" required/></label><button className="btn btn-primary mt-2">Sign in</button></div></form></main>;
}
