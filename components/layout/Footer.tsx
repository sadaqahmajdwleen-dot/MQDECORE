import { cacheLife } from "next/cache";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { MailIcon, MapPinIcon, PhoneIcon } from "@/components/ui/Icons";
import MarbleBackdrop from "@/components/ui/MarbleBackdrop";
import { contactDetails } from "@/lib/contact";
import { navLinks, quoteLink, siteConfig } from "@/lib/site-data";
import Logo from "./Logo";
import SocialLinks from "./SocialLinks";

const linkClass =
  "link-draw rounded-sm transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold";

/** Shared site footer, rendered once in app/layout.tsx for every page. */
export default function Footer() {
  const { location, email, phone } = contactDetails;

  return (
    <footer className="relative isolate overflow-hidden border-t border-gold/40 bg-espresso text-white">
      <MarbleBackdrop id="footer-marble" seed={41} className="-z-10 opacity-60" />
      <Container className="pt-12 pb-24 sm:pb-20 lg:pb-8">
        <div className="flex flex-col items-center gap-9 lg:flex-row lg:justify-between lg:gap-12">
          <Logo variant="stacked" />

          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-[15px] text-gold-light">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <SocialLinks platforms={["whatsapp", "instagram", "facebook", "linkedin"]} />
        </div>

        {/* Gold divider with a centre diamond */}
        <div aria-hidden="true" className="mt-10 flex items-center gap-4">
          <span className="h-px flex-1 bg-gold/40" />
          <span className="size-2 rotate-45 border border-gold" />
          <span className="h-px flex-1 bg-gold/40" />
        </div>

        <div className="mt-7 flex flex-col items-center gap-5 text-sm text-white/75 lg:flex-row lg:justify-between lg:px-14 xl:px-0">
          <address className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 not-italic">
            <span className="flex items-center gap-2">
              <MapPinIcon className="size-4 text-gold" />
              {location}
            </span>
            {phone && (
              <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={`${linkClass} flex items-center gap-2`}>
                <PhoneIcon className="size-4 text-gold" />
                {phone}
              </a>
            )}
            {email ? (
              <a href={`mailto:${email}`} className={`${linkClass} flex items-center gap-2`}>
                <MailIcon className="size-4 text-gold" />
                {email}
              </a>
            ) : (
              <Link href={quoteLink.href} className={`${linkClass} flex items-center gap-2`}>
                <MailIcon className="size-4 text-gold" />
                Send a Message
              </Link>
            )}
          </address>
          <p>
            &copy; <CopyrightYear /> {siteConfig.name}. All rights reserved.
          </p>
        </div>
      </Container>
    </footer>
  );
}

/**
 * With Cache Components, `new Date()` can't run during prerendering directly.
 * Caching it lets the footer stay static while the year refreshes daily.
 */
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
