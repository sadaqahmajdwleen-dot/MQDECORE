import Image from "next/image";
import Link from "next/link";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { catalogCategories, getProductPhoto, productCollections, products } from "@/lib/catalog";

/**
 * Secondary band for trade products (tools, adhesives, ladders, display stands).
 * Deliberately compact and quieter than the decorative collections above it.
 */
export default function ProfessionalSupplies() {
  const professional = productCollections.filter((c) => c.tier === "professional");
  const tiles = catalogCategories
    .filter((category) => professional.some((c) => c.slug === category.collection))
    .map((category) => {
      const items = products.filter((p) => p.category === category.slug);
      const sample = items.find((p) => getProductPhoto(p));
      return { category, count: items.length, photo: sample ? getProductPhoto(sample) : undefined };
    })
    .filter((tile) => tile.count > 0);
  const total = tiles.reduce((sum, tile) => sum + tile.count, 0);

  return (
    <section aria-labelledby="professional-title" className="border-t border-[#e2d9c8] bg-[#ece6da] py-16 lg:py-20">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:gap-14">
          <FadeIn>
            <p className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.26em] text-antique-deep uppercase">
              <span aria-hidden="true" className="h-px w-8 bg-antique" />
              For Installers &amp; Trade
            </p>
            <h2 id="professional-title" className="mt-4 font-display text-[1.75rem] leading-tight font-semibold text-onyx sm:text-[2.1rem]">
              Professional &amp; Installation Supplies
            </h2>
            <p className="mt-4 max-w-[420px] text-[14.5px] leading-7 text-neutral-600">
              Everything to install and present your décor — {total} tools, adhesives, packing supplies,
              ladders and display stands.
            </p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
              {professional.map((collection) => (
                <Link
                  key={collection.slug}
                  href={`/products?category=${collection.slug}#catalog`}
                  className="group inline-flex items-center gap-1.5 text-[13px] font-semibold text-onyx hover:text-antique-deep"
                >
                  <span className="link-draw">{collection.name}</span>
                  <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
                </Link>
              ))}
            </div>
          </FadeIn>

          <StaggerGroup as="ul" stagger={0.06} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {tiles.map(({ category, count, photo }) => (
              <StaggerItem as="li" key={category.slug}>
                <Link
                  href={`/products?category=${category.slug}#catalog`}
                  className="group flex items-center gap-4 rounded-md bg-white/80 p-3 ring-1 ring-[#ddd3c2] transition-colors duration-300 hover:bg-white hover:ring-antique/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-antique"
                >
                  <span className="relative size-16 shrink-0 overflow-hidden rounded-[3px] bg-white ring-1 ring-[#efe8da]">
                    {photo && <Image src={photo.src} alt="" fill sizes="64px" className="object-contain p-1.5" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13.5px] font-semibold text-onyx group-hover:text-antique-deep">{category.name}</span>
                    <span className="mt-0.5 block text-[12px] text-neutral-500">{count} {count === 1 ? "product" : "products"}</span>
                  </span>
                  <ArrowRightIcon className="size-4 shrink-0 text-neutral-400 transition-[transform,color] group-hover:translate-x-0.5 group-hover:text-antique-deep" strokeWidth={2} />
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </Container>
    </section>
  );
}
