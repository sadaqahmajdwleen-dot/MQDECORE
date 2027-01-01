import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductCatalog, ProductCatalogView } from "@/components/products/catalog/ProductCatalog";
import Container from "@/components/ui/Container";
import SplitHero from "@/components/ui/SplitHero";

export const metadata: Metadata = {
  title: "All Products",
  description: "Search every MQ Modern Decor product by name or item code, filter by collection and request a quote.",
  alternates: { canonical: "/products/all" },
};

export default function AllProductsPage() {
  return (
    <main id="main-content" className="flex-1">
      <SplitHero
        size="compact"
        edge="angled"
        image="productsHero"
        title="All"
        highlight="Products"
        subtitle="Discover our premium collection"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Products", href: "/products" }, { label: "All Products" }]}
      />
      <section aria-label="Product browser" className="pt-8 pb-14 lg:pt-10">
        <Container>
          {/* The prerendered HTML lists the first products; ProductCatalog then applies any ?category= filter. */}
          <Suspense fallback={<ProductCatalogView basePath="/products/all" urlFilter={null} />}>
            <ProductCatalog basePath="/products/all" />
          </Suspense>
        </Container>
      </section>
    </main>
  );
}
