import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import type { ProjectHighlight } from "@/lib/site-data";
import ProjectPlaceholder from "./ProjectPlaceholder";

type ProjectCardProps = {
  project: ProjectHighlight;
  /** Responsive `sizes` hint for next/image once real photos are added. */
  imageSizes?: string;
  /** Sizing classes for the frame (aspect ratio or height). Fills its grid cell by default. */
  className?: string;
};

/**
 * Gallery card: full-bleed image with the sector and title set on a soft
 * gradient. Renders as a link only when `project.href` exists — never a broken
 * or `#` link.
 */
export default function ProjectCard({
  project,
  imageSizes = "(min-width: 1024px) 60vw, 100vw",
  className = "aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:h-full",
}: ProjectCardProps) {
  const { name, category, href, image, placeholder } = project;

  const content = (
    <div
      className={`relative isolate overflow-hidden rounded-[10px] bg-neutral-200 shadow-[0_12px_30px_-20px_rgba(33,23,17,0.6)] ring-1 ring-black/[0.05] ${className}`}
    >
      <div className="zoom-media absolute inset-0 -z-10">
        {image ? (
          <Image src={image.src} alt={image.alt} fill sizes={imageSizes} className="object-cover" />
        ) : (
          <ProjectPlaceholder kind={placeholder} />
        )}
      </div>

      {/* Readability gradient, deepening slightly on hover */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-espresso/85 via-espresso/25 via-40% to-transparent to-65% transition-opacity duration-500 group-hover:opacity-100 sm:opacity-90"
      />

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
        <div>
          <p className="text-[10.5px] font-semibold tracking-[0.18em] text-gold-light uppercase">{category}</p>
          <h3 className="mt-1.5 font-display text-xl leading-tight font-semibold text-white sm:text-2xl">{name}</h3>
        </div>
        {href && (
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/40 text-white transition-[background-color,border-color] duration-300 group-hover:border-gold group-hover:bg-gold"
          >
            <ArrowRightIcon
              className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
              strokeWidth={1.8}
            />
          </span>
        )}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="group block h-full rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
      >
        {content}
      </Link>
    );
  }

  return <article className="group h-full">{content}</article>;
}
