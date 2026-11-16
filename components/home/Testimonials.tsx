"use client";

import Image from "next/image";
import { useState } from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  StarIcon,
  UserIcon,
} from "@/components/ui/Icons";
import type { Testimonial } from "@/lib/site-data";

type TestimonialsProps = {
  title: string;
  items: Testimonial[];
  /** Shows a "Sample review" tag while content is demo-only. */
  isSample?: boolean;
};

const arrowButton =
  "flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-espresso shadow-[0_4px_14px_-4px_rgba(33,23,17,0.3)] ring-1 ring-black/[0.04] transition-colors duration-200 hover:bg-gold hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

/**
 * Client Component: it keeps the active slide in React state and
 * responds to clicks, which can only happen in the browser.
 */
export default function Testimonials({ title, items, isSample = false }: TestimonialsProps) {
  const [active, setActive] = useState(0);
  const count = items.length;

  // Move by ±1 and wrap around (last → first, first → last).
  // The functional update reads the latest state, so rapid clicks never get lost.
  const step = (direction: 1 | -1) =>
    setActive((current) => (current + direction + count) % count);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-labelledby="testimonials-title"
    >
      <h2
        id="testimonials-title"
        className="font-display text-[1.6rem] leading-tight font-semibold text-espresso sm:text-[1.75rem] lg:pl-2"
      >
        {title}
      </h2>

      <div className="mt-4 flex items-center gap-3 sm:gap-5">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous testimonial"
          className={arrowButton}
        >
          <ChevronLeftIcon className="size-4" strokeWidth={2} />
        </button>

        {/* All slides share one grid cell, so the card keeps the height of the tallest. */}
        <div className="grid min-w-0 flex-1" aria-live="polite">
          {items.map((item, index) => {
            const isActive = index === active;
            return (
              <figure
                key={item.id}
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${count}`}
                aria-hidden={!isActive}
                className={`col-start-1 row-start-1 rounded-lg bg-white px-5 py-5 shadow-[0_10px_30px_-14px_rgba(33,23,17,0.35)] ring-1 ring-black/[0.04] transition-opacity duration-300 motion-reduce:transition-none sm:px-9 ${
                  isActive ? "opacity-100" : "invisible opacity-0"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  {/* Decorative stars — not a real rating */}
                  <div aria-hidden="true" className="flex gap-1 text-gold">
                    {Array.from({ length: 5 }, (_, star) => (
                      <StarIcon key={star} className="size-4" />
                    ))}
                  </div>
                  {isSample && (
                    <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-semibold tracking-wide text-neutral-500 uppercase ring-1 ring-black/5">
                      Sample review
                    </span>
                  )}
                </div>

                <blockquote className="mt-2.5 text-sm leading-6 text-espresso">
                  <p>&ldquo;{item.quote}&rdquo;</p>
                </blockquote>

                <figcaption className="mt-3.5 flex items-center gap-3">
                  <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-cream text-neutral-400 ring-1 ring-black/5">
                    {item.avatar ? (
                      <Image
                        src={item.avatar.src}
                        alt={item.avatar.alt}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    ) : (
                      <UserIcon className="size-5" />
                    )}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-espresso">
                      {item.name}
                    </span>
                    <span className="block text-xs text-neutral-500">{item.role}</span>
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next testimonial"
          className={arrowButton}
        >
          <ChevronRightIcon className="size-4" strokeWidth={2} />
        </button>
      </div>

      {/* Pagination dots */}
      <div className="mt-3.5 flex justify-center gap-2">
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`Show testimonial ${index + 1}`}
            aria-current={index === active ? "true" : undefined}
            className="group flex size-5 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-gold"
          >
            <span
              className={`size-2 rounded-full transition-colors duration-200 ${
                index === active ? "bg-gold" : "bg-[#e6d9c4] group-hover:bg-gold-light"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
