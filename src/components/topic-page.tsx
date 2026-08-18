import Link from "next/link";
import { ArrowRight } from "lucide-react";

const notes = [
  "Know what to look for before you step onto the trail.",
  "Use the sign in front of you to choose the next move.",
  "Keep the search controlled, quiet and easy to retrace.",
  "Carry only what helps you see, mark or move safely.",
  "Protect the trail from haste, weather and unnecessary traffic.",
  "Make safety part of every recovery decision.",
];

export function TopicPage({ eyebrow, title, description, steps }: { eyebrow: string; title: string; description: string; steps: Array<string | { title: string; href?: string; copy?: string }> }) {
  return <main>
    <section className="noise bg-[#163d31] pb-24 pt-40 text-white">
      <div className="container max-w-5xl">
        <div className="eyebrow text-[#efb16c]">{eyebrow}</div>
        <h1 className="display mt-4 max-w-4xl text-6xl leading-[.92] sm:text-7xl">{title}</h1>
        <p className="mt-7 max-w-2xl text-xl leading-8 text-white/65">{description}</p>
      </div>
    </section>
    <section className="bg-[#f7f3ea] py-24">
      <div className="container">
        <div className="mb-12 max-w-2xl">
          <span className="eyebrow">Field questions</span>
          <h2 className="display mt-4 text-5xl text-[var(--forest)]">Begin with what the trail is telling you.</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {steps.map((item, index) => {const step=typeof item==="string"?{title:item}:item;const content=<><span className="eyebrow text-[#a45f27]">{String(index + 1).padStart(2, "0")}</span><h2 className="display mt-3 text-3xl text-[var(--forest)]">{step.title}</h2><p className="mt-3 text-sm leading-6 text-slate-600">{step.copy||notes[index % notes.length]}</p></>;return step.href?<Link href={step.href} className="group card p-7 transition hover:-translate-y-1 hover:border-[#be7432]" key={step.title}>{content}</Link>:<div className="card p-7" key={step.title}>{content}</div>})}
        </div>
        <div className="mt-10"><Link className="btn btn-dark" href="/field-notes">Browse all field notes <ArrowRight size={17}/></Link></div>
      </div>
    </section>
  </main>;
}
