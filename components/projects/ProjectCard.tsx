import Image from "next/image";
import Link from "next/link";
import type { ProjectHighlight } from "@/lib/site-data";
import ProjectPlaceholder from "./ProjectPlaceholder";

type ProjectCardProps = {
  project: ProjectHighlight;
  /** Responsive `sizes` hint for next/image once real photos are added. */
  imageSizes?: string;
};

/**
 * Wide landscape project card with a white category label in the bottom-left.
 * Renders as a link only when `project.href` exists — never a broken or `#` link.
 */
export default function ProjectCard({
  project,
  imageSizes = "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw",
}: ProjectCardProps) {
  const { name, href, image, placeholder } = project;

  const content = (
    // `relative` makes this box the positioning reference for the absolute label;
    // `overflow-hidden` + `rounded-xl` clip the zooming image to the rounded shape.
    <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-neutral-200 shadow-[0_8px_22px_-12px_rgba(33,23,17,0.45)] transition-shadow duration-300 group-hover:shadow-[0_16px_32px_-14px_rgba(33,23,17,0.55)] sm:aspect-[2/1] xl:aspect-[2.75/1]">
      <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
        {image ? (
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes={imageSizes}
            className="object-cover"
          />
        ) : (
          <ProjectPlaceholder kind={placeholder} />
        )}
      </div>

      {/* Category label pinned to the bottom-left corner */}
      <h3 className="absolute bottom-3 left-3 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-espresso shadow-[0_4px_12px_-4px_rgba(0,0,0,0.35)] lg:bottom-3.5 lg:left-3.5 lg:text-[13px]">
        {name}
      </h3>
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
      >
        {content}
      </Link>
    );
  }

  return <article className="group">{content}</article>;
}
