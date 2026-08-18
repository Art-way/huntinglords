export function InfoPage({ eyebrow, title, intro, sections }: { eyebrow: string; title: string; intro: string; sections: { title: string; body: string }[] }) {
  return <main>
    <section className="noise bg-[#163d31] pb-24 pt-40 text-white"><div className="container max-w-4xl"><div className="eyebrow text-[#efb16c]">{eyebrow}</div><h1 className="display mt-4 text-6xl leading-[.92] sm:text-7xl">{title}</h1><p className="mt-7 max-w-2xl text-xl leading-8 text-white/65">{intro}</p></div></section>
    <section className="bg-[#f7f3ea] py-24"><div className="container max-w-4xl space-y-5">{sections.map(section => <article className="rounded-3xl border border-[#d8cebd] bg-white p-8 md:p-10" key={section.title}><h2 className="display text-3xl text-[var(--forest)]">{section.title}</h2><p className="mt-4 max-w-2xl leading-7 text-slate-600">{section.body}</p></article>)}</div></section>
  </main>;
}
