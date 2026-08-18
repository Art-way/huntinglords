import Link from "next/link";
import { DeleteButton } from "@/components/delete-button";
import { getDb } from "@/lib/db";
import type { Post } from "@/lib/models";
import { formatDate } from "@/lib/utils";
import { deletePost } from "../actions";

type Props = { searchParams: Promise<{ deleted?: string; error?: string }> };

export default async function Page({ searchParams }: Props) {
  const params = await searchParams;
  const rows = await (await getDb()).collection<Post>("posts").find().sort({ updatedAt: -1 }).toArray();

  return (
    <>
      <div className="flex items-end justify-between">
        <div>
          <div className="eyebrow">Library</div>
          <h1 className="serif mt-2 text-4xl text-[var(--forest)]">Posts</h1>
        </div>
        <Link className="btn btn-dark" href="/admin/posts/new">New post</Link>
      </div>

      {params.deleted === "1" && (
        <p className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">
          The post was deleted successfully.
        </p>
      )}
      {params.error === "missing-id" && (
        <p className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-800">
          The post could not be identified. Nothing was deleted.
        </p>
      )}

      <div className="card mt-8 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#163d31] text-white">
            <tr>
              <th className="p-4">Title</th>
              <th>Status</th>
              <th>Updated</th>
              <th className="pr-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(post => (
              <tr className="border-b last:border-b-0" key={post.id}>
                <td className="p-4">
                  <Link className="font-bold text-[var(--forest)] hover:underline" href={`/admin/posts/${post.id}`}>
                    {post.title}
                  </Link>
                  <small className="block text-slate-400">/{post.slug}</small>
                </td>
                <td>
                  <span className="rounded-full bg-[#eef2ed] px-3 py-1 text-xs font-bold">{post.status}</span>
                </td>
                <td className="text-slate-500">{formatDate(post.updatedAt)}</td>
                <td className="pr-4">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      className="rounded-lg px-3 py-2 text-xs font-bold text-[var(--forest)] hover:bg-[#eef2ed]"
                      href={`/admin/posts/${post.id}`}
                    >
                      Edit
                    </Link>
                    <DeleteButton
                      action={deletePost}
                      id={post.id}
                      confirmMessage={`Delete “${post.title}”? This permanently removes the post and cannot be undone.`}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
