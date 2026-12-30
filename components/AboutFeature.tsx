"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";

const ABOUT = [
  "I’m a Computer Engineer who enjoys exploring the space where technology, creativity, and problem-solving meet.",
  "I’m particularly fascinated by artificial intelligence and the questions that come with building systems people can actually trust, which has led me to explore everything from machine learning and generative AI to AI security.",
  "Over the years, I’ve had the opportunity to turn ideas into projects, experiment with research, participate in hackathons, and work on real-world technology across different teams.",
  "Beyond code, I enjoy taking on leadership roles, collaborating with people, and finding new ways to challenge myself.",
  "This website is a little glimpse into what I’ve been learning, building, and exploring — and, more importantly, the curiosity that keeps me doing it.",
];
const GLIDE = "transition-[transform,opacity] ease-[cubic-bezier(.22,.68,0,1)]";

// The portrait starts in the middle, then moves aside to make room for the text.
export default function AboutFeature() {
  const root = useRef<HTMLDivElement>(null);
  const shown = useInView(root, { once: true, amount: 0.4 });
  return <div ref={root} className="relative mt-10 min-h-[70vh] overflow-hidden border-y border-white/10 py-12 md:mt-16 lg:min-h-[76vh] md:py-16">
    <div className="grid min-h-[60vh] items-end gap-3 lg:grid-cols-12 lg:gap-0">
      <div className="relative order-1 min-h-[420px] self-stretch sm:min-h-[520px] lg:col-span-6 lg:min-h-[65vh]">
        <h3 className={`hero-heading absolute left-0 top-0 z-10 text-[clamp(3.6rem,10vw,8.5rem)] font-black uppercase leading-[.78] tracking-[-.06em] duration-1000 ${GLIDE} ${shown ? "delay-300" : "-translate-x-16 opacity-0"}`}>ABOUT<br className="hidden sm:block"/> ME</h3>
        <img src="/media/trisha-nadar.png" alt="Trisha Nadar" loading="lazy" className={`absolute inset-x-0 bottom-0 mx-auto h-full max-h-[70vh] w-full origin-bottom object-contain object-bottom duration-[1300ms] ${GLIDE} ${shown ? "" : "scale-[1.08] lg:translate-x-1/2"}`}/>
      </div>
      <div className="relative z-10 order-2 flex flex-col justify-end pb-6 lg:col-span-6 lg:pb-12 lg:pl-10">
        <h3 className={`hero-heading text-[clamp(3rem,7vw,6rem)] font-black uppercase leading-[.82] tracking-[-.05em] duration-1000 ${GLIDE} ${shown ? "delay-500" : "translate-x-16 opacity-0"}`}>HEY,<br/>IT’S ME.</h3>
        <p className="mt-7 max-w-2xl text-lg font-normal leading-relaxed text-white/80 sm:text-xl md:mt-9">{ABOUT.map((sentence, index) => <span key={index} className="transition-opacity duration-700" style={{ opacity: shown ? 1 : 0, transitionDelay: shown ? `${750 + index * 160}ms` : "0ms" }}>{sentence} </span>)}</p>
      </div>
    </div>
  </div>;
}
