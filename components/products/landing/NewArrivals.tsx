import Link from "next/link";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import CatalogProductCard from "@/components/products/CatalogProductCard";
import Container from "@/components/ui/Container";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { newArrivals } from "@/lib/catalog";
import OrnamentHeading from "./OrnamentHeading";

/** Selected new products from the latest shipments, on the warm ivory band. */
export default function NewArrivals() {
  if (newArrivals.length === 0) return null;

  return (
    <section aria-labelledby="new-arrivals-title" className="border-t border-gold/40 bg-cream py-16 lg:py-20">
      <Container>
        <FadeIn>
          <OrnamentHeading
            id="new-arrivals-title"
            aside={
              <Link href="/products/all" className="group inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-gold-dark hover:text-espresso">
                View All Products
                <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
              </Link>
            }
          >
            New Arrivals
          </OrnamentHeading>
        </FadeIn>

        {/* Mobile: swipeable row. Desktop: grid. */}
        <StaggerGroup
          as="ul"
          stagger={0.07}
          className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 md:pb-0 xl:grid-cols-4"
        >
          {newArrivals.map((product) => (
            <StaggerItem as="li" key={product.slug} className="w-[62%] shrink-0 snap-start sm:w-[40%] md:w-auto">
              <CatalogProductCard product={product} showQuote imageSizes="(min-width: 1280px) 300px, (min-width: 768px) 24vw, 62vw" />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Container>
    </section>
  );
}
