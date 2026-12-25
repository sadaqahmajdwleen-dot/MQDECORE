import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import type { ProductCollection, ProductImage } from "@/lib/catalog";

type CategoryCardProps = {
  collection: ProductCollection;
  photo?: ProductImage;
  count: number;
  sizes: string;
  /** CSS object-position for the photo crop. */
  focus?: string;
};

/** Portrait collection card: original product photo, onyx gradient, gold border and arrow. */
export default function CategoryCard({ collection, photo, count, sizes, focus = "center" }: CategoryCardProps) {
  return (
    <Link
      href={`/products?category=${collection.slug}#catalog`}
      className="group relative isolate flex aspect-[3/4] overflow-hidden rounded-lg border border-gold/45 bg-espresso shadow-[0_24px_50px_-30px_rgba(0,0,0,0.9)] transition-[border-color,transform,box-shadow] duration-500 hover:-translate-y-1 hover:border-gold-light hover:shadow-[0_30px_60px_-28px_rgba(198,154,80,0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold motion-reduce:hover:translate-y-0"
    >
      {photo && (
        <Image src={photo.src} alt="" fill sizes={sizes} className="zoom-media -z-20 object-cover" style={{ objectPosition: focus }} />
      )}
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-umber via-umber/40 via-45% to-transparent" />

      <span className="mt-auto flex w-full items-end justify-between gap-3 p-4 sm:p-5">
        <span className="min-w-0">
          <span className="block font-display text-[1.15rem] leading-snug font-medium text-white sm:text-[1.25rem]">
            {collection.name}
          </span>
          <span className="mt-1.5 block text-[12px] leading-5 text-white/70">{collection.description}</span>
          <span className="mt-2 block text-[10.5px] font-semibold tracking-[0.2em] text-gold-light uppercase">
            Explore Collection · {count}
          </span>
        </span>
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gold text-on-gold transition-[background-color,transform] duration-300 group-hover:translate-x-0.5 group-hover:bg-gold-light"
        >
          <ArrowRightIcon className="size-4" strokeWidth={2} />
        </span>
      </span>
    </Link>
  );
}
