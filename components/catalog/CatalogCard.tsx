"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import ImageSlot from "@/components/ui/ImageSlot";
import { IconDisc } from "@/components/ui/IconFeatures";
import { ArrowRightIcon, DownloadIcon } from "@/components/ui/Icons";
import type { ImageKey } from "@/lib/images";
import type { DownloadResource } from "@/lib/resources";

/** The button that opened the notice is gone, so keyboard focus moves to the link that replaced it. */
const focusOnMount = (link: HTMLAnchorElement | null) => link?.focus({ preventScroll: true });

type CatalogCardProps = {
  title: string;
  image: ImageKey;
  icon: ReactNode;
  resource: DownloadResource;
};

/** Large catalog category: photo, title bar and a download action for its file. */
export default function CatalogCard({ title, image, icon, resource }: CatalogCardProps) {
  const [explained, setExplained] = useState(false);
  const action = (
    <>
      <span>
        <span className="block font-display text-[1.5rem] leading-tight font-medium text-white sm:text-[1.75rem]">{title}</span>
        <span className="mt-1.5 flex items-center gap-2 text-[15px] text-gold-light">
          <DownloadIcon className="size-4" strokeWidth={1.8} />
          Download
        </span>
      </span>
      <IconDisc className="size-12 transition-colors duration-300 group-hover:bg-gold-light sm:size-14">{icon}</IconDisc>
    </>
  );
  const actionClass =
    "flex w-full items-center justify-between gap-4 text-left after:absolute after:inset-0 after:rounded-[10px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-gold-light";

  return (
    <article className="group relative overflow-hidden rounded-[10px] transition-shadow duration-500 hover:shadow-[0_26px_46px_-26px_rgba(33,25,20,0.7)]">
      <ImageSlot name={image} sizes="(min-width: 640px) 50vw, 100vw" />
      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-espresso via-espresso/85 via-50% to-transparent px-5 pt-24 pb-5 sm:px-7 sm:pb-6">
        {resource.file ? (
          <a href={resource.file} download className={actionClass}>
            {action}
          </a>
        ) : explained ? (
          <h2 className="font-display text-[1.5rem] leading-tight font-medium text-white sm:text-[1.75rem]">{title}</h2>
        ) : (
          <button type="button" onClick={() => setExplained(true)} className={actionClass}>
            {action}
          </button>
        )}
        <div role="status">
          {explained && (
            <p className="mt-1.5 text-[15px] leading-6 text-white/85">
              This file isn&rsquo;t published yet.{" "}
              <Link ref={focusOnMount} href={resource.alternative.href} className="inline-flex items-center gap-1 font-bold text-gold-light underline underline-offset-4 hover:text-white">
                {resource.alternative.label}
                <ArrowRightIcon className="size-3.5" strokeWidth={2} />
              </Link>
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
