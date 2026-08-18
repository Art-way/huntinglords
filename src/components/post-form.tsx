import { savePost } from "@/app/admin/actions";
import type { Category, Post } from "@/lib/models";
import { Editor } from "./editor";
import { StructuredArticleFields } from "./structured-article-fields";

type PostFormProps = {
  post?: Post;
  categories: Category[];
};

export function PostForm({ post, categories }: PostFormProps) {
  return (
    <form action={savePost} className="grid gap-7 xl:grid-cols-[minmax(0,1fr)_340px]">
      <input type="hidden" name="id" value={post?.id || ""} />

      <div className="grid min-w-0 gap-5">
        <label className="admin-label">
          Title
          <input className="field text-xl" name="title" defaultValue={post?.title} required />
        </label>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="admin-label">
            Slug
            <input className="field" name="slug" defaultValue={post?.slug} placeholder="generated-from-title" />
          </label>
          <label className="admin-label">
            Category
            <select className="field" name="categoryId" defaultValue={post?.categoryId || ""}>
              <option value="">Uncategorized</option>
              {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
        </div>
        <label className="admin-label">
          Excerpt
          <textarea className="field min-h-24" name="excerpt" defaultValue={post?.excerpt} required />
        </label>
        <label className="admin-label">
          Article body
          <Editor initial={post?.content} />
        </label>

        <StructuredArticleFields
          initialKeyTakeaways={post?.keyTakeaways || []}
          initialSources={(post?.sources || []).map(source => ({ title: source.title, url: source.url }))}
          initialFaqs={(post?.faqs || []).map(faq => ({ question: faq.question, answer: faq.answer }))}
        />

        <div className="card p-6">
          <h3 className="font-black text-[var(--forest)]">Search appearance</h3>
          <div className="mt-5 grid gap-4">
            <label className="admin-label">
              SEO title <small className="font-normal text-slate-400">Aim for 50–60 characters</small>
              <input className="field" name="seoTitle" defaultValue={post?.seoTitle || ""} />
            </label>
            <label className="admin-label">
              Meta description <small className="font-normal text-slate-400">Aim for 140–160 characters</small>
              <textarea className="field" name="seoDescription" defaultValue={post?.seoDescription || ""} />
            </label>
            <label className="admin-label">
              Canonical URL
              <input className="field" name="canonicalUrl" defaultValue={post?.canonicalUrl || ""} placeholder="Leave blank to use the article URL" />
            </label>
          </div>
        </div>
      </div>

      <aside className="grid content-start gap-5">
        <div className="card p-6">
          <h3 className="font-black">Publishing</h3>
          <div className="mt-5 grid gap-4">
            <label className="admin-label">
              Status
              <select className="field" name="status" defaultValue={post?.status || "draft"}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </label>
            <label className="admin-label">
              Schedule date
              <input className="field" name="publishedAt" type="datetime-local" />
            </label>
            <label className="flex gap-2 text-sm">
              <input type="checkbox" name="featured" defaultChecked={post?.featured} /> Feature on homepage
            </label>
            <button className="btn btn-primary">Save content</button>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-black">Editorial review</h3>
          <label className="admin-label mt-4">
            Reviewed by
            <input
              className="field"
              name="reviewedBy"
              defaultValue={post?.reviewedBy || ""}
              placeholder="Full name and relevant credential"
            />
          </label>
          <p className="mt-3 text-xs leading-5 text-slate-400">
            Leave blank until a named reviewer has checked the article.
          </p>
        </div>

        <div className="card p-6">
          <h3 className="font-black">Featured image</h3>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Use a sharp 16:10 landscape image. The alt text should describe what is visibly shown.
          </p>
          <label className="admin-label mt-4">
            Image URL
            <input className="field" name="featuredImage" defaultValue={post?.featuredImage || ""} placeholder="/images/articles/example.webp" />
          </label>
          <label className="admin-label mt-4">
            Alt text
            <textarea className="field min-h-20" name="imageAlt" defaultValue={post?.imageAlt || ""} />
          </label>
        </div>
      </aside>
    </form>
  );
}
