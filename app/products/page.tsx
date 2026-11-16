import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductBrowser, ProductBrowserView } from "@/components/products/ProductBrowser";
import Container from "@/components/ui/Container";
import CtaBanner from "@/components/ui/CtaBanner";
import PageHero from "@/components/ui/PageHero";
import { quoteLink } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Premium Wall Panels",
  description:
    "Browse acoustic slat, marble, fluted, stone, PVC marble, exterior and ceiling panels from MQ Modern Decor.",
  alternates: { canonical: "/products" },
};

export default function ProductsPage() {
  return (
    <main id="main-content" className="flex-1">
      <PageHero
        title={
          <>
            Premium <span className="block">Wall Panels</span>
          </>
        }
        subtitle="Transform your space with our luxury wall and ceiling solutions."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Products" }]}
      />

      <Container className="pb-4">
        {/*
          The prerendered HTML shows the full catalog (fallback); once the URL
          is known, ProductBrowser applies any ?category= filter.
        */}
        <Suspense fallback={<ProductBrowserView urlCategory={null} />}>
          <ProductBrowser />
        </Suspense>
      </Container>

      <CtaBanner
        title="Need a Custom Solution?"
        text="Tell us about your space and we'll prepare a quote for your project."
        cta={{ label: quoteLink.label, href: quoteLink.href }}
      />
    </main>
  );
}
