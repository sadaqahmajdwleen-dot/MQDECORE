import type { Metadata } from "next";
import HeroPhoto from "@/components/ui/HeroPhoto";
import logoWall from "@/public/images/brand/mq-decor-logo-wall.jpg";
import { ReceptionPlaceholder } from "@/components/home/Solutions";
import AnimatedCounter from "@/components/motion/AnimatedCounter";
import { FadeIn, ImageReveal, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import ButtonLink from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import CtaBanner from "@/components/ui/CtaBanner";
import FeatureGrid from "@/components/ui/FeatureGrid";
import { ArrowRightIcon } from "@/components/ui/Icons";
import NamedIcon from "@/components/ui/NamedIcon";
import PageHero from "@/components/ui/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import { aboutContent, aboutStatistics, companyValues } from "@/lib/company";
import { quoteLink } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "MQ Modern Decor supplies premium wall panels and ceiling solutions — luxury, quality and innovation for modern interiors.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  // Unverified figures must never ship to the public site.
  const showStatistics = aboutStatistics.verified || process.env.NODE_ENV !== "production";

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        title="About MQ Decore"
        subtitle="Luxury. Quality. Innovation."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
        backdrop={<HeroPhoto src={logoWall} position="55% center" />}
      />

      {/* Story */}
      <section aria-labelledby="story-title" className="py-16 lg:py-24">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16">
            <ImageReveal className="relative aspect-[5/4] rounded-lg shadow-[0_24px_50px_-28px_rgba(33,23,17,0.6)]">
              <ReceptionPlaceholder />
            </ImageReveal>

            <StaggerGroup stagger={0.12}>
              <StaggerItem>
                <SectionHeading id="story-title" eyebrow={aboutContent.eyebrow} title={aboutContent.title} />
              </StaggerItem>
              {aboutContent.paragraphs.map((paragraph) => (
                <StaggerItem as="p" key={paragraph} className="mt-4 max-w-[540px] text-[15px] leading-7 text-neutral-700">
                  {paragraph}
                </StaggerItem>
              ))}
              <StaggerItem>
                <ButtonLink href={aboutContent.cta.href} className="group mt-7">
                  {aboutContent.cta.label}
                  <ArrowRightIcon
                    className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                    strokeWidth={2}
                  />
                </ButtonLink>
              </StaggerItem>
            </StaggerGroup>
          </div>

          {showStatistics && (
            <div className="mt-16 lg:mt-20">
              {!aboutStatistics.verified && (
                <p className="mb-3 text-center text-[11px] text-neutral-400 italic">
                  Placeholder figures from the design mockup — hidden in production until verified.
                </p>
              )}
              <StaggerGroup
                as="ul"
                aria-label="Company highlights"
                className="grid grid-cols-2 gap-px overflow-hidden rounded-lg bg-neutral-200 shadow-[0_18px_44px_-24px_rgba(33,23,17,0.45)] ring-1 ring-black/5 lg:grid-cols-4"
              >
                {aboutStatistics.items.map((stat) => (
                  <StaggerItem as="li" key={stat.label} className="flex flex-col items-center bg-white px-4 py-8 text-center">
                    <NamedIcon name={stat.icon} className="size-8 text-gold" strokeWidth={1.4} />
                    <p className="mt-3 font-display text-[2rem] leading-none font-semibold text-espresso">
                      <AnimatedCounter value={stat.value} />
                    </p>
                    <p className="mt-2 text-xs font-medium text-neutral-600">{stat.label}</p>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </div>
          )}
        </Container>
      </section>

      {/* Values */}
      <section aria-labelledby="values-title" className="bg-[#f2ede5] py-16 lg:py-20">
        <Container>
          <FadeIn className="text-center">
            <h2 id="values-title" className="font-display text-[1.9rem] leading-tight font-semibold text-espresso sm:text-[2.2rem]">
              Our Values
            </h2>
            <span aria-hidden="true" className="mx-auto mt-4 block h-0.5 w-12 bg-gold" />
          </FadeIn>
          <div className="mt-12">
            <FeatureGrid items={companyValues} />
          </div>
        </Container>
      </section>

      <CtaBanner
        title="Let's Create Your Dream Space"
        text="Talk to our team about your next project."
        cta={{ label: quoteLink.label, href: quoteLink.href }}
      />
    </main>
  );
}
