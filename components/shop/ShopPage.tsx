import type { ReactNode } from "react";
import Breadcrumbs, { type Crumb } from "@/components/ui/Breadcrumbs";
import Container from "@/components/ui/Container";

/** Page frame for cart, favorites, checkout and terms, matching the product pages. */
export default function ShopPage({ title, crumbs, children }: { title: string; crumbs: Crumb[]; children: ReactNode }) {
  return (
    <main id="main-content" className="flex-1 bg-linen">
      {/* Dark strip behind the overhanging header logo */}
      <div className="h-6 bg-onyx lg:h-8" />
      <Container className="pt-8 pb-20 lg:pt-10 lg:pb-24">
        <Breadcrumbs tone="dark" items={[{ label: "Home", href: "/" }, ...crumbs]} />
        <h1 className="mt-5 font-display text-[2.3rem] leading-tight font-semibold text-balance text-espresso sm:text-[2.8rem]">{title}</h1>
        <div className="mt-8">{children}</div>
      </Container>
    </main>
  );
}

export function EmptyState({ icon, title, text, children }: { icon: ReactNode; title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-lg bg-white px-6 py-16 text-center ring-1 ring-[#e7dfd0] sm:py-20">
      <span className="flex size-20 items-center justify-center rounded-full bg-espresso text-gold-light">{icon}</span>
      <h2 className="mt-6 font-display text-[1.8rem] leading-tight font-semibold text-balance text-espresso">{title}</h2>
      <p className="mt-2 max-w-[440px] text-base leading-7 text-ink-soft">{text}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}

export function ListSkeleton() {
  return (
    <div aria-busy="true" className="grid gap-4">
      <span className="sr-only">Loading…</span>
      {[0, 1, 2].map((row) => (
        <div key={row} className="h-32 animate-pulse rounded-lg bg-[#e9dfcd] motion-reduce:animate-none" />
      ))}
    </div>
  );
}
