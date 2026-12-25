import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import type { ProductCollection, ProductImage } from "@/lib/catalog";

type CategoryCardProps = {
  collection: ProductCollection;
  photo?: ProductImage;
  count: number;
  /** Index shown as a small numeral, e.g. 1 → "01". */
  index: number;
  className?: string;
  sizes: string;
};

/** Large editorial collection card: full-bleed product photo, onyx gradient, gold hairline frame. */
export default function CategoryCard({ collection, photo, count, index, className = "", sizes }: CategoryCardProps) {
  return (
    <Link
      href={`/products?category=${collection.slug}#catalog`}
      className={`group relative isolate flex overflow-hidden rounded-md bg-onyx focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-antique ${className}`}
    >
      {photo && (
        <Image src={photo.src} alt="" fill sizes={sizes} className="zoom-media -z-20 object-cover object-[center_35%]" />
      )}
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-onyx-deep/95 via-onyx-deep/35 via-50% to-transparent transition-opacity duration-500 group-hover:opacity-90" />
      {/* Gold hairline frame that brightens on hover */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-[3px] border border-champagne/25 transition-colors duration-500 group-hover:border-champagne/70" />

      <span className="mt-auto flex w-full items-end justify-between gap-4 p-6 sm:p-8">
        <span className="min-w-0">
          <span aria-hidden="true" className="block text-[11px] font-semibold tracking-[0.24em] text-champagne">
            {String(index).padStart(2, "0")} — {count} pieces
          </span>
          <span className="mt-2 block font-display text-[1.6rem] leading-tight font-semibold text-white sm:text-[2rem]">
            {collection.name}
          </span>
          <span className="mt-2 block max-w-[380px] text-[13.5px] leading-6 text-white/75">{collection.description}</span>
          <span className="mt-4 inline-flex items-center gap-2 text-[12.5px] font-semibold tracking-wide text-champagne">
            Explore Collection
            <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
          </span>
        </span>
      </span>
    </Link>
  );
}
