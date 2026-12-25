import type { Metadata } from "next";
import HeroPhoto from "@/components/ui/HeroPhoto";
import interiorMarbleWall from "@/public/images/brand/interior-marble-wall.jpg";
import { StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import ArticleCard from "@/components/resources/ArticleCard";
import NewsletterBanner from "@/components/resources/NewsletterBanner";
import Container from "@/components/ui/Container";
import PageHero from "@/components/ui/PageHero";
import { articles } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Resources & Blog",
  description:
    "Expert insights and design ideas: guides to acoustic slat panels, PVC marble, installation, maintenance and choosing wall panels.",
  alternates: { canonical: "/resources" },
};

export default function ResourcesPage() {
  return (
    <main id="main-content" className="flex-1">
      <PageHero
        title="Resources & Blog"
        subtitle="Expert insights. Design ideas."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Resources" }]}
        backdrop={<HeroPhoto src={interiorMarbleWall} position="center" />}
      />

      <section aria-label="Articles" className="pt-14 lg:pt-16">
        <Container>
          <StaggerGroup as="ul" stagger={0.1} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <StaggerItem as="li" key={article.slug}>
                <ArticleCard article={article} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      <NewsletterBanner />
    </main>
  );
}
