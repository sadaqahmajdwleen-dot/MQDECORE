import type { Metadata } from "next";
import ButtonLink from "@/components/ui/Button";
import Container from "@/components/ui/Container";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main-content" className="flex flex-1 items-center bg-espresso pt-28 pb-24 lg:pt-36">
      <Container className="text-center">
        <p className="hero-enter text-[11px] font-semibold tracking-[0.2em] text-gold uppercase">Error 404</p>
        <h1 className="hero-enter mt-4 font-display text-4xl font-semibold text-white sm:text-5xl">
          This page could not be found
        </h1>
        <p className="hero-enter mx-auto mt-4 max-w-md text-[15px] leading-7 text-white/75">
          The page may have moved. Explore our collections or get in touch with our team.
        </p>
        <div className="hero-enter mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/products">Explore Products</ButtonLink>
          <ButtonLink href="/" variant="outline">
            Back to Home
          </ButtonLink>
        </div>
      </Container>
    </main>
  );
}
