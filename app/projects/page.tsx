import type { Metadata } from "next";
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

/** Add more keys here (and in lib/images.ts) to extend the gallery. */
const gallery: ImageKey[] = [
  "projectsGallery1",
  "projectsGallery2",
  "projectsGallery3",
  "projectsGallery4",
  "projectsGallery5",
  "projectsGallery6",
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
            {gallery.map((name) => (
              <StaggerItem as="li" key={name} className="group relative overflow-hidden rounded-[10px]">
                <ImageSlot name={name} sizes="(min-width: 1024px) 420px, 50vw" />
                {/* Hover: the image darkens slightly and a gold frame draws inward. */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-espresso/0 transition-colors duration-500 group-hover:bg-espresso/20"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 scale-105 rounded-[4px] border border-gold-light opacity-0 transition-[opacity,transform] duration-500 ease-out group-hover:scale-100 group-hover:opacity-100 motion-reduce:transform-none"
                />
              </StaggerItem>
            ))}
          </StaggerGroup>

          <FadeIn className="mt-10 lg:mt-12">
            <DarkStatBar label="Project statistics" stats={projectStatistics} />
          </FadeIn>
        </Container>
      </section>
    </main>
  );
}
