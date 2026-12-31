"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Minus, Plus, RotateCcw, X } from "lucide-react";

export default function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [scale, setScale] = useState(1);
  const safeImages = images.filter(Boolean);
  const current = safeImages[index] || safeImages[0];

  function previous() {
    setIndex((value) => (value - 1 + safeImages.length) % safeImages.length);
  }

  function next() {
    setIndex((value) => (value + 1) % safeImages.length);
  }

  if (!current) return null;

  return (
    <>
      <div
        className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-3 shadow-sm"
        onTouchStart={(event) => event.currentTarget.dataset.startX = String(event.touches[0]?.clientX || 0)}
        onTouchEnd={(event) => {
          const startX = Number(event.currentTarget.dataset.startX || 0);
          const endX = event.changedTouches[0]?.clientX || startX;
          if (Math.abs(endX - startX) > 45) endX < startX ? next() : previous();
        }}
      >
        <button type="button" onClick={() => { setScale(1); setZoomed(true); }} className="relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-100">
          <img src={current} alt={`${title} ${index + 1}`} className="h-full w-full object-contain" />
          <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-slate-700 shadow"><Maximize2 className="h-4 w-4" /></span>
        </button>
        {safeImages.length > 1 && (
          <>
            <button type="button" onClick={previous} aria-label="Previous image" className="absolute left-5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/95 shadow"><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" onClick={next} aria-label="Next image" className="absolute right-5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/95 shadow"><ChevronRight className="h-5 w-5" /></button>
            <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/30 px-2 py-1.5">
              {safeImages.map((image, imageIndex) => <button key={`${image}-${imageIndex}`} type="button" onClick={() => setIndex(imageIndex)} aria-label={`Show image ${imageIndex + 1}`} className={`h-2 rounded-full transition ${imageIndex === index ? "w-5 bg-white" : "w-2 bg-white/60"}`} />)}
            </div>
          </>
        )}
      </div>
      {zoomed && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-black/95 p-3"
          onClick={() => setZoomed(false)}
          onTouchStart={(event) => event.currentTarget.dataset.startX = String(event.touches[0]?.clientX || 0)}
          onTouchEnd={(event) => {
            const startX = Number(event.currentTarget.dataset.startX || 0);
            const endX = event.changedTouches[0]?.clientX || startX;
            if (Math.abs(endX - startX) > 45) endX < startX ? next() : previous();
          }}
        >
          <button type="button" onClick={() => setZoomed(false)} aria-label="Close zoom" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white"><X className="h-5 w-5" /></button>
          {safeImages.length > 1 && <button type="button" onClick={(event) => { event.stopPropagation(); previous(); }} aria-label="Previous image" className="absolute left-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white"><ChevronLeft className="h-7 w-7" /></button>}
          {safeImages.length > 1 && <button type="button" onClick={(event) => { event.stopPropagation(); next(); }} aria-label="Next image" className="absolute right-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white"><ChevronRight className="h-7 w-7" /></button>}
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2 rounded-full bg-black/55 p-2 text-white" onClick={(event) => event.stopPropagation()}>
            <button type="button" onClick={() => setScale((value) => Math.max(1, value - 0.25))} aria-label="Zoom out" className="grid h-9 w-9 place-items-center rounded-full bg-white/10"><Minus className="h-4 w-4" /></button>
            <button type="button" onClick={() => setScale(1)} aria-label="Reset zoom" className="grid h-9 w-9 place-items-center rounded-full bg-white/10"><RotateCcw className="h-4 w-4" /></button>
            <button type="button" onClick={() => setScale((value) => Math.min(4, value + 0.25))} aria-label="Zoom in" className="grid h-9 w-9 place-items-center rounded-full bg-white/10"><Plus className="h-4 w-4" /></button>
          </div>
          <img src={current} alt={`${title} enlarged`} style={{ transform: `scale(${scale})` }} className="max-h-[92vh] max-w-[96vw] cursor-grab object-contain transition-transform" onClick={(event) => event.stopPropagation()} />
        </div>
      )}
    </>
  );
}
