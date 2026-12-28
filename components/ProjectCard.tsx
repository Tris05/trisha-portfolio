"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { webUrl } from "@/lib/links";

type Project = { id: string; title: string; body?: string; image?: string; video?: string; link?: string };

export function ProjectMedia({ item }: { item: Pick<Project, "title" | "image" | "video"> }) {
  return <div className="grid gap-4 sm:grid-cols-2">
    <div className="relative aspect-video overflow-hidden rounded-[24px] border border-white/15 bg-[#24101e]">
      {item.video
        ? <video src={item.video} controls playsInline preload="metadata" className="h-full w-full object-contain"/>
        : <div className="grid h-full place-items-center text-sm text-white/65">Video</div>}
    </div>
    <div className="relative aspect-video overflow-hidden rounded-[24px] border border-white/15 bg-[#24101e]">
      {item.image
        ? <img src={item.image} alt={`${item.title} cover`} className="h-full w-full object-contain"/>
        : <div className="grid h-full place-items-center text-sm text-white/65">Cover / presentation</div>}
    </div>
  </div>;
}

export default function ProjectCard({ item, index, total }: { item: Project; index: number; total: number }) {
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
      {item.body && <p className="mt-4 max-h-40 overflow-y-auto whitespace-pre-wrap text-base leading-relaxed text-white/85 sm:text-lg">{item.body}</p>}
      <div className="mt-5"><ProjectMedia item={item}/></div>
    </motion.article>
  </div>;
}
