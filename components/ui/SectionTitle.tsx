import type { ReactNode } from "react";

type SectionTitleProps = {
  id: string;
  children: ReactNode;
  tone?: "light" | "dark";
  /** Optional link at the right on wide screens, e.g. "View All Products". */
  aside?: ReactNode;
};

/** Centred serif section title, as used across the main pages. */
export default function SectionTitle({ id, children, tone = "light", aside }: SectionTitleProps) {
  return (
    <div className="relative flex flex-col items-center gap-3">
      <h2
        id={id}
        className={`text-center font-display text-[2rem] leading-tight font-semibold text-balance sm:text-[2.4rem] lg:text-[2.6rem] ${
          tone === "dark" ? "text-gold-light" : "text-ink"
        }`}
      >
        {children}
      </h2>
      {aside && <div className="md:absolute md:top-1/2 md:right-0 md:-translate-y-1/2">{aside}</div>}
    </div>
  );
}
