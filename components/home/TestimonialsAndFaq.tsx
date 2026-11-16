import { FadeIn } from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import { faqContent, testimonialsContent } from "@/lib/site-data";
import FAQ from "./FAQ";
import Testimonials from "./Testimonials";

/**
 * Shared section: Testimonials (left) | divider | FAQ (right).
 * Server Component — it passes plain data down to the client carousel.
 */
export default function TestimonialsAndFaq() {
  // Demo reviews must never appear on the public site.
  const showTestimonials =
    testimonialsContent.verified || process.env.NODE_ENV !== "production";

  return (
    <section aria-label="Customer feedback and frequently asked questions" className="pb-12 lg:pb-14">
      <Container>
        <FadeIn
          className={`grid gap-10 ${
            showTestimonials ? "lg:grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)] lg:gap-12" : ""
          }`}
        >
          {showTestimonials && (
            <>
              <Testimonials
                title={testimonialsContent.title}
                items={testimonialsContent.items}
                isSample={!testimonialsContent.verified}
              />
              {/* Thin vertical divider (desktop only) */}
              <div aria-hidden="true" className="hidden bg-neutral-200 lg:mt-12 lg:mb-8 lg:block" />
            </>
          )}

          <FAQ title={faqContent.title} items={faqContent.items} />
        </FadeIn>
      </Container>
    </section>
  );
}
