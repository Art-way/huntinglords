"use client";

import { CheckCircle2, Circle, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Snapshot = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  seoTitle: string;
  seoDescription: string;
  focusKeyword: string;
  featuredImage: string;
  imageAlt: string;
};

const EMPTY: Snapshot = { title: "", slug: "", excerpt: "", content: "", seoTitle: "", seoDescription: "", focusKeyword: "", featuredImage: "", imageAlt: "" };
const text = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

export function SeoChecklist() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<Snapshot>(EMPTY);

  useEffect(() => {
    const form = rootRef.current?.closest("form");
    if (!form) return;
    const read = () => {
      const value = (name: keyof Snapshot) => (form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null)?.value || "";
      setData({ title: value("title"), slug: value("slug"), excerpt: value("excerpt"), content: value("content"), seoTitle: value("seoTitle"), seoDescription: value("seoDescription"), focusKeyword: value("focusKeyword"), featuredImage: value("featuredImage"), imageAlt: value("imageAlt") });
    };
    read();
    form.addEventListener("input", read);
    form.addEventListener("change", read);
    return () => { form.removeEventListener("input", read); form.removeEventListener("change", read); };
  }, []);

  const articleText = text(data.content);
  const words = articleText ? articleText.split(/\s+/).length : 0;
  const headings = (data.content.match(/<h[23][^>]*>/gi) || []).length;
  const keyword = data.focusKeyword.trim().toLowerCase();
  const searchable = `${data.title} ${data.seoTitle} ${data.slug} ${data.excerpt}`.toLowerCase();
  const checks = [
    { label: "SEO title is 45–65 characters", pass: (data.seoTitle || data.title).length >= 45 && (data.seoTitle || data.title).length <= 65 },
    { label: "Meta description is 135–165 characters", pass: data.seoDescription.length >= 135 && data.seoDescription.length <= 165 },
    { label: "Featured image and alt text are present", pass: Boolean(data.featuredImage && data.imageAlt.trim().length >= 8) },
    { label: "Article includes useful H2/H3 sections", pass: headings >= 2 },
    { label: "Article contains at least 800 words", pass: words >= 800 },
    { label: "Focus phrase appears naturally in key fields", pass: Boolean(keyword && searchable.includes(keyword)) },
  ];
  const passed = checks.filter(item => item.pass).length;

  return (
    <div ref={rootRef} className="card p-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-black">Pre-publish check</h3>
        <span className={`rounded-full px-2.5 py-1 text-xs font-black ${passed >= 5 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{passed}/6</span>
      </div>
      <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#f5f2eb] p-3 text-xs text-slate-600">
        <Search size={16} className="shrink-0 text-[#a66327]" />
        <span><strong>{words.toLocaleString()}</strong> words · about <strong>{Math.max(1, Math.ceil(words / 220))}</strong> min read</span>
      </div>
      <ul className="mt-4 grid gap-3">
        {checks.map(item => (
          <li key={item.label} className={`flex items-start gap-2 text-xs leading-5 ${item.pass ? "text-emerald-800" : "text-slate-500"}`}>
            {item.pass ? <CheckCircle2 size={15} className="mt-0.5 shrink-0" /> : <Circle size={15} className="mt-0.5 shrink-0" />}
            {item.label}
          </li>
        ))}
      </ul>
      <p className="mt-4 border-t border-[#e5e1d8] pt-3 text-[11px] leading-4 text-slate-400">Editorial guidance only. Search performance also depends on intent match, originality, internal links and authority.</p>
    </div>
  );
}
