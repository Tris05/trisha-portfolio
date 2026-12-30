"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { ArrowUpRight } from "lucide-react";
import { db } from "@/lib/firebase";
import { pages } from "@/lib/content";
import { FadeIn, StickyProjectCard, WipeIn } from "@/components/MotionPrimitives";
import Hero from "@/components/Hero";
import PortfolioIndex from "@/components/PortfolioIndex";
import ProjectStage from "@/components/ProjectStage";
import ContactSection from "@/components/ContactSection";
import ExperienceRail from "@/components/ExperienceRail";
import AboutFeature from "@/components/AboutFeature";
import CertificateBooth from "@/components/CertificateBooth";
import AchievementStack from "@/components/AchievementStack";
import LeadershipFeature from "@/components/LeadershipFeature";
type Entry={id:string;pageId:string;title:string;body?:string;image?:string;video?:string;alt?:string;order?:number;linkedinPost?:boolean;postDate?:string;link?:string};
function paperUrl(value?:string){try{const url=new URL(value||"");return url.protocol==="http:"||url.protocol==="https:"?url.href:undefined}catch{return undefined}}
function EntryRows({items,compact=false}:{items:Entry[];compact?:boolean}){return <div className="mt-8 border-t border-white/15">{items.map((item,i)=><FadeIn key={item.id} delay={i*.06}><article className="grid gap-3 border-b border-white/15 py-6 md:grid-cols-[70px_1fr_2fr] md:py-8"><span className="mono pt-1 text-[10px] text-[#d77ca6]">{String(i+1).padStart(2,"0")}</span><div><h3 className="text-xl font-medium md:text-2xl">{item.title}</h3>{compact&&item.pageId==="research-publications"&&paperUrl(item.link)&&<a href={paperUrl(item.link)} target="_blank" rel="noopener noreferrer" className="page-link-button mt-4 inline-flex items-center gap-3 text-sm font-semibold">View paper <ArrowUpRight size={16}/></a>}</div><div className="text-base font-normal leading-relaxed text-white/75 sm:text-lg">{item.body}{item.image&&<img src={item.image} alt={item.alt||item.title} loading="lazy" className="mt-5 h-auto max-h-[440px] w-auto max-w-full rounded-2xl"/>}{item.video&&<video controls src={item.video} className="mt-5 max-h-[440px] w-full rounded-2xl"/>}{compact&&item.pageId!=="research-publications"&&<Link href={item.pageId==="projects"?`/projects/${item.id}`:`/${item.pageId}`} className="mt-3 inline-flex items-center gap-1 text-xs uppercase tracking-widest text-[#ffb0e0]">Details <ArrowUpRight size={13}/></Link>}</div></article></FadeIn>)}</div>}
function ProjectList({items}:{items:Entry[]}){const [openId,setOpenId]=useState<string|null>(null);const close=useCallback(()=>setOpenId(null),[]);if(!items.length)return <div className="mt-14 rounded-[32px] border border-white/15 p-8 text-base text-white/70">No published projects yet. Entries appear here when added in the admin workspace.</div>;return <div className="mt-14">{items.map((item,index)=><StickyProjectCard key={item.id} item={item} index={index} total={items.length} onOpen={()=>setOpenId(item.id)}/>)}{openId&&<ProjectStage projects={items} startId={openId} onClose={close}/>}</div>}
function PortfolioStop({page,items}:{page:typeof pages[number];items:Entry[]}){const sectionItems=page.id==="leadership-beyond"?items.filter(x=>!x.linkedinPost):items;const certificates=page.id==="certificates"?items:[];return <section id={page.id} className={`portfolio-stop scroll-mt-20 px-5 py-20 md:px-10 md:py-28 ${page.id==="experience"?"experience-stop":""}`}>{page.id!=="about"&&<div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between"><div><WipeIn><h2 className="hero-heading max-w-5xl text-[clamp(3rem,8.5vw,7.5rem)] font-black uppercase leading-[.87] tracking-tight">{page.title}</h2></WipeIn></div></div>}
  {page.id==="about"?<AboutFeature/>:page.id==="experience"?<div className="mt-12"><ExperienceRail entries={sectionItems}/></div>:page.id==="projects"?<ProjectList items={items}/>:page.id==="hackathons-achievements"?<AchievementStack entries={sectionItems}/>:page.id==="certificates"?<CertificateBooth entries={certificates}/>:page.id==="leadership-beyond"?<LeadershipFeature entries={sectionItems} posts={items.filter(x=>x.linkedinPost===true)}/>:<>{sectionItems.length?<EntryRows items={sectionItems} compact/>:<div className="mt-10 border-t border-dashed border-white/15 py-10 text-base text-white/70">This collection is ready for verified content.</div>}</>}
</section>}

export default function PortfolioHome(){
  const [items,setItems]=useState<Entry[]>([]);const [contentError,setContentError]=useState(false);
  useEffect(()=>{if(!db)return;return onSnapshot(query(collection(db,"content"),where("visible","==",true)),snapshot=>{setItems(snapshot.docs.map(d=>({id:d.id,...d.data()} as Entry)));setContentError(false)},()=>setContentError(true))},[]);
  const grouped=useMemo(()=>{const groups:Record<string,Entry[]>={};for(const item of items){(groups[item.pageId]??=[]).push(item)}for(const key of Object.keys(groups))groups[key].sort((a,b)=>(a.order||0)-(b.order||0));return groups},[items]);
  const landings=[{id:"experience",label:"Experience"},{id:"projects",label:"Projects"},{id:"research-publications",label:"Publications"},{id:"certificates",label:"Certificates"}].map(landing=>({...landing,count:grouped[landing.id]?.length||0}));
  const previews=useMemo(()=>{const images:Record<string,string|undefined>={about:"/media/trisha-nadar.png"};for(const [id,entries] of Object.entries(grouped))images[id]??=entries.find(entry=>entry.image&&!entry.linkedinPost)?.image;return images},[grouped]);
  return <main className="shell">
    {contentError&&<p role="alert" className="mx-5 my-3 border border-rose-300/30 bg-rose-950/40 px-4 py-3 text-sm text-rose-100 md:mx-10">Portfolio content could not load. Check the Firebase project connection and Firestore read rules.</p>}
    <Hero landings={landings}/>
    <PortfolioStop page={pages[0]} items={grouped.about||[]}/>
    <PortfolioIndex previews={previews}/>
    {pages.slice(1).map(page=><PortfolioStop key={page.id} page={page} items={grouped[page.id]||[]}/>)}
    <ContactSection/>
  </main>
}