import { FadeIn } from "@/components/motion/Reveal";
import ButtonLink from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import DevNote from "@/components/ui/DevNote";
import { ArrowRightIcon } from "@/components/ui/Icons";
import SectionHeading from "@/components/ui/SectionHeading";
import { faqContent, testimonialsContent } from "@/lib/site-data";
import FAQ from "./FAQ";
import Testimonials from "./Testimonials";

/**
 * Testimonials (only once genuine reviews are approved) followed by the FAQ.
 * The FAQ is laid out to stand on its own, so hiding the testimonials in
 * production leaves no gap. Server Component — passes plain data to the
 * client carousel.
 */
export default function TestimonialsAndFaq() {
  // Sample reviews must never appear on the public site; the code stays for when real ones exist.
  const showTestimonials =
    testimonialsContent.verified || process.env.NODE_ENV !== "production";

  return (
    <>
      {showTestimonials && (
        <section aria-label="Customer testimonials" className="pb-20 lg:pb-28">
          <Container className="max-w-[860px]">
            {!testimonialsContent.verified && (
              <DevNote className="mb-4">
                Sample reviews — this block is hidden in production until real, approved reviews are added.
              </DevNote>
            )}
            <FadeIn>
              <Testimonials
                title={testimonialsContent.title}
                items={testimonialsContent.items}
                isSample={!testimonialsContent.verified}
              />
            </FadeIn>
          </Container>
        </section>
      )}

      <section aria-labelledby="faq-title" className="bg-[#f2ede5] py-20 sm:py-24 lg:py-28">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
            <FadeIn className="lg:sticky lg:top-28 lg:self-start">
              <SectionHeading
                id="faq-title"
                eyebrow="FAQ"
                title={faqContent.title}
                description="Can't find what you're looking for? Our team can help you compare materials and prepare a quote for your project."
              />
              <ButtonLink href="/contact" variant="outlineDark" className="group mt-7">
                Contact Our Team
                <ArrowRightIcon
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={2}
                />
              </ButtonLink>
            </FadeIn>

            <FadeIn delay={0.1}>
              <FAQ items={faqContent.items} />
            </FadeIn>
          </div>
        </Container>
      </section>
    </>
  );
}
