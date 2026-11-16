import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import CatalogProductCard from "@/components/products/CatalogProductCard";
import MaterialPlaceholder from "@/components/products/MaterialPlaceholder";
import ButtonLink from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import CtaBanner from "@/components/ui/CtaBanner";
import { ArrowRightIcon, DownloadIcon, FileTextIcon } from "@/components/ui/Icons";
import PageHero from "@/components/ui/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import { catalogCategories, catalogDownloads, products } from "@/lib/catalog";
import { quoteLink } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Catalog",
  description:
    "Browse the MQ Modern Decor catalog of wall and ceiling panel collections — acoustic slat, marble, fluted, stone, PVC marble, exterior and ceiling panels.",
  alternates: { canonical: "/catalog" },
};

export default function CatalogPage() {
  const categories = catalogCategories
    .map((category) => ({
      ...category,
      count: products.filter((p) => p.category === category.slug).length,
    }))
    .filter((category) => category.count > 0);

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        title={
          <>
            Our <span className="block">Catalog</span>
          </>
        }
        subtitle="Every MQ Modern Decor wall and ceiling collection in one place — explore materials, finishes and the spaces they suit."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Catalog" }]}
      />

      {/* 1 — Product categories */}
      <section aria-labelledby="catalog-categories-title" className="py-16 lg:py-20">
        <Container>
          <FadeIn>
            <SectionHeading
              id="catalog-categories-title"
              eyebrow="Product Categories"
              title="Browse by Material"
              link={{ label: "View All Products", href: "/products" }}
            />
          </FadeIn>

          <StaggerGroup
            as="ul"
            stagger={0.08}
            className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4"
          >
            {categories.map((category) => (
              <StaggerItem as="li" key={category.slug}>
                <Link
                  href={`/products?category=${category.slug}`}
                  className="group hover-lift flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-[0_8px_26px_-16px_rgba(33,23,17,0.4)] ring-1 ring-black/[0.04] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-neutral-200">
                    <div className="zoom-media absolute inset-0">
                      <MaterialPlaceholder kind={category.placeholder} />
                    </div>
                  </div>
                  <div className="flex flex-1 items-center justify-between gap-3 px-4 py-3.5">
                    <div className="min-w-0">
                      <h3 className="text-[13.5px] leading-snug font-semibold text-espresso">
                        {category.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-neutral-500">
                        {category.count} {category.count === 1 ? "collection" : "collections"}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gold text-white transition-colors duration-300 group-hover:bg-gold-dark"
                    >
                      <ArrowRightIcon
                        className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                        strokeWidth={2.2}
                      />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* 2 — Product collections */}
      <section aria-labelledby="catalog-collections-title" className="bg-white py-16 lg:py-20">
        <Container>
          <FadeIn>
            <SectionHeading
              id="catalog-collections-title"
              eyebrow="Product Collections"
              title="Explore Every Collection"
            />
          </FadeIn>

          <StaggerGroup
            as="ul"
            stagger={0.08}
            className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {products.map((product) => (
              <StaggerItem as="li" key={product.slug}>
                <CatalogProductCard product={product} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* 3 — Downloadable catalogs (only real files get a Download button) */}
      <section aria-labelledby="catalog-downloads-title" className="py-16 lg:py-20">
        <Container>
          <FadeIn>
            <SectionHeading
              id="catalog-downloads-title"
              eyebrow="Downloads"
              title="Catalog Downloads"
              size="md"
            />
          </FadeIn>

          {catalogDownloads.length > 0 ? (
            <StaggerGroup as="ul" stagger={0.08} className="mt-8 grid gap-4 md:grid-cols-2">
              {catalogDownloads.map((file) => (
                <StaggerItem
                  as="li"
                  key={file.href}
                  className="flex flex-wrap items-center gap-4 rounded-xl bg-white p-5 shadow-[0_8px_26px_-16px_rgba(33,23,17,0.4)] ring-1 ring-black/[0.04]"
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gold/10 text-gold">
                    <FileTextIcon className="size-6" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-espresso">{file.title}</h3>
                    {(file.description || file.size) && (
                      <p className="mt-0.5 text-xs text-neutral-500">
                        {[file.description, file.size].filter(Boolean).join(" · ")}
                      </p>
                    )}
                  </div>
                  <a
                    href={file.href}
                    download
                    className="inline-flex h-10 items-center gap-2 rounded-[4px] border border-gold px-4 text-[13px] font-semibold text-gold-dark transition-colors duration-300 hover:bg-gold hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    <DownloadIcon className="size-4" strokeWidth={2} />
                    Download
                  </a>
                </StaggerItem>
              ))}
            </StaggerGroup>
          ) : (
            <FadeIn className="mt-8 flex flex-col items-start gap-5 rounded-xl border border-dashed border-gold/50 bg-white/60 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="flex gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gold/10 text-gold">
                  <FileTextIcon className="size-6" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-espresso">
                    PDF catalogs are being prepared
                  </h3>
                  <p className="mt-1 max-w-[520px] text-[13.5px] leading-6 text-neutral-600">
                    Downloadable catalogs will be published here. In the meantime, our team can share
                    product details and finish options for your project.
                  </p>
                </div>
              </div>
              <ButtonLink href="/contact#contact-form" variant="outlineDark" className="shrink-0">
                Request a Catalog
              </ButtonLink>
            </FadeIn>
          )}
        </Container>
      </section>

      {/* 4 — Contact CTA */}
      <CtaBanner
        title="Planning a Project?"
        text="Tell us about your space and we'll recommend the right collections and prepare a quote."
        cta={{ label: quoteLink.label, href: quoteLink.href }}
      />
    </main>
  );
}
