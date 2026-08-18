"use client";

import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Link2,
  LoaderCircle,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { useActionState, useState } from "react";
import {
  saveSiteSettings,
  type SiteSettingsActionState,
} from "@/app/admin/actions";
import type { FooterColumn, NavigationLink, SiteSettings } from "@/lib/models";

type EditableSettings = Pick<
  SiteSettings,
  "siteName" | "headerTagline" | "footerDescription" | "copyrightSuffix" | "headerLinks" | "footerColumns"
>;

type LinkEditorProps = {
  link: NavigationLink;
  position: number;
  total: number;
  context: string;
  onChange: (patch: Partial<NavigationLink>) => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
};

const initialActionState: SiteSettingsActionState = { status: "idle", message: "" };

const createId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const createLink = (prefix: string): NavigationLink => ({
  id: createId(prefix),
  label: "New link",
  href: "/",
  enabled: true,
  newTab: false,
});

const moveItem = <T,>(items: T[], index: number, direction: -1 | 1) => {
  const destination = index + direction;
  if (destination < 0 || destination >= items.length) return items;
  const next = [...items];
  [next[index], next[destination]] = [next[destination], next[index]];
  return next;
};

function LinkEditor({ link, position, total, context, onChange, onMove, onRemove }: LinkEditorProps) {
  const labelId = `${context}-${link.id}-label`;
  const hrefId = `${context}-${link.id}-href`;

  return (
    <article className="rounded-2xl border border-[#ddd8cc] bg-white p-4 shadow-[0_8px_24px_rgba(20,35,29,.04)]">
      <div className="grid gap-3 xl:grid-cols-[minmax(150px,.75fr)_minmax(230px,1.25fr)_auto] xl:items-end">
        <label htmlFor={labelId} className="admin-label">
          Label
          <input
            id={labelId}
            value={link.label}
            maxLength={60}
            required
            onChange={(event) => onChange({ label: event.target.value })}
            className="field"
          />
        </label>
        <label htmlFor={hrefId} className="admin-label">
          Destination
          <div className="relative">
            <Link2 aria-hidden="true" size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id={hrefId}
              value={link.href}
              maxLength={500}
              required
              spellCheck={false}
              onChange={(event) => onChange({ href: event.target.value })}
              placeholder="/page or https://example.com"
              className="field pl-9"
            />
          </div>
        </label>
        <div className="flex flex-wrap items-center gap-1.5 xl:justify-end">
          <button
            type="button"
            title="Move link up"
            aria-label={`Move ${link.label || "link"} up`}
            disabled={position === 0}
            onClick={() => onMove(-1)}
            className="grid size-9 place-items-center rounded-lg border border-[#d8d4c8] text-slate-500 hover:bg-[#f5f2eb] disabled:opacity-30"
          >
            <ArrowUp aria-hidden="true" size={15} />
          </button>
          <button
            type="button"
            title="Move link down"
            aria-label={`Move ${link.label || "link"} down`}
            disabled={position === total - 1}
            onClick={() => onMove(1)}
            className="grid size-9 place-items-center rounded-lg border border-[#d8d4c8] text-slate-500 hover:bg-[#f5f2eb] disabled:opacity-30"
          >
            <ArrowDown aria-hidden="true" size={15} />
          </button>
          <button
            type="button"
            title="Remove link"
            aria-label={`Remove ${link.label || "link"}`}
            onClick={onRemove}
            className="grid size-9 place-items-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
          >
            <Trash2 aria-hidden="true" size={15} />
          </button>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#eeeae1] pt-3 text-xs font-bold text-[#526159]">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={link.enabled}
            onChange={(event) => onChange({ enabled: event.target.checked })}
            className="size-4 accent-[#153f32]"
          />
          {link.enabled ? <Eye aria-hidden="true" size={14} /> : <EyeOff aria-hidden="true" size={14} />}
          {link.enabled ? "Visible" : "Hidden"}
        </label>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={link.newTab}
            onChange={(event) => onChange({ newTab: event.target.checked })}
            className="size-4 accent-[#153f32]"
          />
          <ExternalLink aria-hidden="true" size={14} /> Open in a new tab
        </label>
      </div>
    </article>
  );
}

