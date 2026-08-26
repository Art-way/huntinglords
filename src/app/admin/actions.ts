"use server";
import { compare } from "bcryptjs";
import { randomUUID } from "crypto";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { getDb } from "@/lib/db";
import type { Category, Page, Post, SiteSettings, User } from "@/lib/models";
import { createSession, getUser, logout } from "@/lib/auth";
import { isAllowedNavigationHref } from "@/lib/site-settings";
import { articleBasePath, safeCanonicalPath, slugify } from "@/lib/utils";
import { articleTextContent, sanitizeArticleHtml } from "@/lib/article-html";

const navigationLinkSchema = z.object({
  id: z.string().trim().min(1).max(80).regex(/^[A-Za-z0-9][A-Za-z0-9_-]*$/, "A navigation item has an invalid identifier."),
  label: z.string().trim().min(1, "Every link needs a label.").max(60),
  href: z.string().trim().min(1, "Every link needs a destination.").max(500).refine(isAllowedNavigationHref, "Use an internal path, HTTPS URL, email, phone number or page anchor."),
  enabled: z.boolean(),
  newTab: z.boolean(),
});

const siteSettingsSchema = z.object({
  siteName: z.string().trim().min(2, "Site name is required.").max(50),
  headerTagline: z.string().trim().min(2, "Header tagline is required.").max(100),
  footerDescription: z.string().trim().min(10, "Footer description should be at least 10 characters.").max(320),
  copyrightSuffix: z.string().trim().min(2, "Copyright text is required.").max(120),
  headerLinks: z.array(navigationLinkSchema).max(8, "The header supports up to 8 links."),
  footerColumns: z.array(z.object({
    id: z.string().trim().min(1).max(80).regex(/^[A-Za-z0-9][A-Za-z0-9_-]*$/, "A footer column has an invalid identifier."),
    title: z.string().trim().min(1, "Every footer column needs a title.").max(50),
    links: z.array(navigationLinkSchema).max(10, "Each footer column supports up to 10 links."),
  })).max(4, "The footer supports up to 4 columns."),
});

export type SiteSettingsActionState = {
  status: "idle" | "success" | "error";
  message: string;
};

const parseJsonField = (formData: FormData, name: string) => {
  try {
    return JSON.parse(String(formData.get(name) || "[]")) as unknown;
  } catch {
    return undefined;
  }
};

const plainText = (value: unknown, maxLength: number) =>
  String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);

const takeawaysSchema = z.array(z.string()).max(8).transform(items =>
  items.map(item => plainText(item, 200)).filter(Boolean),
);
const sourcesSchema = z.array(z.object({ title: z.string(), url: z.string() })).max(12).transform(items =>
  items.flatMap(item => {
    const title = plainText(item.title, 200);
    try {
      const url = new URL(String(item.url).trim());
      return title && url.protocol === "https:" ? [{ title, url: url.toString() }] : [];
    } catch {
      return [];
    }
  }),
);
const faqsSchema = z.array(z.object({ question: z.string(), answer: z.string() })).max(12).transform(items =>
  items.flatMap(item => {
    const question = plainText(item.question, 240);
    const answer = plainText(item.answer, 1200);
    return question && answer ? [{ question, answer }] : [];
  }),
);

const parsePostArray = <T,>(formData: FormData, name: string, schema: z.ZodType<T>, fallback: T): T => {
  const raw = formData.get(name);
  if (raw === null) return fallback;
  const parsed = parseJsonField(formData, name);
  const result = schema.safeParse(parsed);
  return result.success ? result.data : ([] as T);
};

const contentStatusSchema = z.enum(["draft", "published", "scheduled"]);

const scheduledDate = (value: FormDataEntryValue | null) => {
  if (!value) return null;
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date;
};

export async function loginAction(formData:FormData){const email=String(formData.get("email")||"").toLowerCase();const pass=String(formData.get("password")||"");const user=await(await getDb()).collection<User>("users").findOne({email});if(!user||!await compare(pass,user.passwordHash))redirect("/admin/login?error=1");await createSession(user.id);redirect("/admin")}
export async function logoutAction(){await logout();redirect("/admin/login")}

