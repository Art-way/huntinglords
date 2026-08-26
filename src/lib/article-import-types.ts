export const ARTICLE_IMPORT_EVENT = "huntinglords:article-import";

export type ArticleImportPayload = {
  title: string;
  slug: string;
  categoryId: string;
  categorySlug: string;
  excerpt: string;
  content: string;
  status: "draft" | "scheduled";
  featured: boolean;
  seoTitle: string;
  seoDescription: string;
  focusKeyword: string;
  canonicalUrl: string;
  publishedAt: string;
  reviewedBy: string;
  keyTakeaways: string[];
  sources: { title: string; url: string }[];
  faqs: { question: string; answer: string }[];
  imageAlt: string;
};

export type ArticleImportEvent = CustomEvent<ArticleImportPayload>;

export type ArticleImportIssue = {
  field: string;
  message: string;
};

export type ArticleImportSuccess = {
  ok: true;
  schemaVersion: 1;
  articles: ArticleImportPayload[];
  warnings: string[];
};

export type ArticleImportFailure = {
  ok: false;
  error: string;
  issues: ArticleImportIssue[];
};
