import { cacheLife } from "next/cache";
import Link from "next/link";
import type { ComponentType, SVGProps } from "react";
import NewsletterForm from "@/components/forms/NewsletterForm";
import { StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import {
  ArrowRightIcon,
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  PinterestIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from "@/components/ui/Icons";
import { isNewsletterConnected } from "@/lib/integrations";
import {
  footerContent,
  quoteLink,
  siteConfig,
  type FooterLink,
  type SocialLink,
  type SocialPlatform,
} from "@/lib/site-data";
import { getWhatsAppUrl } from "@/lib/support-config";
import MarbleBackdrop from "@/components/ui/MarbleBackdrop";
import Logo from "./Logo";

const socialIcons: Record<SocialPlatform, ComponentType<SVGProps<SVGSVGElement>>> = {
  linkedin: LinkedInIcon,
  instagram: InstagramIcon,
  facebook: FacebookIcon,
  youtube: YouTubeIcon,
  pinterest: PinterestIcon,
};

const headingClass = "text-[11px] font-semibold tracking-[0.16em] text-gold-light uppercase";
const textClass = "text-[13.5px] leading-6 text-white/65";
const linkClass = `${textClass} link-draw transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold`;

/**
 * Shared site footer — rendered once in app/layout.tsx for every page.
 * Only verified information is shown: unconfirmed contact details, social
 * profiles without a URL, pages that don't exist yet and an unconnected
 * newsletter are left out rather than shown as placeholders.
 */
export default function Footer() {
  const { description, columns, contact, newsletter, legalLinks } = footerContent;
  const social = (footerContent.social as SocialLink[]).filter((item) => item.href);
  const legal = (legalLinks as FooterLink[]).filter((link) => link.href);
  const whatsappUrl = getWhatsAppUrl();
  const showNewsletter = isNewsletterConnected();

  return (
    <footer className="relative isolate overflow-hidden bg-umber text-white">
      <MarbleBackdrop id="footer-marble" seed={41} className="-z-10 opacity-45" />
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gold/70 to-transparent" />
      <Container>
        <StaggerGroup
          stagger={0.07}
          amount={0.1}
          className={`grid grid-cols-2 gap-x-6 gap-y-10 pt-16 pb-12 md:grid-cols-3 lg:gap-x-10 lg:pt-20 lg:pb-14 ${
            showNewsletter
              ? "lg:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,0.8fr))_minmax(0,1.3fr)]"
              : "lg:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))]"
          }`}
        >
          {/* 1 — Brand */}
          <StaggerItem className="col-span-2 md:col-span-3 lg:col-span-1">
            <Logo variant="stacked" />
            <p className={`mt-5 max-w-[300px] ${textClass}`}>{description}</p>
            {social.length > 0 && (
              <ul className="mt-6 flex items-center gap-2" aria-label="Social media">
                {social.map((item) => {
                  const Icon = socialIcons[item.platform];
                  return (
                    <li key={item.platform}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${item.label} (opens in a new tab)`}
                        className="flex size-9 items-center justify-center rounded-full border border-white/15 text-white/75 transition-colors hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                      >
                        <Icon className="size-4" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </StaggerItem>

          {/* 2–4 — Link columns */}
          {columns.map((column) => (
            <StaggerItem as="nav" key={column.title} aria-label={`${column.title} links`}>
              <h2 className={headingClass}>{column.title}</h2>
              <ul className="mt-4 space-y-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <FooterLinkItem link={link} />
                  </li>
                ))}
              </ul>
            </StaggerItem>
          ))}

          {/* 5 — Contact: verified details, otherwise working contact routes only */}
          <StaggerItem>
            <h2 className={headingClass}>{contact.title}</h2>
            {contact.verified ? (
              <address className={`mt-4 space-y-3 not-italic ${textClass}`}>
                <p className="flex gap-3">
                  <MapPinIcon className="mt-1 size-4 shrink-0 text-gold" />
                  <span>
                    {contact.addressLines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </span>
                </p>
                <p className="flex items-center gap-3">
                  <PhoneIcon className="size-4 shrink-0 text-gold" />
                  <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className="hover:text-white">
                    {contact.phone}
                  </a>
                </p>
                <p className="flex items-center gap-3">
                  <MailIcon className="size-4 shrink-0 text-gold" />
                  <a href={`mailto:${contact.email}`} className="break-all hover:text-white">
                    {contact.email}
                  </a>
                </p>
              </address>
            ) : (
              <ul className="mt-4 space-y-2">
                <li>
                  <Link href="/contact#contact-form" className={linkClass}>
                    Send a Message
                  </Link>
                </li>
                <li>
                  <Link href={quoteLink.href} className={linkClass}>
                    {quoteLink.label}
                  </Link>
                </li>
                {whatsappUrl && (
                  <li>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${linkClass} inline-flex items-center gap-2`}
                    >
                      <WhatsAppIcon className="size-3.5 text-gold" />
                      WhatsApp
                    </a>
                  </li>
                )}
              </ul>
            )}
            <Link
              href="/contact"
              className="group mt-5 inline-flex items-center gap-2 rounded-sm text-[13px] font-semibold text-gold-light transition-colors hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              Contact Page
              <ArrowRightIcon
                className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                strokeWidth={2}
              />
            </Link>
          </StaggerItem>

          {/* 6 — Newsletter (only when NEWSLETTER_WEBHOOK_URL is configured) */}
          {showNewsletter && (
            <StaggerItem className="col-span-2 md:col-span-2 lg:col-span-1">
              <h2 className={headingClass}>{newsletter.title}</h2>
              <p className={`mt-4 ${textClass}`}>{newsletter.description}</p>
              <NewsletterForm className="mt-4" />
            </StaggerItem>
          )}
        </StaggerGroup>

        {/* Bottom bar */}
        {/* Extra bottom padding on phones keeps the last line clear of the floating WhatsApp / chat buttons. */}
        <div className="flex flex-col gap-3 border-t border-white/10 pt-6 pb-24 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between sm:pb-6 lg:pr-20 lg:pl-20 xl:px-0">
          <p>
            &copy; <CopyrightYear /> {siteConfig.name}. All rights reserved.
          </p>
          {legal.length > 0 && (
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
              {legal.map((link) => (
                <li key={link.label}>
                  <FooterLinkItem link={link} small />
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>
    </footer>
  );
}

/** Renders a real link only when a destination exists; otherwise plain text. */
function FooterLinkItem({ link, small = false }: { link: FooterLink; small?: boolean }) {
  const className = small
    ? "text-xs text-white/50 link-draw transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
    : linkClass;

  if (!link.href) {
    return <span className={small ? "text-xs text-white/50" : textClass}>{link.label}</span>;
  }
  return (
    <Link href={link.href} className={className}>
      {link.label}
    </Link>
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
