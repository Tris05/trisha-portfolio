"use client";

import { useState } from "react";
import { Image as ImageIcon, Minus, Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import LinkedInLibrary, { type LinkedInPost } from "@/components/LinkedInLibrary";

type Entry = { id: string; title: string; body?: string; image?: string; video?: string; alt?: string; order?: number };

export default function LeadershipFeature({ entries, posts }: { entries: Entry[]; posts: LinkedInPost[] }) {
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());
  const reduced = useReducedMotion();
  const keepOpen = (id: string) => setOpenIds(current => current.has(id) ? current : new Set(current).add(id));

  return <>
    <div className="mt-12 space-y-5 md:space-y-7">
      {entries.length ? entries.map((item, index) => {
        const isOpen = openIds.has(item.id);
        const isRight = index % 2 === 1;
        return <div key={item.id} className={`flex w-full ${isRight ? "justify-end" : "justify-start"}`}>
          <motion.article layout role="button" tabIndex={0} aria-label={`${item.title}${isOpen ? ", image shown" : ", focus or hover to show image"}`} aria-expanded={isOpen} onClick={() => keepOpen(item.id)} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); keepOpen(item.id); } }} initial={reduced ? false : { opacity: 0, x: isRight ? 30 : -30, y: 12 }} whileInView={{ opacity: 1, x: 0, y: 0 }} onViewportEnter={() => keepOpen(item.id)} onMouseEnter={() => keepOpen(item.id)} onFocus={() => keepOpen(item.id)} viewport={{ once: true, amount: 0.3 }} transition={{ duration: reduced ? 0 : 0.55, ease: [0.25, 0.1, 0.25, 1], layout: { type: "spring", stiffness: 170, damping: 25 } }} className={`group grid min-h-[230px] w-full cursor-pointer grid-cols-1 gap-5 rounded-[30px] border p-5 outline-none transition-[width,border-color,background-color,box-shadow] duration-500 focus-visible:ring-2 focus-visible:ring-[#ffb0e0] focus-visible:ring-offset-4 focus-visible:ring-offset-[#13010D] sm:rounded-[40px] sm:p-7 md:min-h-[300px] md:grid-cols-2 md:gap-8 md:rounded-[48px] md:p-8 ${isOpen ? "md:w-full border-[#F6DCEB]/65 bg-[#24101e] shadow-[0_18px_55px_#d65c9122]" : "md:w-[72%] border-white/20 bg-[#180511] hover:border-white/45"}`}>
            <div className={`flex min-w-0 flex-col justify-center ${isOpen ? "" : "md:col-span-2"} ${isRight ? "md:order-2" : "md:order-1"}`}>
              <div className="flex items-start gap-4"><span className="hero-heading text-5xl font-black leading-none sm:text-6xl">{String(index + 1).padStart(2, "0")}</span><h3 className="pt-1 text-2xl font-semibold leading-tight text-[#F6DCEB] sm:text-3xl md:text-4xl">{item.title}</h3><span className="ml-auto mt-1 text-[#ffb0e0]">{isOpen?<Minus size={18}/>:<Plus size={18}/>}</span></div>
              {item.body && <p className="mt-5 whitespace-pre-wrap text-base leading-relaxed text-white/80 sm:text-lg">{item.body}</p>}
            </div>
            <AnimatePresence initial={false}>
              {isOpen&&<motion.div key="image" initial={reduced?false:{opacity:0,scale:.985}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:.985}} transition={{duration:reduced?0:.45,ease:[0.25,0.1,0.25,1]}} className={`relative min-h-[190px] overflow-hidden rounded-[22px] border border-white/15 bg-gradient-to-br from-[#642144] via-[#321227] to-[#13010D] md:min-h-full md:rounded-[30px] ${isRight?"md:order-1":"md:order-2"}`}>
                {item.video ? <video src={item.video} muted autoPlay loop playsInline className="absolute inset-0 h-full w-full object-cover"/> : item.image ? <img src={item.image} alt={item.alt || item.title} className="absolute inset-0 h-full w-full object-cover"/> : <div className="grid-lines absolute inset-0 grid place-items-center opacity-70"><ImageIcon aria-hidden="true" className="text-[#F6DCEB]/60" size={42} strokeWidth={1}/></div>}
              </motion.div>}
            </AnimatePresence>
          </motion.article>
        </div>;
      }) : <div className="grid min-h-[280px] place-items-center rounded-[30px] border border-dashed border-white/25 bg-white/[.025] p-8 text-center text-base text-white/75 sm:rounded-[40px] sm:text-lg">Published leadership entries will appear here as cards.</div>}
    </div>
    <LinkedInLibrary posts={posts}/>
  </>;
}
