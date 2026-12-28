"use client";

import { motion, useReducedMotion } from "framer-motion";

type Achievement = { id: string; title: string; body?: string; image?: string; video?: string; alt?: string };

export default function AchievementStack({ entries }: { entries: Achievement[] }) {
  const reduced = useReducedMotion();
  if (!entries.length) return <p className="mt-10 border-y border-white/15 py-8 text-base text-white/70">Published achievements will appear here.</p>;

  return <div className="mt-14 space-y-6 md:space-y-8">
    {entries.map((item, index) => <motion.article key={item.id} initial={reduced ? false : { opacity: 0, x: index % 2 ? 32 : -32, y: 18 }} whileInView={{ opacity: 1, x: 0, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: reduced ? 0 : 0.65, delay: reduced ? 0 : Math.min(index % 3, 2) * 0.06, ease: [0.22, 0.68, 0, 1] }} className="group grid min-h-[360px] overflow-hidden rounded-[30px] border border-[#F6DCEB]/25 bg-[#1a0713] p-5 transition-colors duration-300 hover:border-[#F6DCEB]/55 sm:rounded-[42px] sm:p-7 md:min-h-[440px] md:grid-cols-[1fr_1.05fr] md:gap-8 md:rounded-[52px] md:p-9">
      <div className="flex min-w-0 flex-col justify-between">
        <div className="flex items-start gap-4">
          <span className="hero-heading shrink-0 text-5xl font-black leading-none sm:text-7xl">{String(index + 1).padStart(2, "0")}</span>
          <h3 className="pt-1 text-2xl font-semibold leading-tight text-[#F6DCEB] sm:text-3xl md:text-4xl">{item.title}</h3>
        </div>
        {item.body && <p className="mt-6 max-w-xl whitespace-pre-wrap text-base font-normal leading-relaxed text-white/80 sm:text-lg md:mt-8 md:text-xl">{item.body}</p>}
        <span className="mono mt-8 text-xs tracking-[.18em] text-[#d77ca6]">ACHIEVEMENT / {String(index + 1).padStart(2, "0")}</span>
      </div>
      <div className="relative mt-6 min-h-[210px] overflow-hidden rounded-[22px] border border-white/10 bg-gradient-to-br from-[#642144] via-[#321227] to-[#13010D] md:mt-0 md:min-h-full md:rounded-[30px]">
        {item.video ? <video src={item.video} muted autoPlay loop playsInline className="absolute inset-0 h-full w-full object-cover"/> : item.image ? <img src={item.image} alt={item.alt || item.title} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]"/> : <div className="grid-lines absolute inset-0 opacity-60"/>}
      </div>
    </motion.article>)}
  </div>;
}
