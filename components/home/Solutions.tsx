import Image from "next/image";
import Link from "next/link";
import { FadeIn, ImageReveal, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import ButtonLink from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import { ArrowRightIcon } from "@/components/ui/Icons";
import SectionHeading from "@/components/ui/SectionHeading";
import { solutionIcons } from "@/components/solutions/SolutionCard";
import { solutions, solutionsContent } from "@/lib/site-data";
import { solutionDetails } from "@/lib/solutions-data";

/**
 * Sector index on an espresso band — an editorial list rather than another
 * card grid, so it reads differently from the product tiles above it.
 * A real photo (`solutionsContent.image`) is shown in the left column when
 * provided; the illustrated reception scene is no longer used here.
 */
export default function Solutions() {
  const { eyebrow, title, description, image } = solutionsContent;
  const summaries = new Map(solutionDetails.map((s) => [s.slug, s.summary]));

  return (
    <section
      aria-labelledby="solutions-title"
      className="relative isolate overflow-hidden bg-espresso py-20 sm:py-24 lg:py-28"
    >
      {/* Barely-there slat rhythm: a nod to the panels themselves, fading out to the left. */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 -z-10 w-1/2 bg-[repeating-linear-gradient(90deg,transparent_0_38px,rgba(217,161,59,0.05)_38px_40px)] [mask-image:linear-gradient(to_left,black,transparent)]"
      />

      <Container>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
          {/* LEFT — heading, description, optional photo, CTA */}
          <FadeIn className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              id="solutions-title"
              eyebrow={eyebrow}
              title={title}
              description={description}
              tone="dark"
            />
            {image && (
              <ImageReveal className="relative mt-8 aspect-[4/3] rounded-[10px] bg-walnut">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 1024px) 500px, 100vw"
                  className="object-cover"
                />
              </ImageReveal>
            )}
            <ButtonLink href="/solutions" variant="outline" className="group mt-8">
              Explore All Solutions
              <ArrowRightIcon
                className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={2}
              />
            </ButtonLink>
          </FadeIn>

          {/* RIGHT — numbered sector index */}
          <StaggerGroup as="ol" stagger={0.08} delay={0.1} className="border-t border-white/12">
            {solutions.map((solution, index) => {
              const Icon = solutionIcons[solution.icon];
              return (
                <StaggerItem as="li" key={solution.slug} className="border-b border-white/12">
                  <Link
                    href={solution.href}
                    className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 py-5 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:gap-x-6 sm:py-6"
                  >
                    <span className="flex items-center gap-4 sm:gap-5">
                      <span aria-hidden="true" className="hidden w-6 text-xs font-medium tracking-wider text-white/50 tabular-nums sm:inline-block">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <Icon
                        aria-hidden="true"
                        className="size-7 text-gold transition-colors duration-300 group-hover:text-gold-light sm:size-8"
                        strokeWidth={1.4}
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-xl text-white transition-colors duration-300 group-hover:text-gold-light sm:text-[1.4rem]">
                        {solution.name}
                      </span>
                      {summaries.get(solution.slug) && (
                        <span className="mt-1 block text-[13.5px] leading-6 text-white/60">
                          {summaries.get(solution.slug)}
                        </span>
                      )}
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex size-10 items-center justify-center rounded-full border border-white/20 text-white transition-[background-color,border-color,transform] duration-300 group-hover:border-gold group-hover:bg-gold motion-reduce:transition-none"
                    >
                      <ArrowRightIcon
                        className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
                        strokeWidth={1.8}
                      />
                    </span>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </Container>
    </section>
  );
}

/**
 * CSS-only stand-in for a reception photo: a warm wood-slat wall, logo, dark
 * desk and floor-to-ceiling glazing. Still used by the About page.
 */
export function ReceptionPlaceholder() {
  return (
    <div aria-hidden="true" className="absolute inset-0">
      {/* Ceiling + floor base */}
      <div className="absolute inset-0 bg-linear-to-b from-[#3a2a1e] via-[#6b4a30] to-[#e6ddd1]" />

      {/* Wood slat feature wall */}
      <div className="absolute inset-y-0 left-0 w-[62%] bg-[repeating-linear-gradient(90deg,#4a2e18_0px,#4a2e18_3px,#9a6436_3px,#c08450_8px,#8c5a30_12px)]" />
      <div className="absolute inset-y-0 left-0 w-[62%] bg-linear-to-b from-[rgba(255,200,130,0.35)] via-transparent to-black/30" />

      {/* Logo on the wall */}
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative, inside a CSS illustration */}
      <img
        src="/logo/mq-decor-emblem-gold.png"
        alt=""
        className="absolute top-[28%] left-[33%] h-auto w-[clamp(1.75rem,5vw,3.5rem)] drop-shadow-[0_0_10px_rgba(255,210,150,0.6)]"
      />

      {/* Glazing with garden view */}
      <div className="absolute top-[10%] right-0 bottom-[16%] w-[38%] bg-linear-to-b from-[#e8eee9] via-[#a9c3a0] to-[#6f8f62]" />
      <div className="absolute top-[10%] right-0 bottom-[16%] w-[38%] bg-[repeating-linear-gradient(90deg,#2b2b2b_0px,#2b2b2b_3px,transparent_3px,transparent_22%)]" />
      <div className="absolute top-0 right-0 h-[10%] w-[38%] bg-[#f1ece4]" />

      {/* Reception desk */}
      <div className="absolute bottom-[14%] left-[30%] h-[34%] w-[40%] rounded-[3px] bg-linear-to-b from-[#4a4642] to-[#1f1d1b] shadow-[0_12px_20px_-8px_rgba(0,0,0,0.6)]" />
      <div className="absolute bottom-[47%] left-[30%] h-[2%] w-[40%] bg-[#6b6560]" />

      {/* Polished floor */}
      <div className="absolute inset-x-0 bottom-0 h-[15%] bg-linear-to-b from-[#d9cfc2] to-[#f2ece4]" />

      {/* Potted plants */}
      <div className="absolute bottom-[14%] left-[5%] h-[42%] w-[16%] rounded-[50%_50%_40%_40%] bg-[radial-gradient(ellipse_at_50%_40%,#6b8a3a_0%,#3d5622_55%,transparent_72%)] opacity-90 blur-[1px]" />
      <div className="absolute bottom-[14%] left-[10%] h-[10%] w-[6%] rounded-sm bg-[#1f1d1b]" />
      <div className="absolute bottom-[14%] left-[75%] h-[26%] w-[9%] rounded-[50%_50%_40%_40%] bg-[radial-gradient(ellipse_at_50%_40%,#6f8f3c_0%,#3f5823_55%,transparent_72%)] opacity-90 blur-[1px]" />
      <div className="absolute bottom-[14%] left-[77.5%] h-[7%] w-[4%] rounded-sm bg-[#b08a5a]" />
    </div>
  );
}
