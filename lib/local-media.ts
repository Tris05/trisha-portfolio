"use client";

import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "@/lib/firebase";

export async function saveLocalMedia(file: File, kind: "photos" | "videos") {
  if (!(kind === "photos" ? file.type.startsWith("image/") : file.type.startsWith("video/"))) {
    throw new Error(kind === "photos" ? "Choose an image file." : "Choose a video file.");
  }
  if (process.env.NODE_ENV === "development") {
    const form = new FormData();
    form.append("file", file);
    form.append("kind", kind);
    const response = await fetch("/api/local-media", { method: "POST", body: form });
    const result = await response.json() as { path?: string; error?: string };
    if (!response.ok || !result.path) throw new Error(result.error || "Could not save the media file.");
    return result.path;
  }
  if (!storage) throw new Error("Hosted uploads require a configured Firebase Storage bucket.");
  const name = `${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
  const fileRef = ref(storage, `portfolio/${kind}/${name}`);
  await uploadBytes(fileRef, file);
  return getDownloadURL(fileRef);
}
