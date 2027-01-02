import type { Metadata } from "next";
import { Suspense } from "react";
import ContactInfo from "@/components/contact/ContactInfo";
import ContactMap from "@/components/contact/ContactMap";
import ContactForm, { ContactFormFromUrl } from "@/components/forms/ContactForm";
import SocialLinks from "@/components/layout/SocialLinks";
import { FadeIn } from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import SplitHero from "@/components/ui/SplitHero";
import { contactDetails } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Contact MQ Modern Decor for inquiries, quotes and project support. Based in ${contactDetails.address.city}, ${contactDetails.address.region}. Call ${contactDetails.phone} or email ${contactDetails.email}.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <main id="main-content" className="flex-1">
      <SplitHero
        size="compact"
        edge="angled"
        image="contactHero"
        title="Contact"
        highlight="Us"
        subtitle="Let’s create something beautiful together"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact Us" }]}
      />

      <section aria-labelledby="touch-title" className="pt-10 pb-10 lg:pt-12">
        <Container>
          <div className="grid gap-10 md:grid-cols-[minmax(0,0.75fr)_minmax(0,1fr)] md:gap-8 lg:grid-cols-[minmax(0,0.6fr)_minmax(0,1fr)] lg:gap-14">
            <div className="lg:pt-4 lg:pl-5">
              <FadeIn>
                <h2 id="touch-title" className="font-display text-[2.2rem] leading-tight font-semibold text-ink lg:text-[2.6rem]">
                  Get in Touch
                </h2>
                <p className="mt-3 max-w-[400px] text-[17px] leading-7 text-pretty text-ink-soft">
                  We’re here to help! Feel free to reach out with any questions or inquiries.
                </p>
              </FadeIn>
              <ContactInfo className="mt-7 space-y-4" />
              <SocialLinks tone="light" className="mt-8" />
            </div>

            <FadeIn amount={0.1}>
              <div
                id="contact-form"
                className="rounded-[20px] border border-[#e6dccb] bg-[#fdfaf4] p-5 shadow-[0_18px_44px_-28px_rgba(59,40,27,0.45)] sm:p-8 lg:px-9"
              >
                <Suspense fallback={<ContactForm />}>
                  <ContactFormFromUrl />
                </Suspense>
              </div>
            </FadeIn>
          </div>

          <FadeIn className="mt-10">
            <ContactMap />
          </FadeIn>
        </Container>
      </section>
    </main>
  );
}
