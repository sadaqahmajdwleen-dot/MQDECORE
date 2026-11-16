import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import type { ProductCategory } from "@/lib/site-data";
import MaterialPlaceholder from "./MaterialPlaceholder";

type ProductCardProps = {
  category: ProductCategory;
  /** Responsive `sizes` hint for next/image once real photos are added. */
  imageSizes?: string;
};

/**
 * Product category card: image area with a floating white label and gold arrow.
 * Reusable on the Homepage and, later, on the Products page.
 */
export default function ProductCard({
  category,
  imageSizes = "(min-width: 1280px) 210px, (min-width: 768px) 33vw, 50vw",
}: ProductCardProps) {
  const { name, href, image, placeholder } = category;

  return (
    <Link
      href={href}
      className="group block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
    >
      {/* Image area — fixed 6:5 ratio whether placeholder or real photo */}
      <div className="relative aspect-[6/5] overflow-hidden rounded-lg bg-neutral-200 shadow-[0_6px_18px_-8px_rgba(33,23,17,0.35)]">
        <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
          {image ? (
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes={imageSizes}
              className="object-cover"
            />
          ) : (
            <MaterialPlaceholder kind={placeholder} />
          )}
        </div>
      </div>

      {/* Floating label overlapping the bottom of the image */}
      <div className="relative mx-1.5 -mt-5 flex min-h-12 items-center justify-between gap-2 rounded-md bg-white px-3 py-2.5 shadow-[0_8px_20px_-10px_rgba(33,23,17,0.35)] ring-1 ring-black/[0.03] transition-shadow duration-300 group-hover:shadow-[0_12px_28px_-10px_rgba(33,23,17,0.45)]">
        <h3 className="text-xs leading-snug font-semibold text-espresso lg:text-[13px]">
          {name}
        </h3>
        <span
          aria-hidden="true"
          className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-gold text-white transition-colors duration-300 group-hover:bg-gold-dark"
        >
          <ArrowRightIcon
            className="size-3 transition-transform duration-300 group-hover:translate-x-0.5"
            strokeWidth={2.4}
          />
        </span>
      </div>
    </Link>
  );
}
