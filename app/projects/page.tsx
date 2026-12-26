import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import ImageSlot from "@/components/ui/ImageSlot";
import PageHero from "@/components/ui/PageHero";
import { DarkStatBar } from "@/components/ui/StatBar";
import { projectStatistics } from "@/lib/company";
import type { ImageKey } from "@/lib/images";

export const metadata: Metadata = {
  title: "Our Projects",
  description: "Turning ideas into beautiful realities: a gallery of interiors by MQ Modern Decor.",
  alternates: { canonical: "/projects" },
};

/** Each tile links to the surface it shows. Add more here (and in lib/images.ts) to extend the gallery. */
const gallery: { image: ImageKey; surface: string; space: string; slug: string }[] = [
  { image: "projectsGallery1", surface: "Gold Ribbon", space: "TV wall", slug: "sm-17-gold-ribbon" },
  { image: "projectsGallery2", surface: "Copper Night", space: "Office", slug: "sm-33-copper-night" },
  { image: "projectsGallery3", surface: "Botanical Blue", space: "Hallway", slug: "sm-38-botanical-blue" },
  { image: "projectsGallery4", surface: "Alpine Noir", space: "Entrance", slug: "sm-11-alpine-noir" },
  { image: "projectsGallery5", surface: "Gold Mirror", space: "TV wall", slug: "as-02-gold-mirror" },
  { image: "projectsGallery6", surface: "Calacatta Smoke", space: "Reception", slug: "sm-12-calacatta-smoke" },
];

export default function ProjectsPage() {
  return (
    <main id="main-content" className="flex-1">
      <PageHero image="projectsHero" title="Our Projects" subtitle="Turning Ideas into Beautiful Realities." />

      <section aria-labelledby="gallery-title" className="py-10 lg:py-14">
        <Container>
          <h2 id="gallery-title" className="sr-only">
            Projects gallery
          </h2>
          <StaggerGroup as="ul" amount={0.05} stagger={0.07} className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5">
            {gallery.map(({ image, surface, space, slug }) => (
              <StaggerItem as="li" key={image}>
                <Link
                  href={`/products/${slug}`}
                  className="group relative block overflow-hidden rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
                >
                  <ImageSlot name={image} sizes="(min-width: 1024px) 420px, 50vw" />
                  <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-espresso/90 via-espresso/60 to-transparent px-4 pt-12 pb-3 sm:px-5 sm:pb-4">
                    <span className="block font-display text-[1.15rem] leading-tight font-medium text-white sm:text-[1.4rem]">{surface}</span>
                    <span className="mt-0.5 block text-sm text-gold-light">{space}</span>
                  </span>
                  {/* Hover: a gold frame draws inward. */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-3 scale-105 rounded-[4px] border border-gold-light opacity-0 transition-[opacity,transform] duration-500 ease-out group-hover:scale-100 group-hover:opacity-100 motion-reduce:transform-none"
                  />
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>
          <p className="mt-4 text-[15px] text-ink-soft">Design previews of MQ Decor surfaces. Select one to see the product.</p>

          <FadeIn className="mt-10 lg:mt-12">
            <DarkStatBar label="Project statistics" stats={projectStatistics} />
          </FadeIn>
        </Container>
      </section>
    </main>
  );
}
