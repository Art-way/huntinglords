import { cache } from "react";
import { getDb } from "./db";
import type { Category, Post } from "./models";

const escapeRegex=(value:string)=>value.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");

export const getPublishedPosts = cache(async (limit = 12, query?: string, categorySlug?: string) => {
  const db = await getDb();
  const category = categorySlug ? await db.collection<Category>("categories").findOne({slug:categorySlug}) : null;
  const filter: Record<string, unknown> = {status:"published",$and:[{$or:[{publishedAt:{$lte:new Date()}},{publishedAt:null}]}],...(category ? {categoryId:category.id} : {})};
  if (query) { const safe=escapeRegex(query.trim().slice(0,80)); (filter.$and as Record<string,unknown>[]).push({$or:[{title:{$regex:safe,$options:"i"}},{excerpt:{$regex:safe,$options:"i"}}]}); }
  const [posts,categories]=await Promise.all([db.collection<Post>("posts").find(filter).sort({publishedAt:-1}).limit(limit).toArray(),db.collection<Category>("categories").find().toArray()]);
  const categoryMap=new Map(categories.map(item=>[item.id,item]));
  return posts.map(post=>({post,category:post.categoryId?categoryMap.get(post.categoryId)??null:null}));
});

export const getPost=cache(async(slug:string)=>{const db=await getDb();const post=await db.collection<Post>("posts").findOne({slug,status:"published",$or:[{publishedAt:{$lte:new Date()}},{publishedAt:null}]});if(!post)return undefined;const category=post.categoryId?await db.collection<Category>("categories").findOne({id:post.categoryId}):null;return{post,category};});
export const getCategories=cache(async()=>(await getDb()).collection<Category>("categories").find().sort({name:1}).toArray());
