"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Image as ImageIcon, Play, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { webUrl } from "@/lib/links";
import type { Project } from "@/components/ProjectCard";

const EASE = [0.22, 0.68, 0, 1] as const;
const FLIGHT = { duration: 700, easing: "cubic-bezier(.22,.68,0,1)" };
const rise = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

const cardCover = (id: string) => document.querySelector<HTMLElement>(`[data-project-cover="${CSS.escape(id)}"]`);

// The transform that places the stage cover exactly over the cover on the card.
function offsetTo(from: DOMRect, stage: HTMLElement) {
  const to = stage.getBoundingClientRect();
  return `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`;
}

export default function ProjectStage({ projects, startId, onClose }: { projects: Project[]; startId: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const [currentId, setCurrentId] = useState(startId);
  const [direction, setDirection] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [closing, setClosing] = useState(false);
  const reduced = useReducedMotion();
  const index = Math.max(0, projects.findIndex(project => project.id === currentId));
  const item = projects[index];
  const link = webUrl(item?.link);

  // Open on top of the page, hold the page still, and fly the cover in from its card.
  useLayoutEffect(() => {
    const element = dialog.current, root = document.documentElement;
    if (!element) return;
    const origin = cardCover(startId)?.getBoundingClientRect();
    const before = { overflow: root.style.overflow, paddingRight: root.style.paddingRight };
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    root.style.paddingRight = `${scrollbar}px`;
    if (!element.open) element.showModal();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const flight = origin && cover.current && !still
      ? cover.current.animate([{ transform: offsetTo(origin, cover.current) }, { transform: "none" }], FLIGHT) : undefined;
    return () => {
      flight?.cancel();
      element.close();
      Object.assign(root.style, before);
    };
  }, [startId]);

  const close = useCallback(() => {
    if (closing) return;
    setClosing(true);
    setPlaying(false);
    const origin = currentId === startId ? cardCover(startId)?.getBoundingClientRect() : undefined;
    if (reduced || !cover.current) { onClose(); return; }
    const flight = origin
      ? cover.current.animate([{ transform: "none" }, { transform: offsetTo(origin, cover.current) }], { ...FLIGHT, duration: 520, fill: "forwards" })
      : cover.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "forwards" });
    flight.onfinish = onClose;
  }, [closing, currentId, onClose, reduced, startId]);

  const step = useCallback((by: number) => {
    if (closing || projects.length < 2) return;
    setDirection(by);
    setPlaying(false);
    setCurrentId(projects[(index + by + projects.length) % projects.length].id);
  }, [closing, index, projects]);

  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      // Arrow keys belong to the video while it has focus.
      if (event.target instanceof HTMLVideoElement) return;
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [step]);

  // The project can be unpublished while the stage is open.
  useEffect(() => { if (!item) onClose(); }, [item, onClose]);
  if (!item) return null;

  const slide = reduced ? 0 : 90;
  return <dialog ref={dialog} aria-label={item.title} onCancel={event => { event.preventDefault(); close(); }}
    className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 text-[#F6DCEB] backdrop:bg-transparent">
    <motion.div aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: closing ? 0 : 1 }} transition={{ duration: reduced ? 0 : 0.45 }}
      className="absolute inset-0 bg-[#13010D]">
      <div className="grid-lines absolute inset-0"/>
      <div className="absolute left-[8%] top-[12%] h-[min(60vw,620px)] w-[min(60vw,620px)] rounded-full bg-[#b22266]/25 blur-[120px]"/>
    </motion.div>

    <div className="relative flex h-full flex-col overflow-y-auto overflow-x-hidden overscroll-contain px-5 pb-6 pt-5 md:px-10 md:pb-8 lg:overflow-hidden">
      <motion.div animate={{ opacity: closing ? 0 : 1 }} transition={{ duration: 0.2 }} className="flex shrink-0 items-center justify-between">
        <p className="text-base font-medium tabular-nums text-white/75">{String(index + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</p>
        <button type="button" autoFocus onClick={close} aria-label="Close project" className="pill !p-3"><X size={18}/></button>
      </motion.div>

      <div className="grid flex-1 content-center items-center gap-8 py-8 lg:min-h-0 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
        <div ref={cover} style={{ transformOrigin: "0 0" }} className="relative aspect-video w-full">
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.div key={item.id} custom={direction}
              variants={{ enter: (by: number) => ({ opacity: 0, x: by * slide, rotateY: by * (reduced ? 0 : -14) }), rest: { opacity: 1, x: 0, rotateY: 0 }, leave: (by: number) => ({ opacity: 0, x: by * -slide, rotateY: by * (reduced ? 0 : 14) }) }}
              initial="enter" animate="rest" exit="leave" transition={{ duration: reduced ? 0 : 0.5, ease: EASE }} style={{ transformPerspective: 1400 }}
              className="absolute inset-0 overflow-hidden rounded-[24px] border border-white/15 bg-[#24101e] shadow-[0_40px_120px_#d65c9130]">
              {playing && item.video
                ? <video src={item.video} controls autoPlay playsInline className="h-full w-full object-contain"/>
                : item.image ? <img src={item.image} alt={`${item.title} cover`} className="h-full w-full object-contain"/>
                : <div className="grid-lines grid h-full place-items-center"><ImageIcon aria-hidden="true" size={42} strokeWidth={1} className="text-[#F6DCEB]/60"/></div>}
            </motion.div>
          </AnimatePresence>
        </div>

        <motion.div animate={{ opacity: closing ? 0 : 1 }} transition={{ duration: 0.2 }} className="min-w-0 lg:flex lg:max-h-full lg:min-h-0 lg:flex-col">
          <motion.div key={item.id} initial={reduced ? false : "hidden"} animate="show"
            variants={{ show: { transition: { staggerChildren: 0.09, delayChildren: direction ? 0.12 : 0.32 } } }} className="lg:flex lg:min-h-0 lg:flex-col">
            <motion.h2 variants={rise} className="shrink-0 text-[clamp(1.9rem,3.2vw,3.4rem)] font-bold leading-[1.05] tracking-tight">{item.title}</motion.h2>
            {item.body && <motion.p variants={rise} tabIndex={0} className="mt-5 whitespace-pre-wrap text-base leading-relaxed text-white/85 outline-none [scrollbar-color:#8a4c74_transparent] [scrollbar-width:thin] focus-visible:ring-1 focus-visible:ring-[#ffb0e0]/60 lg:min-h-0 lg:overflow-y-auto lg:pr-4 lg:text-lg">{item.body}</motion.p>}
            {(item.video || link) && <motion.div variants={rise} className="mt-7 flex shrink-0 flex-wrap gap-5 p-1.5">
              {item.video && <button type="button" onClick={() => setPlaying(value => !value)} className="page-link-button inline-flex items-center gap-3 text-sm font-semibold">{playing ? <><ImageIcon size={16}/> Show cover</> : <><Play size={16}/> Watch demo</>}</button>}
              {link && <a href={link} target="_blank" rel="noopener noreferrer" className="page-link-button inline-flex items-center gap-3 text-sm font-semibold">GitHub repository <ArrowUpRight size={16}/></a>}
            </motion.div>}
          </motion.div>
        </motion.div>
      </div>

      {projects.length > 1 && <motion.div animate={{ opacity: closing ? 0 : 1 }} transition={{ duration: 0.2 }} className="flex shrink-0 items-center justify-between gap-4 border-t border-white/15 pt-5">
        <p className="min-w-0 truncate text-sm text-white/70 sm:text-base">Next: {projects[(index + 1) % projects.length].title}</p>
        <div className="flex shrink-0 gap-3 p-1.5">
          <button type="button" className="pill !p-3" aria-label="Previous project" onClick={() => step(-1)}><ArrowLeft size={16}/></button>
          <button type="button" className="pill !p-3" aria-label="Next project" onClick={() => step(1)}><ArrowRight size={16}/></button>
        </div>
      </motion.div>}
    </div>
  </dialog>;
}
