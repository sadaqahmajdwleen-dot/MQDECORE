import Container from "./Container";

/**
 * Instant placeholder shown while a dynamic page resolves its URL params during
 * client navigation (Cache Components). Mirrors the dark hero + content rhythm.
 */
export default function PageSkeleton({ variant = "hero" }: { variant?: "hero" | "detail" }) {
  return (
    <main id="main-content" aria-busy="true" className="flex-1">
      <span className="sr-only">Loading…</span>
      {variant === "hero" ? (
        <div className="h-[380px] bg-espresso lg:h-[440px]" />
      ) : (
        <>
          <div className="h-16 bg-espresso lg:h-[76px]" />
          <Container className="grid gap-10 pt-16 lg:grid-cols-2">
            <div className="aspect-square animate-pulse rounded-2xl bg-neutral-200 motion-reduce:animate-none" />
            <div className="space-y-4 pt-4">
              <div className="h-4 w-32 animate-pulse rounded bg-neutral-200 motion-reduce:animate-none" />
              <div className="h-10 w-3/4 animate-pulse rounded bg-neutral-200 motion-reduce:animate-none" />
              <div className="h-24 animate-pulse rounded bg-neutral-200 motion-reduce:animate-none" />
            </div>
          </Container>
        </>
      )}
      <div className="min-h-[50vh]" />
    </main>
  );
}
