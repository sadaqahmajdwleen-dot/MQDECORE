import type { Metadata } from "next";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import AnnouncementTicker from "@/components/ui/AnnouncementTicker";
import ArrowButton from "@/components/ui/ArrowButton";
import CollectionCard from "@/components/ui/CollectionCard";
import Container from "@/components/ui/Container";
import { CenteredCtaBand } from "@/components/ui/CtaBand";
import { BuildingIcon, GlobeIcon, LayersIcon, RulerIcon, UsersIcon } from "@/components/ui/Icons";
import PageHero from "@/components/ui/PageHero";
import SectionTitle from "@/components/ui/SectionTitle";
import { LightStatBar } from "@/components/ui/StatBar";
import { homeCollections } from "@/lib/collections";
import { homeStatistics } from "@/lib/company";
import { quoteLink } from "@/lib/site-data";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const statIcons = [BuildingIcon, GlobeIcon, LayersIcon, UsersIcon, RulerIcon];

export default function Home() {
  return (
    <main id="main-content" className="flex-1">
      <div className="relative">
        <PageHero
          size="home"
          image="homeHero"
          title="Elevate Your Space with Elegance"
          subtitle="Timeless Design. Exceptional Quality."
        >
          <ArrowButton href="/products" size="lg">
            Explore Collection
          </ArrowButton>
        </PageHero>
        {/* Bridges the two sections: centred on the hero's bottom edge, over the top of the statistics card. */}
        <AnnouncementTicker
          message="NOW SHIPPING TO ALL 50 U.S. STATES!"
          className="absolute inset-x-0 bottom-0 z-20 translate-y-1/2"
        />
      </div>

      <Container className="relative z-10 mt-2">
        <LightStatBar
          label="MQ Decor in numbers"
          stats={homeStatistics.map((stat, index) => ({ ...stat, icon: statIcons[index] }))}
        />
      </Container>

      <section aria-labelledby="collections-title" className="py-16 lg:py-20">
        <Container>
          <FadeIn>
            <SectionTitle id="collections-title">Our Featured Collections</SectionTitle>
          </FadeIn>
          <StaggerGroup as="ul" className="mt-9 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {homeCollections.map((collection) => (
              <StaggerItem as="li" key={collection.title}>
                <CollectionCard {...collection} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      <CenteredCtaBand
        id="home-cta-title"
        title="Let’s Bring Your Vision to Life"
        text="Explore our collection and contact our team."
        leftImage="homeCtaLeft"
        rightImage="homeCtaRight"
      >
        <ArrowButton href={quoteLink.href} size="lg">
          {quoteLink.label}
        </ArrowButton>
      </CenteredCtaBand>
    </main>
  );
}
