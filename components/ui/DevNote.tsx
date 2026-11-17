import type { ReactNode } from "react";

/**
 * Development-only annotation for content that is hidden from the public site
 * until verified (statistics, sample reviews, unconfirmed claims).
 * Renders nothing in production builds.
 */
export default function DevNote({ children, className = "" }: { children: ReactNode; className?: string }) {
  if (process.env.NODE_ENV === "production") return null;
  return (
    <p
      className={`flex items-center gap-2 text-[11px] font-medium tracking-wide text-[#8a6446] ${className}`}
    >
      <span aria-hidden="true" className="shrink-0 rounded-sm bg-[#8a6446]/10 px-1.5 py-0.5 text-[10px] whitespace-nowrap uppercase">
        Dev only
      </span>
      {children}
    </p>
  );
}
