import Image from "next/image";
import type { ReactNode } from "react";
import Breadcrumbs, { type Crumb } from "@/components/ui/Breadcrumbs";
import Container from "@/components/ui/Container";
import ImageSlot from "@/components/ui/ImageSlot";
import type { ImageKey } from "@/lib/images";
import { siteConfig } from "@/lib/site-data";

type SplitHeroProps = {
  /** First word(s), in white. */
  title: string;
  /** Last word, in gold. */
  highlight: string;
  subtitle: string;
  image: ImageKey;
  /** `tall`: About. `standard`: Products. `compact`: All Products. */
  size?: "tall" | "standard" | "compact";
  /** How the marble meets the photo. `blended`: both fade into each other along the same slant as `angled`. */
  edge?: "straight" | "angled" | "blended";
  breadcrumbs?: Crumb[];
  /** Button under the subtitle. */
  children?: ReactNode;
};

const heights = {
  tall: "md:min-h-[440px] lg:min-h-[504px]",
  standard: "md:min-h-[400px] lg:min-h-[430px]",
  compact: "md:min-h-[250px] lg:min-h-[270px]",
};

const titleSizes = {
  tall: "text-[3.25rem] sm:text-[4rem] md:text-[3.25rem] lg:text-[4.25rem] xl:text-[6.25rem]",
  standard: "text-[3.25rem] sm:text-[4rem] md:text-[3.25rem] lg:text-[4.25rem] xl:text-[6.25rem]",
  compact: "text-[2.75rem] sm:text-[3.25rem] md:text-[2.75rem] lg:text-[3.5rem] xl:text-[4.25rem]",
};

const edges = {
  straight: "md:[clip-path:polygon(0_0,54%_0,54%_100%,0_100%)]",
  angled: "md:[clip-path:polygon(0_0,50%_0,56%_100%,0_100%)]",
  blended:
    "md:[mask-image:linear-gradient(80deg,black_40%,rgb(0_0_0/0.85)_45%,rgb(0_0_0/0.4)_51%,rgb(0_0_0/0.1)_55%,transparent_58%)]",
};

/** `blended` only: the photo fades in under the marble. From the top on phones, where it sits below the text. */
const photoBlend =
  "[mask-image:linear-gradient(to_bottom,transparent,rgb(0_0_0/0.5)_18%,black_40%)] md:[mask-image:linear-gradient(80deg,transparent_12%,rgb(0_0_0/0.12)_20%,rgb(0_0_0/0.45)_31%,rgb(0_0_0/0.82)_43%,black_54%),linear-gradient(to_right,transparent,black_30%)] md:[mask-composite:intersect]";

/**
 * Banner split into a black marble slab with the headline and a bright interior
 * photo beside it. On phones the photo sits below the text.
 */
export default function SplitHero({
  title,
  highlight,
  subtitle,
  image,
  size = "standard",
  edge = "straight",
  breadcrumbs,
  children,
}: SplitHeroProps) {
  const compact = size === "compact";

  return (
    <section aria-labelledby="page-title" className={`relative isolate flex flex-col overflow-hidden bg-espresso ${heights[size]}`}>
      <div aria-hidden="true" className={`absolute inset-0 -z-10 bg-espresso ${edges[edge]}`}>
        <div className="absolute inset-y-0 left-0 w-full md:w-[56%]">
          <Image
            src="/images/site/hero-marble.webp"
            alt=""
            fill
            preload
            sizes="(min-width: 768px) 56vw, 100vw"
            className="object-cover object-right-top"
          />
          {/* Keeps the veins away from the text. */}
          <span className="absolute inset-0 bg-linear-to-r from-espresso from-15% via-espresso/65 via-60% to-transparent" />
        </div>
      </div>

      <Container className={`flex flex-1 flex-col ${compact ? "pt-14 pb-9 lg:pt-12" : "pt-16 pb-10 lg:pt-14"}`}>
        {!compact && (
          <p className="hero-enter flex items-center gap-4 text-[13px] tracking-[0.14em] text-gold-light uppercase">
            {siteConfig.name}
            <span aria-hidden="true" className="h-px w-16 bg-gold/70" />
          </p>
        )}
        <div
          className={`my-auto md:max-w-[52%] ${compact ? "" : "mt-3 border-l border-gold/45 py-3 pl-5 sm:pl-10 md:mt-auto lg:pl-[70px]"}`}
        >
          <h1
            id="page-title"
            className={`hero-title-enter font-display leading-[1.02] font-medium tracking-[-0.01em] text-white md:whitespace-nowrap ${titleSizes[size]}`}
          >
            {title} <span className="text-gold-light">{highlight}</span>
          </h1>
          <p className={`hero-enter text-white [--d:120ms] ${compact ? "mt-2 text-lg" : "mt-4 text-lg xl:text-[1.5rem]"}`}>{subtitle}</p>
          {breadcrumbs && <Breadcrumbs items={breadcrumbs} tone="gold" className={compact ? "mt-4" : "mt-8"} />}
          {children && <div className="hero-enter mt-6 [--d:220ms]">{children}</div>}
        </div>
      </Container>

      <div className={`relative -z-20 max-md:z-0 md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[50%] ${compact ? "h-[170px]" : "h-[240px] sm:h-[320px]"} ${edge === "blended" ? photoBlend : ""}`}>
        <ImageSlot name={image} layout="fill" tone="dark" preload sizes="(min-width: 768px) 50vw, 100vw" />
      </div>
    </section>
  );
}
