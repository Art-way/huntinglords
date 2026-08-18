import type { MetadataRoute } from "next";
import { getDb } from "@/lib/db";
import type { Category, Page, Post } from "@/lib/models";
import { articlePath, siteUrl } from "@/lib/utils";

const staticPages=["","/deer-recovery","/tracking-gear","/rifle-carry","/field-notes","/about","/how-we-test","/editorial-policy","/disclosure"];
const reservedPageSlugs=new Set(["admin","api","deer-recovery","tracking-gear","rifle-carry","field-notes","about","how-we-test","editorial-policy","disclosure","sitemap.xml","robots.txt"]);
const validSlug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const dynamic="force-dynamic";

export default async function sitemap():Promise<MetadataRoute.Sitemap>{
  const base=staticPages.map(path=>({url:siteUrl+path,changeFrequency:path===""?"weekly" as const:"monthly" as const,priority:path?0.8:1}));
  try {
    const db=await getDb();
    const [rows,categories,pages]=await Promise.all([
      db.collection<Post>("posts").find({status:"published",$or:[{publishedAt:{$lte:new Date()}},{publishedAt:null}]}).toArray(),
      db.collection<Category>("categories").find().toArray(),
      db.collection<Page>("pages").find({status:"published"}).toArray(),
    ]);
    const categoryMap=new Map(categories.map(category=>[category.id,category]));
    const articleEntries=rows.filter(post=>validSlug.test(post.slug)).map(post=>({
      url:new URL(articlePath(post.slug,post.categoryId?categoryMap.get(post.categoryId)?.slug:undefined),siteUrl).toString(),
      lastModified:post.updatedAt,
      changeFrequency:"monthly" as const,
      priority:.75,
      images:post.featuredImage?[new URL(post.featuredImage,siteUrl).toString()]:undefined,
    }));
    const pageEntries=pages.filter(page=>validSlug.test(page.slug)&&!reservedPageSlugs.has(page.slug)).map(page=>({
      url:new URL(`/${page.slug}`,siteUrl).toString(),
      lastModified:page.updatedAt,
      changeFrequency:"monthly" as const,
      priority:.6,
    }));
    return [...base,...articleEntries,...pageEntries];
  } catch {
    return base;
  }
}
