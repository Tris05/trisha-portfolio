"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowDown, X } from "lucide-react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import MoonScene, { Stars } from "@/components/MoonScene";

export type Landing = { id: string; label: string; count: number };

const EASE = [0.22, 0.68, 0, 1] as const;
const rise = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
  exit: { opacity: 0, y: 12, transition: { duration: 0.2 } },
};

export default function Hero({ landings }: { landings: Landing[] }) {
  const section = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();

  // The moon and stars drift by different amounts, which gives the sky depth.
  const pointerX = useMotionValue(0), pointerY = useMotionValue(0);
  const driftX = useSpring(pointerX, { stiffness: 60, damping: 18 });
  const driftY = useSpring(pointerY, { stiffness: 60, damping: 18 });
  const starsX = useTransform(driftX, value => value * -16);
  const starsY = useTransform(driftY, value => value * -12);
  const moonX = useTransform(driftX, value => value * 22);
  const moonDriftY = useTransform(driftY, value => value * 14);

  // Scrolling away sets the moon behind the name.
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end start"] });
  const setting = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 220]);

  const follow = (event: PointerEvent) => {
    if (reduced || event.pointerType !== "mouse") return;
    pointerX.set(event.clientX / window.innerWidth - 0.5);
    pointerY.set(event.clientY / window.innerHeight - 0.5);
  };
  const settle = () => { pointerX.set(0); pointerY.set(0); };

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return <section ref={section} id="home" onPointerMove={follow} onPointerLeave={settle}
    className="portfolio-stop grain grid-lines relative flex min-h-[calc(100svh-72px)] scroll-mt-16 flex-col overflow-hidden px-5 md:px-10">
    <div className="absolute right-[12%] top-[23%] h-[min(60vw,600px)] w-[min(60vw,600px)] rounded-full bg-[#b22266]/15 blur-[100px]"/>
    <div className="absolute bottom-[18%] left-[17%] h-40 w-40 rounded-full bg-[#f3a6d3]/10 blur-[90px]"/>
    <motion.div style={{ x: starsX, y: starsY }} className="pointer-events-none absolute inset-0"><Stars/></motion.div>

    <div className="relative z-10 mt-auto overflow-visible">
      <MoonScene open={open} onToggle={() => setOpen(value => !value)} driftX={moonX} driftY={moonDriftY} setting={setting}/>
      <AnimatePresence>
        {open && <motion.div key="intro" id="moon-intro" initial="hidden" animate="show" exit="exit"
          variants={{ show: { transition: { staggerChildren: reduced ? 0 : 0.09, delayChildren: reduced ? 0 : 0.3 } } }}
          className="absolute bottom-[calc(100%+3vh)] right-0 z-20 hidden w-[46vw] md:block">
          <motion.p variants={rise} className="max-w-[14em] text-[clamp(1.9rem,min(4.2vw,7.4vh),4.6rem)] font-bold leading-[1] tracking-tight text-[#F6DCEB]">Building AI people can actually trust.</motion.p>
          <motion.p variants={rise} className="mt-[2vh] max-w-[34em] text-base [@media(max-height:780px)]:hidden leading-relaxed text-white/80 lg:text-lg">I’m a Computer Engineer working across AI security, machine learning and research. Pick a place to land.</motion.p>
          <motion.nav variants={rise} aria-label="Jump to a section" className="mt-[3vh] grid grid-cols-2 gap-x-6 border-t border-white/20 lg:grid-cols-4">
            {landings.map(landing => <a key={landing.id} href={`#${landing.id}`} className="group border-b border-white/20 py-3 outline-none transition-colors hover:border-[#ffb0e0] focus-visible:border-[#ffb0e0] lg:border-b-0 lg:py-4">
              {landing.count > 0 && <span className="hero-heading block text-[clamp(2rem,3.4vw,3.4rem)] font-black leading-none">{String(landing.count).padStart(2, "0")}</span>}
              <span className="mt-1 block text-sm font-medium text-white/85 transition-colors group-hover:text-[#ffb0e0] group-focus-visible:text-[#ffb0e0]">{landing.label}</span>
            </a>)}
          </motion.nav>
          <motion.button variants={rise} type="button" onClick={() => setOpen(false)} className="mt-[1.5vh] inline-flex [@media(max-height:700px)]:hidden items-center gap-2 py-1 text-sm text-white/65 transition-colors hover:text-white"><X size={15}/> Send the moon back</motion.button>
        </motion.div>}
      </AnimatePresence>
      <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : 0.15, ease: [0.25, 0.1, 0.25, 1] }}
        className="hero-heading relative z-10 w-max whitespace-nowrap pr-[.08em] text-[12.5vw] font-black uppercase leading-[.85] tracking-[-.06em] md:text-[14vw]">Trisha Nadar</motion.h1>
    </div>

    <div className="relative z-10 mb-8 mt-8 flex justify-end pb-4 md:mb-10">
      <a href="#page-index" className="page-link-button group relative inline-flex items-center gap-4 text-base font-semibold">Explore <ArrowDown className="transition-transform duration-200 group-hover:translate-y-1" size={19}/></a>
    </div>
  </section>;
}
