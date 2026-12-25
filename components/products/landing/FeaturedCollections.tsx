import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import { getCollectionCover, getCollectionProducts, productCollections } from "@/lib/catalog";
import CategoryCard from "./CategoryCard";
import OrnamentHeading from "./OrnamentHeading";

/** Crop focus per collection, so each card frames its product photo well. */
const focus: Record<string, string> = {
  "wall-panels": "center",
  "mirrors-frames": "45% center",
  "plants-flowers": "center 40%",
  lighting: "center 35%",
  "decorative-accessories": "center 30%",
};

/** The decorative collections as portrait cards on a dark showroom band. */
export default function FeaturedCollections() {
  const decorative = productCollections.filter((c) => c.tier === "decorative");

  return (
    <section id="collections" aria-labelledby="collections-title" className="relative scroll-mt-20 bg-umber pt-6 pb-20 lg:pb-24">
      <Container>
        <FadeIn>
          <OrnamentHeading id="collections-title" tone="dark">
            Our Featured Collections
          </OrnamentHeading>
        </FadeIn>

        <StaggerGroup
          as="ul"
          stagger={0.1}
          className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-5"
        >
          {decorative.map((collection) => (
            <StaggerItem as="li" key={collection.slug} className="w-[64%] shrink-0 snap-start sm:w-[40%] md:w-auto">
              <CategoryCard
                collection={collection}
                photo={getCollectionCover(collection)}
                count={getCollectionProducts(collection.slug).length}
                sizes="(min-width: 1024px) 250px, (min-width: 768px) 32vw, 64vw"
                focus={focus[collection.slug]}
              />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Container>
    </section>
  );
}
