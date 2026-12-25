import Image from "next/image";
import Link from "next/link";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import { ArrowRightIcon } from "@/components/ui/Icons";
import {
  getCollection,
  getCollectionCover,
  getCollectionProducts,
  getProduct,
  getProductPhoto,
  type CollectionSlug,
} from "@/lib/catalog";
import CategoryCard from "./CategoryCard";
import SectionIntro from "./SectionIntro";

/** Photos for the wide plants band (white-background studio shots read best side by side). */
const plantTrio = [
  "mq-yx4-artificial-olive-tree-2-1m",
  "mq3-jwt3844-cherry-blossom-tree",
  "mq-yx5-artificial-fiddle-leaf-fig-22-leaves",
];

function card(slug: CollectionSlug) {
  const collection = getCollection(slug)!;
  return { collection, photo: getCollectionCover(collection), count: getCollectionProducts(slug).length };
}

export default function FeaturedCollections() {
  const panels = card("wall-panels");
  const mirrors = card("mirrors-frames");
  const lighting = card("lighting");
  const plants = card("plants-flowers");
  const accents = card("decor-accents");
  const trio = plantTrio
    .map((slug) => getProduct(slug))
    .filter((p) => p !== undefined)
    .map((p) => ({ product: p, photo: getProductPhoto(p) }));

  return (
    <section id="collections" aria-labelledby="collections-title" className="scroll-mt-20 bg-linen py-20 lg:py-28">
      <Container>
        <FadeIn>
          <SectionIntro
            id="collections-title"
            eyebrow="Featured Collections"
            title="Curated for Every Space"
            description="Four signature collections — surfaces, reflections, greenery and light — selected to work beautifully together."
          />
        </FadeIn>

        <StaggerGroup className="mt-12 grid gap-4 sm:gap-5 lg:grid-cols-12" stagger={0.12}>
          <StaggerItem className="lg:col-span-7 lg:row-span-2">
            <CategoryCard {...panels} index={1} className="h-[420px] sm:h-[520px] lg:h-full lg:min-h-[600px]" sizes="(min-width: 1024px) 760px, 100vw" />
          </StaggerItem>
          <StaggerItem className="lg:col-span-5">
            <CategoryCard {...mirrors} index={2} className="h-[360px] lg:h-[290px]" sizes="(min-width: 1024px) 540px, 100vw" />
          </StaggerItem>
          <StaggerItem className="lg:col-span-5">
            <CategoryCard {...lighting} index={4} className="h-[360px] lg:h-[290px]" sizes="(min-width: 1024px) 540px, 100vw" />
          </StaggerItem>

          {/* Wide plants band: copy on the left, a trio of studio photos on the right */}
          <StaggerItem className="lg:col-span-12">
            <Link
              href={`/products?category=${plants.collection.slug}#catalog`}
              className="group grid overflow-hidden rounded-md bg-white ring-1 ring-[#e7dfd0] transition-shadow duration-500 hover:shadow-[0_28px_60px_-34px_rgba(21,19,17,0.5)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-antique md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)]"
            >
              <span className="flex flex-col justify-center border-b border-[#efe8da] p-7 sm:p-10 md:border-r md:border-b-0">
                <span aria-hidden="true" className="text-[11px] font-semibold tracking-[0.24em] text-antique-deep">
                  03 — {plants.count} pieces
                </span>
                <span className="mt-2 font-display text-[1.6rem] leading-tight font-semibold text-onyx sm:text-[2rem]">
                  {plants.collection.name}
                </span>
                <span className="mt-3 max-w-[360px] text-[14px] leading-6 text-neutral-600">
                  {plants.collection.description}
                </span>
                <span className="mt-5 inline-flex items-center gap-2 text-[12.5px] font-semibold tracking-wide text-antique-deep">
                  Explore Collection
                  <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
                </span>
              </span>
              <span className="grid grid-cols-3">
                {trio.map(({ product, photo }, i) => (
                  <span
                    key={product.slug}
                    className={`relative block h-[220px] overflow-hidden sm:h-[300px] ${i > 0 ? "border-l border-[#f1ebdf]" : ""}`}
                  >
                    {photo && (
                      <Image
                        src={photo.src}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 260px, 33vw"
                        className="zoom-media object-contain p-4 sm:p-6"
                      />
                    )}
                  </span>
                ))}
              </span>
            </Link>
          </StaggerItem>
        </StaggerGroup>

        {/* Fifth decorative collection, presented as a slim strip */}
        <FadeIn className="mt-5">
          <Link
            href={`/products?category=${accents.collection.slug}#catalog`}
            className="group flex items-center gap-5 rounded-md bg-onyx p-4 pr-6 text-white transition-colors duration-300 hover:bg-[#1d1a17] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-antique sm:gap-7"
          >
            <span className="relative block size-20 shrink-0 overflow-hidden rounded-[3px] ring-1 ring-champagne/30 sm:size-24">
              {accents.photo && <Image src={accents.photo.src} alt="" fill sizes="96px" className="object-cover" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-semibold tracking-[0.24em] text-champagne uppercase">Also in the collection</span>
              <span className="mt-1 block font-display text-xl font-semibold sm:text-2xl">{accents.collection.name}</span>
              <span className="mt-1 hidden text-[13px] text-white/65 sm:block">{accents.collection.description}</span>
            </span>
            <span className="hidden text-[12.5px] font-semibold text-champagne sm:block">{accents.count} pieces</span>
            <ArrowRightIcon className="size-5 shrink-0 text-champagne transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.8} />
          </Link>
        </FadeIn>
      </Container>
    </section>
  );
}
