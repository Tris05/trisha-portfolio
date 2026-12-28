"use client";

import { useState } from "react";
import { addDoc, collection, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { webUrl } from "@/lib/links";
import { LocalMediaUpload } from "@/components/LocalMediaUpload";
import type { LinkedInPost } from "@/components/LinkedInLibrary";

type Post = LinkedInPost & { visible: boolean };
type Fields = Omit<LinkedInPost, "id">;
const empty: Fields = { title: "", body: "", link: "", image: "", postDate: "" };

function PostFields({ value, onChange }: { value: Fields; onChange: (value: Fields) => void }) {
  const field = (key: keyof Fields, text: string) => onChange({ ...value, [key]: text });
  const input = "w-full border border-white/15 bg-black/20 px-3 py-2 text-sm text-white";
  return <div className="mt-4 grid gap-3">
    <label className="text-sm text-white/80">Post title<input required value={value.title} onChange={e => field("title", e.target.value)} className={input}/></label>
    <label className="text-sm text-white/80">Preview text<textarea value={value.body || ""} onChange={e => field("body", e.target.value)} className={`${input} min-h-24`}/></label>
    <label className="text-sm text-white/80">LinkedIn post URL<input required type="url" value={value.link || ""} onChange={e => field("link", e.target.value)} placeholder="https://www.linkedin.com/..." className={input}/></label>
    <label className="text-sm text-white/80">Date shown (optional)<input value={value.postDate || ""} onChange={e => field("postDate", e.target.value)} placeholder="December 2026" className={input}/></label>
    <label className="text-sm text-white/80">Preview image URL or path (optional)<input value={value.image || ""} onChange={e => field("image", e.target.value)} className={input}/></label>
    <LocalMediaUpload kind="photos" pageId="leadership-beyond" onSaved={async path => { field("image", path); }}/>
  </div>;
}

function EditPost({ post }: { post: Post }) {
  const [fields, setFields] = useState<Fields>({ title: post.title, body: post.body || "", link: post.link || "", image: post.image || "", postDate: post.postDate || "" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(visible = post.visible) {
    if (!db) return;
    if (!fields.title.trim() || !webUrl(fields.link)) { setMessage("Enter a title and a full post URL."); return; }
    setBusy(true);
    try {
      await updateDoc(doc(db, "content", post.id), { ...fields, title: fields.title.trim(), visible, updatedAt: Date.now() });
      setMessage("Post saved.");
    } catch { setMessage("Could not save the post."); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!db || !confirm(`Remove “${post.title}”?`)) return;
    try { await deleteDoc(doc(db, "content", post.id)); }
    catch { setMessage("Could not remove the post."); }
  }
  return <article className="border border-white/15 p-4">
    <p className="text-xs uppercase tracking-widest text-[#ffb0e0]">{post.visible ? "Published" : "Hidden"}</p>
    <PostFields value={fields} onChange={setFields}/>
    <div className="mt-4 flex flex-wrap gap-3">
      <button disabled={busy} className="pill" onClick={() => void save()}>Save changes</button>
      <button disabled={busy} className="pill" onClick={() => void save(!post.visible)}>{post.visible ? "Hide" : "Publish"}</button>
      <button className="pill" onClick={() => void remove()}>Remove</button>
    </div>
    {message && <p role="status" className="mt-3 text-sm text-white/80">{message}</p>}
  </article>;
}

export default function LinkedInPostManager({ posts }: { posts: Post[] }) {
  const [fields, setFields] = useState<Fields>(empty);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function add() {
    if (!db) return;
    if (!fields.title.trim() || !webUrl(fields.link)) { setMessage("Enter a title and a full post URL."); return; }
    setBusy(true);
    try {
      await addDoc(collection(db, "content"), { ...fields, title: fields.title.trim(), pageId: "leadership-beyond",
        linkedinPost: true, visible: true, order: Date.now(), createdAt: Date.now(), updatedAt: Date.now() });
      setFields(empty);
      setMessage("LinkedIn post published.");
    } catch { setMessage("Could not publish the post."); }
    finally { setBusy(false); }
  }
  return <section className="mt-8 border border-white/15 p-5">
    <h2 className="text-2xl font-semibold">LinkedIn posts</h2>
    <p className="mt-2 text-sm text-white/75">Add the post link and the text you want shown on the shelf.</p>
    <PostFields value={fields} onChange={setFields}/>
    <button disabled={busy} className="pill mt-4 disabled:opacity-40" onClick={() => void add()}>Publish post</button>
    {message && <p role="status" className="mt-3 text-sm text-white/80">{message}</p>}
    <div className="mt-6 space-y-4">{posts.map(post => <EditPost key={post.id} post={post}/>)}</div>
  </section>;
}
