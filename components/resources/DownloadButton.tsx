"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonClasses } from "@/components/ui/Button";
import { ArrowRightIcon, DownloadIcon } from "@/components/ui/Icons";
import type { DownloadResource } from "@/lib/resources";

/** The button that opened the notice is gone, so keyboard focus moves to the link that replaced it. */
const focusOnMount = (link: HTMLAnchorElement | null) => link?.focus({ preventScroll: true });

/**
 * Downloads the file when lib/resources.ts has one. Otherwise it says the file
 * isn't published yet and offers the closest working alternative.
 */
export default function DownloadButton({ resource }: { resource: DownloadResource }) {
  const [explained, setExplained] = useState(false);
  const label = (
    <>
      Download
      <DownloadIcon className="size-4" strokeWidth={2} />
    </>
  );
  const className = buttonClasses("primary", "sm");

  if (resource.file) {
    return (
      <a href={resource.file} download aria-label={`Download ${resource.title}`} className={className}>
        {label}
      </a>
    );
  }

  return (
    <div>
      {!explained && (
        <button type="button" onClick={() => setExplained(true)} aria-label={`Download ${resource.title}`} className={className}>
          {label}
        </button>
      )}
      <div role="status">
        {explained && (
          <p className="text-[15px] leading-6 text-ink-soft">
            This file isn&rsquo;t published yet.{" "}
            <Link ref={focusOnMount} href={resource.alternative.href} className="inline-flex items-center gap-1 font-bold text-gold-dark underline underline-offset-4 hover:text-ink">
              {resource.alternative.label}
              <ArrowRightIcon className="size-3.5" strokeWidth={2} />
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
