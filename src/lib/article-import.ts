import "server-only";

import { z } from "zod";
import { articleTextContent, sanitizeArticleHtml } from "@/lib/article-html";
import { safeCanonicalPath, slugify } from "@/lib/utils";
import type { ArticleImportIssue, ArticleImportPayload } from "@/lib/article-import-types";

const httpsUrl = z.string().trim().url("Enter a complete source URL.").refine(value => value.startsWith("https://"), "Source URLs must use HTTPS.");
const sourceSchema = z.object({
  title: z.string().trim().min(2, "Source title is required.").max(200),
  url: httpsUrl,
});
const faqSchema = z.object({
  question: z.string().trim().min(5, "FAQ question is too short.").max(240),
  answer: z.string().trim().min(10, "FAQ answer is too short.").max(1_200),
});
const articleSchema = z.object({
  title: z.string().trim().min(8, "Title must contain at least 8 characters.").max(180),
  slug: z.string().trim().min(2).max(180),
  categorySlug: z.string().trim().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase category slug."),
  excerpt: z.string().trim().min(40, "Excerpt must contain at least 40 characters.").max(500),
  content: z.string().min(100, "Article HTML is too short.").max(250_000),
  status: z.enum(["draft", "published", "scheduled"]).optional().default("draft"),
  featured: z.boolean().optional().default(false),
  seoTitle: z.string().trim().max(70).optional().default(""),
  seoDescription: z.string().trim().max(170).optional().default(""),
  focusKeyword: z.string().trim().max(100).optional().default(""),
  canonicalUrl: z.string().trim().max(500).optional().default(""),
  publishedAt: z.string().trim().max(80).optional().default(""),
  reviewedBy: z.string().trim().max(120).optional().default(""),
  keyTakeaways: z.array(z.string().trim().min(3).max(300)).max(8).optional().default([]),
  sources: z.array(sourceSchema).max(12).optional().default([]),
  faqs: z.array(faqSchema).max(12).optional().default([]),
  imageAlt: z.string().trim().max(220).optional().default(""),
}).passthrough();

type ArticleInput = z.infer<typeof articleSchema>;

const plainText = (value: unknown, maxLength: number) =>
  String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);

function aliasArticleFields(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;
  const article = value as Record<string, unknown>;
  return {
    ...article,
    categorySlug: article.categorySlug ?? article.category,
    content: article.content ?? article.articleHtml ?? article.html,
    seoDescription: article.seoDescription ?? article.metaDescription,
    focusKeyword: article.focusKeyword ?? article.primarySearchPhrase,
    canonicalUrl: article.canonicalUrl ?? article.canonicalPath,
    publishedAt: article.publishedAt ?? article.scheduleDate,
    reviewedBy: article.reviewedBy ?? article.reviewer,
    imageAlt: article.imageAlt ?? article.suggestedImageAlt,
  };
}

function issuePath(index: number, path: PropertyKey[]) {
  const field = path.map(String).join(".");
  return `articles[${index}].${field || "article"}`;
}

function normalizeArticle(article: ArticleInput, index: number, warnings: string[]): Omit<ArticleImportPayload, "categoryId"> | null {
  const canonicalUrl = safeCanonicalPath(article.canonicalUrl);
  if (article.canonicalUrl && !canonicalUrl) {
    warnings.push(`Article ${index + 1}: canonical URL was ignored because it was not a safe local path.`);
  }

  const hadImageMarkup = /<img\b/i.test(article.content);
  const content = sanitizeArticleHtml(article.content, { allowImages: false });
  if (hadImageMarkup) warnings.push(`Article ${index + 1}: image markup was removed. Upload article images manually in the editor.`);
  if (articleTextContent(content).length < 100) return null;

  const source = article as Record<string, unknown>;
  if (["featuredImage", "featuredImageUrl", "image", "imageUrl"].some(key => typeof source[key] === "string" && source[key])) {
    warnings.push(`Article ${index + 1}: featured-image values were ignored. Upload the featured image manually.`);
  }

  let status: "draft" | "scheduled" = article.status === "scheduled" ? "scheduled" : "draft";
  let publishedAt = "";
  if (article.status === "published") warnings.push(`Article ${index + 1}: published status was changed to draft for a safe review.`);
  if (status === "scheduled") {
    const date = new Date(article.publishedAt);
    if (!article.publishedAt || Number.isNaN(date.getTime()) || date <= new Date()) {
      status = "draft";
      warnings.push(`Article ${index + 1}: invalid or past schedule date was removed and status was changed to draft.`);
    } else {
      publishedAt = date.toISOString();
    }
  }

  return {
    title: plainText(article.title, 180),
    slug: slugify(article.slug),
    categorySlug: article.categorySlug,
    excerpt: plainText(article.excerpt, 500),
    content,
    status,
    featured: article.featured,
    seoTitle: plainText(article.seoTitle, 70),
    seoDescription: plainText(article.seoDescription, 170),
    focusKeyword: plainText(article.focusKeyword, 100),
    canonicalUrl: canonicalUrl ?? "",
    publishedAt,
    reviewedBy: plainText(article.reviewedBy, 120),
    keyTakeaways: article.keyTakeaways.map(item => plainText(item, 300)).filter(Boolean),
    sources: article.sources.map(item => ({ title: plainText(item.title, 200), url: item.url })),
    faqs: article.faqs.map(item => ({ question: plainText(item.question, 240), answer: plainText(item.answer, 1_200) })),
    imageAlt: plainText(article.imageAlt, 220),
  };
}

export function parseArticleImportDocument(input: unknown) {
  const issues: ArticleImportIssue[] = [];
  const warnings: string[] = [];
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { articles: [], warnings, issues: [{ field: "document", message: "The JSON root must be an object." }] };
  }

  const document = input as Record<string, unknown>;
  if (document.schemaVersion !== 1) {
    issues.push({ field: "schemaVersion", message: "Unsupported schema version. Use schemaVersion 1." });
  }

  const candidates = Array.isArray(document.articles)
    ? document.articles
    : document.article && typeof document.article === "object"
      ? [document.article]
      : [document];

  if (candidates.length === 0) issues.push({ field: "articles", message: "The file does not contain an article." });
  if (candidates.length > 25) issues.push({ field: "articles", message: "A single import file may contain up to 25 articles." });

  const parsedArticles: Omit<ArticleImportPayload, "categoryId">[] = [];
  for (const [index, candidate] of candidates.slice(0, 25).entries()) {
    const result = articleSchema.safeParse(aliasArticleFields(candidate));
    if (!result.success) {
      for (const issue of result.error.issues) {
        issues.push({ field: issuePath(index, issue.path), message: issue.message });
      }
      continue;
    }
    const normalized = normalizeArticle(result.data, index, warnings);
    if (!normalized) {
      issues.push({ field: `articles[${index}].content`, message: "Article HTML has too little readable text after sanitization." });
      continue;
    }
    if (!normalized.slug) {
      issues.push({ field: `articles[${index}].slug`, message: "Slug must contain Latin letters or numbers." });
      continue;
    }
    parsedArticles.push(normalized);
  }

  return { articles: parsedArticles, warnings, issues };
}
