import type { Metadata } from "next";
import HeroPhoto from "@/components/ui/HeroPhoto";
import interiorShelves from "@/public/images/brand/interior-gold-shelves.jpg";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import ContactForm, { ContactFormFromUrl } from "@/components/forms/ContactForm";
import FAQ from "@/components/home/FAQ";
import { FadeIn, ImageReveal, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  FileTextIcon,
  LayersIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";
import PageHero from "@/components/ui/PageHero";
import { businessHours, contactFaq } from "@/lib/company";
import { footerContent, quoteLink } from "@/lib/site-data";
import { getWhatsAppUrl } from "@/lib/support-config";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Let's bring your vision to life. Contact MQ Modern Decor for quotes, samples and project advice.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const { contact } = footerContent;
  const address = contact.addressLines.join(", ");

  const whatsappUrl = getWhatsAppUrl();

  // Verified details only. Until they exist, the cards offer working contact
  // routes instead of "to be confirmed" placeholders.
  const detailCards: { icon: ReactNode; title: string; value: ReactNode; note?: string }[] = [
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
      note: businessHours ?? undefined,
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
    ...(businessHours
      ? [{ icon: <ClockIcon className="size-6" />, title: "Business Hours", value: businessHours }]
      : []),
  ];

  const actionCards: { icon: ReactNode; title: string; text: string; href: string; external?: boolean }[] = [
    {
      icon: <MailIcon className="size-6" />,
      title: "Send a Message",
      text: "Use the form below — our team will reply to you directly.",
      href: "#contact-form",
    },
    {
      icon: <FileTextIcon className="size-6" />,
      title: quoteLink.label,
      text: "Share your project details and we'll prepare a quote.",
      href: quoteLink.href,
    },
    whatsappUrl
      ? {
          icon: <WhatsAppIcon className="size-6" />,
          title: "Chat on WhatsApp",
          text: "Message our team for a quick question.",
          href: whatsappUrl,
          external: true,
        }
      : {
          icon: <LayersIcon className="size-6" />,
          title: "Browse the Catalog",
          text: "Explore every collection before you get in touch.",
          href: "/catalog",
        },
  ];

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        title="Contact Us"
        subtitle="Let's bring your vision to life."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact Us" }]}
        backdrop={<HeroPhoto src={interiorShelves} position="center" />}
      />

      {/* Contact details */}
      <section aria-label="Contact information" className="relative z-10 -mt-10 lg:-mt-12">
        <Container>
          {contact.verified ? (
          <StaggerGroup as="ul" stagger={0.1} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {detailCards.map((card) => (
              <StaggerItem
                as="li"
                key={card.title}
                className="hover-lift flex gap-4 rounded-lg bg-white p-5 shadow-[0_16px_40px_-22px_rgba(33,23,17,0.45)] ring-1 ring-black/[0.04]"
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
          ) : (
            <StaggerGroup as="ul" stagger={0.1} className="grid gap-4 md:grid-cols-3">
              {actionCards.map((card) => {
                const body = (
                  <>
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gold/10 text-gold transition-colors duration-300 group-hover:bg-gold group-hover:text-white">
                      {card.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-espresso">{card.title}</span>
                      <span className="mt-0.5 block text-[13px] leading-5 text-neutral-500">{card.text}</span>
                    </span>
                    <ArrowRightIcon
                      aria-hidden="true"
                      className="mt-1 size-4 shrink-0 text-gold transition-transform duration-300 group-hover:translate-x-1"
                      strokeWidth={2}
                    />
                  </>
                );
                const className =
                  "group hover-lift flex h-full gap-4 rounded-lg bg-white p-5 shadow-[0_16px_40px_-22px_rgba(33,23,17,0.45)] ring-1 ring-black/[0.04] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold";
                return (
                  <StaggerItem as="li" key={card.title}>
                    {card.external ? (
                      <a href={card.href} target="_blank" rel="noopener noreferrer" className={className}>
                        {body}
                      </a>
                    ) : (
                      <Link href={card.href} className={className}>
                        {body}
                      </Link>
                    )}
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          )}
        </Container>
      </section>

      {/* Form + map */}
      <section aria-labelledby="form-title" className="py-16 lg:py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
            <FadeIn id="contact-form" className="scroll-mt-28 rounded-lg bg-white p-6 shadow-[0_20px_50px_-30px_rgba(33,23,17,0.5)] ring-1 ring-black/[0.04] sm:p-9">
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
              <ImageReveal delay={0.1} className="relative min-h-[320px] flex-1 rounded-lg ring-1 ring-black/5 lg:min-h-[420px]">
                {contact.verified ? (
                  <iframe
                    title={`Map showing ${address}`}
                    src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="absolute inset-0 size-full border-0"
                  />
                ) : (
                  <HowWeHelp />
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

const helpTopics = [
  {
    title: "Product & finish guidance",
    text: "Tell us about your space and we'll suggest collections that suit it.",
  },
  {
    title: "Project quotes",
    text: "Share the room, approximate wall area and timing for a tailored quote.",
  },
  {
    title: "Catalog questions",
    text: "Ask about any collection, finish or application in our catalog.",
  },
];

/**
 * Shown beside the form until a verified business address exists (then a map
 * is embedded instead — footerContent.contact.verified).
 */
function HowWeHelp() {
  return (
    <div className="absolute inset-0 flex flex-col justify-center bg-espresso p-7 sm:p-10">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_38px,rgba(217,161,59,0.06)_38px_40px)] [mask-image:linear-gradient(to_left,black,transparent_70%)]"
      />
      <div className="relative">
        <p className="flex items-center gap-4 text-[11px] font-semibold tracking-[0.16em] text-gold-light uppercase">
          <span aria-hidden="true" className="h-px w-12 bg-gold" />
          How we can help
        </p>
        <h2 className="mt-3 font-display text-[1.65rem] leading-tight font-semibold text-white">
          One message, the right materials
        </h2>
        <ul className="mt-7 space-y-5">
          {helpTopics.map((topic) => (
            <li key={topic.title} className="flex gap-3.5">
              <CheckCircleIcon className="mt-0.5 size-5 shrink-0 text-gold" strokeWidth={1.6} />
              <span>
                <span className="block text-sm font-semibold text-white">{topic.title}</span>
                <span className="mt-0.5 block text-[13.5px] leading-6 text-white/65">{topic.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
