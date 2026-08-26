"use client";

import { AlertTriangle, CheckCircle2, Download, FileJson, LoaderCircle, Upload } from "lucide-react";
import { useMemo, useRef, useState, type ChangeEvent } from "react";
import {
  ARTICLE_IMPORT_EVENT,
  type ArticleImportFailure,
  type ArticleImportPayload,
  type ArticleImportSuccess,
} from "@/lib/article-import-types";

type ImportCategory = { id: string; name: string; slug: string };

const MAX_JSON_BYTES = 512 * 1024;

function readableText(html: string) {
  const document = new DOMParser().parseFromString(html, "text/html");
  return document.body.textContent?.replace(/\s+/g, " ").trim() ?? "";
}

function setFormValue(form: HTMLFormElement, name: string, value: string) {
  const field = form.elements.namedItem(name);
  if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement)) return;
  field.value = value;
  field.dispatchEvent(new Event("input", { bubbles: true }));
  field.dispatchEvent(new Event("change", { bubbles: true }));
}

function setCheckbox(form: HTMLFormElement, name: string, checked: boolean) {
  const field = form.elements.namedItem(name);
  if (!(field instanceof HTMLInputElement) || field.type !== "checkbox") return;
  field.checked = checked;
  field.dispatchEvent(new Event("input", { bubbles: true }));
  field.dispatchEvent(new Event("change", { bubbles: true }));
}

