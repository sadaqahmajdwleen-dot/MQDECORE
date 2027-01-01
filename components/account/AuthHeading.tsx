import type { ReactNode } from "react";

export default function AuthHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mt-8 mb-6">
      <h1 className="font-display text-[2.1rem] leading-tight font-semibold text-balance text-espresso sm:text-[2.4rem]">{title}</h1>
      {children && <p className="mt-2 text-base leading-7 text-ink-soft">{children}</p>}
    </div>
  );
}

/** Keeps the height of the form while the page checks the login. */
export function FormSkeleton({ fields }: { fields: number }) {
  return (
    <div aria-busy="true" className="mt-10 space-y-4">
      <span className="sr-only">Loading…</span>
      {Array.from({ length: fields }, (_, index) => (
        <div key={index} className="h-14 animate-pulse rounded-[6px] bg-[#e9dfcd] motion-reduce:animate-none" />
      ))}
    </div>
  );
}
