import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Compass, Footprints, ShieldCheck, Target, Wind } from "lucide-react";
import { getPublishedPosts } from "@/lib/data";
import { PostCard } from "@/components/post-card";
import { siteUrl } from "@/lib/utils";
import { getSiteSettings } from "@/lib/site-settings";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export const dynamic = "force-dynamic";

const disciplines = ["SHOT ASSESSMENT", "WAIT-TIME DECISIONS", "BLOOD INTERPRETATION", "TRAIL MARKING", "RECOVERY GEAR", "SECURE RIFLE CARRY"];
const recoverySteps = [
  ["01", "ASSESS", "Replay the impact, the deer’s reaction and its direction of travel."],
  ["02", "WAIT", "Let the likely hit and the available evidence set the recovery window."],
  ["03", "INTERPRET", "Read blood color, droplets, tracks and disturbed cover together."],
  ["04", "RECOVER", "Mark each confirmed sign, control the search and move safely."],
];

export default async function Home() {
  let items: any[] = [];
  const settings=await getSiteSettings();
  try { items = await getPublishedPosts(6); } catch {}
  const schema = [
    { "@context": "https://schema.org", "@type": "Organization", "@id": `${siteUrl}/#organization`, name: settings.siteName, url: siteUrl, logo: { "@type": "ImageObject", url: `${siteUrl}/publisher-logo.png`, contentUrl: `${siteUrl}/publisher-logo.png`, width: 512, height: 512 } },
    { "@context": "https://schema.org", "@type": "WebSite", "@id": `${siteUrl}/#website`, name: settings.siteName, url: siteUrl, publisher: { "@id": `${siteUrl}/#organization` }, potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${siteUrl}/field-notes?q={search_term_string}` }, "query-input": "required name=search_term_string" } },
  ];
  return <main className="overflow-hidden">
    <section className="noise relative min-h-[900px] bg-[#07130f] text-white">
      <Image src="/images/huntinglords-hero.webp" alt="Hunter tracking through an autumn hardwood forest at dawn" fill preload sizes="100vw" className="object-cover object-[62%_center]"/>
      <div className="hero-vignette absolute inset-0"/>
      <div className="absolute right-[7%] top-36 hidden h-36 w-36 place-items-center rounded-full glass xl:grid"><div className="compass-orbit relative grid h-20 w-20 place-items-center rounded-full border border-[#e5a45e]/40"><Compass className="float text-[#e5a45e]" size={34}/><span className="absolute -bottom-8 text-[9px] tracking-[.28em] text-white/55">TRUE NORTH</span></div></div>
      <div className="container relative z-10 flex min-h-[900px] items-center pt-24"><div className="max-w-[760px]">
        <div className="reveal flex items-center gap-4"><span className="h-px w-14 bg-[#d38a41]"/><span className="eyebrow text-[#efa65e]">Deer recovery, read from the ground up</span></div>
        <h1 className="display reveal-2 mt-7 text-[clamp(4rem,8.5vw,8.7rem)] leading-[.81]"><span className="block">Read the</span>{" "}<span className="outline-text block italic">sign.</span>{" "}<span className="block text-[#efbd82]">Own the trail.</span></h1>
        <div className="reveal-3 mt-10 grid max-w-2xl gap-7 md:grid-cols-[1fr_auto]"><p className="max-w-lg border-l border-white/25 pl-6 text-lg leading-8 text-white/70">Practical answers for what comes next: when to wait, what the blood means and how to follow the trail without pushing the deer.</p><Link href="/deer-recovery" className="group grid h-28 w-28 place-items-center rounded-full bg-[#c9782d] text-center text-[11px] font-black uppercase tracking-[.12em] transition hover:scale-105 hover:bg-[#e18b3c]">Start<br/>tracking <ArrowUpRight className="transition group-hover:translate-x-1" size={18}/></Link></div>
      </div></div>
      <div className="absolute bottom-0 left-0 right-0 z-10 border-t border-white/15"><div className="container flex h-20 items-center justify-between text-[10px] font-black tracking-[.16em] text-white/50"><span>READ IMPACT. MARK THE LAST SIGN.</span><span className="hidden items-center gap-3 sm:flex">FOLLOW THE RECOVERY TRAIL <ArrowDown size={15}/></span><span>LEAVE NOTHING TO GUESSWORK.</span></div></div>
    </section>

    <section className="overflow-hidden border-y border-[#d2c8b5] bg-[#e9dfcd] py-4 text-[#173c30]"><div className="ticker">{[...disciplines, ...disciplines].map((item, index) => <span className="flex items-center gap-6 px-7 text-xs font-black tracking-[.18em]" key={`${item}-${index}`}>{item}<Target size={15} className="text-[#bd702e]"/></span>)}</div></section>

    <section className="relative bg-[#f5f0e6] py-28"><div className="container grid gap-16 lg:grid-cols-[.8fr_1.2fr]">
      <div className="lg:sticky lg:top-24 lg:self-start"><span className="eyebrow">Before you take the trail</span><h2 className="display mt-5 text-6xl leading-[.92] text-[#123a2e]">Every sign changes the next move.</h2><p className="mt-7 max-w-md text-base leading-7 text-slate-600">A good recovery starts before the first step. Note the deer’s reaction, mark where it stood, and let the evidence—not adrenaline—set the pace.</p><div className="mt-9 flex items-center gap-4 text-xs font-black tracking-[.12em] text-[#9a5d29]"><span className="grid h-11 w-11 place-items-center rounded-full border border-[#9a5d29]/35"><Wind size={18}/></span>FOR LOW LIGHT,<br/>THICK COVER & HARD CALLS</div></div>
      <div className="grid gap-4">{recoverySteps.map(([number, title, copy]) => <div className="group relative overflow-hidden rounded-3xl border border-[#d5ccbd] bg-white p-7 transition hover:-translate-y-1 hover:border-[#be7432] hover:shadow-xl md:p-9" key={number}><div className="grid items-center gap-5 md:grid-cols-[70px_160px_1fr_auto]"><span className="display text-5xl text-[#c77832]">{number}</span><h3 className="text-xs font-black tracking-[.22em] text-[#143d31]">{title}</h3><p className="text-sm leading-6 text-slate-500">{copy}</p><ArrowUpRight className="text-[#c77832] transition group-hover:rotate-45"/></div><div className="absolute bottom-0 left-0 h-[2px] w-0 bg-[#c77832] transition-all duration-500 group-hover:w-full"/></div>)}</div>
    </div></section>

    <section className="relative bg-[#0b211a] py-28 text-white"><div className="absolute inset-y-0 right-0 w-1/2 opacity-20" style={{background:"radial-gradient(circle at 60% 40%,#c77b35,transparent 55%)"}}/><div className="container relative">
      <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end"><div><span className="eyebrow text-[#e8a45e]">Field resources</span><h2 className="display mt-4 max-w-3xl text-6xl leading-[.9]">The details that<br/><i className="text-[#efbd82]">decide the recovery.</i></h2></div><Link className="btn border border-white/20 hover:bg-white/10" href="/field-notes">Browse field notes <ArrowRight size={17}/></Link></div>
      <div className="mt-16 grid gap-6 lg:grid-cols-[1.25fr_.75fr]">
        <Link href="/deer-recovery/deer-blood-color-chart" className="magazine-card editorial-shadow group relative min-h-[520px] overflow-hidden rounded-[2rem]"><Image src="/images/articles/deer-blood-color-chart.webp" alt="Deer blood color and pattern field guide" fill sizes="(max-width:1024px) 100vw, 60vw" className="cover object-cover object-center"/><div className="absolute inset-0 bg-gradient-to-t from-black via-black/15 to-transparent"/><div className="absolute inset-x-0 bottom-0 p-9"><span className="eyebrow text-[#efb16c]">Quick-reference guide</span><h3 className="display mt-3 max-w-xl text-5xl">What Deer Blood Can Tell You</h3><div className="mt-5 flex items-center justify-between border-t border-white/20 pt-5 text-xs font-bold tracking-wider text-white/60"><span>COLOR / PATTERN / HIT / WAIT TIME</span><ArrowUpRight className="arrow text-[#efb16c]"/></div></div></Link>
        <div className="grid gap-6"><Link href="/tracking-gear" className="magazine-card group rounded-[2rem] border border-white/15 bg-[#173c31] p-8 transition hover:bg-[#1e4a3d]"><BookOpen className="text-[#eaa75f]"/><span className="eyebrow mt-20 block text-[#eaa75f]">Tracking essentials</span><h3 className="display mt-3 text-4xl">A recovery kit worth carrying after dark.</h3><ArrowUpRight className="arrow mt-7 text-[#eaa75f]"/></Link><Link href="/rifle-carry" className="magazine-card group rounded-[2rem] bg-[#d7893e] p-8 text-[#102a22] transition hover:bg-[#e39a52]"><ShieldCheck/><span className="eyebrow mt-14 block text-[#593012]">Hands-free movement</span><h3 className="display mt-3 text-4xl">Secure the rifle. Keep both hands available.</h3><ArrowUpRight className="arrow mt-7"/></Link></div>
      </div>
    </div></section>

    <section className="bg-[#f7f3ea] py-28"><div className="container">
      <div className="grid items-end gap-8 md:grid-cols-[1fr_auto]"><div><span className="eyebrow">From the trail</span><h2 className="display mt-4 text-6xl text-[#133b2f]">Field notes.</h2></div><div className="max-w-sm text-sm leading-6 text-slate-500">Straight answers for the decisions that determine whether a trail ends in recovery or regret.</div></div>
      {items.length ? <div className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">{items.map(item => <PostCard key={item.post.id} item={item}/>)}</div> : <div className="mt-14 grid overflow-hidden rounded-[2rem] border border-[#d5c9b6] bg-white lg:grid-cols-[1.15fr_.85fr]"><div className="p-10 md:p-16"><span className="eyebrow">Start with the fundamentals</span><h3 className="display mt-5 text-5xl text-[#143d31]">Slow down before you follow up.</h3><p className="mt-6 max-w-lg leading-7 text-slate-500">Replay the shot. Mark the exact place the deer was standing. Note its first direction of travel. Those three details are often worth more than the first hundred yards of searching.</p><Link href="/deer-recovery" className="btn btn-dark mt-8">Read the recovery guide <ArrowRight size={16}/></Link></div><div className="relative min-h-80 bg-[#173c31] p-10 text-white"><div className="absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15"/><div className="absolute left-1/2 top-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#da8c43]/50"/><Footprints className="float absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[#e89e55]" size={44}/><span className="absolute bottom-8 left-8 text-[10px] font-black tracking-[.2em] text-white/45">MARK THE HIT SITE / TRUST THE SIGN</span></div></div>}
    </div></section>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
  </main>;
}
