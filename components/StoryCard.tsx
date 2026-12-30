"use client";

import { Image as ImageIcon } from "lucide-react";
import { useReducedMotion } from "framer-motion";

export type Story = { id: string; title: string; body?: string; image?: string; video?: string; alt?: string };

const MEDIA = "block h-auto w-full aspect-[auto_4/3]";

// The frame takes the photo's own shape, so nothing is cropped.
export function StoryMedia({ item, className = "" }: { item: Story; className?: string }) {
  const reduced = useReducedMotion();
  return <div className={`overflow-hidden rounded-[22px] border border-white/10 bg-gradient-to-br from-[#642144] via-[#321227] to-[#13010D] lg:rounded-[30px] ${className}`}>
    {item.video ? <video src={item.video} muted autoPlay={!reduced} loop playsInline className={MEDIA}/>
      : item.image ? <img src={item.image} alt={item.alt || item.title} className={`${MEDIA} transition-transform duration-700 group-hover:scale-[1.025]`}/>
      : <div className="grid-lines grid aspect-[4/3] place-items-center"><ImageIcon aria-hidden="true" className="text-[#F6DCEB]/60" size={42} strokeWidth={1}/></div>}
  </div>;
}

export function StoryHeading({ item, index }: { item: Story; index: number }) {
  return <div className="flex items-start gap-4">
    <span className="hero-heading shrink-0 text-5xl font-black leading-none sm:text-6xl lg:text-7xl">{String(index + 1).padStart(2, "0")}</span>
    <h3 className="min-w-0 pt-1 text-2xl font-semibold leading-tight text-[#F6DCEB] sm:text-3xl lg:text-4xl">{item.title}</h3>
  </div>;
}

export const STORY_TEXT = "whitespace-pre-wrap text-base font-normal leading-relaxed text-white/80 sm:text-lg lg:text-xl lg:leading-relaxed";

// Laid out like a magazine column. Phones stack the photo under the text. From tablets up
// the photo floats to the right and the text wraps around it.
export default function StoryCard({ item, index, label }: { item: Story; index: number; label?: string }) {
  return <div className="flex flex-col md:block md:after:clear-both md:after:block md:after:content-['']">
    <div className="order-last mt-6 md:float-right md:mb-4 md:ml-9 md:mt-0 md:w-[44%] lg:w-[41%]"><StoryMedia item={item}/></div>
    <StoryHeading item={item} index={index}/>
    {item.body && <p className={`mt-6 lg:mt-7 ${STORY_TEXT}`}>{item.body}</p>}
    {label && <span className="mono mt-8 block text-xs tracking-[.18em] text-[#d77ca6]">{label} / {String(index + 1).padStart(2, "0")}</span>}
  </div>;
}
