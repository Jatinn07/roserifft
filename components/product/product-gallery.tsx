"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import type { ProductImage } from "./products";

export default function ProductGallery({ name, images }: { name: string; images: ProductImage[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const thumbnails = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const selected = images[active];
  const indicatorWidth = Math.min(100, 300 / images.length);

  function selectImage(index: number) {
    setActive(index);
  }

  function changeView(direction: number) {
    setActive((current) => (current + direction + images.length) % images.length);
  }

  function scrollPhotos(direction: number) {
    const strip = thumbnails.current;
    if (!strip) return;
    strip.scrollBy({
      left: direction * strip.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <div className="contents lg:block">
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-label={`Enlarge ${name}: ${selected.label}`}
        style={{ aspectRatio: images[0].aspectRatio ?? "1 / 1" }}
        className="group relative order-1 block w-full overflow-hidden bg-light"
      >
        <span className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.015]">
          <Image
            src={selected.src}
            alt={selected.alt}
            fill
            preload
            quality={90}
            sizes="(max-width: 1023px) 100vw, 50vw"
            className={`object-cover ${selected.crop ?? ""}`}
          />
        </span>
      </button>
      <div className="order-3 min-w-0 lg:mt-4">
        <div
          ref={thumbnails}
          role="group"
          aria-label="Product photos"
          onScroll={(event) => {
            const strip = event.currentTarget;
            const distance = strip.scrollWidth - strip.clientWidth;
            setScrollProgress(distance > 0 ? Math.max(0, Math.min(1, strip.scrollLeft / distance)) : 0);
          }}
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((view, index) => (
            <button key={`${view.src}-${index}`} type="button" onClick={() => selectImage(index)} aria-label={`View ${name}: ${view.label}`} aria-pressed={active === index} className="min-w-0 shrink-0 basis-[calc((100%-24px)/3)] snap-start text-left">
              <span className={`relative block aspect-square w-full overflow-hidden border bg-light transition-colors ${active === index ? "border-accent" : "border-transparent hover:border-accent/40"}`}>
                <Image
                  src={view.src}
                  alt={view.alt}
                  fill
                  quality={90}
                  sizes="(max-width: 1023px) 30vw, 16vw"
                  className={`object-cover ${view.crop ?? ""}`}
                />
              </span>
            </button>
          ))}
        </div>
        {images.length > 3 && (
          <div className="mt-2 flex items-center gap-3">
            <button type="button" onClick={() => scrollPhotos(-1)} disabled={scrollProgress <= 0} aria-label="Scroll to previous photos" className="flex size-9 shrink-0 items-center justify-center text-accent disabled:cursor-default disabled:opacity-25">
              <ArrowLeft size={14} strokeWidth={1.3} />
            </button>
            <div aria-hidden="true" className="relative h-0.5 flex-1 overflow-hidden bg-line">
              <span className="absolute inset-y-0 bg-accent transition-[left] duration-150" style={{ width: `${indicatorWidth}%`, left: `${scrollProgress * (100 - indicatorWidth)}%` }} />
            </div>
            <button type="button" onClick={() => scrollPhotos(1)} disabled={scrollProgress >= 0.99} aria-label="Scroll to next photos" className="flex size-9 shrink-0 items-center justify-center text-accent disabled:cursor-default disabled:opacity-25">
              <ArrowRight size={14} strokeWidth={1.3} />
            </button>
          </div>
        )}
      </div>
      <dialog
        ref={dialog}
        aria-label={`${name} image viewer`}
        data-lenis-prevent
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") { event.preventDefault(); changeView(-1); }
          if (event.key === "ArrowRight") { event.preventDefault(); changeView(1); }
        }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-cream p-0 text-ink backdrop:bg-wine/65"
      >
        <div className="relative h-full overflow-hidden">
          <div className="absolute inset-x-12 inset-y-14 md:inset-x-20">
            <Image src={selected.src} alt={selected.alt} fill quality={90} sizes="90vw" className="object-contain" />
          </div>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close image viewer" className="absolute right-3 top-3 flex size-11 items-center justify-center">
            <X size={21} strokeWidth={1.3} />
          </button>
          <button type="button" onClick={() => changeView(-1)} aria-label="Previous image" className="absolute left-1 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center md:left-5"><ArrowLeft size={20} strokeWidth={1.2} /></button>
          <button type="button" onClick={() => changeView(1)} aria-label="Next image" className="absolute right-1 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center md:right-5"><ArrowRight size={20} strokeWidth={1.2} /></button>
        </div>
      </dialog>
    </div>
  );
}
