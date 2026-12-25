import type { ReactNode } from "react";

type SectionIntroProps = {
  id: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  tone?: "light" | "dark";
  align?: "left" | "center";
  /** Optional element on the right (desktop), e.g. a link. */
  aside?: ReactNode;
};

/** Eyebrow + serif title used by every Products-page section. */
export default function SectionIntro({
  id,
  eyebrow,
  title,
  description,
  tone = "light",
  align = "left",
  aside,
}: SectionIntroProps) {
  const dark = tone === "dark";
  const centered = align === "center";
  return (
    <div className={`flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${centered ? "items-center text-center md:flex-col md:items-center" : ""}`}>
      <div className={centered ? "max-w-[640px]" : "max-w-[620px]"}>
        <p
          className={`flex items-center gap-3 text-[11px] font-semibold tracking-[0.26em] uppercase ${centered ? "justify-center" : ""} ${
            dark ? "text-champagne" : "text-antique-deep"
          }`}
        >
          <span aria-hidden="true" className="h-px w-8 bg-antique" />
          {eyebrow}
          {centered && <span aria-hidden="true" className="h-px w-8 bg-antique" />}
        </p>
        <h2
          id={id}
          className={`mt-4 font-display text-[2rem] leading-[1.1] font-semibold text-balance sm:text-[2.6rem] ${dark ? "text-white" : "text-onyx"}`}
        >
          {title}
        </h2>
        {description && (
          <p className={`mt-4 text-[15px] leading-7 ${dark ? "text-white/70" : "text-neutral-600"}`}>{description}</p>
        )}
      </div>
      {aside}
    </div>
  );
}
