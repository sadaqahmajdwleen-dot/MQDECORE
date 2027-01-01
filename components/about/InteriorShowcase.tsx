"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, PauseIcon, PlayIcon } from "@/components/ui/Icons";
import ImageSlot from "@/components/ui/ImageSlot";
import type { ImageKey } from "@/lib/images";

const slides: { image: ImageKey; caption: string }[] = [
  { image: "aboutWhoWeAre", caption: "Gold-veined marble framed by slatted wall panels" },
  { image: "aboutUsHero", caption: "A reading corner with an olive tree and a brass lamp" },
  { image: "homeHero", caption: "Black marble, warm light and soft neutrals" },
  { image: "articleAcousticSlat", caption: "Slatted panels that frame a marble feature wall" },
];

const SLIDE_MS = 4000;
const controlClass =
  "flex size-11 items-center justify-center rounded-full border border-gold/60 text-gold-light transition-colors hover:bg-gold hover:text-on-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

/** Photo with a play button that opens a full-screen slideshow of MQ Decor interiors. */
export default function InteriorShowcase() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!open || !playing) return;
    const timer = setTimeout(() => setIndex((current) => (current + 1) % slides.length), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [open, playing, index]);

  const start = () => {
    setIndex(0);
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setOpen(true);
    dialogRef.current?.showModal();
  };
  const step = (by: number) => {
    setPlaying(false);
    setIndex((current) => (current + by + slides.length) % slides.length);
  };

  return (
    <>
      <div className="group relative aspect-[5/4] overflow-hidden rounded-2xl shadow-[0_26px_50px_-30px_rgba(33,25,20,0.7)]">
        <ImageSlot name="aboutWhoWeAre" layout="fill" sizes="(min-width: 768px) 50vw, 100vw" />
        <button
          type="button"
          onClick={start}
          aria-label="Play the interior slideshow"
          aria-haspopup="dialog"
          className="absolute top-[43%] left-1/2 flex size-[76px] -translate-1/2 items-center justify-center rounded-full bg-[#f6dfb4] text-espresso shadow-[0_12px_30px_-8px_rgba(0,0,0,0.55)] transition-[background-color,scale] duration-300 hover:scale-105 hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:hover:scale-100 lg:size-[88px]"
        >
          <PlayIcon className="ml-1 size-9" />
        </button>
      </div>

      <dialog
        ref={dialogRef}
        aria-label="MQ Decor interiors slideshow"
        onClose={() => setOpen(false)}
        onClick={(event) => event.target === event.currentTarget && dialogRef.current?.close()}
        className="m-auto w-[min(1100px,calc(100vw-2rem))] overflow-hidden rounded-2xl bg-espresso text-white backdrop:bg-black/80"
      >
        {open && (
          <>
            <div key={index} className="relative aspect-[4/3] animate-[mq-fade_0.6s_ease-out_both] motion-reduce:animate-none sm:aspect-video">
              <ImageSlot name={slides[index].image} layout="fill" tone="dark" sizes="(min-width: 1100px) 1100px, 100vw" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4">
              <p aria-live={playing ? "off" : "polite"} className="min-w-[200px] flex-1 font-display text-lg text-gold-light">
                {slides[index].caption}{" "}
                <span className="font-sans text-sm text-white/70 tabular-nums">
                  {index + 1} / {slides.length}
                </span>
              </p>
              <div className="flex gap-2">
                <button type="button" aria-label="Previous photo" onClick={() => step(-1)} className={controlClass}>
                  <ChevronLeftIcon className="size-5" />
                </button>
                <button type="button" aria-label={playing ? "Pause slideshow" : "Play slideshow"} onClick={() => setPlaying((value) => !value)} className={controlClass}>
                  {playing ? <PauseIcon className="size-5" /> : <PlayIcon className="ml-0.5 size-5" />}
                </button>
                <button type="button" aria-label="Next photo" onClick={() => step(1)} className={controlClass}>
                  <ChevronRightIcon className="size-5" />
                </button>
                <button type="button" aria-label="Close slideshow" onClick={() => dialogRef.current?.close()} className={controlClass}>
                  <CloseIcon className="size-5" />
                </button>
              </div>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
