"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useParams } from "next/navigation";
import { db } from "@/lib/firebase";
import { webUrl } from "@/lib/links";
import { Header, Footer } from "@/components/PublicShell";
import { ProjectMedia } from "@/components/ProjectCard";

type Project = { id: string; pageId: string; title: string; body?: string; image?: string; video?: string; link?: string };

export default function ProjectDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [item, setItem] = useState<Project | null>(null);
  const [loading, setLoading] = useState(Boolean(db));
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!db || !slug) return;
    return onSnapshot(query(collection(db, "content"), where("visible", "==", true)), snapshot => {
      const found = snapshot.docs.map(document => ({ id: document.id, ...document.data() } as Project))
        .find(project => project.id === slug && project.pageId === "projects");
      setItem(found || null);
      setLoading(false);
    }, () => { setError(true); setLoading(false); });
  }, [slug]);
  const link = webUrl(item?.link);
  return <><Header/><main className="min-h-[75vh] px-5 py-16 md:px-10 md:py-24">
    {loading ? <p className="text-white/75">Loading project…</p> : error
      ? <p role="alert" className="text-white/80">Could not load this project.</p>
      : item ? <>
        <Link href="/projects" className="mono text-xs uppercase tracking-widest text-[#ffb0e0]">← All projects</Link>
        <p className="mono mt-12 text-[10px] uppercase tracking-[.2em] text-white/65">Selected project</p>
        <h1 className="hero-heading mt-3 max-w-5xl text-[clamp(3rem,9vw,8rem)] font-black uppercase leading-[.95]">{item.title}</h1>
        {link && <a href={link} target="_blank" rel="noopener noreferrer" className="pink-pill mt-6 inline-block px-6 py-3 text-sm font-semibold">GitHub repository ↗</a>}
        {item.body && <p className="mt-8 max-w-3xl whitespace-pre-wrap text-lg leading-relaxed text-white/85">{item.body}</p>}
        <div className="mt-12"><ProjectMedia item={item}/></div>
      </> : <>
        <h1 className="text-4xl">Project not found</h1>
        <p className="mt-3 text-white/75">This project may be unpublished or removed.</p>
        <Link href="/projects" className="pink-pill mt-8 inline-block">Browse projects</Link>
      </>}
  </main><Footer/></>;
}
