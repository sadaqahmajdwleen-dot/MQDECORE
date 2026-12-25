import type { Metadata } from "next";
import { Suspense } from "react";
import { FadeIn } from "@/components/motion/Reveal";
import { ProductCatalog, ProductCatalogView } from "@/components/products/catalog/ProductCatalog";
import FeaturedCollections from "@/components/products/landing/FeaturedCollections";
import NewArrivals from "@/components/products/landing/NewArrivals";
import ProductsHero from "@/components/products/landing/ProductsHero";
import ProfessionalSupplies from "@/components/products/landing/ProfessionalSupplies";
import RequestQuoteCTA from "@/components/products/landing/RequestQuoteCTA";
import SectionIntro from "@/components/products/landing/SectionIntro";
import Container from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Products — Decorative Collections",
  description:
    "Explore the MQ Modern Decor collection: acoustic wall panels, LED and decorative mirrors, artificial plants and flowers, crystal lighting, wall art, and professional installation supplies.",
  alternates: { canonical: "/products" },
};

export default function ProductsPage() {
  return (
    <main id="main-content" className="flex-1 bg-cream">
      <ProductsHero />
      <FeaturedCollections />
      <NewArrivals />

      <section id="catalog" aria-labelledby="catalog-title" className="scroll-mt-20 border-t border-[#e2d9c8] bg-[#fbf9f5] py-20 lg:py-24">
        <Container>
          <FadeIn>
            <SectionIntro
              id="catalog-title"
              eyebrow="The Complete Catalog"
              title="Browse Every Piece"
              description="Search by product name or item code, filter by collection, and request a quote for anything that suits your project."
            />
          </FadeIn>
          <div className="mt-10">
            {/*
              The prerendered HTML shows the full catalog (fallback); once the URL
              is known, ProductCatalog applies any ?category= filter.
            */}
            <Suspense fallback={<ProductCatalogView urlFilter={null} />}>
              <ProductCatalog />
            </Suspense>
          </div>
        </Container>
      </section>

      <ProfessionalSupplies />
      <RequestQuoteCTA />
    </main>
  );
}
