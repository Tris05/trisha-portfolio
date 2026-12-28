"use client";

import { useEffect, useRef, useState } from "react";
import type { ImageTarget } from "@/lib/image-targets";

type Crop = { x: number; y: number; w: number; h: number };
const full: Crop = { x: 0, y: 0, w: 1, h: 1 };
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
function fitCrop(image: HTMLImageElement, target: ImageTarget): Crop {
  const ratio = (target.width / target.height) / (image.naturalWidth / image.naturalHeight);
  const w = Math.min(1, ratio);
  const h = Math.min(1, 1 / ratio);
  return { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
}

export default function ImageEditor({ file, target, onCancel, onApply }: {
  file: File; target: ImageTarget; onCancel: () => void; onApply: (file: File) => void;
}) {
  const [source, setSource] = useState<HTMLImageElement | null>(null);
  const [preview, setPreview] = useState("");
  const [crop, setCrop] = useState<Crop>(full);
  const [width, setWidth] = useState("");
  const [fitWhole, setFitWhole] = useState(false);
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const drag = useRef<{ mode: "move" | "resize"; x: number; y: number; crop: Crop } | null>(null);
  const supported = ["image/jpeg", "image/png", "image/webp"].includes(file.type);

  useEffect(() => {
    if (!supported) return;
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => { setSource(image); setPreview(url); setCrop(fitCrop(image, target)); setWidth(String(target.width)); };
    image.onerror = () => setError("This image could not be opened for editing.");
    image.src = url;
    return () => { image.onload = null; image.onerror = null; URL.revokeObjectURL(url); };
  }, [file, supported, target.width, target.height]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape" && !working) onCancel(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel, working]);

  function updateCrop(next: Crop) {
    setCrop(next);
    if (source && next.w !== crop.w) setWidth(String(Math.max(1, Math.round(next.w * source.naturalWidth))));
  }

  function start(event: React.PointerEvent, mode: "move" | "resize") {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { mode, x: event.clientX, y: event.clientY, crop };
  }
  function move(event: React.PointerEvent) {
    if (!drag.current || !area.current) return;
    const bounds = area.current.getBoundingClientRect();
    const initial = drag.current;
    const dx = (event.clientX - initial.x) / bounds.width;
    const dy = (event.clientY - initial.y) / bounds.height;
    const c = initial.crop;
    if (initial.mode === "move") {
      updateCrop({ ...c, x: clamp(c.x + dx, 0, 1 - c.w), y: clamp(c.y + dy, 0, 1 - c.h) });
    } else if (source) {
      const ratio = (target.width / target.height) / (source.naturalWidth / source.naturalHeight);
      const maxWidth = Math.min(1 - c.x, (1 - c.y) * ratio);
      const nextWidth = clamp(c.w + (Math.abs(dx) >= Math.abs(dy * ratio) ? dx : dy * ratio), Math.min(.05, maxWidth), maxWidth);
      updateCrop({ ...c, w: nextWidth, h: nextWidth / ratio });
    }
  }
  async function apply() {
    if (!source) return;
    const sw = Math.max(1, Math.round(crop.w * source.naturalWidth));
    const sh = Math.max(1, Math.round(crop.h * source.naturalHeight));
    const outputWidth = Number(width);
    if (!Number.isInteger(outputWidth) || outputWidth < 1 || outputWidth > 8192) {
      setError("Enter a width between 1 and 8192 pixels."); return;
    }
    const outputHeight = Math.max(1, Math.round(outputWidth * target.height / target.width));
    if (outputHeight > 8192) { setError("Choose a smaller width so the height stays within 8192 pixels."); return; }
    setWorking(true);
    setError("");
    try {
      const canvas = document.createElement("canvas");
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Image editing is unavailable in this browser.");
      if (fitWhole) {
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, outputWidth, outputHeight);
        const scale = Math.min(outputWidth / source.naturalWidth, outputHeight / source.naturalHeight);
        const w = source.naturalWidth * scale, h = source.naturalHeight * scale;
        context.drawImage(source, (outputWidth - w) / 2, (outputHeight - h) / 2, w, h);
      } else {
        context.drawImage(source, Math.min(source.naturalWidth - sw, Math.round(crop.x * source.naturalWidth)),
          Math.min(source.naturalHeight - sh, Math.round(crop.y * source.naturalHeight)), sw, sh, 0, 0, outputWidth, outputHeight);
      }
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(
        result => result ? resolve(result) : reject(new Error("Could not export this image.")), file.type, .92));
      onApply(new File([blob], file.name, { type: blob.type }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not edit this image.");
    } finally { setWorking(false); }
  }

  const height = Number(width) > 0 ? Math.max(1, Math.round(Number(width) * target.height / target.width)) : 0;
  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4">
    <section role="dialog" aria-modal="true" aria-label="Crop or resize image" className="max-h-[95dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/20 bg-[#1b0b16] p-5 text-white shadow-2xl sm:p-7">
      <h2 className="text-2xl font-semibold">Crop or resize image</h2>
      <p className="mt-1 break-all text-sm text-white/75">{file.name}</p>
      <p className="mt-3 border border-[#ffb0e0]/35 bg-[#ffb0e0]/10 px-4 py-3 text-base text-white">
        {target.label} {target.responsive ? "recommended size" : "target export size"} · <strong>{target.width} × {target.height} px</strong>
        {target.responsive && <span className="mt-1 block text-sm text-white/75">The display area changes with screen size.</span>}
      </p>
      {supported && source ? <>
        <div className="mt-4 flex flex-wrap gap-4">
          <label className="flex items-center gap-2"><input type="radio" name="fit" checked={!fitWhole} onChange={() => setFitWhole(false)}/> Crop to fill</label>
          <label className="flex items-center gap-2"><input type="radio" name="fit" checked={fitWhole} onChange={() => setFitWhole(true)}/> Fit whole image</label>
        </div>
        {!fitWhole && <><p className="mt-4 text-sm text-white/80">The selection matches the target shape. Drag it to position your image or drag the corner to zoom in.</p>
        <div className="mt-4 flex justify-center">
          <div ref={area} className="relative touch-none select-none overflow-hidden" style={{
            width: `min(100%, ${55 * source.naturalWidth / source.naturalHeight}vh)`,
            aspectRatio: `${source.naturalWidth} / ${source.naturalHeight}`
          }}>
            <img src={preview} alt="Crop preview" draggable={false} className="absolute inset-0 h-full w-full"/>
            <div onPointerDown={event => start(event, "move")} onPointerMove={move} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
              className="absolute cursor-move border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,.55)]"
              style={{ left: `${crop.x * 100}%`, top: `${crop.y * 100}%`, width: `${crop.w * 100}%`, height: `${crop.h * 100}%` }}>
              <div onPointerDown={event => start(event, "resize")} onPointerMove={move} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
                className="absolute bottom-0 right-0 h-6 w-6 cursor-nwse-resize border-l-2 border-t-2 border-[#260d1d] bg-[#ffb0e0]"/>
            </div>
          </div>
        </div></>}
        <p className="mt-4 text-sm font-semibold text-white">Output preview</p>
        <div className="relative mx-auto mt-2 w-full max-w-sm overflow-hidden bg-white" style={{ aspectRatio: `${target.width} / ${target.height}` }}>
          <img src={preview} alt="Target frame preview" className={fitWhole ? "absolute inset-0 h-full w-full object-contain" : "absolute max-w-none"}
            style={fitWhole ? undefined : { width: `${100 / crop.w}%`, height: `${100 / crop.h}%`, left: `${-crop.x / crop.w * 100}%`, top: `${-crop.y / crop.h * 100}%` }}/>
        </div>
        <div className="mt-5 flex flex-wrap items-end gap-4">
          <label className="text-sm text-white/85">Output width (px)
            <input type="number" min="1" max="8192" value={width} onChange={event => setWidth(event.target.value)}
              className="mt-1 block w-32 border border-white/25 bg-black/25 px-3 py-2"/>
          </label>
          <p className="pb-2 text-sm text-white/75">Height {height} px</p>
          <button type="button" className="pill" onClick={() => { updateCrop(fitCrop(source, target)); setWidth(String(target.width)); setFitWhole(false); }}>Reset to target</button>
        </div>
        {!fitWhole && <details className="mt-4 text-sm text-white/80">
          <summary className="cursor-pointer">Adjust crop with sliders</summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {(["x", "y"] as const).map(key => {
              const max = key === "x" ? 1 - crop.w : 1 - crop.h;
              const min = 0;
              const label = key === "x" ? "Left" : "Top";
              return <label key={key}>{label} {Math.round(crop[key] * 100)}%
                <input type="range" min={Math.round(min * 100)} max={Math.max(Math.round(min * 100), Math.floor(max * 100))} step="1"
                  value={Math.round(crop[key] * 100)} className="mt-1 block w-full accent-[#ffb0e0]"
                  onChange={event => updateCrop({ ...crop, [key]: Number(event.target.value) / 100 })}/>
              </label>;
            })}
            <label>Crop size
              <input type="range" min="5" max="100" value={Math.round(crop.w / fitCrop(source, target).w * 100)}
                className="mt-1 block w-full accent-[#ffb0e0]" onChange={event => {
                  const base = fitCrop(source, target);
                  const scale = Number(event.target.value) / 100;
                  const w = base.w * scale, h = base.h * scale;
                  updateCrop({ x: clamp(crop.x + (crop.w - w) / 2, 0, 1 - w), y: clamp(crop.y + (crop.h - h) / 2, 0, 1 - h), w, h });
                }}/>
            </label>
          </div>
        </details>}
      </> : <p className="mt-4 text-sm text-white/80">{supported ? "Loading image preview…" : "Cropping is available for JPEG, PNG and WebP images. You can still use this file unchanged."}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-rose-200">{error}</p>}
      <div className="mt-6 flex flex-wrap justify-end gap-4">
        <button autoFocus type="button" className="pill" onClick={onCancel}>Cancel</button>
        <button type="button" className="pill" onClick={() => onApply(file)}>Use original</button>
        {supported && <button type="button" disabled={!source || working} className="pill disabled:opacity-40" onClick={() => void apply()}>{working ? "Preparing…" : "Apply edits"}</button>}
      </div>
    </section>
  </div>;
}
