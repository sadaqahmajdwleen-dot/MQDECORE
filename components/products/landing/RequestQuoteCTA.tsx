import Image from "next/image";
import Link from "next/link";
import { FadeIn } from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import { ArrowRightIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { getWhatsAppUrl } from "@/lib/support-config";
import MarbleBackdrop from "./MarbleBackdrop";

/** Closing call to action: contact form (always) and WhatsApp (when configured). */
export default function RequestQuoteCTA() {
  const whatsapp = getWhatsAppUrl();

  return (
    <section aria-labelledby="quote-cta-title" className="bg-linen py-16 lg:py-24">
      <Container>
        <FadeIn y={32} className="relative isolate overflow-hidden rounded-md bg-onyx px-6 py-16 text-center sm:px-12 lg:py-24">
          <MarbleBackdrop id="quote-cta-marble" seed={31} className="-z-10 opacity-75" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-[3px] border border-champagne/25 sm:inset-4" />

          <Image
            src="/logo/mq-monogram-gold.png"
            alt=""
            width={512}
            height={335}
            sizes="96px"
            className="mx-auto h-14 w-auto opacity-90"
          />
          <h2 id="quote-cta-title" className="mx-auto mt-6 max-w-[640px] font-display text-[2.1rem] leading-[1.1] font-semibold text-balance text-white sm:text-5xl">
            Let&apos;s Bring Your Vision to Life
          </h2>
          <p className="mx-auto mt-5 max-w-[520px] text-[15px] leading-7 text-white/75">
            Explore our collection and contact our team to find the right products for your next project.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/contact#contact-form"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-[3px] bg-antique px-8 text-sm font-semibold text-onyx-deep transition-[background-color,box-shadow] duration-300 hover:bg-champagne hover:shadow-[0_14px_30px_-14px_rgba(198,154,80,0.8)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-champagne"
            >
              Request a Quote
              <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
            </Link>
            {whatsapp && (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[3px] border border-champagne/45 px-7 text-sm font-semibold text-champagne transition-colors duration-300 hover:border-champagne hover:bg-champagne/10 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-champagne"
              >
                <WhatsAppIcon className="size-4.5" />
                Chat on WhatsApp
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </div>
        </FadeIn>
      </Container>
    </section>
  );
}
