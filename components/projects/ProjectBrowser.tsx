"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { EASE_OUT } from "@/components/motion/Reveal";
import { MapPinIcon } from "@/components/ui/Icons";
import { projectCategories, type PortfolioProject } from "@/lib/projects-data";
import ProjectPlaceholder from "./ProjectPlaceholder";
import { useReplayInView } from "@/components/motion/useReplayInView";

const ALL = "all";

function normalize(value: string | null) {
  return value && projectCategories.some((c) => c.slug === value) ? value : ALL;
}

type ViewProps = {
  projects: PortfolioProject[];
  urlCategory: string | null;
  /** Shows a "Sample project" tag while the portfolio is unverified. */
  isSample: boolean;
};

/** Reads `?category=` from the URL. Must be rendered inside <Suspense>. */
export function ProjectBrowser(props: Omit<ViewProps, "urlCategory">) {
  const params = useSearchParams();
  return <ProjectBrowserView {...props} urlCategory={params.get("category")} />;
}

export function ProjectBrowserView({ projects, urlCategory, isSample }: ViewProps) {
  const fromUrl = normalize(urlCategory);
  const [category, setCategory] = useState(fromUrl);
  const [syncedUrl, setSyncedUrl] = useState(fromUrl);
  const gridRef = useRef<HTMLUListElement>(null);
  // Replays when the grid re-enters the viewport (shared trigger, see components/motion).
  const inView = useReplayInView(gridRef, { amount: 0.1 });

  if (fromUrl !== syncedUrl) {
    setSyncedUrl(fromUrl);
    setCategory(fromUrl);
  }

  const select = (slug: string) => {
    setCategory(slug);
    setSyncedUrl(slug);
    window.history.replaceState(null, "", slug === ALL ? "/projects" : `/projects?category=${slug}`);
  };

  const visible = category === ALL ? projects : projects.filter((p) => p.category === category);
  const labelFor = (slug: string) => projectCategories.find((c) => c.slug === slug)?.label ?? slug;

  return (
    <div>
      <div role="group" aria-label="Filter projects by category" className="flex flex-wrap justify-center gap-2.5">
        {projectCategories.map((item) => {
          const active = item.slug === category;
          return (
            <button
              key={item.slug}
              type="button"
              aria-pressed={active}
              onClick={() => select(item.slug)}
              className={`relative h-10 rounded-full px-5 text-[13px] font-semibold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                active ? "text-white" : "bg-white text-espresso ring-1 ring-black/10 hover:text-gold-dark hover:ring-gold/50"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="project-filter-pill"
                  className="absolute inset-0 rounded-full bg-gold"
                  transition={{ duration: 0.4, ease: EASE_OUT }}
                />
              )}
              <span className="relative">{item.label}</span>
            </button>
          );
        })}
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        Showing {visible.length} {visible.length === 1 ? "project" : "projects"}
      </p>

      <motion.ul ref={gridRef} layout className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visible.map((project, index) => (
            <motion.li
              key={project.slug}
              layout
              initial={{ opacity: 0, y: 28 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 28, transition: { duration: 0 } }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.25 } }}
              transition={{ duration: 0.65, delay: Math.min(index, 6) * 0.1, ease: EASE_OUT }}
            >
              <article className="group hover-lift h-full overflow-hidden rounded-xl bg-white shadow-[0_10px_30px_-18px_rgba(33,23,17,0.45)] ring-1 ring-black/[0.04]">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <div className="zoom-media absolute inset-0">
                    {project.image ? (
                      <Image
                        src={project.image.src}
                        alt={project.image.alt}
                        fill
                        sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    ) : (
                      <ProjectPlaceholder kind={project.placeholder} />
                    )}
                  </div>
                  <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-espresso shadow-sm">
                    {labelFor(project.category)}
                  </span>
                  {isSample && (
                    <span className="absolute top-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white uppercase">
                      Sample project
                    </span>
                  )}
                </div>
                <div className="px-5 py-4">
                  <h2 className="font-display text-lg font-semibold text-espresso">{project.name}</h2>
                  {project.location && (
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-neutral-500">
                      <MapPinIcon className="size-3.5 text-gold" />
                      {project.location}
                    </p>
                  )}
                </div>
              </article>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {visible.length === 0 && (
        <p className="mt-6 rounded-xl border border-dashed border-neutral-300 px-6 py-12 text-center text-sm text-neutral-600">
          No {labelFor(category).toLowerCase()} projects to show yet.{" "}
          <button type="button" onClick={() => select(ALL)} className="font-semibold text-gold-dark hover:text-gold">
            View all projects
          </button>
        </p>
      )}
    </div>
  );
}
