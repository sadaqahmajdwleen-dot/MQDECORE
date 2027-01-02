import type { Metadata } from "next";
import InteriorShowcase from "@/components/about/InteriorShowcase";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import ArrowButton from "@/components/ui/ArrowButton";
import Container from "@/components/ui/Container";
import { GemIcon, QualityIcon, UserIcon } from "@/components/ui/Icons";
import ImageSlot from "@/components/ui/ImageSlot";
import SplitHero from "@/components/ui/SplitHero";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "MQ Modern Decor brings timeless elegance and modern design to homes, offices and commercial spaces through premium decorative solutions.",
  alternates: { canonical: "/about" },
};

const strengths = [
  { icon: QualityIcon, title: "Premium Quality", text: "Guaranteed" },
  { icon: GemIcon, title: "Modern Designs", text: "& Trends" },
  { icon: UserIcon, title: "Trusted by", text: "Professionals" },
];

const headingClass = "font-display text-[2.3rem] leading-tight font-semibold text-ink lg:text-[2.9rem]";

export default function AboutPage() {
  return (
    <main id="main-content" className="flex-1">
      <SplitHero
        size="tall"
        edge="blended"
        image="aboutUsHero"
        title="About"
        highlight="Us"
        subtitle="Crafting spaces. Inspiring lives."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      />

      <section aria-labelledby="who-title" className="pt-14 pb-12 lg:pt-[60px] lg:pb-20">
        <Container className="grid items-center gap-10 md:grid-cols-2 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
          <FadeIn className="@container">
            <h2 id="who-title" className={headingClass}>
              Who We Are
            </h2>
            <p className="mt-4 max-w-[630px] text-[17px] leading-8 text-pretty text-ink lg:text-[1.2rem] lg:leading-[2.1rem]">
              MQ Decor is a leading provider of premium decorative panels and interior solutions, dedicated to
              transforming spaces with elegance and quality. Our products combine modern design with lasting
              durability to bring your vision to life.
            </p>
            <StaggerGroup as="ul" className="mt-8 grid gap-3 @[400px]:grid-cols-3 @[560px]:gap-5">
              {strengths.map(({ icon: Icon, title, text }) => (
                <StaggerItem
                  as="li"
                  key={title}
                  className="flex items-center gap-4 rounded-xl border border-[#eadfca] bg-[#fffdf8] px-3 py-4 shadow-[0_10px_24px_-18px_rgba(59,40,27,0.55)] @[400px]:flex-col @[400px]:gap-3 @[400px]:py-5 @[400px]:text-center"
                >
                  <span className="flex size-[58px] shrink-0 items-center justify-center rounded-full bg-[#f6e3c3] text-ink">
                    <Icon className="size-7" />
                  </span>
                  <span className="text-[15px] leading-snug text-ink-soft">
                    <strong className="block font-bold text-ink">{title}</strong> {text}
                  </span>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </FadeIn>
          <FadeIn delay={0.1}>
            <InteriorShowcase />
          </FadeIn>
        </Container>
      </section>

      <section aria-labelledby="mission-title" className="relative isolate overflow-hidden">
        <MissionBackdrop />
        <Container className="grid items-end gap-x-16 md:grid-cols-[300px_minmax(0,1fr)] lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-x-[84px] lg:pl-[72px]">
          {/* Arched niche: nested gold outlines around the plant, standing on the footer's edge. */}
          <FadeIn className="order-last mx-auto w-full max-w-[300px] md:order-none lg:max-w-none" y={0}>
            <div className="rounded-t-full border border-b-0 border-gold/70 bg-[#eadfcd] px-3.5 pt-3.5">
              <div className="rounded-t-full border border-b-0 border-gold/50 bg-[#e2d5c0] px-3.5 pt-3.5">
                <div className="relative h-[300px] overflow-hidden rounded-t-full border border-b-0 border-gold/70 bg-linear-to-b from-[#d9cab3] to-[#efe6d8] lg:h-[335px]">
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[52px] border-t border-gold/25 bg-[#f7f0e4]" />
                  <div className="absolute inset-x-[-14px] bottom-1 aspect-square">
                    <ImageSlot name="aboutMissionPlant" layout="fill" sizes="330px" className="bg-transparent!" />
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>
          <FadeIn className="pb-12 md:self-center md:py-14">
            <h2 id="mission-title" className={headingClass}>
              Our Mission
            </h2>
            <p className="mt-3 max-w-[600px] text-[17px] leading-8 text-pretty text-ink-soft lg:text-[1.2rem] lg:leading-[2.1rem]">
              To inspire beautiful spaces by providing innovative, high-quality decorative solutions that meet the
              highest standards of design and craftsmanship.
            </p>
            <ArrowButton href="/solutions" size="lg" className="mt-6 rounded-xl!">
              Learn More
            </ArrowButton>
          </FadeIn>
        </Container>
      </section>
    </main>
  );
}

/** Pale arches behind the right side of the mission section. Decorative only. */
function MissionBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[260px] lg:block">
      <div className="absolute top-0 -right-[120px] h-[130%] w-[330px] rounded-t-full bg-[#efe3cd]/55" />
      <div className="absolute top-[14%] -right-[150px] h-[120%] w-[400px] rounded-t-full border border-gold/45 bg-[#f3e8d4]/70" />
      <div className="absolute top-[24%] -right-[150px] h-[120%] w-[330px] rounded-t-full border border-gold/30" />
    </div>
  );
}
