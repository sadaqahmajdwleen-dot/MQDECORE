import type { Metadata } from "next";
import { FadeIn, ImageReveal, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import ArrowButton from "@/components/ui/ArrowButton";
import Container from "@/components/ui/Container";
import { CenteredCtaBand } from "@/components/ui/CtaBand";
import { IconDisc } from "@/components/ui/IconFeatures";
import { DeliveryIcon, GemIcon, RulerIcon, SupportIcon } from "@/components/ui/Icons";
import ImageSlot from "@/components/ui/ImageSlot";
import PageHero from "@/components/ui/PageHero";
import { quoteLink } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Our Solutions",
  description: "Tailored interior design and décor solutions for elegant, functional residential and commercial spaces.",
  alternates: { canonical: "/solutions" },
};

const features = [
  { icon: RulerIcon, title: "Custom Design Solutions" },
  { icon: SupportIcon, title: "Professional Support" },
  { icon: GemIcon, title: "Premium Quality Products" },
  { icon: DeliveryIcon, title: "On-Time Delivery" },
];

export default function SolutionsPage() {
  return (
    <main id="main-content" className="flex-1">
      <PageHero
        image="solutionsHero"
        title="Our Solutions"
        subtitle="Tailored solutions for elegant and functional spaces."
      />

      <section aria-labelledby="interior-title" className="pt-16 lg:pt-20">
        <Container>
          <div className="grid items-center gap-10 md:grid-cols-2 lg:gap-20">
            <FadeIn>
              <h2 id="interior-title" className="font-display text-[2.2rem] leading-tight font-semibold text-balance text-ink lg:text-[2.75rem]">
                Interior Design Solutions
              </h2>
              <p className="mt-5 max-w-[520px] text-[17px] leading-8 text-pretty text-ink-soft lg:text-lg lg:leading-9">
                From concept to completion, we provide comprehensive décor solutions for residential and
                commercial spaces.
              </p>
              <ArrowButton href="/solutions/residential" className="mt-8">
                Learn More
              </ArrowButton>
            </FadeIn>
            <ImageReveal className="relative aspect-[1400/800] rounded-[10px]">
              <ImageSlot name="solutionsInterior" layout="fill" sizes="(min-width: 768px) 50vw, 100vw" />
            </ImageReveal>
          </div>
        </Container>
      </section>

      <section aria-label="What we offer" className="pt-12 pb-16 lg:pt-16 lg:pb-24">
        <Container>
          <StaggerGroup as="ul" className="grid gap-x-10 border-t border-gold/40 sm:grid-cols-2 lg:gap-x-20">
            {features.map(({ icon: Icon, title }) => (
              <StaggerItem as="li" key={title} className="flex items-center gap-5 border-b border-gold/40 py-6 lg:py-7">
                <IconDisc>
                  <Icon className="size-6" strokeWidth={1.5} />
                </IconDisc>
                <h3 className="font-display text-[1.4rem] leading-tight font-semibold text-ink lg:text-[1.6rem]">{title}</h3>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      <CenteredCtaBand
        id="solutions-cta-title"
        title="Let’s Create Something Beautiful Together"
        text="Tell us about your space and our team will help you plan it."
        leftImage="solutionsCtaLeft"
        rightImage="solutionsCtaRight"
      >
        <ArrowButton href={quoteLink.href} size="lg">
          {quoteLink.label}
        </ArrowButton>
      </CenteredCtaBand>
    </main>
  );
}
