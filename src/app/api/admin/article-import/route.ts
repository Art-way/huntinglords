import { getUser } from "@/lib/auth";
import { parseArticleImportDocument } from "@/lib/article-import";
import type { ArticleImportFailure, ArticleImportSuccess } from "@/lib/article-import-types";
import { getDb } from "@/lib/db";
import type { Category } from "@/lib/models";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_JSON_BYTES = 512 * 1024;

const example = {
  schemaVersion: 1,
  title: "Example Deer-Recovery Article",
  slug: "example-deer-recovery-article",
  categorySlug: "deer-recovery",
  excerpt: "A concise 40-to-500-character summary that answers the reader's main question and sets accurate expectations.",
  content: "<p>Opening answer and context.</p><h2>First useful section</h2><p>Publication-ready article text.</p><h2>Next steps</h2><ul><li>One practical step.</li></ul>",
  status: "draft",
  featured: false,
  seoTitle: "Example Deer-Recovery Article | Huntinglords",
  seoDescription: "A complete meta description written for the article's search intent and kept within the dashboard limit.",
  focusKeyword: "example deer recovery article",
  canonicalUrl: "/deer-recovery/example-deer-recovery-article",
  publishedAt: "",
  reviewedBy: "",
  keyTakeaways: ["A concise, useful takeaway."],
  sources: [{ title: "Authoritative agency or field manual", url: "https://example.gov/resource" }],
  faqs: [{ question: "What should the reader know?", answer: "A direct, self-contained answer with the context needed to use it safely." }],
  imageAlt: "Suggested descriptive alt text for the manually uploaded featured image",
  featuredImage: "This value is intentionally ignored; upload the image manually.",
};

function unauthorized() {
  return Response.json(
    { ok: false, error: "Your admin session has expired. Sign in and try again.", issues: [] } satisfies ArticleImportFailure,
    { status: 401 },
  );
}

export async function GET() {
  if (!await getUser()) return unauthorized();
  return new Response(`${JSON.stringify(example, null, 2)}\n`, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="huntinglords-article-import-v1.json"',
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function POST(request: Request) {
  if (!await getUser()) return unauthorized();

  const declaredSize = Number(request.headers.get("content-length") || 0);
  if (declaredSize > MAX_JSON_BYTES) {
    return Response.json(
      { ok: false, error: "The JSON file is too large.", issues: [{ field: "file", message: "Maximum file size is 512 KB." }] } satisfies ArticleImportFailure,
      { status: 413 },
    );
  }

  const raw = await request.text();
  if (Buffer.byteLength(raw, "utf8") > MAX_JSON_BYTES) {
    return Response.json(
      { ok: false, error: "The JSON file is too large.", issues: [{ field: "file", message: "Maximum file size is 512 KB." }] } satisfies ArticleImportFailure,
      { status: 413 },
    );
  }

  let input: unknown;
  try {
    input = JSON.parse(raw);
  } catch {
    return Response.json(
      { ok: false, error: "The selected file is not valid JSON.", issues: [{ field: "document", message: "Correct the JSON syntax and try again." }] } satisfies ArticleImportFailure,
      { status: 400 },
    );
  }

  const parsed = parseArticleImportDocument(input);
  if (parsed.issues.length || parsed.articles.length === 0) {
    return Response.json(
      { ok: false, error: "The article could not be imported until the listed fields are corrected.", issues: parsed.issues } satisfies ArticleImportFailure,
      { status: 422 },
    );
  }

  const categories = await (await getDb()).collection<Category>("categories").find({}, { projection: { id: 1, slug: 1 } }).toArray();
  const categoryIds = new Map(categories.map(category => [category.slug, category.id]));
  const categoryIssues = parsed.articles.flatMap((article, index) => {
    if (categoryIds.has(article.categorySlug)) return [];
    return [{ field: `articles[${index}].categorySlug`, message: `Category “${article.categorySlug}” does not exist in the dashboard.` }];
  });
  if (categoryIssues.length) {
    return Response.json(
      { ok: false, error: "One or more category slugs do not exist.", issues: categoryIssues } satisfies ArticleImportFailure,
      { status: 422 },
    );
  }

  const response: ArticleImportSuccess = {
    ok: true,
    schemaVersion: 1,
    articles: parsed.articles.map(article => ({ ...article, categoryId: categoryIds.get(article.categorySlug) ?? "" })),
    warnings: parsed.warnings,
  };
  return Response.json(response, { headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}
