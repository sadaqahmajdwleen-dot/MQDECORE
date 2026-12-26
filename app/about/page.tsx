import type { Metadata } from "next";
import { FadeIn, ImageReveal, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import ArrowButton from "@/components/ui/ArrowButton";
import Container from "@/components/ui/Container";
import { SplitCtaBand } from "@/components/ui/CtaBand";
import { IconDisc } from "@/components/ui/IconFeatures";
import { GemIcon, LightbulbIcon, SparklesIcon, UsersIcon } from "@/components/ui/Icons";
import ImageSlot from "@/components/ui/ImageSlot";
import PageHero from "@/components/ui/PageHero";
import SectionTitle from "@/components/ui/SectionTitle";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "MQ Modern Decor brings timeless elegance and modern design to homes, offices and commercial spaces through premium decorative solutions.",
  alternates: { canonical: "/about" },
};

const values = [
  { icon: GemIcon, title: "Quality First" },
  { icon: LightbulbIcon, title: "Innovative Design" },
  { icon: UsersIcon, title: "Customer Focus" },
  { icon: SparklesIcon, title: "Timeless Elegance" },
];

export default function AboutPage() {
  return (
    <main id="main-content" className="flex-1">
      <PageHero image="aboutHero" title="About Us" subtitle="Crafting Beautiful Spaces Together" />

      <section aria-labelledby="story-title" className="py-16 lg:py-20">
        <Container>
          <div className="grid items-center gap-10 md:grid-cols-2 lg:gap-20">
            <FadeIn>
              <h2 id="story-title" className="font-display text-[2.2rem] leading-tight font-semibold text-ink lg:text-[2.75rem]">
                Our Story
              </h2>
              <p className="mt-5 max-w-[540px] text-[17px] leading-8 text-pretty text-ink-soft lg:text-lg lg:leading-9">
                At MQ Modern Decor, we believe that every space has a story. Our mission is to bring timeless
                elegance and modern design to homes, offices, and commercial spaces through premium decorative
                solutions.
              </p>
              <ArrowButton href="/solutions" className="mt-8">
                Learn More
              </ArrowButton>
            </FadeIn>
            <ImageReveal className="relative aspect-[1130/1000] rounded-[10px]">
              <ImageSlot name="aboutStory" layout="fill" sizes="(min-width: 768px) 50vw, 100vw" />
            </ImageReveal>
          </div>
        </Container>
      </section>

      <section aria-labelledby="values-title" className="pb-16 lg:pb-24">
        <Container>
          <FadeIn>
            <SectionTitle id="values-title">Our Values</SectionTitle>
            <span aria-hidden="true" className="mx-auto mt-5 block h-px max-w-[720px] bg-linear-to-r from-transparent via-gold to-transparent" />
          </FadeIn>
          <StaggerGroup as="ul" className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:divide-x md:divide-gold/30">
            {values.map(({ icon: Icon, title }) => (
              <StaggerItem as="li" key={title} className="flex flex-col items-center gap-4 px-2 text-center">
                <IconDisc className="size-16">
                  <Icon className="size-7" strokeWidth={1.5} />
                </IconDisc>
                <h3 className="max-w-[7.5em] font-display text-[1.35rem] leading-tight font-semibold text-ink">{title}</h3>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      <SplitCtaBand
        id="about-cta-title"
        title="Designing Better Living Spaces"
        text="With passion, creativity, and unmatched quality."
        image="aboutCta"
      >
        <ArrowButton href="/contact">Contact Us</ArrowButton>
      </SplitCtaBand>
    </main>
  );
}
