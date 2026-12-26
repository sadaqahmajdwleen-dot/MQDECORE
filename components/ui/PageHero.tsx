import type { CSSProperties, ReactNode } from "react";
import Breadcrumbs, { type Crumb } from "@/components/ui/Breadcrumbs";
import Container from "@/components/ui/Container";
import ImageSlot from "@/components/ui/ImageSlot";
import MarbleBackdrop from "@/components/ui/MarbleBackdrop";
import type { ImageKey } from "@/lib/images";

type HeroSize = "home" | "page" | "compact";

type PageHeroProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  image: ImageKey;
  size?: HeroSize;
  /** Detail pages only; the main pages match the design, which has none. */
  breadcrumbs?: Crumb[];
  /** Buttons under the subtitle. */
  children?: ReactNode;
  /** Used for `aria-labelledby`. */
  id?: string;
};

const heights: Record<HeroSize, string> = {
  home: "md:min-h-[640px] lg:min-h-[700px]",
  page: "md:min-h-[440px] lg:min-h-[500px]",
  compact: "md:min-h-[320px] lg:min-h-[340px]",
};

const copyPadding: Record<HeroSize, string> = {
  home: "pt-16 pb-12 md:pt-20 md:pb-40",
  page: "pt-16 pb-12 md:py-20",
  compact: "pt-14 pb-10 md:py-14",
};

const titleSizes: Record<HeroSize, string> = {
  home: "text-[2.9rem] sm:text-[3.6rem] lg:text-[4rem] xl:text-[4.75rem]",
  page: "text-[2.75rem] sm:text-[3.4rem] lg:text-[4.25rem]",
  compact: "text-[2.4rem] sm:text-[2.9rem] lg:text-[3.4rem]",
};

/** Photo area on wider screens. The homepage photo runs behind almost the whole banner. */
const photoAreas: Record<HeroSize, string> = {
  home: "md:w-[84%] md:[mask-image:linear-gradient(to_right,transparent,rgb(0_0_0/0.35)_30%,black_52%)]",
  page: "md:w-[56%] md:[mask-image:linear-gradient(to_right,transparent,black_42%)]",
  compact: "md:w-[56%] md:[mask-image:linear-gradient(to_right,transparent,black_42%)]",
};

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/**
 * Dark banner that opens every page: black marble with the headline on the
 * left, interior photo on the right. On phones the photo sits below the text
 * instead of behind it.
 */
export default function PageHero({
  title,
  subtitle,
  image,
  size = "page",
  breadcrumbs,
  children,
  id = "page-title",
}: PageHeroProps) {
  return (
    <section
      aria-labelledby={id}
      className={`relative isolate flex flex-col overflow-hidden bg-espresso md:justify-center ${heights[size]}`}
    >
      {/* The homepage photo shows its own marble wall, so drawn veins would clash with it. */}
      {size === "home" ? null : <MarbleBackdrop id={`${id}-marble`} className="-z-20" />}

      <Container className={copyPadding[size]}>
        <div className="max-w-[640px] md:max-w-[52%] lg:max-w-[640px]">
          {breadcrumbs && <Breadcrumbs items={breadcrumbs} className="mb-5" />}
          <h1
            id={id}
            className={`hero-title-enter font-display leading-[1.02] font-medium tracking-[-0.01em] text-balance text-gold-light ${titleSizes[size]}`}
          >
            {title}
          </h1>
          {subtitle && (
            <p
              className="hero-enter mt-5 max-w-[440px] text-[17px] leading-7 text-pretty text-white/90 lg:text-lg lg:leading-8"
              style={delay(120)}
            >
              {subtitle}
            </p>
          )}
          {children && (
            <div className="hero-enter mt-8 flex flex-wrap gap-3" style={delay(220)}>
              {children}
            </div>
          )}
        </div>
      </Container>

      {/* The mask blends the photo into the marble: from the top on phones, from the left on wider screens. */}
      <div
        className={`relative -z-10 h-[230px] [mask-image:linear-gradient(to_bottom,transparent,black_35%)] sm:h-[300px] md:absolute md:inset-y-0 md:right-0 md:h-auto ${photoAreas[size]}`}
      >
        <div className="hero-bg-enter absolute inset-0">
          <ImageSlot name={image} layout="fill" tone="dark" preload sizes={size === "home" ? "(min-width: 768px) max(84vw, 1244px), 100vw" : "(min-width: 768px) 56vw, 100vw"} />
        </div>
      </div>
    </section>
  );
}
