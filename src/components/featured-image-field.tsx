"use client";

import Image from "next/image";
import { ImagePlus, LoaderCircle, RefreshCw, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ARTICLE_IMPORT_EVENT, type ArticleImportEvent } from "@/lib/article-import-types";

type UploadResponse = {
  url?: string;
  width?: number;
  height?: number;
  bytes?: number;
  error?: string;
};

export function FeaturedImageField({ initialUrl = "", initialAlt = "" }: { initialUrl?: string; initialAlt?: string }) {
  const [url, setUrl] = useState(initialUrl);
  const [alt, setAlt] = useState(initialAlt);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    rootRef.current?.closest("form")?.dispatchEvent(new Event("input", { bubbles: true }));
  }, [url, alt]);

  useEffect(() => {
    const importArticle = (event: Event) => {
      const article = (event as ArticleImportEvent).detail;
      if (!article) return;
      setAlt(article.imageAlt);
      setMessage("Suggested alt text imported. The existing image was left unchanged; upload or replace it manually.");
    };
    window.addEventListener(ARTICLE_IMPORT_EVENT, importArticle);
    return () => window.removeEventListener(ARTICLE_IMPORT_EVENT, importArticle);
  }, []);

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setMessage("Optimizing image…");
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/admin/upload", { method: "POST", body });
      const data = (await response.json().catch(() => ({ error: "The upload service returned an invalid response." }))) as UploadResponse;
      if (!response.ok || !data.url) throw new Error(data.error || "Upload failed.");

      setUrl(data.url);
      const size = data.bytes ? `${Math.max(1, Math.round(data.bytes / 1024))} KB` : "optimized WebP";
      const dimensions = data.width && data.height ? `${data.width}×${data.height}` : "ready";
      setMessage(`Uploaded as WebP · ${dimensions} · ${size}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed. Please try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const remove = () => {
    setUrl("");
    setMessage("Image removed from this article. Save the article to confirm.");
  };

  return (
    <div ref={rootRef} className="card p-6">
      <h3 className="font-black">Featured image</h3>
      <p className="mt-2 text-xs leading-5 text-slate-500">
        Upload a JPG, PNG or WebP up to 7 MB. It is automatically resized, stripped of metadata and saved as WebP.
      </p>

      <input type="hidden" name="featuredImage" value={url} />
      {url ? (
        <div className="relative mt-4 aspect-[16/10] overflow-hidden rounded-xl border border-[#d8d4c8] bg-[#eef2ed]">
          <Image src={url} alt={alt || "Featured image preview"} fill sizes="320px" className="object-cover" unoptimized />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-4 flex aspect-[16/10] w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[#cfcabd] bg-[#f8f6f0] text-sm font-bold text-[#52645c] transition hover:border-[#c27b35] hover:bg-[#fbf4e9]"
        >
          <ImagePlus size={28} className="text-[#b36e2d]" />
          Choose featured image
        </button>
      )}

      <input ref={inputRef} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} disabled={uploading} />

      {url ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" disabled={uploading} onClick={() => inputRef.current?.click()} className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#cfcabd] px-3 py-2 text-xs font-bold disabled:opacity-50">
            {uploading ? <LoaderCircle size={14} className="animate-spin" /> : <RefreshCw size={14} />} Replace
          </button>
          <button type="button" disabled={uploading} onClick={remove} className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700 disabled:opacity-50">
            <Trash2 size={14} /> Remove
          </button>
        </div>
      ) : null}

      {uploading ? <p className="mt-3 text-xs font-bold text-[#9a5b22]"><LoaderCircle size={14} className="mr-1.5 inline animate-spin" />Uploading and optimizing…</p> : null}
      {!uploading && message ? <p aria-live="polite" className="mt-3 text-xs leading-5 text-slate-500">{message}</p> : null}

      <label className="admin-label mt-4">
        Alt text <small className="font-normal text-slate-400">Describe what is visibly shown</small>
        <textarea className="field min-h-20" name="imageAlt" value={alt} onChange={event => setAlt(event.target.value)} maxLength={220} />
      </label>
      <div className="mt-1 text-right text-[11px] text-slate-400">{alt.length}/220</div>
    </div>
  );
}
