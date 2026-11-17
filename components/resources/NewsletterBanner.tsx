import NewsletterForm from "@/components/forms/NewsletterForm";
import { FadeIn } from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import { MailIcon } from "@/components/ui/Icons";
import { isNewsletterConnected } from "@/lib/integrations";

/**
 * Dark "Get the Latest Design Tips" sign-up band.
 * Hidden until NEWSLETTER_WEBHOOK_URL is configured, so visitors never meet a
 * form that cannot actually subscribe them.
 */
export default function NewsletterBanner() {
  if (!isNewsletterConnected()) return null;

  return (
    <section aria-labelledby="newsletter-title" className="py-14 lg:py-20">
      <Container>
        <FadeIn className="relative isolate overflow-hidden rounded-2xl bg-espresso px-7 py-10 sm:px-12 lg:px-14">
          <div className="absolute -top-24 right-10 -z-10 size-80 rounded-full bg-gold/15 blur-3xl" />
          <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-5">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold ring-1 ring-gold/30">
                <MailIcon className="size-7" strokeWidth={1.4} />
              </span>
              <div>
                <h2 id="newsletter-title" className="font-display text-[1.6rem] leading-tight font-semibold text-white sm:text-[1.85rem]">
                  Get the Latest Design Tips
                </h2>
                <p className="mt-1.5 text-sm text-white/75">
                  Subscribe to our newsletter for expert advice and new collections.
                </p>
              </div>
            </div>
            <NewsletterForm variant="banner" className="w-full lg:max-w-[460px]" />
          </div>
        </FadeIn>
      </Container>
    </section>
  );
}
