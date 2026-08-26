import type { Metadata } from "next";
import { Geist, Newsreader } from "next/font/google";
import "./globals.css";
import { PublicChrome } from "@/components/public-chrome";
import { siteUrl } from "@/lib/utils";
import { getSiteSettings } from "@/lib/site-settings";

const sans=Geist({subsets:["latin"],variable:"--font-sans",display:"swap"});
const editorial=Newsreader({subsets:["latin"],variable:"--font-editorial",display:"swap"});

export async function generateMetadata():Promise<Metadata>{
  const settings=await getSiteSettings();
  return {metadataBase:new URL(siteUrl),title:{default:`${settings.siteName} | Deer Recovery & Blood Tracking`,template:`%s | ${settings.siteName}`},description:"Practical deer recovery, blood tracking and field gear guidance for ethical hunters.",openGraph:{type:"website",siteName:settings.siteName,title:`${settings.siteName} | Read the Sign. Own the Trail.`,description:"Practical deer recovery and blood-tracking fieldcraft.",url:siteUrl,images:[{url:"/images/huntinglords-hero.webp",width:1536,height:1024,alt:"Hunter moving through an autumn hardwood forest"}]},twitter:{card:"summary_large_image"},robots:{index:true,follow:true},category:"outdoors"};
}
export default async function RootLayout({children}:{children:React.ReactNode}){return <html lang="en" data-scroll-behavior="smooth" className={`${sans.variable} ${editorial.variable}`}><body className="grain"><PublicChrome>{children}</PublicChrome></body></html>}
