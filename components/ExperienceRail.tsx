"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useReducedMotion } from "framer-motion";

type Experience = { id: string; title: string; body?: string; image?: string; video?: string; alt?: string };

export default function ExperienceRail({ entries }: { entries: Experience[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    const update = () => {
      const cards = Array.from(element.children) as HTMLElement[];
      if (!cards.length) return;
      const max = element.scrollWidth - element.clientWidth;
      if (element.scrollLeft <= 1) { setActive(0); return; }
      if (element.scrollLeft >= max - 1) { setActive(cards.length - 1); return; }
      const center = element.getBoundingClientRect().left + element.clientWidth / 2;
      let nearest = 0;
      let distance = Infinity;
      cards.forEach((card, index) => {
        const bounds = card.getBoundingClientRect();
        const next = Math.abs(bounds.left + bounds.width / 2 - center);
        if (next < distance) { distance = next; nearest = index; }
      });
      setActive(nearest);
    };
    update();
    element.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => { element.removeEventListener("scroll", update); observer.disconnect(); };
  }, [entries.length]);

  function move(direction: number) {
    const element = rail.current;
    if (!element) return;
    const target = Math.max(0, Math.min(entries.length - 1, active + direction));
    const card = element.children[target] as HTMLElement | undefined;
    if (!card) return;
    const bounds = card.getBoundingClientRect();
    const viewport = element.getBoundingClientRect();
    const left = target === 0 ? 0 : target === entries.length - 1
      ? element.scrollWidth - element.clientWidth
      : element.scrollLeft + bounds.left - viewport.left - (element.clientWidth - bounds.width) / 2;
    element.scrollTo({ left, behavior: reduced ? "instant" : "smooth" });
  }

  if (!entries.length) return <p className="border-y border-white/15 py-8 text-base text-white/70">Published experience entries will appear here.</p>;

  return <section aria-label="Experience highlights">
    <div className="mb-5 flex items-center justify-between gap-4">
      <p className="mono text-xs tracking-[.15em] text-white/75">{String(active + 1).padStart(2, "0")} / {String(entries.length).padStart(2, "0")}</p>
      <div className="flex gap-3">
        <button type="button" className="pill !p-3 disabled:opacity-40" aria-label="Previous experience" disabled={active === 0} onClick={() => move(-1)}><ArrowLeft size={16}/></button>
        <button type="button" className="pill !p-3 disabled:opacity-40" aria-label="Next experience" disabled={active === entries.length - 1} onClick={() => move(1)}><ArrowRight size={16}/></button>
      </div>
    </div>
    <div ref={rail} tabIndex={0} aria-label="Scroll through experiences" className="flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pb-5 [scrollbar-color:#8a4c74_transparent] [scrollbar-width:thin] focus-visible:outline focus-visible:outline-[#ffb0e0] md:gap-8">
      {entries.map((item, index) => <article key={item.id} className={`relative flex h-auto min-h-[min(76svh,720px)] transition-[transform,opacity] duration-500 ease-out ${index === active ? "" : "scale-[.94] opacity-45"} w-[min(86vw,1100px)] shrink-0 snap-center flex-col rounded-[32px] border-2 border-[#F6DCEB]/65 bg-[#13010D] p-5 shadow-[0_24px_70px_#0008] sm:rounded-[44px] sm:p-7 md:rounded-[56px] md:p-9 lg:h-[min(76svh,720px)] lg:overflow-hidden`}>
        <header className="flex items-start gap-4 border-b border-white/15 pb-4 sm:items-center sm:pb-6">
          <span className="hero-heading text-5xl font-black leading-none sm:text-7xl">{String(index + 1).padStart(2, "0")}</span>
          <h3 className="min-w-0 flex-1 text-2xl font-medium leading-tight sm:text-4xl md:text-5xl">{item.title}</h3>
          <span className="mono hidden text-[10px] tracking-[.2em] text-white/40 sm:block">EXPERIENCE</span>
        </header>
        <div className="mt-5 grid min-h-0 flex-1 gap-4 lg:grid-cols-[.85fr_1.15fr] lg:gap-6">
          <div className="flex min-h-0 flex-col justify-between">
            <p tabIndex={0} className="whitespace-pre-wrap text-base font-normal leading-relaxed text-white/80 outline-none [scrollbar-color:#8a4c74_transparent] [scrollbar-width:thin] focus-visible:ring-1 focus-visible:ring-[#ffb0e0]/60 sm:text-lg md:text-xl lg:min-h-0 lg:overflow-y-auto lg:pr-4">{item.body}</p>
            <span className="mono mt-5 text-[10px] tracking-[.18em] text-[#d77ca6]">{String(index + 1).padStart(2, "0")} / {String(entries.length).padStart(2, "0")}</span>
          </div>
          <div className="grid min-h-0 place-items-center self-start lg:self-stretch lg:[container-type:size]">
            {item.video ? <video src={item.video} muted autoPlay={!reduced} loop={!reduced} controls={Boolean(reduced)} playsInline className="block h-auto w-full rounded-[24px] border border-white/10 object-contain aspect-[auto_4/3] md:rounded-[32px] lg:max-h-[100cqh] lg:w-[min(100cqw,133.4cqh)]"/> : item.image ? <img src={item.image} alt={item.alt || item.title} className="block h-auto w-full rounded-[24px] border border-white/10 object-contain aspect-[auto_4/3] md:rounded-[32px] lg:max-h-[100cqh] lg:w-[min(100cqw,133.4cqh)]"/> : <div className="grid-lines aspect-[4/3] w-full rounded-[24px] border border-white/10 bg-gradient-to-br from-[#642144] via-[#321227] to-[#13010D] opacity-60 md:rounded-[32px] lg:h-full"/>}
          </div>
        </div>
      </article>)}
    </div>
  </section>;
}
