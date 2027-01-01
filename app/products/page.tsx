import type { Metadata } from "next";
import { Suspense } from "react";
import { FadeIn } from "@/components/motion/Reveal";
import { ProductCatalog, ProductCatalogView } from "@/components/products/catalog/ProductCatalog";
import PromoBanner from "@/components/products/PromoBanner";
import ArrowButton from "@/components/ui/ArrowButton";
import Container from "@/components/ui/Container";
import SplitHero from "@/components/ui/SplitHero";

export const metadata: Metadata = {
  title: "Our Products",
  description:
    "Discover the MQ Modern Decor collection: wall panels, mirrors and frames, artificial plants and flowers, lighting, and installation supplies.",
  alternates: { canonical: "/products" },
};

export default function ProductsPage() {
  return (
    <main id="main-content" className="flex-1">
      <SplitHero image="productsHero" title="Our" highlight="Products" subtitle="Premium decorative panels for modern spaces">
        <ArrowButton href="#collection" variant="outline" size="lg" className="rounded-2xl!">
          Explore Our Collection
        </ArrowButton>
      </SplitHero>
      <section id="collection" aria-label="Product browser" className="pt-8 pb-10 lg:pt-10">
        <Container>
          {/* The prerendered HTML lists the first products; ProductCatalog then applies any ?category= filter. */}
          <Suspense fallback={<ProductCatalogView basePath="/products" urlFilter={null} />}>
            <ProductCatalog basePath="/products" />
          </Suspense>
          <FadeIn className="mt-10">
            <PromoBanner />
          </FadeIn>
        </Container>
      </section>
    </main>
  );
}
