import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductCatalog, ProductCatalogView } from "@/components/products/catalog/ProductCatalog";
import Container from "@/components/ui/Container";
import PageHero from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "All Products",
  description: "Search every MQ Modern Decor product by name or item code, filter by collection and request a quote.",
  alternates: { canonical: "/products/all" },
};

export default function AllProductsPage() {
  return (
    <main id="main-content" className="flex-1">
      <PageHero
        size="compact"
        image="allProductsHero"
        title="All Products"
        subtitle="Search by name or item code, or filter by collection."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Products", href: "/products" }, { label: "All Products" }]}
      />
      <section aria-label="Product browser" className="py-12 lg:py-16">
        <Container>
          {/* The prerendered HTML lists every product; ProductCatalog then applies any ?category= filter. */}
          <Suspense fallback={<ProductCatalogView urlFilter={null} />}>
            <ProductCatalog />
          </Suspense>
        </Container>
      </section>
    </main>
  );
}
