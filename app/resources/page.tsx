import type { Metadata } from "next";
import NewsletterBanner from "@/components/resources/NewsletterBanner";
import ResourceBrowser from "@/components/resources/ResourceBrowser";
import Container from "@/components/ui/Container";
import PageHero from "@/components/ui/PageHero";
import { articles } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Resources",
  description: "Guides, brochures, specifications and catalogs from MQ Modern Decor.",
  alternates: { canonical: "/resources" },
};

export default function ResourcesPage() {
  // The installation article is already offered by the Installation Guide card.
  const guides = articles
    .filter((article) => article.slug !== "wall-panel-installation-guide")
    .map(({ slug, title, image }) => ({ slug, title, image }));

  return (
    <main id="main-content" className="flex-1">
      <PageHero image="resourcesHero" title="Resources" subtitle="Explore our guides, brochures and resources." />

      <section aria-labelledby="resources-title" className="py-14 lg:py-20">
        <Container>
          <h2 id="resources-title" className="font-display text-[2.2rem] leading-tight font-semibold text-ink lg:text-[2.6rem]">
            Our Resources
          </h2>
          <ResourceBrowser guides={guides} />
        </Container>
      </section>

      <NewsletterBanner />
    </main>
  );
}
