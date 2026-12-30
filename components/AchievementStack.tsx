"use client";

import { motion, useReducedMotion } from "framer-motion";
import StoryCard, { type Story } from "@/components/StoryCard";

export default function AchievementStack({ entries }: { entries: Story[] }) {
  const reduced = useReducedMotion();
  if (!entries.length) return <p className="mt-10 border-y border-white/15 py-8 text-base text-white/70">Published achievements will appear here.</p>;

  return <div className="mx-auto mt-14 max-w-[1240px] space-y-6 md:space-y-8">
    {entries.map((item, index) => <motion.article key={item.id} initial={{ opacity: 0, x: index % 2 ? 32 : -32, y: 18 }} whileInView={{ opacity: 1, x: 0, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: reduced ? 0 : 0.65, delay: reduced ? 0 : Math.min(index % 3, 2) * 0.06, ease: [0.22, 0.68, 0, 1] }}
      className="group overflow-hidden rounded-[30px] border border-[#F6DCEB]/25 bg-[#1a0713] p-5 transition-colors duration-300 hover:border-[#F6DCEB]/55 sm:rounded-[42px] sm:p-7 md:rounded-[52px] md:p-9">
      <StoryCard item={item} index={index} label="ACHIEVEMENT"/>
    </motion.article>)}
  </div>;
}
