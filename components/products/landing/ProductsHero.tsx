import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Container from "@/components/ui/Container";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { getProduct, getProductPhoto, productCollections, products } from "@/lib/catalog";
import MarbleBackdrop from "./MarbleBackdrop";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** Original product photos used in the hero composition. */
const heroPhotos = {
  main: "mq-9-gold-led-arched-floor-mirror",
  top: "mq-xx12-gold-crystal-chandelier",
  bottom: "mq-yx4-artificial-olive-tree-2-1m",
} as const;

function photo(slug: string) {
  const product = getProduct(slug);
  const image = product ? getProductPhoto(product) : undefined;
  return product && image ? { product, image } : undefined;
}

export default function ProductsHero() {
  const main = photo(heroPhotos.main);
  const top = photo(heroPhotos.top);
  const bottom = photo(heroPhotos.bottom);
  const decorativeCount = productCollections.filter((c) => c.tier === "decorative").length;

  return (
    <section aria-labelledby="products-hero-title" className="relative isolate overflow-hidden bg-onyx text-white">
      <MarbleBackdrop id="products-hero-marble" className="hero-bg-enter -z-10" />

      <Container className="pt-28 pb-16 sm:pt-32 lg:pt-[140px] lg:pb-24">
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:gap-10">
          {/* Copy */}
          <div className="max-w-[580px]">
            <div className="hero-enter" style={delay(0)}>
              <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Products" }]} />
            </div>
            <p
              className="hero-enter mt-8 flex items-center gap-3 text-[11px] font-semibold tracking-[0.28em] text-champagne uppercase"
              style={delay(80)}
            >
              <span aria-hidden="true" className="h-px w-10 bg-antique" />
              MQ Modern Decor Collection
            </p>
            <h1
              id="products-hero-title"
              className="hero-enter mt-5 font-display text-[2.7rem] leading-[1.04] font-semibold text-balance sm:text-6xl lg:text-[4.4rem]"
              style={delay(160)}
            >
              Discover Our <span className="text-champagne italic">Collection</span>
            </h1>
            <p
              className="hero-enter mt-6 max-w-[470px] text-[15px] leading-7 text-white/75 sm:text-base"
              style={delay(260)}
            >
              Discover thoughtfully selected decorative products and elegant solutions designed to
              transform every space.
            </p>

            <div className="hero-enter mt-9 flex flex-col gap-3 sm:flex-row" style={delay(340)}>
              <Link
                href="#collections"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-[3px] bg-antique px-7 text-sm font-semibold text-onyx-deep transition-[background-color,box-shadow] duration-300 hover:bg-champagne hover:shadow-[0_14px_30px_-14px_rgba(198,154,80,0.8)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-champagne"
              >
                Explore Collection
                <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
              </Link>
              <Link
                href="/contact#contact-form"
                className="inline-flex h-12 items-center justify-center rounded-[3px] border border-champagne/45 px-7 text-sm font-semibold text-champagne transition-colors duration-300 hover:border-champagne hover:bg-champagne/10 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-champagne"
              >
                Request a Quote
              </Link>
            </div>

            <dl className="hero-enter mt-12 grid max-w-[460px] grid-cols-2 border-t border-white/12 pt-6" style={delay(420)}>
              <div>
                <dt className="text-[11px] tracking-[0.18em] text-white/55 uppercase">Products</dt>
                <dd className="mt-1 font-display text-3xl text-champagne">{products.length}</dd>
              </div>
              <div className="border-l border-white/12 pl-6">
                <dt className="text-[11px] tracking-[0.18em] text-white/55 uppercase">Decor collections</dt>
                <dd className="mt-1 font-display text-3xl text-champagne">{decorativeCount}</dd>
              </div>
            </dl>
          </div>

          {/* Editorial composition of real product photos */}
          <div className="relative mx-auto grid w-full max-w-[540px] grid-cols-[1.15fr_1fr] gap-4 sm:gap-5">
            {main && (
              <Link
                href={`/products/${main.product.slug}`}
                className="hero-enter group relative row-span-2 block aspect-[3/4.4] overflow-hidden rounded-t-full border border-antique/45 p-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne"
                style={delay(220)}
              >
                <span className="relative block size-full overflow-hidden rounded-t-full">
                  <Image
                    src={main.image.src}
                    alt={main.image.alt}
                    fill
                    preload
                    sizes="(min-width: 1024px) 290px, 52vw"
                    className="zoom-media object-cover"
                  />
                </span>
                <span className="absolute inset-x-1.5 bottom-1.5 bg-linear-to-t from-onyx-deep/90 to-transparent px-4 pt-10 pb-4 text-xs font-medium text-white/90">
                  {main.product.name}
                </span>
              </Link>
            )}
            {[top, bottom].map(
              (item, index) =>
                item && (
                  <Link
                    key={item.product.slug}
                    href={`/products/${item.product.slug}`}
                    className={`hero-enter group relative block overflow-hidden border border-antique/45 p-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne ${
                      index === 0 ? "mt-10 aspect-square" : "aspect-[4/4.6]"
                    }`}
                    style={delay(320 + index * 120)}
                  >
                    <span className={`relative block size-full overflow-hidden ${index === 0 ? "bg-[#d9d6d2]" : "bg-white"}`}>
                      <Image
                        src={item.image.src}
                        alt={item.image.alt}
                        fill
                        sizes="(min-width: 1024px) 240px, 40vw"
                        className={`zoom-media ${index === 0 ? "object-cover" : "object-contain p-3"}`}
                      />
                    </span>
                  </Link>
                ),
            )}
            <span aria-hidden="true" className="absolute -top-6 -right-3 hidden h-24 w-px bg-linear-to-b from-transparent via-antique to-transparent sm:block" />
          </div>
        </div>
      </Container>
    </section>
  );
}
