import Link from "next/link";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import CatalogProductCard from "@/components/products/CatalogProductCard";
import Container from "@/components/ui/Container";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { getRelatedProducts, type Product } from "@/lib/catalog";

export default function RelatedProducts({ product, collectionSlug }: { product: Product; collectionSlug?: string }) {
  const related = getRelatedProducts(product);
  if (related.length === 0) return null;

  return (
    <section aria-labelledby="related-title" className="pt-16 lg:pt-20">
      <Container>
        <FadeIn className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.26em] text-antique-deep uppercase">
              <span aria-hidden="true" className="h-px w-8 bg-antique" />
              Related Products
            </p>
            <h2 id="related-title" className="mt-3 font-display text-[1.9rem] leading-tight font-semibold text-onyx">
              You May Also Like
            </h2>
          </div>
          {collectionSlug && (
            <Link
              href={`/products?category=${collectionSlug}#catalog`}
              className="group inline-flex items-center gap-1.5 text-[13px] font-semibold text-antique-deep hover:text-onyx"
            >
              View the collection
              <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
            </Link>
          )}
        </FadeIn>
        <StaggerGroup as="ul" className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {related.map((item) => (
            <StaggerItem as="li" key={item.slug}>
              <CatalogProductCard product={item} />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Container>
    </section>
  );
}
