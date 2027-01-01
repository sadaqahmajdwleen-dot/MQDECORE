"use client";

import { useEffect, useRef, type ComponentType, type SVGProps } from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  GridIcon,
  HardHatIcon,
  LampIcon,
  LayersIcon,
  LeafIcon,
  MirrorIcon,
  VaseIcon,
  WrenchIcon,
} from "@/components/ui/Icons";
import { productCollections, type CollectionSlug } from "@/lib/catalog";
import { ALL } from "./filters";

const icons: Record<CollectionSlug, ComponentType<SVGProps<SVGSVGElement>>> = {
  "wall-panels": LayersIcon,
  "mirrors-frames": MirrorIcon,
  "plants-flowers": LeafIcon,
  lighting: LampIcon,
  "decorative-accessories": VaseIcon,
  "tools-supplies": WrenchIcon,
  "professional-equipment": HardHatIcon,
};

const items = [
  { slug: ALL, name: "All Products", icon: GridIcon },
  ...productCollections.map(({ slug, name }) => ({ slug: slug as string, name, icon: icons[slug] })),
];

const arrowClass =
  "absolute top-1/2 z-10 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#fffdf8] text-ink shadow-[0_6px_18px_-8px_rgba(59,40,27,0.6)] ring-1 ring-[#eadfca] transition-colors hover:text-gold-dark hover:ring-gold focus-visible:outline-2 focus-visible:outline-gold-dark disabled:cursor-not-allowed disabled:text-ink/30 disabled:hover:ring-[#eadfca] sm:flex";

type CategoryBarProps = { collection: string; onChange: (slug: string) => void };

/** Row of category cards. Swipeable on small screens; the arrows move to the previous or next category. */
export default function CategoryBar({ collection, onChange }: CategoryBarProps) {
  const rowRef = useRef<HTMLUListElement>(null);
  const index = items.findIndex((item) => item.slug === collection);

  // Keep the active card in view without scrolling the page itself.
  useEffect(() => {
    const row = rowRef.current;
    const card = row?.children[index] as HTMLElement | undefined;
    if (!row || !card) return;
    row.scrollTo({ left: card.offsetLeft - (row.clientWidth - card.offsetWidth) / 2 });
  }, [index]);

  return (
    <div role="group" aria-label="Product categories" className="relative sm:px-14">
      <button type="button" aria-label="Previous category" disabled={index <= 0} onClick={() => onChange(items[index - 1].slug)} className={`${arrowClass} left-0`}>
        <ChevronLeftIcon className="size-5" strokeWidth={2} />
      </button>
      <ul
        ref={rowRef}
        className="relative -mx-5 flex snap-x gap-3 overflow-x-auto scroll-smooth px-5 py-2 [scrollbar-width:none] motion-reduce:scroll-auto sm:mx-0 sm:px-1 xl:gap-4 [&::-webkit-scrollbar]:hidden"
      >
        {items.map(({ slug, name, icon: Icon }) => {
          const active = slug === collection;
          return (
            <li key={slug} className="w-[132px] shrink-0 snap-center xl:w-auto xl:min-w-0 xl:flex-1">
              <button
                type="button"
                aria-pressed={active}
                onClick={() => onChange(slug)}
                className={`flex h-[124px] w-full flex-col items-center justify-start gap-2.5 rounded-xl border px-2 pt-5 text-center transition-[background-color,border-color,box-shadow,translate] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark ${
                  active
                    ? "border-gold bg-gold text-on-gold shadow-[0_14px_26px_-16px_rgba(122,92,42,0.9)]"
                    : "border-[#eadfca] bg-[#fffdf8] text-ink shadow-[0_8px_20px_-16px_rgba(59,40,27,0.55)] hover:-translate-y-1 hover:border-gold motion-reduce:hover:translate-y-0"
                }`}
              >
                <Icon className={`size-9 shrink-0 ${active ? "" : "text-gold-dark"}`} strokeWidth={1.3} />
                <span className="text-[14px] leading-[1.2] font-bold text-balance">{name}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        aria-label="Next category"
        disabled={index === items.length - 1}
        onClick={() => onChange(items[index + 1].slug)}
        className={`${arrowClass} right-0`}
      >
        <ChevronRightIcon className="size-5" strokeWidth={2} />
      </button>
    </div>
  );
}
