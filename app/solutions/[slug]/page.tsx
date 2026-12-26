import { Suspense } from "react";
import PageSkeleton from "@/components/ui/PageSkeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FadeIn, ImageReveal, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import CatalogProductCard from "@/components/products/CatalogProductCard";
import Container from "@/components/ui/Container";
import ArrowButton from "@/components/ui/ArrowButton";
import { SplitCtaBand } from "@/components/ui/CtaBand";
import ImageSlot from "@/components/ui/ImageSlot";
import { CheckCircleIcon } from "@/components/ui/Icons";
import PageHero from "@/components/ui/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import { products } from "@/lib/catalog";
import { getSolution, solutionDetails } from "@/lib/solutions-data";

export function generateStaticParams() {
  return solutionDetails.map((solution) => ({ slug: solution.slug }));
}

export async function generateMetadata({ params }: PageProps<"/solutions/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) return { title: "Solution not found" };
  return {
    title: `${solution.name} Solutions`,
    description: solution.summary,
    alternates: { canonical: `/solutions/${solution.slug}` },
  };
}

/**
 * `params` is read inside <Suspense> so client navigations between pages of this
 * route can show the skeleton instantly. Slugs from generateStaticParams are
 * still fully prerendered at build time.
 */
export default function SolutionPage({ params }: PageProps<"/solutions/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton variant="hero" />}>
      <SolutionPageContent params={params} />
    </Suspense>
  );
}

async function SolutionPageContent({ params }: { params: PageProps<"/solutions/[slug]">["params"] }) {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) notFound();

  // One product per suggested category, in the order listed for this sector.
  const suggested = solution.categories
    .map((category) => products.find((p) => p.category === category))
    .filter((p) => p !== undefined);

  const others = solutionDetails.filter((s) => s.slug !== solution.slug);

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        title={`${solution.name} Solutions`}
        subtitle={solution.tagline}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Solutions", href: "/solutions" },
          { label: solution.name },
        ]}
        image="solutionsHero"
      />

      <section aria-labelledby="overview-title" className="py-16 lg:py-24">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <ImageReveal className="relative aspect-[4/3] rounded-lg shadow-[0_24px_50px_-28px_rgba(33,23,17,0.6)]">
              <ImageSlot name={solution.image} layout="fill" sizes="(min-width: 1024px) 50vw, 100vw" />
            </ImageReveal>
            <FadeIn delay={0.1}>
              <SectionHeading id="overview-title" title={solution.summary} size="md" />
              {solution.intro.map((paragraph) => (
                <p key={paragraph} className="mt-4 text-[15px] leading-7 text-neutral-700">
                  {paragraph}
                </p>
              ))}
              <h3 className="mt-7 text-sm font-semibold text-espresso">Typical spaces</h3>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {solution.spaces.map((space) => (
                  <li key={space} className="flex items-center gap-2 text-sm text-neutral-700">
                    <CheckCircleIcon className="size-4 shrink-0 text-gold" strokeWidth={1.8} />
                    {space}
                  </li>
                ))}
              </ul>
            </FadeIn>
          </div>
        </Container>
      </section>

      <section aria-labelledby="suggested-title" className="bg-[#ede5d8] py-16 lg:py-20">
        <Container>
          <FadeIn>
            <SectionHeading
              id="suggested-title"
              title="Products to Explore"
              link={{ label: "View All Products", href: "/products/all" }}
            />
          </FadeIn>
          <StaggerGroup as="ul" className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {suggested.map((product) => (
              <StaggerItem as="li" key={product.slug}>
                <CatalogProductCard product={product} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      <section aria-labelledby="other-title" className="py-16 lg:py-20">
        <Container>
          <FadeIn>
            <h2 id="other-title" className="font-display text-2xl font-semibold text-espresso">
              Other Solutions
            </h2>
          </FadeIn>
          <StaggerGroup as="ul" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((other) => (
              <StaggerItem as="li" key={other.slug}>
                <Link
                  href={`/solutions/${other.slug}`}
                  className="group hover-lift block h-full rounded-lg bg-white p-5 ring-1 ring-black/5"
                >
                  <h3 className="text-sm font-semibold text-espresso transition-colors group-hover:text-gold-dark">
                    {other.name}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-6 text-neutral-600">{other.summary}</p>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      <SplitCtaBand
        id="cta-title"
        image="aboutCta"
        title="Let's Create Your Dream Space"
        text={`Tell us about your ${solution.name.toLowerCase()} project and we'll recommend the right finishes.`}
      >
        <ArrowButton href="/contact#contact-form">Request a Quote</ArrowButton>
      </SplitCtaBand>
    </main>
  );
}
