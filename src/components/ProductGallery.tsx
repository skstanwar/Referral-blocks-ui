"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent, WheelEvent } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Minus, Plus, RotateCcw, X } from "lucide-react";

export default function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const imageRef = useRef<HTMLImageElement>(null);
  const livePan = useRef({ x: 0, y: 0 });
  const frameRef = useRef<number | undefined>(undefined);
  const safeImages = images.filter(Boolean);
  const current = safeImages[index] || safeImages[0];

  useEffect(() => {
    const item = document.querySelector(`[data-zoom-thumb="${index}"]`) as HTMLElement | undefined;
    item?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [index, zoomed]);

  useEffect(() => {
    livePan.current = pan;
    if (imageRef.current) {
      imageRef.current.style.transform = `translate(${pan.x}px, ${pan.y}px) scale(${scale})`;
    }
  }, [pan, scale]);

  useEffect(() => {
    if (!zoomed) return;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`;
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    };
  }, [zoomed]);

  function highQualityMyntraUrl(url: string) {
    try {
      const parsed = new URL(url);
      if (parsed.hostname !== "assets.myntassets.com") return url;
      const v1Marker = "/v1/assets/images/";
      const normalMarker = "/assets/images/";
      const markerIndex = parsed.pathname.indexOf(v1Marker);
      const normalMarkerIndex = parsed.pathname.indexOf(normalMarker);
      const marker = markerIndex >= 0 ? v1Marker : normalMarker;
      const identityIndex = markerIndex >= 0 ? markerIndex : normalMarkerIndex;
      if (identityIndex < 0) return url;
      const identity = parsed.pathname.slice(identityIndex + marker.length);
      if (!identity) return url;
      parsed.pathname = `/h_720,q_90,w_540/v1/assets/images/${identity}`;
      parsed.search = "";
      return parsed.toString();
    } catch {
      return url;
    }
  }

  function previous() {
    setIndex((value) => (value - 1 + safeImages.length) % safeImages.length);
  }

  function selectImage(imageIndex: number) {
    setIndex(imageIndex);
    setScale(1);
    setPan({ x: 0, y: 0 });
    livePan.current = { x: 0, y: 0 };
  }

  function wheelZoom(event: WheelEvent<HTMLImageElement>) {
    event.preventDefault();
    const oldScale = scale;
    const nextScale = Math.min(4, Math.max(1, oldScale + (event.deltaY < 0 ? 0.25 : -0.25)));
    if (nextScale === oldScale) return;
    if (nextScale <= 1) {
      setScale(1);
      setPan({ x: 0, y: 0 });
      livePan.current = { x: 0, y: 0 };
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const cursorOffsetX = event.clientX - (rect.left + rect.width / 2);
    const cursorOffsetY = event.clientY - (rect.top + rect.height / 2);
    const ratio = nextScale / oldScale;
    setPan((current) => ({
      x: current.x + cursorOffsetX * (1 - ratio),
      y: current.y + cursorOffsetY * (1 - ratio),
    }));
    livePan.current = {
      x: livePan.current.x + cursorOffsetX * (1 - ratio),
      y: livePan.current.y + cursorOffsetY * (1 - ratio),
    };
    setScale(nextScale);
  }

  function startDrag(event: PointerEvent<HTMLImageElement>) {
    if (scale <= 1) return;
    event.preventDefault();
    event.stopPropagation();
    dragging.current = true;
    dragStart.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y };
    livePan.current = { x: pan.x, y: pan.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLImageElement>) {
    if (!dragging.current || scale <= 1) return;
    event.preventDefault();
    event.stopPropagation();
    const nextPan = {
      x: dragStart.current.panX + event.clientX - dragStart.current.x,
      y: dragStart.current.panY + event.clientY - dragStart.current.y,
    };
    livePan.current = nextPan;
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      if (imageRef.current) {
        imageRef.current.style.transform = `translate(${nextPan.x}px, ${nextPan.y}px) scale(${scale})`;
      }
    });
  }

  function stopDrag() {
    dragging.current = false;
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    setPan(livePan.current);
  }

  function next() {
    setIndex((value) => (value + 1) % safeImages.length);
  }

  if (!current) return null;

  return (
    <>
      <div
        className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-3 shadow-sm"
        onTouchStart={(event) => {
          if ((event.target as HTMLElement).tagName === "IMG") return;
          event.currentTarget.dataset.startX = String(event.touches[0]?.clientX || 0);
        }}
        onTouchEnd={(event) => {
          if ((event.target as HTMLElement).tagName === "IMG") return;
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
          className="zoom-modal fixed inset-0 z-[100] grid place-items-center p-3 backdrop-blur-[2px]"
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
          <div className="grid h-full w-full grid-cols-[72px_minmax(0,1fr)] gap-3" onClick={(event) => event.stopPropagation()}>
            <div className="scrollbar-none flex h-full flex-col gap-2 overflow-y-auto py-12">
              {safeImages.map((image, imageIndex) => <button data-zoom-thumb={imageIndex} key={`thumb-${image}-${imageIndex}`} type="button" onClick={() => selectImage(imageIndex)} className={`h-16 w-16 shrink-0 overflow-hidden rounded border ${imageIndex === index ? "border-pink-400" : "border-white/20"}`}><img src={highQualityMyntraUrl(image)} alt="" className="h-full w-full object-cover" /></button>)}
            </div>
            <div className="grid min-w-0 place-items-center">
              <img ref={imageRef} src={highQualityMyntraUrl(current)} alt={`${title} enlarged ${index + 1}`} onWheel={wheelZoom} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={stopDrag} onPointerCancel={stopDrag} style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})` }} className={`max-h-[92vh] max-w-[96vw] select-none object-contain touch-none ${scale > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"}`} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
