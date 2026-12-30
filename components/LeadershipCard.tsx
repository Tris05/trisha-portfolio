"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { BookOpen, X } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { STORY_TEXT, StoryHeading, StoryMedia, type Story } from "@/components/StoryCard";

type Rest = { x: number; y: number; scale: number; titleX: number };
const OPEN: Rest = { x: 0, y: 0, scale: 1, titleX: 0 };

// Closed, the title and photo sit in the middle of the card. Clicking the photo moves both
// aside and the story appears around it. From tablets up, the hidden story already takes up
// its space, so opening a card never moves the page. On phones it unrolls under the photo.
export default function LeadershipCard({ item, index }: { item: Story; index: number }) {
  const stage = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [clicked, setClicked] = useState(false);
  const [rest, setRest] = useState<Rest>(OPEN);
  const reduced = useReducedMotion();
  const storyId = `story-${item.id}`;
  const onLeft = index % 2 === 1;

  // Work out how far the photo is from the middle, and how much larger it can be there.
  useLayoutEffect(() => {
    const area = stage.current, frame = photo.current, heading = title.current;
    if (!area || !frame || !heading) return;
    const wide = window.matchMedia("(min-width: 768px)");
    const measure = () => {
      setClicked(false);
      if (!wide.matches) { setRest(OPEN); return; }
      const { clientWidth: width, clientHeight: height } = area;
      const { offsetWidth: w, offsetHeight: h, offsetLeft: left, offsetTop: top } = frame;
      if (!w || !h) return;
      setRest({
        x: width / 2 - (left + w / 2),
        y: height / 2 - (top + h / 2),
        scale: Math.max(1, Math.min(height / h, (width * 0.9) / w, 1.8)),
        titleX: Math.max(0, (width - heading.offsetWidth) / 2),
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(area);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const at = open ? OPEN : rest;
  // Measuring places things instantly. Only a click animates.
  const glide = reduced || !clicked ? { duration: 0 } : { type: "spring" as const, stiffness: 62, damping: 16 };
  const paragraphs = (item.body ?? "").split(/(?<=\n)(?=[^\n])/);

  return <motion.article initial={{ opacity: 0, y: 44 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: reduced ? 0 : 0.9, ease: [0.22, 0.68, 0, 1] }}
    className={`group overflow-hidden rounded-[30px] border p-5 transition-[border-color,background-color,box-shadow] duration-700 sm:rounded-[40px] sm:p-7 md:rounded-[48px] md:p-9 ${open ? "border-[#F6DCEB]/60 bg-[#24101e] shadow-[0_18px_55px_#d65c9130]" : "border-[#F6DCEB]/25 bg-[#1a0713] hover:border-[#F6DCEB]/50"}`}>
    <motion.div ref={title} className="w-fit max-w-full" initial={false} animate={{ x: at.titleX }} transition={glide}><StoryHeading item={item} index={index}/></motion.div>

    <div ref={stage} className="relative mt-6 flow-root lg:mt-7">
      <motion.div ref={photo} initial={false} animate={{ x: at.x, y: at.y, scale: at.scale }} transition={glide}
        className={`relative z-10 md:mb-4 md:w-[44%] lg:w-[41%] ${onLeft ? "md:float-left md:mr-9" : "md:float-right md:ml-9"}`}>
        <button type="button" onClick={() => { setClicked(true); setOpen(value => !value); }} aria-expanded={open} aria-controls={storyId} aria-label={open ? `Close the story: ${item.title}` : `Read the story: ${item.title}`}
          className="relative block w-full rounded-[22px] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffb0e0] lg:rounded-[30px]">
          <StoryMedia item={item}/>
          {/* The photo is enlarged while closed, so shrink the label to keep its normal size. */}
          <motion.span aria-hidden="true" initial={false} animate={{ scale: 1 / at.scale }} transition={glide} style={{ originX: 1, originY: 1 }}
            className="absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-full bg-[#13010D]/90 px-4 py-2 text-sm font-medium text-[#F6DCEB] transition-colors group-hover:bg-[#ffb0e0] group-hover:text-[#260d1d]">
            {open ? <><X size={14}/> Close</> : <><BookOpen size={14}/> Read the story</>}
          </motion.span>
        </button>
      </motion.div>

      <div id={storyId} aria-hidden={!open} className={`grid transition-[grid-template-rows] duration-700 ease-[cubic-bezier(.22,.68,0,1)] md:block ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="min-h-0 overflow-hidden md:overflow-visible">
          <p className={`pt-6 md:pt-0 ${STORY_TEXT}`}>{paragraphs.map((text, i) => <span key={i} className="transition-[opacity,visibility] duration-500"
            style={{ opacity: open ? 1 : 0, visibility: open ? "visible" : "hidden", transitionDelay: open ? `${280 + i * 110}ms` : "0ms" }}>{text}</span>)}</p>
        </div>
      </div>
    </div>
  </motion.article>;
}
