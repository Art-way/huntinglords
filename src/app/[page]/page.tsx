import type { Metadata } from "next";
import { notFound } from "next/navigation";
import sanitize from "sanitize-html";
import { getDb } from "@/lib/db";
import type { Page as ContentPage } from "@/lib/models";

type P={params:Promise<{page:string}>};
async function get(slug:string){return (await getDb()).collection<ContentPage>("pages").findOne({slug,status:"published"})}

export async function generateMetadata({params}:P):Promise<Metadata>{
  const{page}=await params;
  const content=await get(page);
  return content?{title:content.seoTitle||content.title,description:content.seoDescription||undefined,alternates:{canonical:`/${page}`}}:{};
}

export default async function Page({params}:P){
  const{page}=await params;
  const content=await get(page);
  if(!content||content.status!=="published")notFound();
  const html=sanitize(content.content,{allowedAttributes:{...sanitize.defaults.allowedAttributes,a:["href","title","target","rel"]}});
  return <main><section className="bg-[#163d31] pb-16 pt-36 text-white"><div className="container max-w-4xl"><div className="eyebrow text-[#efb16c]">Huntinglords standards</div><h1 className="serif mt-4 text-6xl">{content.title}</h1></div></section><div className="container prose max-w-3xl py-16" dangerouslySetInnerHTML={{__html:html}}/></main>;
}
