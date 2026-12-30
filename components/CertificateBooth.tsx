"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Tilt } from "@/components/MotionPrimitives";

type Certificate = { id: string; title: string; body?: string; image?: string; alt?: string };

export default function CertificateBooth({ entries }: { entries: Certificate[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const move = (direction: number) => rail.current?.scrollBy({ left: direction * rail.current.clientWidth * 0.78, behavior: "smooth" });
  return <section className="mt-12" aria-label="Certificate photo booth">
    <div className="mb-5 flex items-center justify-between gap-4">
      <p className="mono text-[10px] tracking-[.2em] text-white/40">{entries.length ? `${String(entries.length).padStart(2, "0")} CREDENTIALS` : "CERTIFICATE ARCHIVE"}</p>
      <div className="flex gap-2"><button className="pill !p-3" aria-label="Previous certificates" onClick={() => move(-1)}><ArrowLeft size={16}/></button><button className="pill !p-3" aria-label="Next certificates" onClick={() => move(1)}><ArrowRight size={16}/></button></div>
    </div>
    <div ref={rail} className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain -mt-4 pt-4 pb-5 [scrollbar-color:#8a4c74_transparent] [scrollbar-width:thin]">
      {(entries.length ? entries : [{ id: "certificate-placeholder", title: "Certificate title", body: "Add a certificate in the admin workspace to replace this placeholder." }]).map((item, index) => <article key={item.id} className="w-[min(82vw,760px,max(300px,calc((100svh-200px)*1.3)))] shrink-0 snap-center">
        <Tilt className="overflow-hidden rounded-[30px] border-2 border-[#F6DCEB]/65 bg-[#1c0b17] shadow-[0_24px_70px_#0008] sm:rounded-[42px]">
          {item.image ? <img src={item.image} alt={item.alt || item.title} className="block h-auto w-full aspect-[auto_22/17]"/> : <div className="grid-lines relative aspect-[22/17] opacity-70"><div className="absolute inset-[5%] border border-[#F6DCEB]/30"/><div className="absolute inset-[7%] flex flex-col items-center justify-center border border-[#F6DCEB]/15 px-5 text-center"><span className="mono text-[9px] tracking-[.24em] text-[#d77ca6]">CERTIFICATE / {String(index + 1).padStart(2, "0")}</span><span className="hero-heading mt-4 text-5xl font-black uppercase sm:text-7xl">{item.title}</span><span className="mt-3 max-w-md text-xs text-white/50 sm:text-sm">Certificate image placeholder</span></div></div>}
        </Tilt>
        <h3 className="mt-4 text-xl sm:text-2xl">{item.title}</h3>{item.body&&<p className="mt-1 max-w-2xl text-base leading-relaxed text-white/75">{item.body}</p>}
      </article>)}
    </div>
  </section>;
}
