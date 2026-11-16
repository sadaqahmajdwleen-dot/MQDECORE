import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import ProjectCard from "@/components/projects/ProjectCard";
import { projectHighlights, projectsContent } from "@/lib/site-data";

export default function Projects() {
  const { eyebrow, title, viewAll } = projectsContent;

  return (
    <section aria-labelledby="projects-title" className="pb-12 lg:pb-14">
      <Container>
        <SectionHeading
          id="projects-title"
          eyebrow={eyebrow}
          title={title}
          size="md"
          // The "View All" link only appears once the Projects page exists.
          link={viewAll.href ? { label: viewAll.label, href: viewAll.href } : undefined}
        />

        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-3.5">
          {projectHighlights.map((project) => (
            <li key={project.slug}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
