import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import AddToCartButton from "@/components/shop/AddToCartButton";
import FavoriteButton from "@/components/shop/FavoriteButton";
import ArrowButton from "@/components/ui/ArrowButton";
import ButtonLink from "@/components/ui/Button";
import CollectionCard from "@/components/ui/CollectionCard";
import Container from "@/components/ui/Container";
import { SplitCtaBand } from "@/components/ui/CtaBand";
import { ArrowRightIcon } from "@/components/ui/Icons";
import ImageSlot from "@/components/ui/ImageSlot";
import PageHero from "@/components/ui/PageHero";
import SectionTitle from "@/components/ui/SectionTitle";
import { getProduct } from "@/lib/catalog";
import { featuredCollections, newArrivalCards } from "@/lib/collections";
import { resolveFinish } from "@/lib/shop/pricing";
import { quoteLink } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Our Collection",
  description:
    "Discover the MQ Modern Decor collection: wall panels, mirrors and frames, artificial plants and flowers, lighting, and installation supplies.",
  alternates: { canonical: "/products" },
};

export default function ProductsPage() {
  const arrivals = newArrivalCards.flatMap(({ slug, image }) => {
    const product = getProduct(slug);
    return product ? [{ product, image }] : [];
  });

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        image="collectionHero"
        title="Discover Our Collection"
        subtitle="Discover thoughtfully selected decorative products and elegant solutions designed to transform every space."
      >
        <ArrowButton href="#collections">Explore Collection</ArrowButton>
        <ButtonLink href={quoteLink.href} variant="outline">
          {quoteLink.label}
        </ButtonLink>
      </PageHero>

      <section id="collections" aria-labelledby="collections-title" className="border-t border-gold/30 bg-espresso py-14 lg:py-16">
        <Container>
          <FadeIn>
            <SectionTitle id="collections-title" tone="dark">
              Our Featured Collections
            </SectionTitle>
          </FadeIn>
          <StaggerGroup as="ul" className="mt-9 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {featuredCollections.map((collection) => (
              <StaggerItem as="li" key={collection.title}>
                <CollectionCard {...collection} tone="dark" />
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      <section aria-labelledby="arrivals-title" className="py-14 lg:py-20">
        <Container>
          <FadeIn>
            <SectionTitle
              id="arrivals-title"
              aside={
                <Link
                  href="/products/all"
                  className="group inline-flex items-center gap-2 rounded-sm text-[15px] font-bold text-ink transition-colors hover:text-gold-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
                >
                  View All Products
                  <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
                </Link>
              }
            >
              New Arrivals
            </SectionTitle>
          </FadeIn>
          <StaggerGroup as="ul" className="mt-9 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {arrivals.map(({ product, image }) => (
              <StaggerItem
                as="li"
                key={product.slug}
                className="group relative flex flex-col overflow-hidden rounded-[10px] bg-[#fdfbf7] p-2.5 shadow-[0_16px_34px_-24px_rgba(33,25,20,0.5)] ring-1 ring-gold/25 sm:p-3"
              >
                <ImageSlot name={image} sizes="(min-width: 1024px) 300px, 50vw" className="rounded-[6px]" />
                <FavoriteButton
                  slug={product.slug}
                  name={product.code ? `${product.name} (${product.code})` : product.name}
                  className="absolute top-4 right-4"
                />
                <div className="flex flex-1 flex-col px-1 pt-4 pb-1 text-center">
                  <h3 className="font-display text-[1.15rem] leading-snug font-semibold text-balance text-ink sm:text-[1.25rem]">
                    <Link
                      href={`/products/${product.slug}`}
                      className="rounded-sm transition-colors hover:text-gold-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                    >
                      {product.name}
                    </Link>
                  </h3>
                  <p className="mt-1.5 text-sm text-ink-soft tabular-nums">{product.price ?? "Price on request"}</p>
                  <div className="mt-auto grid gap-2 pt-4">
                    <AddToCartButton
                      slug={product.slug}
                      name={product.name}
                      code={product.code}
                      finish={resolveFinish(product)}
                      className="min-h-11 rounded-[6px] px-2 text-sm sm:text-[15px]"
                    />
                    <Link
                      href={`/contact?product=${product.slug}#contact-form`}
                      aria-label={`Request a Quote: ${product.name}`}
                      className="flex min-h-11 items-center justify-center rounded-[6px] bg-bronze px-2 text-sm font-bold text-white transition-colors duration-300 hover:bg-espresso hover:text-gold-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:text-[15px]"
                    >
                      Request a Quote
                    </Link>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      <SplitCtaBand
        id="tools-title"
        title="Tools & Installation Supplies"
        text="Professional tools and materials for perfect installation."
        image="toolsSupplies"
      >
        <ArrowButton href="/products/all?category=tools-supplies">Learn More</ArrowButton>
      </SplitCtaBand>
    </main>
  );
}
