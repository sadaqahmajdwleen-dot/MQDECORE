import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import ProductCard from "@/components/products/ProductCard";
import { productCategories, productCollectionsContent } from "@/lib/site-data";

export default function ProductCollections() {
  const { eyebrow, title, viewAll } = productCollectionsContent;

  return (
    <section
      aria-labelledby="collections-title"
      className="pt-10 pb-12 lg:pt-10 lg:pb-14"
    >
      <Container>
        <SectionHeading
          id="collections-title"
          eyebrow={eyebrow}
          title={title}
          link={viewAll}
        />

        <ul className="mt-5 grid grid-cols-2 gap-x-3.5 gap-y-5 md:grid-cols-3 md:gap-x-4 xl:grid-cols-6 xl:gap-x-3.5">
          {productCategories.map((category) => (
            <li key={category.slug}>
              <ProductCard category={category} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
