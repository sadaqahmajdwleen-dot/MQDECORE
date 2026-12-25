import Image from "next/image";
import Link from "next/link";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import { ArrowRightIcon } from "@/components/ui/Icons";
import MarbleBackdrop from "@/components/ui/MarbleBackdrop";
import { catalogCategories, getProduct, getProductPhoto, productCollections, products } from "@/lib/catalog";

/** Original supplier photos shown on the band. */
const showcase = [
  "mq-ipg46-cordless-drill",
  "mq-ipg5-self-locking-tape-measure",
  "mq-ipg45-4-piece-cordless-power-tool-kit",
  "mq-ipg26-aluminum-level",
];

/**
 * Secondary band for trade products (tools, adhesives, ladders, display stands).
 * Compact and quieter than the decorative collections.
 */
export default function ProfessionalSupplies() {
  const professional = productCollections.filter((c) => c.tier === "professional");
  const categories = catalogCategories
    .filter((category) => professional.some((c) => c.slug === category.collection))
    .map((category) => ({ category, count: products.filter((p) => p.category === category.slug).length }))
    .filter((item) => item.count > 0);
  const total = categories.reduce((sum, item) => sum + item.count, 0);
  const photos = showcase
    .map((slug) => getProduct(slug))
    .filter((p) => p !== undefined)
    .map((p) => ({ product: p, photo: getProductPhoto(p) }));

  return (
    <section aria-labelledby="professional-title" className="relative isolate overflow-hidden border-y border-gold/40 bg-espresso py-16 text-white lg:py-20">
      <MarbleBackdrop id="professional-marble" seed={13} className="-z-10 opacity-70" />
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14">
          <FadeIn>
            <p className="text-[11px] font-semibold tracking-[0.26em] text-gold uppercase">Professional &amp; Installation</p>
            <h2 id="professional-title" className="mt-3 font-display text-[1.9rem] leading-tight font-medium text-gold-light sm:text-[2.3rem]">
              Tools &amp; Installation Supplies
            </h2>
            <p className="mt-3 max-w-[420px] text-[14.5px] leading-7 text-white/75">
              Professional tools and installation materials for your projects — {total} products, including
              ladders, carts and display stands.
            </p>
            <Link
              href="/products?category=tools-supplies#catalog"
              className="group mt-6 inline-flex h-11 items-center gap-2 rounded-md bg-gold px-6 text-[13px] font-semibold text-on-gold transition-colors hover:bg-gold-light focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold-light"
            >
              Explore Tools
              <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
            </Link>
            <ul className="mt-7 flex flex-wrap gap-2">
              {categories.map(({ category, count }) => (
                <li key={category.slug}>
                  <Link
                    href={`/products?category=${category.slug}#catalog`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 px-3 text-[12px] text-white/80 transition-colors hover:border-gold hover:text-gold-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    {category.name}
                    <span className="text-white/45 tabular-nums">{count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </FadeIn>

          <StaggerGroup as="ul" stagger={0.08} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {photos.map(({ product, photo }) => (
              <StaggerItem as="li" key={product.slug}>
                <Link
                  href={`/products/${product.slug}`}
                  className="group block overflow-hidden rounded-lg bg-white ring-1 ring-gold/40 transition-[box-shadow] duration-300 hover:ring-gold-light focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold"
                >
                  <span className="relative block aspect-square">
                    {photo && <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 170px, 45vw" className="zoom-media object-contain p-2" />}
                  </span>
                  <span className="block border-t border-[#efe8da] px-2.5 py-2">
                    <span className="block text-[10.5px] font-medium text-gold-dark tabular-nums">{product.code}</span>
                    <span className="block truncate text-[12px] font-semibold text-espresso">{product.name}</span>
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </Container>
    </section>
  );
}
