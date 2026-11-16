import type { CSSProperties, ReactNode } from "react";
import { HeroPlaceholder } from "@/components/home/Hero";
import Parallax from "@/components/motion/Parallax";
import Breadcrumbs, { type Crumb } from "@/components/ui/Breadcrumbs";
import Container from "@/components/ui/Container";

type PageHeroProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  breadcrumbs: Crumb[];
  /**
   * Decorative backdrop shown on the right (a placeholder scene or a real
   * <Image fill />). Defaults to the homepage's warm slat-and-marble scene.
   */
  backdrop?: ReactNode;
  /** Optional content beside the title on large screens (e.g. contact cards). */
  aside?: ReactNode;
  /** Used for `aria-labelledby`. */
  id?: string;
};

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/**
 * Dark luxury banner used at the top of every inner page. The transparent
 * Navbar overlays its top edge, so it includes room for the header.
 */
export default function PageHero({
  title,
  subtitle,
  breadcrumbs,
  backdrop,
  aside,
  id = "page-title",
}: PageHeroProps) {
  return (
    <section aria-labelledby={id} className="relative isolate overflow-hidden bg-espresso">
      {/* Backdrop: right-weighted scene, fades into the dark text side */}
      <div className="absolute inset-0 -z-10">
        <Parallax distance={70}>
          <div className="hero-bg-enter absolute inset-0">
            <div className="absolute inset-y-0 right-0 w-full sm:w-[72%] [mask-image:linear-gradient(to_right,transparent,black_35%)]">
              {backdrop ?? <HeroPlaceholder />}
            </div>
          </div>
        </Parallax>
        <div className="absolute inset-0 bg-linear-to-r from-espresso via-espresso/80 to-espresso/10" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-espresso/60 to-transparent" />
        {/* Warm ambient glow */}
        <div className="absolute top-0 right-[18%] size-[26rem] rounded-full bg-gold/15 blur-3xl" />
      </div>

      <Container className="pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-[136px] lg:pb-24">
        <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="max-w-[560px]">
            <div className="hero-enter" style={delay(0)}>
              <Breadcrumbs items={breadcrumbs} />
            </div>
            <h1
              id={id}
              className="hero-enter mt-5 font-display text-[2.5rem] leading-[1.06] font-semibold text-white sm:text-5xl lg:text-[3.6rem]"
              style={delay(90)}
            >
              {title}
            </h1>
            <span
              aria-hidden="true"
              className="hero-enter mt-5 block h-0.5 w-14 bg-gold"
              style={delay(180)}
            />
            {subtitle && (
              <p
                className="hero-enter mt-5 max-w-[440px] text-[15px] leading-7 text-white/85 lg:text-base"
                style={delay(240)}
              >
                {subtitle}
              </p>
            )}
          </div>
          {aside && (
            <div className="hero-enter" style={delay(320)}>
              {aside}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
