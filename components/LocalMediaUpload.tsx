"use client";

import { useState } from "react";
import { saveLocalMedia } from "@/lib/local-media";
import ImageEditor from "@/components/ImageEditor";
import { imageTarget } from "@/lib/image-targets";

export function MediaUploadNote() {
  return <p className="my-5 border border-white/15 p-4 text-sm text-white/80">
    Select files directly from your computer. {process.env.NODE_ENV === "development"
      ? "They will be saved in public/media/photos or public/media/videos."
      : "Hosted uploads use the configured Firebase Storage bucket."}
  </p>;
}

export function LocalMediaUpload({ kind, pageId, existingImage, onSaved }: { kind: "photos" | "videos"; pageId: string; existingImage?: string; onSaved: (path: string) => Promise<void> }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<File | null>(null);
  async function editExisting() {
    if (!existingImage) return;
    setMessage("");
    try {
      const response = await fetch(existingImage);
      if (!response.ok) throw new Error();
      const blob = await response.blob();
      if (!blob.type.startsWith("image/")) throw new Error();
      setSelected(new File([blob], existingImage.split("/").pop()?.split("?")[0] || "portfolio-image", { type: blob.type }));
    } catch {
      setMessage("Could not open this image for editing. Use Add image to choose its source file.");
    }
  }
  async function upload(file?: File) {
    if (!file) return;
    setBusy(true);
    setMessage("");
    try {
      const path = await saveLocalMedia(file, kind);
      await onSaved(path);
      setMessage("Saved to the entry.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save the file.");
    } finally { setBusy(false); }
  }
  return <div className="flex flex-wrap gap-3">
    <label className={`pill inline-block ${busy ? "opacity-50" : "cursor-pointer"}`}>
      {busy ? "Saving…" : kind === "photos" ? "Add image" : "Add video"}
      <input type="file" accept={kind === "photos" ? "image/*" : "video/*"} disabled={busy} className="sr-only"
        onChange={event => {
          const file = event.target.files?.[0];
          if (file) { if (kind === "photos") setSelected(file); else void upload(file); }
          event.target.value = "";
        }}/>
    </label>
    {kind === "photos" && existingImage && <button type="button" disabled={busy} className="pill" onClick={() => void editExisting()}>Edit image</button>}
    {message && <p role="status" className="mt-2 text-sm text-white/75">{message}</p>}
    {selected && <ImageEditor file={selected} target={imageTarget(pageId)} onCancel={() => setSelected(null)}
      onApply={file => { setSelected(null); void upload(file); }}/>}
  </div>;
}
