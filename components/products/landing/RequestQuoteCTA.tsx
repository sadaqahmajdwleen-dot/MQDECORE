import Image from "next/image";
import Link from "next/link";
import { FadeIn } from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import { ArrowRightIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { getWhatsAppUrl } from "@/lib/support-config";
import interior from "@/public/images/brand/interior-living-room.jpg";

/** Closing call to action over interior photography: contact form (always) and WhatsApp (when configured). */
export default function RequestQuoteCTA() {
  const whatsapp = getWhatsAppUrl();

  return (
    <section aria-labelledby="quote-cta-title" className="relative isolate overflow-hidden bg-umber py-24 text-center text-white lg:py-32">
      <Image src={interior} alt="" fill placeholder="blur" sizes="100vw" className="-z-20 object-cover object-center" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(70%_80%_at_50%_50%,rgba(13,12,11,0.72),rgba(13,12,11,0.9))]" />
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gold/70 to-transparent" />

      <Container>
        <FadeIn y={28}>
          <Image src="/logo/mq-decor-emblem-gold.png" alt="" width={667} height={571} sizes="100px" className="mx-auto h-16 w-auto" />
          <h2 id="quote-cta-title" className="mx-auto mt-6 max-w-[680px] font-display text-[2.2rem] leading-[1.1] font-medium text-balance text-gold-light sm:text-5xl">
            Let&apos;s Bring Your Vision to Life
          </h2>
          <p className="mx-auto mt-5 max-w-[540px] text-[15px] leading-7 text-white/80">
            Explore our collection and contact our team to find the right products for your next project.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/contact#contact-form"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-md bg-gold px-8 text-sm font-semibold text-on-gold transition-colors duration-300 hover:bg-gold-light focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold-light"
            >
              Request a Quote
              <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
            </Link>
            {whatsapp && (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-gold/70 px-7 text-sm font-semibold text-gold-light transition-colors duration-300 hover:border-gold-light hover:bg-gold/10 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold-light"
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
