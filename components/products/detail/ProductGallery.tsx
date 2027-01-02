"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type PointerEvent } from "react";
import { EASE_OUT } from "@/components/motion/Reveal";
import ProductMedia from "@/components/products/ProductMedia";
import FavoriteButton from "@/components/shop/FavoriteButton";
import type { Product } from "@/lib/catalog";

/**
 * Main photo with thumbnails. Patterned surfaces fill the frame; tall sheets
 * also get a "whole sheet" view, so the complete pattern can be seen.
 */
export default function ProductGallery({ product, fullName, surface }: { product: Product; fullName: string; surface: boolean }) {
  const [active, setActive] = useState(0);
  const strip = useRef<HTMLUListElement>(null);

  const cover = product.gallery[0];
  const photos = product.gallery
    .filter((view) => view.image)
    .map((view) => ({ view, whole: !surface, label: view.image?.alt ?? view.label }));
  const size = cover.image;
  if (surface && size?.width && size.height && size.height / size.width > 1.5) {
    photos.push({ view: cover, whole: true, label: "Whole sheet" });
  }

  const views = photos.length > 0 ? photos : [{ view: cover, whole: true, label: cover.label }];
  const { view, whole } = views[active];

  const show = (index: number) => {
    setActive(index);
    const list = strip.current;
    const thumb = list?.children[index] as HTMLElement | undefined;
    if (list && thumb) list.scrollTo({ left: thumb.offsetLeft - (list.clientWidth - thumb.clientWidth) / 2, behavior: "smooth" });
  };

  /** The zoom follows the pointer. */
  const aim = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--x", `${((event.clientX - box.left) / box.width) * 100}%`);
    event.currentTarget.style.setProperty("--y", `${((event.clientY - box.top) / box.height) * 100}%`);
  };

  return (
    <div className="min-w-0">
      <div
        onPointerMove={view.image ? aim : undefined}
        className="group/photo relative aspect-square overflow-hidden rounded-2xl bg-white shadow-[0_22px_46px_-34px_rgba(59,40,27,0.8)] ring-1 ring-[#e3d6bf]"
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={active}
            className="absolute inset-0 bg-white"
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
          >
            <div
              className={`absolute inset-0 origin-[var(--x,50%)_var(--y,50%)] transition-transform duration-500 ease-out motion-reduce:transition-none ${
                view.image ? "motion-safe:group-hover/photo:scale-[1.35]" : ""
              }`}
            >
              <ProductMedia
                view={view}
                priority={active === 0}
                fit={whole ? "contain" : "cover"}
                sizes="(min-width: 1280px) 460px, (min-width: 768px) 46vw, 100vw"
              />
            </div>
          </motion.div>
        </AnimatePresence>
        {!view.image && (
          <p className="absolute inset-0 flex items-center justify-center p-6 text-center font-display text-xl text-ink">Photos available on request</p>
        )}
        <FavoriteButton slug={product.slug} name={fullName} className="absolute top-3.5 right-3.5 size-11! active:scale-90" />
      </div>

      {views.length > 1 && (
        <ul
          ref={strip}
          aria-label="Product images"
          className="relative -mx-1 mt-4 flex gap-3 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {views.map((item, index) => {
            const selected = index === active;
            return (
              // Five fit. With more, the next one shows halfway as a hint to scroll.
              <li key={index} className={`shrink-0 ${views.length > 5 ? "w-[calc((100%-3.75rem)/5.5)]" : "w-[calc((100%-3rem)/5)]"}`}>
                <button
                  type="button"
                  onClick={() => show(index)}
                  aria-label={`Show image ${index + 1}: ${item.label}`}
                  aria-pressed={selected}
                  className={`group relative block aspect-square w-full overflow-hidden rounded-xl bg-white transition-[box-shadow,opacity] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark ${
                    selected ? "ring-2 ring-gold" : "opacity-85 ring-1 ring-[#e3d6bf] hover:opacity-100 hover:ring-gold"
                  }`}
                >
                  <span className="zoom-media absolute inset-0">
                    <ProductMedia view={item.view} sizes="96px" alt="" fit={item.whole ? "contain" : "cover"} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