function localDateTimeValue(iso: string) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function ArticleJsonImporter({ categories }: { categories: ImportCategory[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [articles, setArticles] = useState<ArticleImportPayload[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [failure, setFailure] = useState<ArticleImportFailure | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [applied, setApplied] = useState("");

  const selected = articles[selectedIndex];
  const preview = useMemo(() => {
    if (!selected) return null;
    const text = readableText(selected.content);
    return {
      words: text ? text.split(/\s+/).length : 0,
      headings: (selected.content.match(/<h[23]\b/gi) || []).length,
      categoryName: categories.find(category => category.id === selected.categoryId)?.name ?? selected.categorySlug,
    };
  }, [categories, selected]);

  const reset = () => {
    setArticles([]);
    setWarnings([]);
    setFailure(null);
    setSelectedIndex(0);
    setApplied("");
  };

  const loadFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    reset();
    if (!file) return;
    setFileName(file.name);

    if (!file.name.toLowerCase().endsWith(".json")) {
      setFailure({ ok: false, error: "Choose a .json article file.", issues: [{ field: "file", message: "Only JSON files are accepted." }] });
      return;
    }
    if (file.size > MAX_JSON_BYTES) {
      setFailure({ ok: false, error: "The JSON file is too large.", issues: [{ field: "file", message: "Maximum file size is 512 KB." }] });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/admin/article-import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: await file.text(),
      });
      const data = await response.json() as ArticleImportSuccess | ArticleImportFailure;
      if (!response.ok || !data.ok) {
        setFailure(data.ok ? { ok: false, error: "The importer returned an unexpected response.", issues: [] } : data);
        return;
      }
      setArticles(data.articles);
      setWarnings(data.warnings);
    } catch {
      setFailure({ ok: false, error: "The article file could not be validated.", issues: [{ field: "network", message: "Check the local server and try again." }] });
    } finally {
      setLoading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const applyArticle = () => {
    if (!selected) return;
    const form = rootRef.current?.closest("form");
    if (!form) return;

    setFormValue(form, "title", selected.title);
    setFormValue(form, "slug", selected.slug);
    setFormValue(form, "categoryId", selected.categoryId);
    setFormValue(form, "excerpt", selected.excerpt);
    setFormValue(form, "status", selected.status);
    setFormValue(form, "publishedAt", localDateTimeValue(selected.publishedAt));
    setCheckbox(form, "featured", selected.featured);
    setFormValue(form, "seoTitle", selected.seoTitle);
    setFormValue(form, "seoDescription", selected.seoDescription);
    setFormValue(form, "focusKeyword", selected.focusKeyword);
    setFormValue(form, "canonicalUrl", selected.canonicalUrl);
    setFormValue(form, "reviewedBy", selected.reviewedBy);
    window.dispatchEvent(new CustomEvent(ARTICLE_IMPORT_EVENT, { detail: selected }));
    form.dispatchEvent(new Event("input", { bubbles: true }));
    setApplied(`“${selected.title}” was loaded into the form. Review it, upload the image manually, then press Save when ready.`);
    form.querySelector<HTMLInputElement>('[name="title"]')?.focus();
  };

  return (
    <div ref={rootRef} className="card overflow-hidden border-[#d7c3a9] bg-[#fffdf8]">
      <div className="flex flex-col gap-4 border-b border-[#e4dacb] p-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#153f32] text-white"><FileJson size={20} aria-hidden="true" /></span>
          <div>
            <h2 className="font-black text-[var(--forest)]">Import article JSON</h2>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">Validate and preview a schema v1 file, then load one article into this form. Nothing is saved or published automatically, and featured-image values are ignored.</p>
          </div>
        </div>
        <a href="/api/admin/article-import" download className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[#cfcabd] bg-white px-3 py-2 text-xs font-black text-[var(--forest)] hover:border-[var(--copper)]">
          <Download size={15} aria-hidden="true" /> Download template
        </a>
      </div>

      <div className="p-5">
        <input ref={fileRef} className="sr-only" type="file" accept="application/json,.json" onChange={loadFile} />
        <button type="button" disabled={loading} onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-2 rounded-lg bg-[#b46d2c] px-4 py-2.5 text-sm font-black text-white transition hover:bg-[#975720] disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <Upload size={16} aria-hidden="true" />}
          {loading ? "Validating…" : "Choose JSON file"}
        </button>
        {fileName ? <span className="ml-3 text-xs text-slate-500">{fileName}</span> : null}

        {failure ? (
          <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
            <div className="flex items-center gap-2 font-black"><AlertTriangle size={17} aria-hidden="true" />{failure.error}</div>
            {failure.issues.length ? <ul className="mt-3 grid gap-1.5 text-xs leading-5">{failure.issues.map((issue, index) => <li key={`${issue.field}-${index}`}><code className="font-bold">{issue.field}</code>: {issue.message}</li>)}</ul> : null}
          </div>
        ) : null}

        {selected && preview ? (
          <div className="mt-5 grid gap-4 rounded-xl border border-[#d9d5c9] bg-white p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="eyebrow">Import preview</div>
                <h3 className="mt-2 text-xl font-black text-[var(--forest)]">{selected.title}</h3>
                <p className="mt-1 text-xs text-slate-500">/{selected.categorySlug}/{selected.slug}</p>
              </div>
              {articles.length > 1 ? (
                <label className="admin-label min-w-64">Article in file
                  <select className="field" value={selectedIndex} onChange={event => { setSelectedIndex(Number(event.target.value)); setApplied(""); }}>
                    {articles.map((article, index) => <option key={`${article.slug}-${index}`} value={index}>{index + 1}. {article.title}</option>)}
                  </select>
                </label>
              ) : null}
            </div>
            <dl className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg bg-[#f6f3ec] p-3"><dt className="font-bold text-slate-500">Category</dt><dd className="mt-1 font-black text-[#25382f]">{preview.categoryName}</dd></div>
              <div className="rounded-lg bg-[#f6f3ec] p-3"><dt className="font-bold text-slate-500">Article body</dt><dd className="mt-1 font-black text-[#25382f]">{preview.words.toLocaleString()} words · {preview.headings} headings</dd></div>
              <div className="rounded-lg bg-[#f6f3ec] p-3"><dt className="font-bold text-slate-500">Structured fields</dt><dd className="mt-1 font-black text-[#25382f]">{selected.keyTakeaways.length} takeaways · {selected.sources.length} sources · {selected.faqs.length} FAQs</dd></div>
              <div className="rounded-lg bg-[#f6f3ec] p-3"><dt className="font-bold text-slate-500">Safe status</dt><dd className="mt-1 font-black capitalize text-[#25382f]">{selected.status}</dd></div>
            </dl>
            <p className="text-sm leading-6 text-slate-600">{selected.excerpt}</p>
            {warnings.length ? <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900"><strong>Review notes:</strong><ul className="mt-1 list-disc pl-5">{warnings.map(warning => <li key={warning}>{warning}</li>)}</ul></div> : null}
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={applyArticle} className="inline-flex items-center gap-2 rounded-lg bg-[#153f32] px-4 py-2.5 text-sm font-black text-white hover:bg-[#0f2f26]"><CheckCircle2 size={16} aria-hidden="true" />Load into form</button>
              <span className="text-xs text-slate-500">This step does not save to MongoDB.</span>
            </div>
          </div>
        ) : null}

        {applied ? <p aria-live="polite" className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold leading-5 text-emerald-900">{applied}</p> : null}
      </div>
    </div>
  );
}
