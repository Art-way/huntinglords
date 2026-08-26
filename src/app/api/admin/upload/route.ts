import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import sharp from "sharp";
import { getUser } from "@/lib/auth";

const allowed=new Set(["image/jpeg","image/png","image/webp"]);

export async function POST(req:Request){
  if(!await getUser())return Response.json({error:"Unauthorized"},{status:401});
  const data=await req.formData();
  const file=data.get("file");
  if(!(file instanceof File)||!allowed.has(file.type)||file.size>7_000_000)return Response.json({error:"Use a JPG, PNG or WebP image under 7 MB."},{status:400});

  try {
    const name=`${Date.now()}-${randomUUID()}.webp`;
    const root=path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR||path.join(process.cwd(),"public","uploads"));
    const optimized=await sharp(Buffer.from(await file.arrayBuffer()),{failOn:"warning",limitInputPixels:40_000_000}).rotate().resize({width:1800,height:1800,fit:"inside",withoutEnlargement:true}).webp({quality:82,effort:5}).toBuffer();
    await mkdir(root,{recursive:true});
    await writeFile(path.join(root,name),optimized);
    const metadata=await sharp(optimized).metadata();
    return Response.json({url:`/uploads/${name}`,width:metadata.width,height:metadata.height,bytes:optimized.length});
  } catch {
    return Response.json({error:"The image could not be processed. Try exporting it as a standard JPG, PNG or WebP file."},{status:400});
  }
}
