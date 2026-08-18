import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getPublishedPosts } from "@/lib/data";
import { PostCard } from "@/components/post-card";

type SearchParams = Promise<{ q?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const { q } = await searchParams;
  return {
    title: q ? `Search results for “${q.slice(0, 60)}”` : "Field Notes",
    description: "Deer recovery, tracking gear and rifle carry field notes.",
    alternates: { canonical: "/field-notes" },
    robots: q ? { index: false, follow: true } : { index: true, follow: true },
  };
}
const startingPoints = [
  ["Deer Recovery", "Read the hit, choose the wait and work the trail carefully.", "/deer-recovery"],
  ["Tracking Gear", "Lights, markers and small tools that solve real recovery problems.", "/tracking-gear"],
  ["Rifle Carry", "Secure carry methods for moving through brush with both hands free.", "/rifle-carry"],
];

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const { q } = await searchParams;
  let items: any[] = [];
  try { items = await getPublishedPosts(24, q); } catch {}
  return <main>
    <section className="noise bg-[#163d31] pb-20 pt-40 text-white"><div className="container"><div className="eyebrow text-[#efb16c]">Recovery library</div><h1 className="display mt-4 text-6xl">Field Notes</h1><p className="mt-4 max-w-xl text-lg leading-7 text-white/65">Practical guidance for reading sign, choosing equipment and moving safely on the recovery trail.</p></div></section>
    <section className="bg-[#f7f3ea] py-20"><div className="container">
      <form className="mb-12 flex max-w-xl gap-2"><input className="field" name="q" defaultValue={q} placeholder="Search field notes..." aria-label="Search field notes"/><button className="btn btn-dark">Search</button></form>
      {items.length ? <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">{items.map(item => <PostCard key={item.post.id} item={item}/>)}</div> : <div><div className="mb-8"><span className="eyebrow">Choose a starting point</span><h2 className="display mt-3 text-4xl text-[var(--forest)]">What do you need on the trail?</h2></div><div className="grid gap-5 md:grid-cols-3">{startingPoints.map(([title, copy, href], index) => <Link href={href} key={title} className="group rounded-3xl border border-[#d8cebd] bg-white p-8 transition hover:-translate-y-1 hover:border-[#bd702e] hover:shadow-xl"><span className="eyebrow text-[#a45f27]">0{index + 1}</span><h2 className="display mt-8 text-3xl text-[var(--forest)]">{title}</h2><p className="mt-4 text-sm leading-6 text-slate-600">{copy}</p><ArrowUpRight className="mt-8 text-[#bd702e] transition group-hover:rotate-45"/></Link>)}</div></div>}
    </div></section>
  </main>;
}