export function SiteSettingsForm({ initial }: { initial: EditableSettings }) {
  const [actionState, formAction, pending] = useActionState(saveSiteSettings, initialActionState);
  const [siteName, setSiteName] = useState(initial.siteName);
  const [headerTagline, setHeaderTagline] = useState(initial.headerTagline);
  const [footerDescription, setFooterDescription] = useState(initial.footerDescription);
  const [copyrightSuffix, setCopyrightSuffix] = useState(initial.copyrightSuffix);
  const [headerLinks, setHeaderLinks] = useState<NavigationLink[]>(initial.headerLinks);
  const [footerColumns, setFooterColumns] = useState<FooterColumn[]>(initial.footerColumns);

  const updateHeaderLink = (id: string, patch: Partial<NavigationLink>) => {
    setHeaderLinks((links) => links.map((link) => link.id === id ? { ...link, ...patch } : link));
  };

  const updateFooterColumn = (id: string, updater: (column: FooterColumn) => FooterColumn) => {
    setFooterColumns((columns) => columns.map((column) => column.id === id ? updater(column) : column));
  };

  const addFooterColumn = () => {
    if (footerColumns.length >= 4) return;
    setFooterColumns((columns) => [
      ...columns,
      { id: createId("footer-column"), title: "New column", links: [createLink("footer-link")] },
    ]);
  };

  return (
    <form action={formAction} className="grid gap-7 pb-24">
      <input type="hidden" name="headerLinks" value={JSON.stringify(headerLinks)} />
      <input type="hidden" name="footerColumns" value={JSON.stringify(footerColumns)} />

      {actionState.status !== "idle" ? (
        <div
          role={actionState.status === "error" ? "alert" : "status"}
          aria-live="polite"
          className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm font-bold ${
            actionState.status === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {actionState.status === "success" ? <CheckCircle2 aria-hidden="true" size={18} className="mt-0.5 shrink-0" /> : null}
          {actionState.message}
        </div>
      ) : null}

      <section className="card p-6 lg:p-8" aria-labelledby="brand-settings-title">
        <div className="max-w-2xl">
          <div className="eyebrow">Identity</div>
          <h2 id="brand-settings-title" className="serif mt-2 text-3xl text-[var(--forest)]">Brand and header copy</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">These fields appear in the public header and are used as the site identity.</p>
        </div>
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <label className="admin-label">
            Site name
            <input name="siteName" value={siteName} onChange={(event) => setSiteName(event.target.value)} minLength={2} maxLength={50} required className="field" />
          </label>
          <label className="admin-label">
            Header tagline
            <input name="headerTagline" value={headerTagline} onChange={(event) => setHeaderTagline(event.target.value)} minLength={2} maxLength={100} required className="field" />
          </label>
        </div>
      </section>

      <section className="card p-6 lg:p-8" aria-labelledby="header-navigation-title">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-2xl">
            <div className="eyebrow">Primary navigation</div>
            <h2 id="header-navigation-title" className="serif mt-2 text-3xl text-[var(--forest)]">Header links</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Order, hide or open links in a new tab. Internal paths, HTTPS URLs, email, phone and anchor links are accepted.</p>
          </div>
          <button
            type="button"
            disabled={headerLinks.length >= 8}
            onClick={() => setHeaderLinks((links) => [...links, createLink("header-link")])}
            className="btn btn-dark shrink-0 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus aria-hidden="true" size={16} /> Add header link
          </button>
        </div>
        <div className="mt-6 grid gap-3">
          {headerLinks.length ? headerLinks.map((link, index) => (
            <LinkEditor
              key={link.id}
              link={link}
              position={index}
              total={headerLinks.length}
              context="header"
              onChange={(patch) => updateHeaderLink(link.id, patch)}
              onMove={(direction) => setHeaderLinks((links) => moveItem(links, index, direction))}
              onRemove={() => setHeaderLinks((links) => links.filter((item) => item.id !== link.id))}
            />
          )) : (
            <p className="rounded-2xl border border-dashed border-[#cfcabd] px-5 py-8 text-center text-sm text-slate-500">No header links. Add one when you are ready.</p>
          )}
        </div>
      </section>

      <section className="card p-6 lg:p-8" aria-labelledby="footer-copy-title">
        <div className="max-w-2xl">
          <div className="eyebrow">Footer identity</div>
          <h2 id="footer-copy-title" className="serif mt-2 text-3xl text-[var(--forest)]">Footer copy</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">Keep the description concise and independent from any commercial brand.</p>
        </div>
        <div className="mt-6 grid gap-5">
          <label className="admin-label">
            Footer description
            <textarea name="footerDescription" value={footerDescription} onChange={(event) => setFooterDescription(event.target.value)} minLength={10} maxLength={320} required rows={4} className="field resize-y" />
            <span className="text-right font-normal text-slate-400">{footerDescription.length}/320</span>
          </label>
          <label className="admin-label">
            Copyright suffix
            <input name="copyrightSuffix" value={copyrightSuffix} onChange={(event) => setCopyrightSuffix(event.target.value)} minLength={2} maxLength={120} required className="field" />
            <span className="font-normal text-slate-400">The year and site name are added automatically.</span>
          </label>
        </div>
      </section>

      <section className="card p-6 lg:p-8" aria-labelledby="footer-navigation-title">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-2xl">
            <div className="eyebrow">Footer navigation</div>
            <h2 id="footer-navigation-title" className="serif mt-2 text-3xl text-[var(--forest)]">Footer columns</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Create up to four columns and manage the links in each one independently.</p>
          </div>
          <button
            type="button"
            disabled={footerColumns.length >= 4}
            onClick={addFooterColumn}
            className="btn btn-dark shrink-0 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus aria-hidden="true" size={16} /> Add column
          </button>
        </div>

        <div className="mt-7 grid gap-5">
          {footerColumns.length ? footerColumns.map((column, columnIndex) => (
            <fieldset key={column.id} className="rounded-2xl border border-[#cfcabd] bg-[#f8f6f0] p-4 lg:p-5">
              <legend className="sr-only">Footer column {columnIndex + 1}</legend>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <label className="admin-label min-w-0 flex-1">
                  Column title
                  <input
                    value={column.title}
                    maxLength={50}
                    required
                    onChange={(event) => updateFooterColumn(column.id, (current) => ({ ...current, title: event.target.value }))}
                    className="field bg-white"
                  />
                </label>
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" title="Move column left" aria-label={`Move ${column.title} column up`} disabled={columnIndex === 0} onClick={() => setFooterColumns((columns) => moveItem(columns, columnIndex, -1))} className="grid size-10 place-items-center rounded-lg border border-[#d8d4c8] bg-white text-slate-500 hover:bg-[#f5f2eb] disabled:opacity-30"><ArrowUp aria-hidden="true" size={16} /></button>
                  <button type="button" title="Move column right" aria-label={`Move ${column.title} column down`} disabled={columnIndex === footerColumns.length - 1} onClick={() => setFooterColumns((columns) => moveItem(columns, columnIndex, 1))} className="grid size-10 place-items-center rounded-lg border border-[#d8d4c8] bg-white text-slate-500 hover:bg-[#f5f2eb] disabled:opacity-30"><ArrowDown aria-hidden="true" size={16} /></button>
                  <button
                    type="button"
                    disabled={column.links.length >= 10}
                    onClick={() => updateFooterColumn(column.id, (current) => ({ ...current, links: [...current.links, createLink("footer-link")] }))}
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#bfc9c3] bg-white px-3 text-xs font-black text-[var(--forest)] hover:bg-[#eef2ed] disabled:opacity-40"
                  >
                    <Plus aria-hidden="true" size={14} /> Add link
                  </button>
                  <button
                    type="button"
                    onClick={() => setFooterColumns((columns) => columns.filter((item) => item.id !== column.id))}
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-xs font-black text-red-600 hover:bg-red-50"
                  >
                    <Trash2 aria-hidden="true" size={14} /> Remove column
                  </button>
                </div>
              </div>
              <div className="mt-4 grid gap-3">
                {column.links.length ? column.links.map((link, linkIndex) => (
                  <LinkEditor
                    key={link.id}
                    link={link}
                    position={linkIndex}
                    total={column.links.length}
                    context={`footer-${column.id}`}
                    onChange={(patch) => updateFooterColumn(column.id, (current) => ({
                      ...current,
                      links: current.links.map((item) => item.id === link.id ? { ...item, ...patch } : item),
                    }))}
                    onMove={(direction) => updateFooterColumn(column.id, (current) => ({
                      ...current,
                      links: moveItem(current.links, linkIndex, direction),
                    }))}
                    onRemove={() => updateFooterColumn(column.id, (current) => ({
                      ...current,
                      links: current.links.filter((item) => item.id !== link.id),
                    }))}
                  />
                )) : (
                  <p className="rounded-xl border border-dashed border-[#cfcabd] bg-white px-4 py-5 text-center text-sm text-slate-500">This column has no links.</p>
                )}
              </div>
            </fieldset>
          )) : (
            <p className="rounded-2xl border border-dashed border-[#cfcabd] px-5 py-8 text-center text-sm text-slate-500">No footer columns. The brand description and copyright line will still be shown.</p>
          )}
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#d8d4c8] bg-white/95 px-5 py-3 shadow-[0_-14px_35px_rgba(20,35,29,.08)] backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-4">
          <p className="hidden text-xs leading-5 text-slate-500 sm:block">Saving updates the public header and footer immediately.</p>
          <button disabled={pending} type="submit" className="btn btn-primary ml-auto min-w-40 text-sm disabled:cursor-wait disabled:opacity-60">
            {pending ? <LoaderCircle aria-hidden="true" size={16} className="animate-spin" /> : <Save aria-hidden="true" size={16} />}
            {pending ? "Saving…" : "Save settings"}
          </button>
        </div>
      </div>
    </form>
  );
}