export async function savePost(formData: FormData) {
  const user = await getUser();
  if (!user) redirect("/admin/login");

  const db = await getDb();
  const id = plainText(formData.get("id"), 80);
  const editorPath = `/admin/posts${id ? `/${id}` : "/new"}`;
  const existing = id ? await db.collection<Post>("posts").findOne({ id }) : null;
  if (id && !existing) redirect("/admin/posts?error=not-found");

  const title = plainText(formData.get("title"), 180);
  const excerpt = plainText(formData.get("excerpt"), 500);
  const slug = slugify(String(formData.get("slug") || title));
  const content = sanitizeArticleHtml(String(formData.get("content") || ""));
  const readableContent = articleTextContent(content);
  if (title.length < 8 || excerpt.length < 40 || !slug || readableContent.length < 100) {
    redirect(`${editorPath}?error=invalid-content`);
  }

  const statusResult = contentStatusSchema.safeParse(String(formData.get("status") || "draft"));
  if (!statusResult.success) redirect(`${editorPath}?error=invalid-status`);
  const status: Post["status"] = statusResult.data;
  const requestedDate = scheduledDate(formData.get("publishedAt"));
  if (status === "scheduled" && (!requestedDate || requestedDate <= new Date())) {
    redirect(`${editorPath}?error=invalid-schedule`);
  }
  const publishedAt = status === "published"
    ? existing?.status === "published" && existing.publishedAt ? existing.publishedAt : new Date()
    : status === "scheduled" ? requestedDate : null;

  const canonicalInput = String(formData.get("canonicalUrl") || "").trim();
  const canonicalUrl = safeCanonicalPath(canonicalInput);
  if (canonicalInput && !canonicalUrl) redirect(`${editorPath}?error=invalid-canonical`);

  const categoryId = plainText(formData.get("categoryId"), 80) || null;
  const category = categoryId ? await db.collection<Category>("categories").findOne({ id: categoryId }) : null;
  if (categoryId && !category) redirect(`${editorPath}?error=invalid-category`);

  const duplicate = await db.collection<Post>("posts").findOne({ slug, ...(id ? { id: { $ne: id } } : {}) }, { projection: { id: 1 } });
  if (duplicate) redirect(`${editorPath}?error=duplicate-slug`);

  const imageInput = String(formData.get("featuredImage") || "").trim();
  const featuredImage = /^\/(?:uploads|images\/articles)\/[a-z0-9][a-z0-9_-]*\.webp$/i.test(imageInput) ? imageInput : null;
  if (imageInput && !featuredImage) redirect(`${editorPath}?error=invalid-image`);
  const imageAlt = plainText(formData.get("imageAlt"), 220);
  if (featuredImage && imageAlt.length < 5) redirect(`${editorPath}?error=missing-image-alt`);

  const keyTakeaways = parsePostArray(formData, "keyTakeawaysJson", takeawaysSchema, existing?.keyTakeaways ?? []);
  const sources = parsePostArray(formData, "sourcesJson", sourcesSchema, existing?.sources ?? []);
  const faqs = parsePostArray(formData, "faqsJson", faqsSchema, existing?.faqs ?? []);
  const reviewedBy = formData.has("reviewedBy") ? plainText(formData.get("reviewedBy"), 120) || null : existing?.reviewedBy ?? null;
  const wordCount = readableContent.split(/\s+/).filter(Boolean).length;

  const values: Omit<Post, "id"> = {
    title,
    slug,
    excerpt,
    content,
    featuredImage,
    imageAlt,
    categoryId,
    status,
    featured: formData.get("featured") === "on",
    seoTitle: plainText(formData.get("seoTitle"), 70) || null,
    seoDescription: plainText(formData.get("seoDescription"), 170) || null,
    focusKeyword: plainText(formData.get("focusKeyword"), 100) || null,
    canonicalUrl,
    publishedAt,
    readingMinutes: Math.max(1, Math.ceil(wordCount / 220)),
    updatedAt: new Date(),
    authorId: user.id,
    keyTakeaways,
    sources,
    faqs,
    reviewedBy,
  };

  if (id) await db.collection<Post>("posts").updateOne({ id }, { $set: values });
  else await db.collection<Post>("posts").insertOne({ id: randomUUID(), ...values });

  const base = articleBasePath(category?.slug);
  for (const path of ["/", "/field-notes", base, `${base}/${slug}`, "/sitemap.xml"]) revalidatePath(path);
  if (existing?.slug && existing.slug !== slug) {
    for (const oldPath of [`/field-notes/${existing.slug}`, `/deer-recovery/${existing.slug}`, `/tracking-gear/${existing.slug}`, `/rifle-carry/${existing.slug}`]) revalidatePath(oldPath);
  }
  redirect("/admin/posts?saved=1");
}
export async function deletePost(formData: FormData) {
  if (!await getUser()) redirect("/admin/login");

  const id = String(formData.get("id") || "");
  if (!id) redirect("/admin/posts?error=missing-id");

  const db = await getDb();
  const post = await db.collection<Post>("posts").findOne({ id });
  if (post) await db.collection<Post>("posts").deleteOne({ id });

  const category = post?.categoryId
    ? await db.collection<Category>("categories").findOne({ id: post.categoryId })
    : null;
  const paths = new Set([
    "/",
    "/field-notes",
    "/sitemap.xml",
    ...(category?.slug ? [`/${category.slug}`] : []),
    ...(post?.slug ? [
      `/field-notes/${post.slug}`,
      `/deer-recovery/${post.slug}`,
      `/tracking-gear/${post.slug}`,
      `/rifle-carry/${post.slug}`,
    ] : []),
  ]);
  paths.forEach(path => revalidatePath(path));
  redirect("/admin/posts?deleted=1");
}

