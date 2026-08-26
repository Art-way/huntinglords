"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, ListChecks, MessageCircleQuestion, Plus, Trash2 } from "lucide-react";
import { ARTICLE_IMPORT_EVENT, type ArticleImportEvent } from "@/lib/article-import-types";

type Source = { title: string; url: string };
type Faq = { question: string; answer: string };
type TakeawayRow = { id: string; value: string };
type SourceRow = Source & { id: string };
type FaqRow = Faq & { id: string };

type StructuredArticleFieldsProps = {
  initialKeyTakeaways?: string[];
  initialSources?: Source[];
  initialFaqs?: Faq[];
};

const addButtonClass = "inline-flex items-center gap-2 rounded-lg border border-[#cfcabd] bg-white px-3 py-2 text-xs font-black text-[var(--forest)] transition hover:border-[var(--copper)] hover:text-[#9a5d29]";
const removeButtonClass = "grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-700";

function SectionHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof ListChecks;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#edf2ec] text-[var(--forest)]">
        <Icon size={19} aria-hidden="true" />
      </span>
      <div>
        <h3 className="font-black text-[var(--forest)]">{title}</h3>
        <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
      </div>
    </div>
  );
}

export function StructuredArticleFields({
  initialKeyTakeaways = [],
  initialSources = [],
  initialFaqs = [],
}: StructuredArticleFieldsProps) {
  const takeawayCounter = useRef(initialKeyTakeaways.length);
  const sourceCounter = useRef(initialSources.length);
  const faqCounter = useRef(initialFaqs.length);
  const [takeaways, setTakeaways] = useState<TakeawayRow[]>(() =>
    initialKeyTakeaways.map((value, index) => ({ id: `takeaway-${index}`, value })),
  );
  const [sources, setSources] = useState<SourceRow[]>(() =>
    initialSources.map((source, index) => ({ id: `source-${index}`, ...source })),
  );
  const [faqs, setFaqs] = useState<FaqRow[]>(() =>
    initialFaqs.map((faq, index) => ({ id: `faq-${index}`, ...faq })),
  );

  useEffect(() => {
    const importArticle = (event: Event) => {
      const article = (event as ArticleImportEvent).detail;
      if (!article) return;
      const stamp = Date.now();
      takeawayCounter.current = article.keyTakeaways.length;
      sourceCounter.current = article.sources.length;
      faqCounter.current = article.faqs.length;
      setTakeaways(article.keyTakeaways.map((value, index) => ({ id: `takeaway-import-${stamp}-${index}`, value })));
      setSources(article.sources.map((source, index) => ({ id: `source-import-${stamp}-${index}`, ...source })));
      setFaqs(article.faqs.map((faq, index) => ({ id: `faq-import-${stamp}-${index}`, ...faq })));
    };
    window.addEventListener(ARTICLE_IMPORT_EVENT, importArticle);
    return () => window.removeEventListener(ARTICLE_IMPORT_EVENT, importArticle);
  }, []);

  const keyTakeawaysJson = JSON.stringify(takeaways.map(row => row.value));
  const sourcesJson = JSON.stringify(sources.map(({ title, url }) => ({ title, url })));
  const faqsJson = JSON.stringify(faqs.map(({ question, answer }) => ({ question, answer })));

  return (
    <div className="grid gap-5">
      <input type="hidden" name="keyTakeawaysJson" value={keyTakeawaysJson} readOnly />
      <input type="hidden" name="sourcesJson" value={sourcesJson} readOnly />
      <input type="hidden" name="faqsJson" value={faqsJson} readOnly />

      <section className="card p-6" aria-labelledby="takeaways-heading">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div id="takeaways-heading">
            <SectionHeading
              icon={ListChecks}
              title="Key takeaways"
              description="Short, specific answers readers should retain after finishing the article."
            />
          </div>
          <button
            type="button"
            className={addButtonClass}
            onClick={() => {
              const id = `takeaway-${takeawayCounter.current++}`;
              setTakeaways(rows => [...rows, { id, value: "" }]);
            }}
          >
            <Plus size={15} aria-hidden="true" /> Add takeaway
          </button>
        </div>

        <div className="mt-5 grid gap-3">
          {takeaways.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#d8d4c8] px-4 py-5 text-center text-sm text-slate-400">
              No takeaways added yet.
            </p>
          ) : takeaways.map((row, index) => (
            <div className="flex items-start gap-3" key={row.id}>
              <span className="mt-3 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#f3eadf] text-[10px] font-black text-[#9a5d29]">
                {index + 1}
              </span>
              <label className="sr-only" htmlFor={`${row.id}-value`}>Takeaway {index + 1}</label>
              <textarea
                id={`${row.id}-value`}
                className="field min-h-20 resize-y"
                value={row.value}
                maxLength={300}
                placeholder="Example: Mark the exact hit site before following the trail."
                onChange={event => {
                  const value = event.target.value;
                  setTakeaways(rows => rows.map(item => item.id === row.id ? { ...item, value } : item));
                }}
              />
              <button
                type="button"
                className={removeButtonClass}
                aria-label={`Remove takeaway ${index + 1}`}
                onClick={() => setTakeaways(rows => rows.filter(item => item.id !== row.id))}
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-6" aria-labelledby="sources-heading">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div id="sources-heading">
            <SectionHeading
              icon={BookOpen}
              title="Sources"
              description="Add authoritative references that support factual or safety-critical claims."
            />
          </div>
          <button
            type="button"
            className={addButtonClass}
            onClick={() => {
              const id = `source-${sourceCounter.current++}`;
              setSources(rows => [...rows, { id, title: "", url: "" }]);
            }}
          >
            <Plus size={15} aria-hidden="true" /> Add source
          </button>
        </div>

        <div className="mt-5 grid gap-3">
          {sources.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#d8d4c8] px-4 py-5 text-center text-sm text-slate-400">
              No sources added yet.
            </p>
          ) : sources.map((row, index) => (
            <div className="grid gap-3 rounded-xl border border-[#e2ddd2] bg-[#fcfbf7] p-4 md:grid-cols-[1fr_1.3fr_auto]" key={row.id}>
              <label className="admin-label" htmlFor={`${row.id}-title`}>
                Source title
                <input
                  id={`${row.id}-title`}
                  className="field"
                  value={row.title}
                  placeholder="Agency, study or field manual"
                  onChange={event => {
                    const title = event.target.value;
                    setSources(rows => rows.map(item => item.id === row.id ? { ...item, title } : item));
                  }}
                />
              </label>
              <label className="admin-label" htmlFor={`${row.id}-url`}>
                Source URL
                <input
                  id={`${row.id}-url`}
                  className="field"
                  type="url"
                  value={row.url}
                  placeholder="https://example.gov/resource"
                  onChange={event => {
                    const url = event.target.value;
                    setSources(rows => rows.map(item => item.id === row.id ? { ...item, url } : item));
                  }}
                />
              </label>
              <button
                type="button"
                className={`${removeButtonClass} self-end`}
                aria-label={`Remove source ${index + 1}`}
                onClick={() => setSources(rows => rows.filter(item => item.id !== row.id))}
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-6" aria-labelledby="faqs-heading">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div id="faqs-heading">
            <SectionHeading
              icon={MessageCircleQuestion}
              title="Frequently asked questions"
              description="Use concise questions and complete, self-contained answers."
            />
          </div>
          <button
            type="button"
            className={addButtonClass}
            onClick={() => {
              const id = `faq-${faqCounter.current++}`;
              setFaqs(rows => [...rows, { id, question: "", answer: "" }]);
            }}
          >
            <Plus size={15} aria-hidden="true" /> Add FAQ
          </button>
        </div>

        <div className="mt-5 grid gap-3">
          {faqs.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#d8d4c8] px-4 py-5 text-center text-sm text-slate-400">
              No FAQs added yet.
            </p>
          ) : faqs.map((row, index) => (
            <div className="grid gap-3 rounded-xl border border-[#e2ddd2] bg-[#fcfbf7] p-4" key={row.id}>
              <div className="flex items-start gap-3">
                <label className="admin-label flex-1" htmlFor={`${row.id}-question`}>
                  Question {index + 1}
                  <input
                    id={`${row.id}-question`}
                    className="field"
                    value={row.question}
                    maxLength={240}
                    placeholder="How long should a hunter wait before tracking?"
                    onChange={event => {
                      const question = event.target.value;
                      setFaqs(rows => rows.map(item => item.id === row.id ? { ...item, question } : item));
                    }}
                  />
                </label>
                <button
                  type="button"
                  className={`${removeButtonClass} mt-6`}
                  aria-label={`Remove FAQ ${index + 1}`}
                  onClick={() => setFaqs(rows => rows.filter(item => item.id !== row.id))}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
              <label className="admin-label" htmlFor={`${row.id}-answer`}>
                Answer
                <textarea
                  id={`${row.id}-answer`}
                  className="field min-h-24 resize-y"
                  value={row.answer}
                  placeholder="Give a direct answer, then add only the context needed to use it safely."
                  onChange={event => {
                    const answer = event.target.value;
                    setFaqs(rows => rows.map(item => item.id === row.id ? { ...item, answer } : item));
                  }}
                />
              </label>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
