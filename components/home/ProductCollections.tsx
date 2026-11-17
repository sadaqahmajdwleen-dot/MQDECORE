import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import ProductCard from "@/components/products/ProductCard";
import { productCategories, productCollectionsContent } from "@/lib/site-data";

export default function ProductCollections() {
  const { eyebrow, title, description, viewAll } = productCollectionsContent;

  return (
    <section aria-labelledby="collections-title" className="pt-16 pb-20 sm:pt-20 lg:pt-24 lg:pb-28">
      <Container>
        <FadeIn>
          <SectionHeading
            id="collections-title"
            eyebrow={eyebrow}
            title={title}
            description={description}
            link={viewAll}
          />
        </FadeIn>

        {/* 2 → 3 → 6 columns; portrait tiles stay large enough to read the material on phones. */}
        <StaggerGroup
          as="ul"
          stagger={0.07}
          className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:mt-12 xl:grid-cols-6"
        >
          {productCategories.map((category, index) => (
            <StaggerItem as="li" key={category.slug}>
              <ProductCard category={category} index={index + 1} />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Container>
    </section>
  );
}
