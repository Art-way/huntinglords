"use client";

import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import { TableKit } from "@tiptap/extension-table";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import { EditorContent, useEditor, type Editor as TiptapEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Columns3,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  LinkIcon,
  List,
  ListOrdered,
  LoaderCircle,
  Minus,
  Pilcrow,
  Plus,
  Quote,
  Redo,
  Rows3,
  Strikethrough,
  Table2,
  Trash2,
  Underline as UnderlineIcon,
  Undo,
  Unlink,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ARTICLE_IMPORT_EVENT, type ArticleImportEvent } from "@/lib/article-import-types";

type EditorProps = {
  name?: string;
  initial?: string;
};

type ToolButtonProps = {
  active?: boolean;
  disabled?: boolean;
  icon: LucideIcon;
  label: string;
  onClick: () => void;
};

type LinkDraft = {
  href: string;
  newTab: boolean;
  sponsored: boolean;
};

const EMPTY_LINK: LinkDraft = { href: "", newTab: false, sponsored: false };

function ToolButton({ active, disabled = false, icon: Icon, label, onClick }: ToolButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={typeof active === "boolean" ? active : undefined}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex size-9 items-center justify-center rounded-lg border text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c27b35] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-35 ${
        active === true
          ? "border-[#153f32] bg-[#153f32] text-white"
          : "border-transparent text-[#34463e] hover:border-[#d8d4c8] hover:bg-white"
      }`}
    >
      <Icon aria-hidden="true" size={17} strokeWidth={2} />
    </button>
  );
}

function ToolGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-0.5 border-r border-[#d8d4c8] pr-1.5 last:border-r-0">
      {children}
    </div>
  );
}

function editorBlockType(editor: TiptapEditor) {
  if (editor.isActive("heading", { level: 2 })) return "h2";
  if (editor.isActive("heading", { level: 3 })) return "h3";
  return "paragraph";
}

function normalizeHref(value: string) {
  const href = value.trim();
  if (!href) return "";
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(href)) return href;
  return `https://${href}`;
}

