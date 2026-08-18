import { DeleteButton } from "@/components/delete-button";
import { getDb } from "@/lib/db";
import type { Category } from "@/lib/models";
import { deleteCategory, saveCategory } from "../actions";

type Props = {
  searchParams: Promise<{ deleted?: string; saved?: string; error?: string; count?: string }>;
};

export default async function Page({ searchParams }: Props) {
  const params = await searchParams;
  const rows = await (await getDb()).collection<Category>("categories").find().sort({ name: 1 }).toArray();
  const linkedPostCount = Math.max(0, Number.parseInt(params.count || "0", 10) || 0);

  return (
    <div className="grid gap-8 xl:grid-cols-[420px_1fr]">
      <div>
        <div className="eyebrow">Taxonomy</div>
        <h1 className="serif mt-2 text-4xl text-[var(--forest)]">Categories</h1>
        <form action={saveCategory} className="card mt-7 grid gap-4 p-6">
          <label className="admin-label">Name<input className="field" name="name" required /></label>
          <label className="admin-label">Slug<input className="field" name="slug" /></label>
          <label className="admin-label">Description<textarea className="field" name="description" /></label>
          <button className="btn btn-primary">Add category</button>
        </form>
      </div>

      <div>
        {params.error === "category-in-use" && (
          <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900">
            This category cannot be deleted because {linkedPostCount} {linkedPostCount === 1 ? "post is" : "posts are"} assigned to it. Move or delete {linkedPostCount === 1 ? "that post" : "those posts"} first.
          </p>
        )}
        {params.error && params.error !== "category-in-use" && (
          <p className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-800">
            The category could not be updated. Nothing was deleted.
          </p>
        )}
        {params.deleted === "1" && (
          <p className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">
            The category was deleted successfully.
          </p>
        )}
        {params.saved === "1" && (
          <p className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">
            The category was saved successfully.
          </p>
        )}

        <div className="card p-6">
          <h2 className="font-black">Current structure</h2>
          <div className="mt-5 grid gap-3">
            {rows.map(category => (
              <article className="rounded-xl border p-4" key={category.id}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <b>{category.name}</b>
                    <small className="ml-3 text-slate-400">/{category.slug}</small>
                    <p className="mt-1 text-sm text-slate-500">{category.description}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <details>
                      <summary className="cursor-pointer list-none rounded-lg px-3 py-2 text-xs font-bold text-[var(--forest)] hover:bg-[#eef2ed]">
                        Edit
                      </summary>
                      <form action={saveCategory} className="mt-2 grid w-72 gap-3 rounded-xl border bg-white p-4 shadow-xl sm:w-80">
                        <input type="hidden" name="id" value={category.id} />
                        <label className="admin-label">Name<input className="field" name="name" defaultValue={category.name} required /></label>
                        <label className="admin-label">Slug<input className="field" name="slug" defaultValue={category.slug} required /></label>
                        <label className="admin-label">Description<textarea className="field" name="description" defaultValue={category.description} /></label>
                        <button className="btn btn-primary text-sm">Save changes</button>
                      </form>
                    </details>
                    <DeleteButton
                      action={deleteCategory}
                      id={category.id}
                      confirmMessage={`Delete “${category.name}”? This is allowed only when no posts use the category, and cannot be undone.`}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
