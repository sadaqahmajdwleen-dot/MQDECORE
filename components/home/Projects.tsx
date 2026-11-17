import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import ProjectCard from "@/components/projects/ProjectCard";
import { projectHighlights, projectsContent } from "@/lib/site-data";

/**
 * Editorial gallery: on desktop a 12-column grid alternating 7/5 and 5/7 spans,
 * so the four images read as a composed spread rather than a strip of tiles.
 */
const spans = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7"];

export default function Projects() {
  const {
    verified,
    eyebrow,
    title,
    description,
    illustrationNote,
    verifiedEyebrow,
    verifiedTitle,
    viewAll,
  } = projectsContent;

  return (
    <section aria-labelledby="projects-title" className="py-20 sm:py-24 lg:py-28">
      <Container>
        <FadeIn>
          <SectionHeading
            id="projects-title"
            eyebrow={verified ? verifiedEyebrow : eyebrow}
            title={verified ? verifiedTitle : title}
            description={description}
            link={viewAll.href ? { label: viewAll.label, href: viewAll.href } : undefined}
          />
        </FadeIn>

        <StaggerGroup
          as="ul"
          stagger={0.1}
          className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:auto-rows-[clamp(270px,24vw,340px)] lg:grid-cols-12 lg:gap-5"
        >
          {projectHighlights.map((project, index) => (
            <StaggerItem as="li" key={project.slug} className={spans[index % spans.length]}>
              <ProjectCard project={project} />
            </StaggerItem>
          ))}
        </StaggerGroup>

        {!verified && (
          <p className="mt-5 text-xs text-neutral-500">{illustrationNote}</p>
        )}
      </Container>
    </section>
  );
}
