"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Expand } from "lucide-react";
import { webUrl } from "@/lib/links";

export type Project = { id: string; title: string; body?: string; image?: string; video?: string; link?: string };

export function ProjectMedia({ item, onOpen }: { item: Pick<Project, "id" | "title" | "image" | "video">; onOpen?: () => void }) {
  const cover = item.image
    ? <img src={item.image} alt={`${item.title} cover`} className={`h-full w-full object-contain ${onOpen ? "transition-transform duration-700 group-hover:scale-[1.04]" : ""}`}/>
    : <div className="grid h-full place-items-center text-sm text-white/65">Cover / presentation</div>;
  const frame = "relative aspect-video overflow-hidden rounded-[24px] border border-white/15 bg-[#24101e]";
  return <div className="grid gap-4 sm:grid-cols-2">
    <div className="relative aspect-video overflow-hidden rounded-[24px] border border-white/15 bg-[#24101e]">
      {item.video
        ? <video src={item.video} controls playsInline preload="metadata" className="h-full w-full object-contain"/>
        : <div className="grid h-full place-items-center text-sm text-white/65">Video</div>}
    </div>
    {onOpen
      ? <button type="button" onClick={onOpen} data-project-cover={item.id} aria-label={`Open ${item.title}`} className={`${frame} group block w-full transition-[border-color,box-shadow] duration-300 hover:border-[#ffb0e0]/70 hover:shadow-[0_18px_60px_#d65c9145] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffb0e0]`}>
        {cover}
        <span aria-hidden="true" className="absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-full bg-[#13010D]/90 px-4 py-2 text-sm font-medium text-[#F6DCEB] transition-colors group-hover:bg-[#ffb0e0] group-hover:text-[#260d1d]"><Expand size={14}/> View project</span>
      </button>
      : <div className={frame}>{cover}</div>}
  </div>;
}

export default function ProjectCard({ item, index, total, onOpen }: { item: Project; index: number; total: number; onOpen: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1 - (total - 1 - index) * .03]);
  const reduced = useReducedMotion();
  const link = webUrl(item.link);
  return <div ref={ref} className="relative md:h-[85vh]">
    <motion.article style={{ scale: reduced ? 1 : scale, top: `calc(8rem + ${index * 12}px)` }}
      className="flex flex-col rounded-[32px] border-2 border-[#F6DCEB]/75 bg-[#13010D] p-5 shadow-[0_24px_70px_#0008] sm:rounded-[48px] sm:p-7 md:sticky md:top-32 md:rounded-[60px] md:p-9">
      <header className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-4 sm:flex sm:gap-4">
        <span className="hero-heading text-5xl font-black sm:text-7xl">{String(index + 1).padStart(2, "0")}</span>
        <h3 className="min-w-0 break-words text-xl font-medium sm:flex-1 sm:text-3xl">{item.title}</h3>
        {link && <a href={link} target="_blank" rel="noopener noreferrer" className="pink-pill col-span-2 inline-flex w-fit max-w-full items-center px-4 py-3 text-sm font-semibold sm:col-span-1 sm:px-6">GitHub repository ↗</a>}
      </header>
      {item.body && <p className="mt-4 max-h-40 overflow-y-auto whitespace-pre-wrap [scrollbar-color:#8a4c74_transparent] [scrollbar-width:thin] text-base leading-relaxed text-white/85 sm:text-lg">{item.body}</p>}
      <div className="mt-5"><ProjectMedia item={item} onOpen={onOpen}/></div>
    </motion.article>
  </div>;
}
