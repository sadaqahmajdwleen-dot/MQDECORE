import Hero from "@/components/home/Hero";
import NationwideCoverage from "@/components/home/NationwideCoverage";
import ProductCollections from "@/components/home/ProductCollections";
import Projects from "@/components/home/Projects";
import Solutions from "@/components/home/Solutions";
import Statistics from "@/components/home/Statistics";
import TestimonialsAndFaq from "@/components/home/TestimonialsAndFaq";

export default function Home() {
  return (
    <main className="flex-1">
      <Hero />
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
