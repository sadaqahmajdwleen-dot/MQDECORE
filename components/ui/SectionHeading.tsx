import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRightIcon } from "@/components/ui/Icons";

type SectionHeadingProps = {
  /** Optional label above the title. The current page designs do not use one. */
  eyebrow?: string;
  /** Plain text, or JSX when a specific line break is needed. */
  title: ReactNode;
  /** Used for `aria-labelledby` on the parent section. */
  id: string;
  /** Optional supporting sentence under the title (kept to a readable measure). */
  description?: ReactNode;
  /** Optional link aligned to the right on wider screens, e.g. "View All Products". */
  link?: { label: string; href: string };
  /** `md` is a slightly smaller title used in split (image + text) layouts. */
  size?: "lg" | "md";
  /** `dark` for headings placed on espresso backgrounds. */
  tone?: "light" | "dark";
  className?: string;
};

const titleSizes = {
  lg: "text-[1.8rem] sm:text-[2.1rem] lg:text-[2.4rem]",
  md: "text-[1.65rem] sm:text-[1.85rem] lg:text-[2rem]",
};

/** Reusable section header: gold line + eyebrow, serif title, optional description and "View all" link. */
export default function SectionHeading({
  eyebrow,
  title,
  id,
  description,
  link,
  size = "lg",
  tone = "light",
  className = "",
}: SectionHeadingProps) {
  const dark = tone === "dark";

  return (
    <div className={`flex flex-wrap items-end justify-between gap-x-10 gap-y-4 ${className}`}>
      <div className="max-w-[640px]">
        {eyebrow && <p
          className={`flex items-center gap-4 text-[11px] font-semibold tracking-[0.24em] uppercase ${
            dark ? "text-gold-light" : "text-gold-dark"
          }`}
        >
          <span aria-hidden="true" className="h-px w-10 bg-gold" />
          {eyebrow}
        </p>}
        <h2
          id={id}
          className={`font-display leading-[1.12] font-semibold tracking-[-0.01em] text-balance ${
            dark ? "text-white" : "text-espresso"
          } ${titleSizes[size]}`}
        >
          {title}
        </h2>
        {description && (
          <p
            className={`mt-3.5 max-w-[560px] text-[15px] leading-7 ${
              dark ? "text-white/70" : "text-neutral-600"
            }`}
          >
            {description}
          </p>
        )}
      </div>

      {link && (
        <Link
          href={link.href}
          className={`group mb-1 inline-flex items-center gap-2 rounded-sm text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold ${
            dark ? "text-white hover:text-gold-light" : "text-espresso hover:text-gold-dark"
          }`}
        >
          <span className="link-draw pb-0.5">{link.label}</span>
          <ArrowRightIcon
            className="size-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
            strokeWidth={1.8}
          />
        </Link>
      )}
    </div>
  );
}
