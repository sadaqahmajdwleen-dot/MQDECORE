import Image from "next/image";
import { Fragment } from "react";
import ButtonLink from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import { ArrowRightIcon, CheckCircleIcon } from "@/components/ui/Icons";
import { heroContent } from "@/lib/site-data";

type HeroProps = {
  /** Optional real background image. Falls back to the gradient placeholder. */
  backgroundImage?: { src: string; alt: string };
};

export default function Hero({ backgroundImage }: HeroProps) {
  const {
    eyebrow,
    titleLines,
    titleHighlight,
    description,
    primaryCta,
    secondaryCta,
    features,
  } = heroContent;

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-espresso"
    >
      {/* Background layer */}
      <div className="absolute inset-0 -z-10">
        {backgroundImage ? (
          <Image
            src={backgroundImage.src}
            alt={backgroundImage.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[70%_center]"
          />
        ) : (
          <HeroPlaceholder />
        )}
        {/* Readability overlay — keep it when the real image is added */}
        <div className="absolute inset-0 bg-linear-to-r from-espresso/95 via-espresso/70 to-transparent lg:via-espresso/55 lg:to-40%" />
      </div>

      {/* Bottom padding leaves room for the curve and the overlapping Statistics card (next phase). */}
      <Container className="pt-24 pb-28 sm:pt-28 lg:pt-[108px] lg:pb-[120px]">
        <div className="max-w-[440px] lg:pl-4">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
            {eyebrow}
          </p>

          <h1
            id="hero-title"
            className="mt-3 font-display text-[2.4rem] leading-[1.08] font-semibold text-white sm:text-5xl lg:text-[3.25rem]"
          >
            {titleLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
            <span className="block text-gold">{titleHighlight}</span>
          </h1>

          <p className="mt-4 text-sm leading-6 text-white/90 lg:text-[15px]">
            {description}
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:gap-4">
            <ButtonLink href={primaryCta.href} className="group sm:min-w-[216px]">
              {primaryCta.label}
              <ArrowRightIcon
                className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={2}
              />
            </ButtonLink>
            <ButtonLink
              href={secondaryCta.href}
              variant="outline"
              className="sm:min-w-[194px]"
            >
              {secondaryCta.label}
            </ButtonLink>
          </div>

          <ul className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-medium text-white">
            {features.map((feature, index) => (
              <Fragment key={feature}>
                {index > 0 && (
                  <li aria-hidden="true" className="hidden h-3.5 w-px bg-white/40 sm:block" />
                )}
                <li className="flex items-center gap-1.5">
                  <CheckCircleIcon className="size-4 text-gold" strokeWidth={1.8} />
                  {feature}
                </li>
              </Fragment>
            ))}
          </ul>
        </div>
      </Container>

      {/* Soft curved transition into the cream page background */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-12 w-full fill-cream sm:h-16 lg:h-[88px]"
      >
        <path d="M0 38C360 92 900 104 1440 46V100H0Z" />
      </svg>
    </section>
  );
}

/**
 * Decorative placeholder evoking the reference interior: warm-lit wood slat
 * walls with a pale marble feature panel. Replaced when `backgroundImage` is set.
 */
function HeroPlaceholder() {
  const slats =
    "bg-[repeating-linear-gradient(90deg,#5b3b22_0px,#7a5130_5px,#3a2516_9px,#2a1a10_12px)]";

  return (
    <div aria-hidden="true" className="absolute inset-0">
      {/* Room tone */}
      <div className="absolute inset-0 bg-[linear-gradient(100deg,#1b130d_0%,#2a1c13_38%,#4a3222_62%,#2b1d14_100%)]" />

      {/* Wall composition (tablet/desktop only — mobile keeps a calm gradient) */}
      <div className="absolute inset-y-0 right-0 hidden w-[55%] sm:block [mask-image:linear-gradient(to_right,transparent,black_18%)]">
        <div className={`absolute inset-y-0 left-0 w-[30%] opacity-60 ${slats}`} />
        {/* Backlit marble feature panel */}
        <div className="absolute inset-y-0 left-[32%] w-[34%] bg-[linear-gradient(160deg,#d9cdbd_0%,#b8a68f_50%,#8d7a63_100%)] opacity-45 shadow-[0_0_70px_12px_rgba(217,161,59,0.35)]" />
        <div className={`absolute inset-y-0 left-[68%] w-[32%] opacity-60 ${slats}`} />
        {/* Floor shading */}
        <div className="absolute inset-x-0 bottom-0 h-[38%] bg-linear-to-b from-transparent via-[#24180f]/80 to-[#1b130d]" />
      </div>

      {/* Warm ambient glow */}
      <div className="absolute top-[5%] right-[20%] size-[28rem] rounded-full bg-gold/20 blur-3xl" />
    </div>
  );
}
