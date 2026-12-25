import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { getCategory, type Product } from "@/lib/catalog";
import ProductMedia from "./ProductMedia";

type CatalogProductCardProps = {
  product: Product;
  imageSizes?: string;
  headingLevel?: "h2" | "h3";
  /** Shows a “Request a quote” action next to “View details”. */
  showQuote?: boolean;
};

/**
 * Product tile used by the catalog, New Arrivals, related products and the
 * solution pages. The title link stretches over the whole card; the quote link
 * sits above it, so the two actions never nest.
 */
export default function CatalogProductCard({
  product,
  imageSizes = "(min-width: 1280px) 300px, (min-width: 768px) 30vw, 48vw",
  headingLevel: Heading = "h3",
  showQuote = false,
}: CatalogProductCardProps) {
  const cover = product.gallery[0];
  const category = getCategory(product.category);
  const isPhoto = Boolean(cover?.image);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-md bg-white ring-1 ring-[#e7dfd0] transition-[box-shadow,transform] duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_22px_44px_-26px_rgba(21,19,17,0.55)] hover:ring-antique/60 has-[.card-link:focus-visible]:outline-2 has-[.card-link:focus-visible]:outline-offset-4 has-[.card-link:focus-visible]:outline-antique motion-reduce:hover:translate-y-0">
      <div className={`relative aspect-[4/5] overflow-hidden ${isPhoto ? "bg-white" : "bg-neutral-200"}`}>
        <div className="zoom-media absolute inset-0">
          {cover && <ProductMedia view={cover} sizes={imageSizes} alt="" />}
        </div>
        <span aria-hidden="true" className="absolute inset-x-4 bottom-0 h-px bg-linear-to-r from-transparent via-antique/50 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      </div>

      <div className="flex flex-1 flex-col border-t border-[#efe8da] px-3.5 pt-3 pb-3.5 sm:px-4 sm:pt-3.5 sm:pb-4">
        {category && (
          <p className="truncate text-[10px] font-semibold tracking-[0.16em] text-antique-deep uppercase sm:text-[10.5px]">
            {category.name}
          </p>
        )}
        <Heading className="mt-1.5 font-display text-[14px] leading-snug font-semibold text-onyx sm:text-[15px]">
          <Link
            href={`/products/${product.slug}`}
            className="card-link after:absolute after:inset-0 after:z-0 focus-visible:outline-none"
          >
            {product.name}
          </Link>
        </Heading>
        {product.code && (
          <p className="mt-1 text-[11px] tracking-wide text-neutral-500 tabular-nums">
            <span className="sr-only">Item code </span>
            {product.codes && product.codes.length > 1 ? `${product.code} +${product.codes.length - 1}` : product.code}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 pt-3.5">
          <span aria-hidden="true" className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-onyx transition-colors group-hover:text-antique-deep">
            View details
            <ArrowRightIcon className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={2} />
          </span>
          {showQuote && (
            <Link
              href={`/contact?product=${product.slug}#contact-form`}
              aria-label={`Request a quote for ${product.name}`}
              className="relative z-10 rounded-sm text-[12px] font-medium text-neutral-500 underline decoration-antique/50 underline-offset-4 transition-colors hover:text-antique-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-antique"
            >
              Request a quote
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
