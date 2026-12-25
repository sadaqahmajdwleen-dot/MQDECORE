import type { ReactNode } from "react";

type OrnamentHeadingProps = {
  id: string;
  children: ReactNode;
  tone?: "light" | "dark";
  /** Optional element on the right on wide screens, e.g. “View All Products”. */
  aside?: ReactNode;
};

/** Centred serif section title framed by gold hairlines (Products page). */
export default function OrnamentHeading({ id, children, tone = "light", aside }: OrnamentHeadingProps) {
  const dark = tone === "dark";
  return (
    <div className="relative flex flex-col items-center gap-3 md:block">
      <div className="flex items-center justify-center gap-4 sm:gap-6">
        <span aria-hidden="true" className="h-px w-10 bg-linear-to-r from-transparent to-gold sm:w-24 lg:w-32" />
        <h2
          id={id}
          className={`font-display text-[1.85rem] leading-tight font-medium text-balance sm:text-[2.3rem] ${
            dark ? "text-gold-light" : "text-espresso"
          }`}
        >
          {children}
        </h2>
        <span aria-hidden="true" className="h-px w-10 bg-linear-to-l from-transparent to-gold sm:w-24 lg:w-32" />
      </div>
      {aside && <div className="md:absolute md:top-1/2 md:right-0 md:-translate-y-1/2">{aside}</div>}
    </div>
  );
}
