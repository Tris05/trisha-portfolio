"use client";
import { PropsWithChildren, useEffect, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, animate, useMotionValue } from "framer-motion";

export function FadeIn({children,delay=0,duration=.7,x=0,y=30,className=""}:{children:React.ReactNode;delay?:number;duration?:number;x?:number;y?:number;className?:string}){
  const reduced=useReducedMotion();
  return <motion.div className={className} initial={reduced?false:{opacity:0,x,y}} whileInView={{opacity:1,x:0,y:0}} transition={{duration:reduced?0:duration,delay:reduced?0:delay,ease:[.25,.1,.25,1]}} viewport={{once:true,margin:"50px",amount:0}}>{children}</motion.div>;
}

type GalleryImage={id:string;title:string;image:string;alt?:string};
export function ScrollMarquee({items}:{items:GalleryImage[]}){
  const root=useRef<HTMLDivElement>(null);const {scrollYProgress}=useScroll({target:root,offset:["start end","end start"]});
  const first=useTransform(scrollYProgress,[0,1],[-140,140]);const second=useTransform(scrollYProgress,[0,1],[140,-140]);
  if(!items.length)return <div className="mt-8 border-y border-dashed border-white/20 py-10 text-base text-white/65">Add photos in the admin workspace and they’ll appear in this gallery.</div>;
  const repeated=Array.from({length:Math.max(4,Math.ceil(8/items.length))},()=>items).flat();
  const row=(data:GalleryImage[],offset:string,style:typeof first)=><motion.div style={{x:style}} className="flex w-max gap-3 px-3 will-change-transform sm:gap-4">{data.map((item,index)=><figure key={`${offset}-${index}-${item.id}`} aria-hidden={index>=items.length||undefined} className="relative h-[170px] w-[250px] shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#1c0b17] sm:h-[230px] sm:w-[340px] md:h-[280px] md:w-[420px]"><img loading="lazy" src={item.image} alt={index<items.length?(item.alt||item.title):""} className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"/><figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#13010D]/95 via-[#13010D]/55 to-transparent px-4 pb-3 pt-12 text-sm font-medium text-white sm:text-base">{index<items.length?item.title:""}</figcaption></figure>)}</motion.div>;
  return <div ref={root} className="mt-8 overflow-hidden"><div className="space-y-3">{row(repeated,"first",first)}{row([...repeated].reverse(),"second",second)}</div></div>;
}

function Character({char,index,total,progress}:{char:string;index:number;total:number;progress:ReturnType<typeof useScroll>["scrollYProgress"]}){
  const start=index/total-.1,end=index/total+.05;const opacity=useTransform(progress,[start,end],[.2,1]);
  return <motion.span aria-hidden="true" style={{opacity}}>{char===" "?"\u00a0":char}</motion.span>;
}
export function ScrollRevealText({text}:{text:string}){
  const ref=useRef<HTMLParagraphElement>(null);const {scrollYProgress}=useScroll({target:ref,offset:["start 0.8","end 0.2"]});const chars=Array.from(text);
  return <p ref={ref} className="max-w-[760px] text-center text-[clamp(1.1rem,2.4vw,1.75rem)] font-medium leading-relaxed text-[#F6DCEB]" aria-label={text}><span className="sr-only">{text}</span><span aria-hidden="true">{chars.map((char,i)=><Character key={`${i}-${char}`} char={char} index={i} total={chars.length} progress={scrollYProgress}/>)}</span></p>;
}

export function Magnet({children,className=""}:PropsWithChildren<{className?:string}>){
  const ref=useRef<HTMLDivElement>(null);const x=useMotionValue(0),y=useMotionValue(0);const reduced=useReducedMotion();
  useEffect(()=>{if(reduced)return;const move=(event:PointerEvent)=>{if(event.pointerType==="touch")return;const rect=ref.current?.getBoundingClientRect();if(!rect)return;const px=event.clientX-rect.left-rect.width/2,py=event.clientY-rect.top-rect.height/2;const active=event.clientX>=rect.left-150&&event.clientX<=rect.right+150&&event.clientY>=rect.top-150&&event.clientY<=rect.bottom+150;if(active){animate(x,px/3,{duration:.3,ease:"easeOut"});animate(y,py/3,{duration:.3,ease:"easeOut"})}else{animate(x,0,{duration:.6,ease:"easeInOut"});animate(y,0,{duration:.6,ease:"easeInOut"})}};window.addEventListener("pointermove",move,{passive:true});return()=>window.removeEventListener("pointermove",move)},[reduced,x,y]);
  return <motion.div ref={ref} className={className} style={{x,y,willChange:reduced?"auto":"transform"}}>{children}</motion.div>;
}

export { default as StickyProjectCard } from "@/components/ProjectCard";
