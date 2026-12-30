"use client";

import { useState, type CSSProperties } from "react";
import { ArrowUpRight, Linkedin } from "lucide-react";
import { webUrl } from "@/lib/links";
import ShelfObject from "@/components/ShelfObject";
import styles from "./LinkedInLibrary.module.css";

export type LinkedInPost = {
  id: string; title: string; body?: string; image?: string; link?: string; postDate?: string;
};

const PER_SHELF = 7;
// Percent of the tallest book. Real shelves are never level.
const HEIGHTS = [94, 100, 88, 97, 91, 100, 90, 98, 92, 95, 100, 89, 96, 91, 90, 99, 93, 86, 88, 97, 91];
const LEATHERS = ["burgundy", "navy", "forest", "tan", "plum", "charcoal", "teal", "oxblood", "olive", "plum", "burgundy", "tan", "navy", "forest", "teal", "oxblood", "charcoal", "burgundy", "olive", "navy", "plum"];
const BINDINGS = ["banded", "labelled", "ruled", "banded", "ruled", "labelled"];

// Longer titles get thicker books and a third line, so there is room to read them.
const bookStyle = (title: string, index: number) => ({
  "--height": `${HEIGHTS[index % HEIGHTS.length]}%`,
  "--thickness": (0.72 + Math.min(title.length, 50) / 62).toFixed(2),
  "--lines": title.length > 22 ? 3 : 2,
}) as CSSProperties;

export default function LinkedInLibrary({ posts }: { posts: LinkedInPost[] }) {
  const [selected, setSelected] = useState("");
  const active = posts.find(post => post.id === selected) ?? posts[0];
  const rows = Array.from({ length: Math.max(3, Math.ceil(posts.length / PER_SHELF)) }, (_, i) => posts.slice(i * PER_SHELF, (i + 1) * PER_SHELF));
  return <section id="linkedin-posts" className="mt-20 border-t border-white/15 pt-10" aria-labelledby="linkedin-heading">
    <div className="flex items-start gap-4">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[#ffb0e0]/35 bg-[#ffb0e0]/10 text-[#ffb0e0]"><Linkedin size={23}/></span>
      <div><h3 id="linkedin-heading" className="text-3xl font-semibold text-white sm:text-4xl">LinkedIn posts</h3>
        <p className="mt-1 text-base text-white/75">Notes and updates from my professional journey.</p></div>
    </div>
    <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(340px,1fr)_minmax(0,1.5fr)]">
      <div className={styles.bookcase}>
        <div className={styles.crown}><p className={styles.plaque}>My LinkedIn library</p></div>
        <div className={styles.cabinet}>
          {rows.map((row, rowIndex) => <div key={rowIndex} className={styles.bay}>
            <div className={`${styles.shelf} ${rowIndex % 2 ? styles.reversed : ""}`}>
              <div className={styles.books}>
                {row.map((post, column) => {
                  const index = rowIndex * PER_SHELF + column;
                  const isActive = active?.id === post.id;
                  return <button key={post.id} type="button" title={post.title} aria-label={`Preview ${post.title}`} aria-pressed={isActive}
                    onPointerEnter={event => { if (event.pointerType === "mouse") setSelected(post.id); }}
                    onFocus={() => setSelected(post.id)} onClick={() => setSelected(post.id)}
                    style={bookStyle(post.title, index)}
                    className={`${styles.book} ${styles[LEATHERS[index % LEATHERS.length]]} ${styles[BINDINGS[index % BINDINGS.length]]} ${isActive ? styles.selected : ""}`}>
                    <span aria-hidden="true" className={styles.leftCover}/>
                    <span aria-hidden="true" className={styles.rightCover}/>
                    <span aria-hidden="true" className={styles.pages}/>
                    <span className={styles.spine}>
                      <span className={styles.label}><span className={styles.title}>{post.title}</span></span>
                      <span className={styles.number}>{String(index + 1).padStart(2, "0")}</span>
                    </span>
                  </button>;
                })}
              </div>
              <ShelfObject shelf={rowIndex}/>
            </div>
            <div aria-hidden="true" className={styles.lamp}/>
            <div aria-hidden="true" className={styles.board}/>
          </div>)}
        </div>
        <div aria-hidden="true" className={styles.plinth}/>
      </div>
      {active ? <article className="overflow-hidden rounded-[28px] border border-[#ffb0e0]/30 bg-gradient-to-br from-[#321326] via-[#210e1b] to-[#170710] shadow-[0_20px_60px_#0005]">
        {active.image && <img src={active.image} alt="" className="block h-auto max-h-[70svh] w-full object-contain"/>}
        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#ffb0e0] text-[#260d1d]"><Linkedin size={18}/></span>
            <div><p className="font-semibold text-white">Trisha Nadar</p>
              {active.postDate && <p className="text-sm text-white/70">{active.postDate}</p>}</div>
          </div>
          <h4 className="mt-6 text-2xl font-semibold leading-tight text-[#ffe4f0] sm:text-3xl">{active.title}</h4>
          {active.body && <p className="mt-4 whitespace-pre-wrap text-base leading-relaxed text-white/85 sm:text-lg">{active.body}</p>}
          {webUrl(active.link) && <a href={webUrl(active.link)} target="_blank" rel="noopener noreferrer" className="page-link-button mt-6 inline-flex items-center gap-3 font-semibold">Read more on LinkedIn <ArrowUpRight size={17}/></a>}
        </div>
      </article> : <div className="rounded-[28px] border border-dashed border-white/20 p-8 text-white/70">Published posts will appear here.</div>}
    </div>
  </section>;
}
