import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { getCategory, type Product } from "@/lib/catalog";
import MaterialPlaceholder from "./MaterialPlaceholder";

type CatalogProductCardProps = {
  product: Product;
  imageSizes?: string;
  headingLevel?: "h2" | "h3";
};

/** Product tile for the catalog grid and "You May Also Like". */
export default function CatalogProductCard({
  product,
  imageSizes = "(min-width: 1280px) 300px, (min-width: 640px) 45vw, 90vw",
  headingLevel: Heading = "h3",
}: CatalogProductCardProps) {
  const cover = product.gallery[0];
  const category = getCategory(product.category);

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group hover-lift flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-[0_8px_26px_-16px_rgba(33,23,17,0.4)] ring-1 ring-black/[0.04] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
    >
      <div className="relative aspect-[4/3.4] overflow-hidden bg-neutral-200">
        <div className="zoom-media absolute inset-0">
          {cover.image ? (
            <Image src={cover.image.src} alt={cover.image.alt} fill sizes={imageSizes} className="object-cover" />
          ) : (
            <MaterialPlaceholder kind={cover.placeholder} />
          )}
        </div>
      </div>
      <div className="flex flex-1 items-center justify-between gap-3 px-4 py-3.5">
        <div className="min-w-0">
          <Heading className="text-[13.5px] leading-snug font-semibold text-espresso">{product.name}</Heading>
          <p className="mt-0.5 text-xs text-neutral-500">
            {product.price ?? category?.name}
          </p>
        </div>
        <span
          aria-hidden="true"
          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gold text-white transition-colors duration-300 group-hover:bg-gold-dark"
        >
          <ArrowRightIcon
            className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
            strokeWidth={2.2}
          />
        </span>
      </div>
    </Link>
  );
}
