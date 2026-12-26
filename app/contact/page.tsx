import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import ContactForm, { ContactFormFromUrl } from "@/components/forms/ContactForm";
import SocialLinks from "@/components/layout/SocialLinks";
import { FadeIn } from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import { IconDisc } from "@/components/ui/IconFeatures";
import { MailIcon, MapPinIcon, PhoneIcon } from "@/components/ui/Icons";
import ImageSlot from "@/components/ui/ImageSlot";
import MarbleBackdrop from "@/components/ui/MarbleBackdrop";
import PageHero from "@/components/ui/PageHero";
import { contactDetails } from "@/lib/contact";
import { getWhatsAppUrl } from "@/lib/support-config";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact MQ Modern Decor in Amman, Jordan for inquiries, quotes and project support.",
  alternates: { canonical: "/contact" },
};

const linkClass =
  "rounded-sm underline decoration-gold underline-offset-4 transition-colors hover:text-gold-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

export default function ContactPage() {
  const { location, email, phone, mapEmbedUrl } = contactDetails;

  return (
    <main id="main-content" className="flex-1">
      <PageHero image="contactHero" title="Contact Us" subtitle="Let’s Connect" />

      <section aria-labelledby="touch-title" className="pt-14 pb-14 lg:pt-20 lg:pb-16">
        <Container>
          <div className="grid gap-12 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:gap-24">
            <FadeIn>
              <h2 id="touch-title" className="font-display text-[2.2rem] leading-tight font-semibold text-ink lg:text-[2.75rem]">
                Get in Touch
              </h2>
              <p className="mt-4 max-w-[430px] text-[17px] leading-8 text-pretty text-ink-soft">
                We’d love to hear from you. Reach out to our team for inquiries, quotes, or support.
              </p>

              <ul className="mt-9 space-y-7">
                <ContactRow icon={<MapPinIcon className="size-5" />} title="Our Location">
                  {location}
                </ContactRow>
                <ContactRow icon={<MailIcon className="size-5" />} title="Email Us">
                  {email ? (
                    <a href={`mailto:${email}`} className={linkClass}>
                      {email}
                    </a>
                  ) : (
                    <Link href="#contact-form" className={linkClass}>
                      Send us a message
                    </Link>
                  )}
                </ContactRow>
                <ContactRow icon={<PhoneIcon className="size-5" />} title="Call Us">
                  <PhoneContact phone={phone} />
                </ContactRow>
              </ul>

              <SocialLinks platforms={["facebook", "instagram", "pinterest", "linkedin"]} tone="light" className="mt-10" />
            </FadeIn>

            <div className="space-y-8">
              <div id="contact-form">
                <Suspense fallback={<ContactForm />}>
                  <ContactFormFromUrl />
                </Suspense>
              </div>
              {mapEmbedUrl ? (
                <iframe
                  title={`Map of ${location}`}
                  src={mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="aspect-[1240/600] w-full rounded-[10px] border-0"
                />
              ) : (
                <ImageSlot name="contactMap" sizes="(min-width: 768px) 50vw, 100vw" className="rounded-[10px]" />
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* Black marble sweeping up into the footer */}
      <div aria-hidden="true" className="relative isolate h-28 overflow-hidden lg:h-40">
        <MarbleBackdrop id="contact-marble" seed={29} className="-z-10" />
        <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="absolute inset-x-0 -top-px h-3/4 w-full text-cream">
          <path fill="currentColor" d="M0 0h1440v118C1130 128 800 40 0 22Z" />
        </svg>
      </div>
    </main>
  );
}

function ContactRow({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="flex items-center gap-5">
      <IconDisc className="size-12">{icon}</IconDisc>
      <div>
        <h3 className="text-base font-bold text-ink">{title}</h3>
        <p className="mt-0.5 text-[17px] text-ink-soft">{children}</p>
      </div>
    </li>
  );
}

/** Phone number when confirmed; otherwise WhatsApp when configured. */
function PhoneContact({ phone }: { phone: string | null }) {
  if (phone) {
    return (
      <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={linkClass}>
        {phone}
      </a>
    );
  }
  const whatsappUrl = getWhatsAppUrl();
  if (!whatsappUrl) return "Phone number coming soon";
  return (
    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
      Message us on WhatsApp
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
