import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import type { ProductCategory } from "@/lib/site-data";
import MaterialPlaceholder from "./MaterialPlaceholder";

type ProductCardProps = {
  category: Pick<ProductCategory, "name" | "href" | "image" | "placeholder">;
  /** Optional catalogue number shown in the top-left corner, e.g. 1 → "01". */
  index?: number;
  /** Optional secondary line under the title, e.g. "2 collections". */
  meta?: string;
  /** Responsive `sizes` hint for next/image once real photos are added. */
  imageSizes?: string;
  headingLevel?: "h2" | "h3";
};

/**
 * Product category tile: a portrait material image with the title set on a soft
 * espresso gradient, like a printed materials catalogue. Used on the Homepage
 * and the Catalog page.
 */
export default function ProductCard({
  category,
  index,
  meta,
  imageSizes = "(min-width: 1280px) 210px, (min-width: 768px) 33vw, 50vw",
  headingLevel: Heading = "h3",
}: ProductCardProps) {
  const { name, href, image, placeholder } = category;

  return (
    <Link
      href={href}
      className="group block rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
    >
      <div className="relative isolate aspect-[4/5] overflow-hidden rounded-[10px] bg-neutral-200 shadow-[0_10px_24px_-16px_rgba(33,23,17,0.55)] ring-1 ring-black/[0.06] transition-shadow duration-500 group-hover:shadow-[0_22px_40px_-22px_rgba(33,23,17,0.7)]">
        {/* Media — gentle zoom on hover */}
        <div className="zoom-media absolute inset-0 -z-10">
          {image ? (
            <Image src={image.src} alt={image.alt} fill sizes={imageSizes} className="object-cover" />
          ) : (
            <MaterialPlaceholder kind={placeholder} />
          )}
        </div>

        {/* Contrast gradient: keeps white type legible on light marble and dark wood alike */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-linear-to-t from-espresso/90 via-espresso/30 via-45% to-transparent to-70% transition-opacity duration-500 group-hover:opacity-95"
        />

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3.5 sm:p-4">
          <div className="min-w-0">
            {index !== undefined && (
              <span aria-hidden="true" className="mb-1 block text-[10.5px] font-semibold tracking-[0.18em] text-gold-light">
                {String(index).padStart(2, "0")}
              </span>
            )}
            <Heading className="font-display text-[15px] leading-snug font-semibold text-white sm:text-base">
              {name}
            </Heading>
            {meta && <p className="mt-0.5 text-[11.5px] text-white/70">{meta}</p>}
            <span
              aria-hidden="true"
              className="mt-2 block h-px w-6 bg-gold transition-[width] duration-500 ease-out group-hover:w-12 motion-reduce:transition-none"
            />
          </div>
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/40 text-white transition-[background-color,border-color] duration-300 group-hover:border-gold group-hover:bg-gold"
          >
            <ArrowRightIcon
              className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
              strokeWidth={2}
            />
          </span>
        </div>
      </div>
    </Link>
  );
}
