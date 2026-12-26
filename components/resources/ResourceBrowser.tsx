"use client";

import Link from "next/link";
import { useState } from "react";
import DownloadButton from "@/components/catalog/DownloadButton";
import { buttonClasses } from "@/components/ui/Button";
import ImageSlot from "@/components/ui/ImageSlot";
import { ArrowRightIcon } from "@/components/ui/Icons";
import type { ImageKey } from "@/lib/images";
import { downloads, resourceFilters, type ResourceType } from "@/lib/resources";

export type GuideCard = { slug: string; title: string; image: ImageKey };

const files = [downloads.catalog, downloads.installation, downloads.specifications, downloads.brochure];

/** Filterable grid: downloadable files first, then the online guides. */
export default function ResourceBrowser({ guides }: { guides: GuideCard[] }) {
  const [filter, setFilter] = useState<ResourceType | "all">("all");
  const shownFiles = files.filter((file) => filter === "all" || file.type === filter);
  const shownGuides = filter === "all" || filter === "guides" ? guides : [];
  const count = shownFiles.length + shownGuides.length;

  return (
    <>
      <div role="group" aria-label="Filter resources" className="mt-6 flex flex-wrap gap-2.5">
        {resourceFilters.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className={`h-11 rounded-full px-5 text-[15px] font-bold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
              filter === value ? "bg-bronze text-white" : "bg-[#fdfbf7] text-ink ring-1 ring-gold/30 hover:ring-gold"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">
        {count} {count === 1 ? "resource" : "resources"} shown
      </p>

      <ul className="mt-8 grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {shownFiles.map((file) => (
          <ResourceCard key={file.id} title={file.title} image={file.image}>
            <DownloadButton resource={file} />
          </ResourceCard>
        ))}
        {shownGuides.map((guide) => (
          <ResourceCard key={guide.slug} title={guide.title} image={guide.image}>
            <Link href={`/resources/${guide.slug}`} aria-label={`Read guide: ${guide.title}`} className={buttonClasses("outlineDark", "sm")}>
              Read Guide
              <ArrowRightIcon className="size-4" strokeWidth={2} />
            </Link>
          </ResourceCard>
        ))}
      </ul>
    </>
  );
}

function ResourceCard({ title, image, children }: { title: string; image: ImageKey; children: React.ReactNode }) {
  return (
    <li className="group flex animate-[mq-fade_0.4s_ease-out_both] rounded-[10px] bg-[#fdfbf7] p-3 max-sm:gap-3 sm:flex-col shadow-[0_16px_34px_-24px_rgba(33,25,20,0.5)] ring-1 ring-gold/25 motion-reduce:animate-none">
      <div className="relative overflow-hidden rounded-[6px] max-sm:w-[36%] max-sm:shrink-0 sm:aspect-[1056/800]">
        <ImageSlot name={image} layout="fill" sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col py-1 sm:px-2 sm:pt-4 sm:pb-2">
        <h3 className="font-display text-[1.25rem] leading-snug sm:text-[1.4rem] font-semibold text-balance text-ink">{title}</h3>
        <div className="mt-auto pt-4">{children}</div>
      </div>
    </li>
  );
}
