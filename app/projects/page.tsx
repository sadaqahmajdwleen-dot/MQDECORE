import type { Metadata } from "next";
import HeroPhoto from "@/components/ui/HeroPhoto";
import interiorLounge from "@/public/images/brand/interior-lounge.jpg";
import { Suspense } from "react";
import { FadeIn } from "@/components/motion/Reveal";
import { ProjectBrowser, ProjectBrowserView } from "@/components/projects/ProjectBrowser";
import ButtonLink from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import CtaBanner from "@/components/ui/CtaBanner";
import { ImageIcon } from "@/components/ui/Icons";
import PageHero from "@/components/ui/PageHero";
import { projectPortfolio } from "@/lib/projects-data";
import { quoteLink } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Our Projects",
  description: "Real spaces, real results — wall and ceiling panel projects by MQ Modern Decor.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  // Sample (unverified) projects must never appear on the public site.
  const showPortfolio = projectPortfolio.verified || process.env.NODE_ENV !== "production";
  const browserProps = { projects: projectPortfolio.items, isSample: !projectPortfolio.verified };

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        title="Our Projects"
        subtitle="Real Spaces. Real Results."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Projects" }]}
        backdrop={<HeroPhoto src={interiorLounge} position="center" />}
      />

      <section aria-label="Project portfolio" className="pt-14 pb-4 lg:pt-16">
        <Container>
          {showPortfolio ? (
            <Suspense fallback={<ProjectBrowserView {...browserProps} urlCategory={null} />}>
              <ProjectBrowser {...browserProps} />
            </Suspense>
          ) : (
            <FadeIn className="mx-auto flex max-w-xl flex-col items-center rounded-lg bg-white px-8 py-14 text-center ring-1 ring-black/5">
              <ImageIcon className="size-10 text-gold" />
              <h2 className="mt-4 font-display text-2xl font-semibold text-espresso">
                Our portfolio is coming soon
              </h2>
              <p className="mt-2 text-sm leading-6 text-neutral-600">
                We&apos;re preparing photography of recent installations. In the meantime, our team can
                share examples relevant to your project.
              </p>
              <ButtonLink href="/contact#contact-form" className="mt-6">
                Ask for Examples
              </ButtonLink>
            </FadeIn>
          )}
        </Container>
      </section>

      <CtaBanner
        title="Have a Project in Mind?"
        text="Let's bring your vision to life."
        cta={{ label: quoteLink.label, href: quoteLink.href }}
      />
    </main>
  );
}
