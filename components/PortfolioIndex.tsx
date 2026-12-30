"use client";

import { useRef, useState, type PointerEvent } from "react";
import { MoveUpRight } from "lucide-react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { pages } from "@/lib/content";
import { FadeIn, WipeIn } from "@/components/MotionPrimitives";

const PREVIEW_WIDTH = 340;
const spring = { stiffness: 220, damping: 26, mass: 0.6 };

// previews maps a page id to the image shown beside the cursor.
export default function PortfolioIndex({ previews }: { previews: Record<string, string | undefined> }) {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const targetX = useMotionValue(0), targetY = useMotionValue(0);
  const x = useSpring(targetX, spring), y = useSpring(targetY, spring);
  const image = active ? previews[active] : undefined;

  const follow = (event: PointerEvent, id: string) => {
    if (reduced || event.pointerType !== "mouse" || !section.current) return;
    const box = section.current.getBoundingClientRect();
    const left = Math.min(event.clientX - box.left + 32, box.width - PREVIEW_WIDTH - 72);
    const top = event.clientY - box.top - 110;
    // Start at the cursor instead of flying in from the last position.
    if (!active) { targetX.jump(left); targetY.jump(top); x.jump(left); y.jump(top); }
    else { targetX.set(left); targetY.set(top); }
    if (active !== id) setActive(id);
  };

  return <section ref={section} id="page-index" className="portfolio-stop relative scroll-mt-16 rounded-t-[40px] bg-[#fffafc] px-5 py-20 text-[#13010D] sm:rounded-t-[50px] md:rounded-t-[60px] md:px-10 md:py-28">
    <WipeIn><h2 className="text-[clamp(3rem,9vw,8rem)] font-black uppercase leading-[.85] tracking-tight">Portfolio index<span className="text-[#d65c91]">.</span></h2></WipeIn>
    <div className="mx-auto mt-12 max-w-[1200px]" onPointerLeave={() => setActive(null)}>
      {pages.map((page, i) => <FadeIn key={page.id} delay={i * 0.08}>
        <a href={`#${page.id}`} onPointerMove={event => follow(event, page.id)}
          className={`group grid grid-cols-[minmax(108px,0.18fr)_minmax(0,1fr)_auto] items-center gap-3 border-t border-[#13010D]/15 py-5 transition-[color,opacity] duration-300 hover:text-[#aa386d] sm:py-7 ${active && active !== page.id ? "opacity-35" : ""}`}>
          <span className="hero-heading text-[clamp(3.2rem,6vw,5rem)] font-black leading-none">{String(i + 1).padStart(2, "0")}</span>
          <span className="min-w-0 text-lg font-medium uppercase transition-transform duration-300 ease-out group-hover:translate-x-3 sm:text-2xl">{page.title}</span>
          <MoveUpRight className="opacity-50 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" size={18}/>
        </a>
      </FadeIn>)}
    </div>
    <motion.div aria-hidden="true" style={{ x, y, width: PREVIEW_WIDTH }} className="pointer-events-none absolute left-0 top-0 z-10 hidden md:block">
      <AnimatePresence>
        {image && <motion.div key={active} initial={{ opacity: 0, clipPath: "inset(50% 0% 50% 0% round 22px)" }} animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0% round 22px)" }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: [0.22, 0.68, 0, 1] }}
          className="absolute inset-x-0 top-0 bg-gradient-to-br from-[#642144] to-[#13010D]">
          <img src={image} alt="" className="block h-auto w-full aspect-[auto_16/9]"/>
        </motion.div>}
      </AnimatePresence>
    </motion.div>
  </section>;
}
