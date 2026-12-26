import type { Metadata } from "next";
import CatalogCard from "@/components/catalog/CatalogCard";
import { StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import ArrowButton from "@/components/ui/ArrowButton";
import Container from "@/components/ui/Container";
import { SplitCtaBand } from "@/components/ui/CtaBand";
import { BookOpenIcon, ClipboardIcon, DownloadIcon, WrenchIcon } from "@/components/ui/Icons";
import PageHero from "@/components/ui/PageHero";
import { downloads } from "@/lib/resources";

export const metadata: Metadata = {
  title: "Our Catalog",
  description: "The MQ Modern Decor product catalog, brochures, technical specifications and installation guides.",
  alternates: { canonical: "/catalog" },
};

const iconProps = { className: "size-6 sm:size-7", strokeWidth: 1.5 };

export default function CatalogPage() {
  return (
    <main id="main-content" className="flex-1">
      <PageHero
        image="catalogHero"
        title="Our Catalog"
        subtitle="Explore our complete catalog of premium products and resources."
      />

      <section aria-label="Catalog categories" className="py-12 lg:py-16">
        <Container>
          <StaggerGroup as="ul" amount={0.05} className="grid gap-4 sm:grid-cols-2 lg:gap-6">
            <StaggerItem as="li">
              <CatalogCard title="Products Catalog" image="catalogProducts" icon={<BookOpenIcon {...iconProps} />} resource={downloads.catalog} />
            </StaggerItem>
            <StaggerItem as="li">
              <CatalogCard title="Brochures & Downloads" image="catalogBrochures" icon={<DownloadIcon {...iconProps} />} resource={downloads.brochure} />
            </StaggerItem>
            <StaggerItem as="li">
              <CatalogCard title="Technical Specifications" image="catalogSpecifications" icon={<ClipboardIcon {...iconProps} />} resource={downloads.specifications} />
            </StaggerItem>
            <StaggerItem as="li">
              <CatalogCard title="Installation Guides" image="catalogInstallation" icon={<WrenchIcon {...iconProps} />} resource={downloads.installation} />
            </StaggerItem>
          </StaggerGroup>
        </Container>
      </section>

      <SplitCtaBand
        id="catalog-cta-title"
        title="Need Assistance?"
        text="Our team is here to help you find the perfect solutions for your project."
        image="catalogCta"
      >
        <ArrowButton href="/contact">Contact Us</ArrowButton>
      </SplitCtaBand>
    </main>
  );
}
