import Link from "next/link";
import { DeleteButton } from "@/components/delete-button";
import { getDb } from "@/lib/db";
import type { Page } from "@/lib/models";
import { deletePage } from "../actions";

type Props = { searchParams: Promise<{ deleted?: string; error?: string }> };

export default async function Pages({ searchParams }: Props) {
  const params = await searchParams;
  const rows = await (await getDb()).collection<Page>("pages").find().sort({ title: 1 }).toArray();

  return (
    <>
      <div className="flex items-end justify-between">
        <div>
          <div className="eyebrow">Evergreen content</div>
          <h1 className="serif mt-2 text-4xl text-[var(--forest)]">Pages</h1>
        </div>
        <Link className="btn btn-dark" href="/admin/pages/new">New page</Link>
      </div>

      {params.deleted === "1" && (
        <p className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">
          The page was deleted successfully.
        </p>
      )}
      {params.error === "missing-id" && (
        <p className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-800">
          The page could not be identified. Nothing was deleted.
        </p>
      )}

      <div className="card mt-8 p-5">
        {rows.map(page => (
          <div className="flex flex-col gap-4 border-b p-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between" key={page.id}>
            <div>
              <Link className="font-bold text-[var(--forest)] hover:underline" href={`/admin/pages/${page.id}`}>
                {page.title}
              </Link>
              <small className="ml-3 text-slate-400">/{page.slug}</small>
              <span className="ml-3 rounded-full bg-[#eef2ed] px-3 py-1 text-xs font-bold">{page.status}</span>
            </div>
            <div className="flex items-center gap-1">
              <Link
                className="rounded-lg px-3 py-2 text-xs font-bold text-[var(--forest)] hover:bg-[#eef2ed]"
                href={`/admin/pages/${page.id}`}
              >
                Edit
              </Link>
              <DeleteButton
                action={deletePage}
                id={page.id}
                confirmMessage={`Delete “${page.title}”? This permanently removes the page and cannot be undone.`}
              />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
