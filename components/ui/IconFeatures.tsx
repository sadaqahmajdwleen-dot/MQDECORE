import type { ReactNode } from "react";

/** Solid gold disc behind a line icon. */
export function IconDisc({ children, className = "size-14" }: { children: ReactNode; className?: string }) {
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-full bg-gold text-on-gold ${className}`}>
      {children}
    </span>
  );
}
