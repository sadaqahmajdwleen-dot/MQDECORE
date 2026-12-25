import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Container from "@/components/ui/Container";
import { ArrowRightIcon } from "@/components/ui/Icons";
import MarbleBackdrop from "@/components/ui/MarbleBackdrop";
import logoWall from "@/public/images/brand/mq-decor-logo-wall.jpg";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/**
 * Products hero: dark marble, warm gold light and the official MQ DECOR logo
 * wall (branding kit photo) as the interior scene on the right.
 */
export default function ProductsHero() {
  return (
    <section aria-labelledby="products-hero-title" className="relative isolate overflow-hidden bg-espresso text-white">
      <MarbleBackdrop id="products-hero-marble" className="-z-20" />

      {/* Interior scene: the logo wall, fading into the marble on the left */}
      <div className="hero-bg-enter absolute inset-y-0 right-0 -z-10 w-full opacity-45 [mask-image:linear-gradient(to_bottom,black_30%,transparent_95%)] md:w-[68%] md:opacity-100 md:[mask-image:linear-gradient(to_right,transparent,black_38%)]">
        <Image
          src={logoWall}
          alt=""
          fill
          preload
          placeholder="blur"
          sizes="(min-width: 768px) 68vw, 100vw"
          className="object-cover object-[60%_center]"
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-espresso via-espresso/70 to-transparent md:via-30%" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-28 bg-linear-to-t from-umber to-transparent" />

      <Container className="pt-32 pb-20 sm:pt-36 lg:pt-[160px] lg:pb-28">
        <div className="max-w-[600px]">
          <div className="hero-enter" style={delay(0)}>
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Products" }]} />
          </div>
          <p className="hero-enter mt-8 text-[12px] font-medium tracking-[0.3em] text-gold uppercase" style={delay(80)}>
            MQ Modern Decor Collection
          </p>
          <h1
            id="products-hero-title"
            className="hero-enter mt-4 font-display text-[2.9rem] leading-[1.02] font-medium text-balance text-gold-light sm:text-6xl lg:text-[4.6rem]"
            style={delay(160)}
          >
            Discover Our Collection
          </h1>
          <p className="hero-enter mt-6 max-w-[460px] text-[15px] leading-7 text-white/80 sm:text-base" style={delay(260)}>
            Discover thoughtfully selected decorative products and elegant solutions designed to transform
            every space.
          </p>

          <div className="hero-enter mt-9 flex flex-col gap-3 sm:flex-row" style={delay(340)}>
            <Link
              href="#collections"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-md bg-gold px-7 text-sm font-semibold text-on-gold shadow-[0_14px_30px_-16px_rgba(198,154,80,0.9)] transition-colors duration-300 hover:bg-gold-light focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold-light"
            >
              Explore Collection
              <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
            </Link>
            <Link
              href="/contact#contact-form"
              className="inline-flex h-12 items-center justify-center rounded-md border border-gold/70 px-7 text-sm font-semibold text-gold-light transition-colors duration-300 hover:border-gold-light hover:bg-gold/10 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold-light"
            >
              Request a Quote
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
