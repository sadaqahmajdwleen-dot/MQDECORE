import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import ContactForm, { ContactFormFromUrl } from "@/components/forms/ContactForm";
import FAQ from "@/components/home/FAQ";
import { FadeIn, ImageReveal, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import ProjectPlaceholder from "@/components/projects/ProjectPlaceholder";
import Container from "@/components/ui/Container";
import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon } from "@/components/ui/Icons";
import PageHero from "@/components/ui/PageHero";
import { businessHours, contactFaq } from "@/lib/company";
import { footerContent } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Let's bring your vision to life. Contact MQ Modern Decor for quotes, samples and project advice.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const { contact } = footerContent;
  const address = contact.addressLines.join(", ");

  const cards: { icon: ReactNode; title: string; value: ReactNode; note?: string }[] = [
    {
      icon: <PhoneIcon className="size-6" />,
      title: "Call Us",
      value: contact.verified ? (
        <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className="hover:text-gold-dark">
          {contact.phone}
        </a>
      ) : (
        contact.phone
      ),
      note: businessHours,
    },
    {
      icon: <MailIcon className="size-6" />,
      title: "Email Us",
      value: contact.verified ? (
        <a href={`mailto:${contact.email}`} className="break-all hover:text-gold-dark">
          {contact.email}
        </a>
      ) : (
        contact.email
      ),
      note: "We'd love to hear from you",
    },
    {
      icon: <MapPinIcon className="size-6" />,
      title: "Visit Us",
      value: address,
    },
    {
      icon: <ClockIcon className="size-6" />,
      title: "Business Hours",
      value: businessHours,
    },
  ];

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        title="Contact Us"
        subtitle="Let's bring your vision to life."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact Us" }]}
        backdrop={<ProjectPlaceholder kind="hospitality" />}
      />

      {/* Contact details */}
      <section aria-label="Contact information" className="relative z-10 -mt-10 lg:-mt-12">
        <Container>
          <StaggerGroup as="ul" stagger={0.1} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((card) => (
              <StaggerItem
                as="li"
                key={card.title}
                className="hover-lift flex gap-4 rounded-xl bg-white p-5 shadow-[0_16px_40px_-22px_rgba(33,23,17,0.45)] ring-1 ring-black/[0.04]"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gold/10 text-gold">
                  {card.icon}
                </span>
                <div className="min-w-0">
                  <h2 className="text-xs font-semibold tracking-wide text-neutral-500 uppercase">{card.title}</h2>
                  <p className="mt-1 text-sm font-semibold text-espresso">{card.value}</p>
                  {card.note && <p className="mt-0.5 text-xs text-neutral-500">{card.note}</p>}
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* Form + map */}
      <section aria-labelledby="form-title" className="py-16 lg:py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
            <FadeIn id="contact-form" className="scroll-mt-28 rounded-2xl bg-white p-6 shadow-[0_20px_50px_-30px_rgba(33,23,17,0.5)] ring-1 ring-black/[0.04] sm:p-9">
              <h2 id="form-title" className="font-display text-[1.75rem] font-semibold text-espresso">
                Send Us a Message
              </h2>
              <p className="mt-1.5 mb-7 text-sm text-neutral-600">
                Tell us about your project and our team will get back to you.
              </p>
              <Suspense fallback={<ContactForm />}>
                <ContactFormFromUrl />
              </Suspense>
            </FadeIn>

            <div className="flex flex-col gap-4">
              <ImageReveal delay={0.1} className="relative min-h-[320px] flex-1 rounded-2xl ring-1 ring-black/5 lg:min-h-[420px]">
                {contact.verified ? (
                  <iframe
                    title={`Map showing ${address}`}
                    src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="absolute inset-0 size-full border-0"
                  />
                ) : (
                  <MapPlaceholder />
                )}
              </ImageReveal>
            </div>
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-title" className="bg-[#f2ede5] py-16 lg:py-20">
        <Container className="max-w-[860px]">
          <FadeIn>
            <FAQ title="Frequently Asked Questions" items={contactFaq} />
          </FadeIn>
        </Container>
      </section>
    </main>
  );
}

/**
 * Stylised map stand-in. A real map is embedded automatically once the
 * business address is verified (footerContent.contact.verified).
 */
function MapPlaceholder() {
  return (
    <div className="absolute inset-0 bg-[#ece6dc]">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage: [
            "linear-gradient(90deg, transparent 47%, #fff 47%, #fff 50%, transparent 50%)",
            "linear-gradient(0deg, transparent 58%, #fff 58%, #fff 61%, transparent 61%)",
            "linear-gradient(28deg, transparent 49%, #f7f3ec 49%, #f7f3ec 51%, transparent 51%)",
            "repeating-linear-gradient(90deg, transparent 0 46px, rgba(255,255,255,0.7) 46px 48px)",
            "repeating-linear-gradient(0deg, transparent 0 46px, rgba(255,255,255,0.7) 46px 48px)",
            "radial-gradient(circle at 78% 22%, #cfdcc3 0 14%, transparent 15%)",
            "linear-gradient(90deg, transparent 84%, #bcd3e3 84%)",
          ].join(", "),
        }}
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-gold text-white shadow-[0_10px_24px_-8px_rgba(185,133,38,0.8)]">
          <MapPinIcon className="size-7" />
        </span>
        <p className="mt-4 rounded-lg bg-white/90 px-4 py-2.5 text-sm font-medium text-espresso shadow-sm">
          Map will be shown once our address is confirmed.
        </p>
      </div>
    </div>
  );
}
