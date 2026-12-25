import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import CatalogProductCard from "@/components/products/CatalogProductCard";
import Container from "@/components/ui/Container";
import { newArrivals } from "@/lib/catalog";
import MarbleBackdrop from "./MarbleBackdrop";
import SectionIntro from "./SectionIntro";

/** Newly added pieces from the latest shipments, on a dark showroom band. */
export default function NewArrivals() {
  if (newArrivals.length === 0) return null;

  return (
    <section aria-labelledby="new-arrivals-title" className="relative isolate overflow-hidden bg-onyx py-20 lg:py-28">
      <MarbleBackdrop id="new-arrivals-marble" seed={19} className="-z-10 opacity-70" />
      <Container>
        <FadeIn>
          <SectionIntro
            id="new-arrivals-title"
            tone="dark"
            eyebrow="New Arrivals"
            title="Newly Added to the Collection"
            description="A first look at pieces from our latest shipments — olive trees, gold-framed mirrors, crystal lighting and more."
          />
        </FadeIn>

        {/* Mobile: swipeable row. Desktop: four-column grid. */}
        <StaggerGroup
          as="ul"
          stagger={0.08}
          className="-mx-5 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 md:pb-0 xl:grid-cols-4"
        >
          {newArrivals.map((product) => (
            <StaggerItem as="li" key={product.slug} className="w-[68%] shrink-0 snap-start sm:w-[42%] md:w-auto">
              <CatalogProductCard product={product} showQuote imageSizes="(min-width: 1280px) 300px, (min-width: 768px) 30vw, 68vw" />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Container>
    </section>
  );
}
