import Hero from "@/components/home/Hero";
import heroBackground from "@/public/images/home-hero-mq-decor-living-room.jpg";
import NationwideCoverage from "@/components/home/NationwideCoverage";
import ProductCollections from "@/components/home/ProductCollections";
import Projects from "@/components/home/Projects";
import Solutions from "@/components/home/Solutions";
import Statistics from "@/components/home/Statistics";
import TestimonialsAndFaq from "@/components/home/TestimonialsAndFaq";

export default function Home() {
  return (
    <main id="main-content" className="flex-1">
      {/* Decorative backdrop behind the headline, so it carries no alt text. */}
      <Hero backgroundImage={{ src: heroBackground, alt: "" }} />
      <Statistics />
      <ProductCollections />
      <Solutions />
      <NationwideCoverage />
      <Projects />
      <TestimonialsAndFaq />
      {/* Remaining Homepage sections will be added in later phases. */}
    </main>
  ); 
}
