"use client";

import Container from "@/components/ui/Container";
import ButtonLink, { buttonClasses } from "@/components/ui/Button";

/** Shown inside the normal header and footer when a page fails, for example while the database is unreachable. */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main-content" className="flex flex-1 items-center bg-espresso pt-28 pb-24 lg:pt-36">
      <Container className="text-center">
        <h1 className="font-display text-4xl font-medium text-balance text-gold-light sm:text-5xl">This page could not be loaded</h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-7 text-white/80">Nothing you saved is lost. Please try again in a moment.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={reset} className={buttonClasses()}>
            Try Again
          </button>
          <ButtonLink href="/" variant="outline">
            Back to Home
          </ButtonLink>
        </div>
      </Container>
    </main>
  );
}
