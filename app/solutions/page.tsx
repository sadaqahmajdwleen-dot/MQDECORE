import type { Metadata } from "next";
import HeroPhoto from "@/components/ui/HeroPhoto";
import interiorOliveCorner from "@/public/images/brand/interior-olive-corner.jpg";
import Link from "next/link";
import { FadeIn, ImageReveal, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import MaterialPlaceholder from "@/components/products/MaterialPlaceholder";
import ProjectPlaceholder from "@/components/projects/ProjectPlaceholder";
import { solutionIcons } from "@/components/solutions/SolutionCard";
import ButtonLink from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import CtaBanner from "@/components/ui/CtaBanner";
import FeatureGrid from "@/components/ui/FeatureGrid";
import { ArrowRightIcon } from "@/components/ui/Icons";
import PageHero from "@/components/ui/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import { solutionDetails, whyChooseUs } from "@/lib/solutions-data";
import { solutions } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Our Solutions",
  description:
    "Wall and ceiling panel solutions tailored for residential, commercial, industrial, hospitality and institutional spaces.",
  alternates: { canonical: "/solutions" },
};

export default function SolutionsPage() {
  return (
    <main id="main-content" className="flex-1">
      <PageHero
        title="Our Solutions"
        subtitle="Tailored for every space."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Solutions" }]}
        backdrop={<HeroPhoto src={interiorOliveCorner} position="center" />}
      />

      {/* Solution categories */}
      <section aria-label="Solution categories" className="relative z-10 -mt-10 lg:-mt-12">
        <Container>
          <StaggerGroup as="ul" stagger={0.1} className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {solutionDetails.map((solution) => {
              const icon = solutions.find((s) => s.slug === solution.slug)?.icon ?? "house";
              const Icon = solutionIcons[icon];
              return (
                <StaggerItem as="li" key={solution.slug} className="last:col-span-2 sm:last:col-span-1">
                  <Link
                    href={`/solutions/${solution.slug}`}
                    className="group hover-lift flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-[0_14px_36px_-20px_rgba(33,23,17,0.45)] ring-1 ring-black/[0.04] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <div className="zoom-media absolute inset-0">
                        <ProjectPlaceholder kind={solution.scene} />
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col items-center px-3 pt-0 pb-5 text-center">
                      <span className="relative z-10 -mt-6 flex size-12 items-center justify-center rounded-full bg-white text-gold shadow-[0_8px_18px_-8px_rgba(33,23,17,0.45)] ring-1 ring-gold/25 transition-colors duration-300 group-hover:bg-gold group-hover:text-white">
                        <Icon className="size-6" strokeWidth={1.5} />
                      </span>
                      <h2 className="mt-3 text-sm font-semibold text-espresso">{solution.name}</h2>
                      <p className="mt-1 text-xs leading-5 text-neutral-600">{solution.tagline}</p>
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </Container>
      </section>

      {/* Featured solution */}
      <section aria-labelledby="featured-title" className="py-16 lg:py-24">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <ImageReveal className="relative aspect-[4/3] rounded-lg shadow-[0_24px_50px_-28px_rgba(33,23,17,0.6)]">
              <ProjectPlaceholder kind="residential" />
            </ImageReveal>
            <FadeIn delay={0.1}>
              <SectionHeading id="featured-title" eyebrow="Premium Solutions" title="For Every Space" />
              <p className="mt-4 max-w-[520px] text-[15px] leading-7 text-neutral-700">
                From homes to large commercial projects, MQ Modern Decor provides wall and ceiling solutions
                that combine beauty, durability and functionality — with finishes chosen to suit how each
                space is used.
              </p>
              <ul className="mt-6 grid max-w-[520px] grid-cols-3 gap-3">
                {(["slat", "marble", "fluted"] as const).map((kind) => (
                  <li key={kind} className="relative aspect-square overflow-hidden rounded-lg ring-1 ring-black/5">
                    <MaterialPlaceholder kind={kind} />
                  </li>
                ))}
              </ul>
              <ButtonLink href="/products" className="group mt-7">
                Explore Products
                <ArrowRightIcon
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={2}
                />
              </ButtonLink>
            </FadeIn>
          </div>
        </Container>
      </section>

      {/* Why choose us */}
      <section aria-labelledby="why-title" className="bg-[#f2ede5] py-16 lg:py-20">
        <Container>
          <FadeIn className="text-center">
            <h2 id="why-title" className="font-display text-[1.9rem] leading-tight font-semibold text-espresso sm:text-[2.2rem]">
              Why Choose MQ Decore?
            </h2>
            <span aria-hidden="true" className="mx-auto mt-4 block h-0.5 w-12 bg-gold" />
          </FadeIn>
          <div className="mt-12">
            <FeatureGrid items={whyChooseUs} />
          </div>
        </Container>
      </section>

      <CtaBanner
        title="Let's Create Your Dream Space"
        text="Get in touch with our team for tailored solutions."
        cta={{ label: "Book a Consultation", href: "/contact#contact-form" }}
        backdrop={<MaterialPlaceholder kind="marble" />}
      />
    </main>
  );
}
