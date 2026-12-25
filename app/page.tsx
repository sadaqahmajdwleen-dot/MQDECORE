import Hero from "@/components/home/Hero";
import heroBackground from "@/public/images/hero-luxury-living-room.png";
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
      {/* The approved Hero keeps its original colours (see .legacy-hero-palette in globals.css). */}
      <div className="legacy-hero-palette">
        <Hero backgroundImage={{ src: heroBackground, alt: "" }} />
      </div>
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
