import { Suspense, type ReactNode } from "react";

/** Title plus private content, which loads behind a placeholder. */
export default function AccountPage({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <>
      <h1 className="font-display text-[2.1rem] leading-tight font-semibold text-balance text-espresso sm:text-[2.5rem]">{title}</h1>
      {intro && <p className="mt-2 max-w-[620px] text-base leading-7 text-ink-soft">{intro}</p>}
      <div className="mt-7">
        <Suspense fallback={<AccountSkeleton />}>{children}</Suspense>
      </div>
    </>
  );
}

export function AccountSkeleton() {
  return (
    <div aria-busy="true" className="h-56 animate-pulse rounded-lg bg-[#e9dfcd] motion-reduce:animate-none">
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export const panelClass = "rounded-lg bg-white p-5 ring-1 ring-[#e7dfd0] sm:p-7";
