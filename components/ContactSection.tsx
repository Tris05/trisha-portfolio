"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, Linkedin, Mail } from "lucide-react";
import { FadeIn, WipeIn } from "@/components/MotionPrimitives";

const EMAIL = "trisha.nadar2604@gmail.com";
const LINKEDIN = "https://www.linkedin.com/in/trisha-nadar-5958aa25a/";

// Content above this section can still be loading while the page scrolls to it, which moves
// the target. Follow it until things settle, or until the visitor takes over.
function useArrival(section: React.RefObject<HTMLElement>) {
  useEffect(() => {
    let stop = () => {};
    const travel = () => {
      stop();
      const observer = new ResizeObserver(() => section.current?.scrollIntoView());
      const timer = setTimeout(() => stop(), 6000);
      const inputs = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
      const finish = () => {
        observer.disconnect();
        clearTimeout(timer);
        inputs.forEach(name => window.removeEventListener(name, finish));
      };
      stop = finish;
      inputs.forEach(name => window.addEventListener(name, finish, { passive: true }));
      observer.observe(document.body);
    };
    const click = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('a[href="#contact"]')) travel();
    };
    if (window.location.hash === "#contact") travel();
    document.addEventListener("click", click);
    return () => { stop(); document.removeEventListener("click", click); };
  }, [section]);
}

export default function ContactSection() {
  const section = useRef<HTMLElement>(null);
  useArrival(section);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(EMAIL); setCopied(true); } catch { /* The address stays on screen to copy by hand. */ }
  };

  return <section ref={section} id="contact" className="portfolio-stop flex min-h-[calc(100svh-76px)] flex-col justify-between gap-16 rounded-t-[40px] bg-[#fffafc] px-5 py-20 text-[#13010D] sm:rounded-t-[50px] md:rounded-t-[60px] md:px-10 md:py-28">
    <WipeIn><h2 className="text-[clamp(3rem,9vw,8rem)] font-black uppercase leading-[.85] tracking-tight">Contact me<span className="text-[#d65c91]">.</span></h2></WipeIn>
    <div>
      <FadeIn>
        <a href={`mailto:${EMAIL}`} className="group inline-block max-w-full text-[clamp(1.25rem,5.4vw,5rem)] font-semibold leading-tight tracking-tight outline-none transition-colors hover:text-[#aa386d] focus-visible:text-[#aa386d]">
          {EMAIL}
          <span aria-hidden="true" className="mt-1 block h-[3px] origin-left scale-x-0 bg-[#d65c91] transition-transform duration-500 ease-[cubic-bezier(.22,.68,0,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100"/>
        </a>
      </FadeIn>
      <FadeIn delay={0.12} className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-5">
        <a href={`mailto:${EMAIL}`} className="page-link-button inline-flex items-center gap-3 text-base font-semibold"><Mail size={18}/> Send an email</a>
        <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="page-link-button inline-flex items-center gap-3 text-base font-semibold"><Linkedin size={18}/> LinkedIn <ArrowUpRight size={16}/></a>
        <button type="button" onClick={copy} className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-base font-medium text-[#13010D]/75 transition-colors hover:text-[#aa386d]">{copied ? <Check size={17}/> : <Copy size={17}/>}<span aria-live="polite">{copied ? "Email copied" : "Copy email"}</span></button>
      </FadeIn>
    </div>
  </section>;
}