export async function saveCategory(formData: FormData) {
  if (!await getUser()) redirect("/admin/login");

  const db = await getDb();
  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  const slug = slugify(String(formData.get("slug") || name));
  const description = String(formData.get("description") || "").trim();

  if (id) {
    const existing = await db.collection<Category>("categories").findOne({ id });
    if (!existing) redirect("/admin/categories?error=not-found");
    await db.collection<Category>("categories").updateOne(
      { id },
      { $set: { name, slug, description } },
    );
    revalidatePath(`/${existing.slug}`);
  } else {
    await db.collection<Category>("categories").insertOne({
      id: randomUUID(),
      name,
      slug,
      description,
      indexable: true,
    });
  }

  for (const path of ["/", "/field-notes", `/${slug}`, "/sitemap.xml"]) {
    revalidatePath(path);
  }
  redirect("/admin/categories?saved=1");
}

export async function deleteCategory(formData: FormData) {
  if (!await getUser()) redirect("/admin/login");

  const id = String(formData.get("id") || "");
  if (!id) redirect("/admin/categories?error=missing-id");

  const db = await getDb();
  const linkedPosts = await db.collection<Post>("posts").countDocuments({ categoryId: id });
  if (linkedPosts > 0) {
    redirect(`/admin/categories?error=category-in-use&count=${linkedPosts}`);
  }

  const category = await db.collection<Category>("categories").findOne({ id });
  if (category) await db.collection<Category>("categories").deleteOne({ id });

  for (const path of ["/", "/field-notes", "/sitemap.xml", ...(category ? [`/${category.slug}`] : [])]) {
    revalidatePath(path);
  }
  redirect("/admin/categories?deleted=1");
}
export async function savePage(formData:FormData){if(!await getUser())redirect("/admin/login");const db=await getDb();const id=String(formData.get("id")||"");const title=String(formData.get("title")||"");const statusResult=contentStatusSchema.safeParse(String(formData.get("status")||"draft"));if(!statusResult.success)redirect("/admin/pages?error=invalid-status");const values:Omit<Page,"id">={title,slug:slugify(String(formData.get("slug")||title)),content:String(formData.get("content")||""),status:statusResult.data,seoTitle:String(formData.get("seoTitle")||"")||null,seoDescription:String(formData.get("seoDescription")||"")||null,updatedAt:new Date()};const pageId=id||randomUUID();await db.collection<Page>("pages").updateOne({id:pageId},{$set:values,$setOnInsert:{id:pageId}},{upsert:true});revalidatePath(`/${values.slug}`);revalidatePath("/sitemap.xml");redirect("/admin/pages")}

export async function deletePage(formData: FormData) {
  if (!await getUser()) redirect("/admin/login");

  const id = String(formData.get("id") || "");
  if (!id) redirect("/admin/pages?error=missing-id");

  const db = await getDb();
  const page = await db.collection<Page>("pages").findOne({ id });
  if (page) await db.collection<Page>("pages").deleteOne({ id });

  if (page) revalidatePath(`/${page.slug}`);
  revalidatePath("/sitemap.xml");
  redirect("/admin/pages?deleted=1");
}

export async function saveSiteSettings(
  _previousState: SiteSettingsActionState,
  formData: FormData,
): Promise<SiteSettingsActionState> {
  const user = await getUser();
  if (!user) redirect("/admin/login");

  const result = siteSettingsSchema.safeParse({
    siteName: formData.get("siteName"),
    headerTagline: formData.get("headerTagline"),
    footerDescription: formData.get("footerDescription"),
    copyrightSuffix: formData.get("copyrightSuffix"),
    headerLinks: parseJsonField(formData, "headerLinks"),
    footerColumns: parseJsonField(formData, "footerColumns"),
  });

  if (!result.success) {
    return {
      status: "error",
      message: result.error.issues[0]?.message || "The settings could not be validated.",
    };
  }

  const now = new Date();
  await (await getDb()).collection<SiteSettings>("site_settings").updateOne(
    { key: "global" },
    {
      $set: {
        ...result.data,
        key: "global",
        updatedAt: now,
        updatedBy: user.id,
      },
      $inc: { version: 1 },
    },
    { upsert: true },
  );

  updateTag("site-settings");
  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");

  return {
    status: "success",
    message: "Site settings saved. The public header and footer are now up to date.",
  };
}
