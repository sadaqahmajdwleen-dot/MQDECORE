import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRightIcon } from "@/components/ui/Icons";

type SectionHeadingProps = {
  /** Small gold-lined label above the title, e.g. "Our Products". */
  eyebrow: string;
  /** Plain text, or JSX when a specific line break is needed. */
  title: ReactNode;
  /** Used for `aria-labelledby` on the parent section. */
  id: string;
  /** Optional link aligned to the right on wider screens, e.g. "View All Products". */
  link?: { label: string; href: string };
  /** `md` is a slightly smaller title used in split (image + text) layouts. */
  size?: "lg" | "md";
  className?: string;
};

const titleSizes = {
  lg: "text-[1.75rem] sm:text-[2rem] lg:text-[2.15rem]",
  md: "text-[1.6rem] sm:text-[1.75rem] lg:text-[1.8rem]",
};

/** Reusable section header: gold line + eyebrow, serif title, optional "View all" link. */
export default function SectionHeading({
  eyebrow,
  title,
  id,
  link,
  size = "lg",
  className = "",
}: SectionHeadingProps) {
  return (
    <div
      className={`flex flex-wrap items-end justify-between gap-x-6 gap-y-3 ${className}`}
    >
      <div>
        <p className="flex items-center gap-4 text-[11px] font-semibold tracking-[0.12em] text-espresso uppercase">
          <span aria-hidden="true" className="h-0.5 w-12 bg-gold" />
          {eyebrow}
        </p>
        <h2
          id={id}
          className={`mt-2 font-display leading-tight font-semibold text-espresso ${titleSizes[size]}`}
        >
          {title}
        </h2>
      </div>

      {link && (
        <Link
          href={link.href}
          className="group mb-1.5 inline-flex items-center gap-2 text-[13px] font-medium text-espresso transition-colors hover:text-gold-dark"
        >
          {link.label}
          <ArrowRightIcon
            className="size-4 transition-transform duration-300 group-hover:translate-x-1"
            strokeWidth={1.8}
          />
        </Link>
      )}
    </div>
  );
}