export function Editor({ name = "content", initial = "" }: EditorProps) {
  const [html, setHtml] = useState(initial);
  const [message, setMessage] = useState("");
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkDraft, setLinkDraft] = useState<LinkDraft>(EMPTY_LINK);
  const [imageOpen, setImageOpen] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageAlt, setImageAlt] = useState("");
  const [uploading, setUploading] = useState(false);
  const [, setSelectionVersion] = useState(0);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const contentInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: false,
        underline: false,
      }),
      Underline,
      TextAlign.configure({
        types: ["heading", "paragraph"],
        alignments: ["left", "center", "right"],
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        defaultProtocol: "https",
        HTMLAttributes: { rel: "noopener noreferrer" },
      }),
      Image.configure({
        allowBase64: false,
        HTMLAttributes: { loading: "lazy", decoding: "async" },
      }),
      TableKit.configure({
        table: { resizable: true, lastColumnResizable: false },
      }),
    ],
    content: initial,
    editorProps: {
      attributes: {
        "aria-label": "Article body editor",
        class: "min-h-80 outline-none",
      },
    },
    onUpdate: ({ editor: currentEditor }) => setHtml(currentEditor.getHTML()),
    onSelectionUpdate: () => setSelectionVersion((version) => version + 1),
  });

  useEffect(() => {
    if (!editor) return;
    const importArticle = (event: Event) => {
      const article = (event as ArticleImportEvent).detail;
      if (!article?.content) return;
      editor.commands.setContent(article.content, { emitUpdate: true });
      setHtml(editor.getHTML());
      setMessage("Imported article HTML loaded and sanitized. Review the body before saving.");
    };
    window.addEventListener(ARTICLE_IMPORT_EVENT, importArticle);
    return () => window.removeEventListener(ARTICLE_IMPORT_EVENT, importArticle);
  }, [editor]);

  useEffect(() => {
    if (!editor) return;
    contentInputRef.current?.dispatchEvent(new Event("input", { bubbles: true }));
  }, [editor, html]);

  if (!editor) {
    return <div aria-label="Loading article editor" className="h-80 animate-pulse rounded-xl bg-slate-100" />;
  }

  const blockType = editorBlockType(editor);
  const inTable = editor.isActive("table");

  const changeBlockType = (value: string) => {
    if (value === "h2") {
      editor.chain().focus().setHeading({ level: 2 }).run();
      return;
    }
    if (value === "h3") {
      editor.chain().focus().setHeading({ level: 3 }).run();
      return;
    }
    editor.chain().focus().setParagraph().run();
  };

  const openLinkDialog = () => {
    const attributes = editor.getAttributes("link") as Partial<LinkDraft> & { rel?: string; target?: string };
    setLinkDraft({
      href: attributes.href ?? "",
      newTab: attributes.target === "_blank",
      sponsored: attributes.rel?.split(/\s+/).includes("sponsored") ?? false,
    });
    setImageOpen(false);
    setLinkOpen(true);
  };

  const openImageDialog = () => {
    setLinkOpen(false);
    setImageOpen(true);
  };

  const saveLink = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const href = normalizeHref(linkDraft.href);
    if (!href) {
      setMessage("Enter a valid link URL.");
      return;
    }

    const external = /^https?:\/\//i.test(href);
    const rel = [linkDraft.sponsored ? "sponsored" : "", external ? "noopener noreferrer" : ""]
      .filter(Boolean)
      .join(" ");
    const added = editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({
        href,
        rel: rel || null,
        target: linkDraft.newTab ? "_blank" : null,
      })
      .run();

    if (!added) {
      setMessage("That URL could not be added. Use an HTTP, HTTPS, email, phone or internal link.");
      return;
    }

    setLinkOpen(false);
    setLinkDraft(EMPTY_LINK);
    setMessage(linkDraft.sponsored ? "Commercial link added with rel=\"sponsored\"." : "Link added.");
  };

  const removeLink = () => {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    setMessage("Link removed.");
  };

  const closeImageDialog = () => {
    if (uploading) return;
    setImageOpen(false);
    setImageFile(null);
    setImageAlt("");
    if (imageInputRef.current) imageInputRef.current.value = "";
  };

  const uploadImage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!imageFile) {
      setMessage("Choose an image to upload.");
      return;
    }
    if (!imageAlt.trim()) {
      setMessage("Describe the image with meaningful alt text before uploading.");
      return;
    }

    setUploading(true);
    setMessage("Optimizing and uploading image…");

    try {
      const formData = new FormData();
      formData.append("file", imageFile);
      const response = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const data = (await response.json().catch(() => ({ error: "The upload service returned an invalid response." }))) as {
        url?: string;
        error?: string;
      };
      if (!response.ok || !data.url) throw new Error(data.error || "Upload failed.");

      editor.chain().focus().setImage({ src: data.url, alt: imageAlt.trim() }).run();
      setMessage("Image uploaded as WebP with alt text.");
      setImageOpen(false);
      setImageFile(null);
      setImageAlt("");
      if (imageInputRef.current) imageInputRef.current.value = "";
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-[#cfcabd] bg-white shadow-sm">
      <div
        role="toolbar"
        aria-label="Article formatting tools"
        className="flex flex-wrap items-center gap-1.5 border-b border-[#d8d4c8] bg-[#f5f2eb] p-2"
      >
        <div role="group" aria-label="Block style" className="border-r border-[#d8d4c8] pr-1.5">
          <select
            value={blockType}
            onChange={(event) => changeBlockType(event.target.value)}
            aria-label="Block style"
            title="Choose paragraph, heading 2 or heading 3"
            className="h-9 rounded-lg border border-[#d8d4c8] bg-white px-2.5 text-xs font-bold text-[#34463e] outline-none focus:ring-2 focus:ring-[#c27b35]"
          >
            <option value="paragraph">Paragraph</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
          </select>
        </div>

        <ToolGroup label="Text formatting">
          <ToolButton icon={Pilcrow} label="Paragraph" active={blockType === "paragraph"} onClick={() => changeBlockType("paragraph")} />
          <ToolButton icon={Heading2} label="Heading 2" active={blockType === "h2"} onClick={() => changeBlockType("h2")} />
          <ToolButton icon={Heading3} label="Heading 3" active={blockType === "h3"} onClick={() => changeBlockType("h3")} />
          <ToolButton icon={Bold} label="Bold (Ctrl+B)" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()} />
          <ToolButton icon={Italic} label="Italic (Ctrl+I)" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()} />
          <ToolButton icon={UnderlineIcon} label="Underline (Ctrl+U)" active={editor.isActive("underline")} onClick={() => editor.chain().focus().toggleUnderline().run()} />
          <ToolButton icon={Strikethrough} label="Strikethrough" active={editor.isActive("strike")} onClick={() => editor.chain().focus().toggleStrike().run()} />
        </ToolGroup>

        <ToolGroup label="Lists and blocks">
          <ToolButton icon={List} label="Bullet list" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()} />
          <ToolButton icon={ListOrdered} label="Numbered list" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()} />
          <ToolButton icon={Quote} label="Blockquote" active={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()} />
          <ToolButton icon={Minus} label="Horizontal rule" onClick={() => editor.chain().focus().setHorizontalRule().run()} />
        </ToolGroup>

        <ToolGroup label="Text alignment">
          <ToolButton icon={AlignLeft} label="Align left" active={editor.isActive({ textAlign: "left" })} onClick={() => editor.chain().focus().setTextAlign("left").run()} />
          <ToolButton icon={AlignCenter} label="Align center" active={editor.isActive({ textAlign: "center" })} onClick={() => editor.chain().focus().setTextAlign("center").run()} />
          <ToolButton icon={AlignRight} label="Align right" active={editor.isActive({ textAlign: "right" })} onClick={() => editor.chain().focus().setTextAlign("right").run()} />
        </ToolGroup>

        <ToolGroup label="Links and images">
          <ToolButton icon={LinkIcon} label={editor.isActive("link") ? "Edit link" : "Add link"} active={editor.isActive("link")} onClick={openLinkDialog} />
          <ToolButton icon={Unlink} label="Remove link" disabled={!editor.isActive("link")} onClick={removeLink} />
          <ToolButton icon={ImagePlus} label="Upload image with alt text" disabled={uploading} onClick={openImageDialog} />
        </ToolGroup>

        <ToolGroup label="History">
          <ToolButton icon={Undo} label="Undo (Ctrl+Z)" disabled={!editor.can().chain().focus().undo().run()} onClick={() => editor.chain().focus().undo().run()} />
          <ToolButton icon={Redo} label="Redo (Ctrl+Shift+Z)" disabled={!editor.can().chain().focus().redo().run()} onClick={() => editor.chain().focus().redo().run()} />
        </ToolGroup>

        <ToolGroup label="Table tools">
          <ToolButton icon={Table2} label="Insert 3 by 3 table" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} />
          <ToolButton icon={Rows3} label="Add row before" disabled={!inTable} onClick={() => editor.chain().focus().addRowBefore().run()} />
          <ToolButton icon={Plus} label="Add row after" disabled={!inTable} onClick={() => editor.chain().focus().addRowAfter().run()} />
          <ToolButton icon={X} label="Delete current row" disabled={!inTable} onClick={() => editor.chain().focus().deleteRow().run()} />
          <ToolButton icon={Columns3} label="Add column before" disabled={!inTable} onClick={() => editor.chain().focus().addColumnBefore().run()} />
          <ToolButton icon={Plus} label="Add column after" disabled={!inTable} onClick={() => editor.chain().focus().addColumnAfter().run()} />
          <ToolButton icon={X} label="Delete current column" disabled={!inTable} onClick={() => editor.chain().focus().deleteColumn().run()} />
          <ToolButton icon={Trash2} label="Delete table" disabled={!inTable} onClick={() => editor.chain().focus().deleteTable().run()} />
        </ToolGroup>
      </div>

      <EditorContent
        editor={editor}
        className="prose min-h-80 max-w-none overflow-x-auto p-5 outline-none [&_.ProseMirror-selectednode]:outline-2 [&_.ProseMirror-selectednode]:outline-[#c27b35] [&_.selectedCell]:bg-[#f3dfc7] [&_.tableWrapper]:my-6 [&_.tableWrapper]:overflow-x-auto [&_.tiptap_blockquote]:border-l-4 [&_.tiptap_blockquote]:border-[#c27b35] [&_.tiptap_blockquote]:pl-4 [&_.tiptap_hr]:my-8 [&_.tiptap_hr]:border-[#d8d4c8] [&_.tiptap_img]:my-6 [&_.tiptap_img]:h-auto [&_.tiptap_img]:max-w-full [&_.tiptap_ol]:list-decimal [&_.tiptap_ol]:pl-7 [&_.tiptap_table]:w-full [&_.tiptap_table]:border-collapse [&_.tiptap_td]:min-w-32 [&_.tiptap_td]:border [&_.tiptap_td]:border-[#cfcabd] [&_.tiptap_td]:p-2 [&_.tiptap_th]:min-w-32 [&_.tiptap_th]:border [&_.tiptap_th]:border-[#cfcabd] [&_.tiptap_th]:bg-[#eef2ed] [&_.tiptap_th]:p-2 [&_.tiptap_ul]:list-disc [&_.tiptap_ul]:pl-7"
      />

      <p aria-live="polite" className="min-h-9 border-t border-[#e5e1d8] px-4 py-2 text-xs text-slate-500">
        {uploading ? <LoaderCircle aria-hidden="true" className="mr-1.5 inline animate-spin" size={14} /> : null}
        {message || "Tip: use Heading 2 and Heading 3 to keep the article hierarchy SEO-friendly."}
      </p>
      <input ref={contentInputRef} type="hidden" name={name} value={html} />

      {linkOpen ? (
        <div className="border-t border-[#d8d4c8] bg-[#fbfaf6] p-4" role="dialog" aria-modal="false" aria-labelledby="editor-link-title">
          <form onSubmit={saveLink} className="grid gap-3 md:grid-cols-[minmax(220px,1fr)_auto] md:items-end">
            <label className="grid gap-1 text-xs font-bold text-[#34463e]">
              <span id="editor-link-title">Link URL</span>
              <input
                autoFocus
                type="text"
                inputMode="url"
                value={linkDraft.href}
                onChange={(event) => setLinkDraft((current) => ({ ...current, href: event.target.value }))}
                placeholder="https://example.com or /internal-page"
                className="field"
              />
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs font-semibold text-[#34463e]">
                <input
                  type="checkbox"
                  checked={linkDraft.newTab}
                  onChange={(event) => setLinkDraft((current) => ({ ...current, newTab: event.target.checked }))}
                />
                Open in new tab
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#34463e]" title="Adds rel=sponsored for affiliate, paid or commercial relationships">
                <input
                  type="checkbox"
                  checked={linkDraft.sponsored}
                  onChange={(event) => setLinkDraft((current) => ({ ...current, sponsored: event.target.checked }))}
                />
                Commercial / sponsored
              </label>
              <button type="submit" className="rounded-lg bg-[#153f32] px-3 py-2 text-xs font-bold text-white">Save link</button>
              <button type="button" onClick={() => setLinkOpen(false)} className="rounded-lg border border-[#cfcabd] px-3 py-2 text-xs font-bold">Cancel</button>
            </div>
          </form>
        </div>
      ) : null}

      {imageOpen ? (
        <div className="border-t border-[#d8d4c8] bg-[#fbfaf6] p-4" role="dialog" aria-modal="false" aria-labelledby="editor-image-title">
          <form onSubmit={uploadImage} className="grid gap-4">
            <div className="grid gap-3 md:grid-cols-2">
              <label className="grid gap-1 text-xs font-bold text-[#34463e]">
                <span id="editor-image-title">Image file</span>
                <input
                  ref={imageInputRef}
                  required
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploading}
                  onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
                  className="field text-xs"
                />
                <span className="font-normal text-slate-500">JPG, PNG or WebP, up to 7 MB. The server converts it to WebP.</span>
              </label>
              <label className="grid gap-1 text-xs font-bold text-[#34463e]">
                Descriptive alt text
                <input
                  required
                  type="text"
                  value={imageAlt}
                  disabled={uploading}
                  onChange={(event) => setImageAlt(event.target.value)}
                  placeholder="Describe what the image shows"
                  className="field"
                />
                <span className="font-normal text-slate-500">Keep it concise and useful; do not stuff keywords.</span>
              </label>
            </div>
            <div className="flex items-center gap-2">
              <button disabled={uploading} type="submit" className="inline-flex items-center gap-2 rounded-lg bg-[#153f32] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">
                {uploading ? <LoaderCircle aria-hidden="true" className="animate-spin" size={14} /> : <ImagePlus aria-hidden="true" size={14} />}
                {uploading ? "Uploading…" : "Upload and insert"}
              </button>
              <button disabled={uploading} type="button" onClick={closeImageDialog} className="rounded-lg border border-[#cfcabd] px-3 py-2 text-xs font-bold disabled:opacity-50">Cancel</button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
