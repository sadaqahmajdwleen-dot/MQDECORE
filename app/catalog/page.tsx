import type { Metadata } from "next";
import HeroPhoto from "@/components/ui/HeroPhoto";
import interiorLivingRoom from "@/public/images/brand/interior-living-room.jpg";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import CatalogProductCard from "@/components/products/CatalogProductCard";
import ProductCard from "@/components/products/ProductCard";
import ButtonLink from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import CtaBanner from "@/components/ui/CtaBanner";
import { DownloadIcon, FileTextIcon } from "@/components/ui/Icons";
import PageHero from "@/components/ui/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import {
  catalogDownloads,
  getCollectionCover,
  getCollectionProducts,
  productCollections,
} from "@/lib/catalog";
import { quoteLink } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Catalog",
  description:
    "Browse the MQ Modern Decor catalog — wall and acoustic panels, mirrors and frames, artificial plants and flowers, lighting, wall art and professional supplies.",
  alternates: { canonical: "/catalog" },
};

export default function CatalogPage() {
  const collections = productCollections
    .map((collection) => ({
      ...collection,
      items: getCollectionProducts(collection.slug),
      image: getCollectionCover(collection),
    }))
    .filter((collection) => collection.items.length > 0);

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        title={
          <>
            Our <span className="block">Catalog</span>
          </>
        }
        subtitle="Every MQ Modern Decor collection in one place — from wall panels and mirrors to greenery, lighting and professional supplies."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Catalog" }]}
        backdrop={<HeroPhoto src={interiorLivingRoom} position="62% center" />}
      />

      {/* 1 — Product categories */}
      <section aria-labelledby="catalog-categories-title" className="py-16 lg:py-20">
        <Container>
          <FadeIn>
            <SectionHeading
              id="catalog-categories-title"
              eyebrow="Product Categories"
              title="Browse by Collection"
              link={{ label: "View All Products", href: "/products" }}
            />
          </FadeIn>

          <StaggerGroup
            as="ul"
            stagger={0.08}
            className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4"
          >
            {collections.map((collection, index) => (
              <StaggerItem as="li" key={collection.slug}>
                <ProductCard
                  category={{
                    name: collection.name,
                    href: `/products?category=${collection.slug}#catalog`,
                    image: collection.image ? { src: collection.image.src, alt: "" } : undefined,
                    placeholder: "slat",
                  }}
                  index={index + 1}
                  meta={`${collection.items.length} ${collection.items.length === 1 ? "product" : "products"}`}
                  imageSizes="(min-width: 1024px) 300px, (min-width: 768px) 33vw, 50vw"
                />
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

          <div className="mt-10 space-y-14">
            {collections.map((collection) => (
              <div key={collection.slug}>
                <FadeIn className="flex flex-wrap items-end justify-between gap-3 border-b border-neutral-200 pb-3">
                  <h3 className="font-display text-xl font-semibold text-espresso">{collection.name}</h3>
                  <ButtonLink href={`/products?category=${collection.slug}#catalog`} variant="outlineDark" size="sm">
                    View all {collection.items.length}
                  </ButtonLink>
                </FadeIn>
                <StaggerGroup as="ul" stagger={0.08} className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                  {collection.items.slice(0, 4).map((product) => (
                    <StaggerItem as="li" key={product.slug}>
                      <CatalogProductCard product={product} />
                    </StaggerItem>
                  ))}
                </StaggerGroup>
              </div>
            ))}
          </div>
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
                  className="flex flex-wrap items-center gap-4 rounded-lg bg-white p-5 shadow-[0_8px_26px_-16px_rgba(33,23,17,0.4)] ring-1 ring-black/[0.04]"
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
            <FadeIn className="mt-8 flex flex-col items-start gap-5 rounded-lg border border-dashed border-gold/50 bg-white/60 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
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
