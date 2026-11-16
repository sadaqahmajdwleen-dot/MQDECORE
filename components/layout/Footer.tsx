import { cacheLife } from "next/cache";
import Link from "next/link";
import type { ComponentType, SVGProps } from "react";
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
  YouTubeIcon,
} from "@/components/ui/Icons";
import {
  footerContent,
  siteConfig,
  type FooterLink,
  type SocialLink,
  type SocialPlatform,
} from "@/lib/site-data";
import Logo from "./Logo";

const socialIcons: Record<SocialPlatform, ComponentType<SVGProps<SVGSVGElement>>> = {
  linkedin: LinkedInIcon,
  instagram: InstagramIcon,
  facebook: FacebookIcon,
  youtube: YouTubeIcon,
  pinterest: PinterestIcon,
};

const headingClass = "text-sm font-semibold text-white";
const textClass = "text-[12.5px] leading-[1.45] text-white/70";

/** Shared site footer — rendered once in app/layout.tsx for every page. */
export default function Footer() {
  const { description, columns, contact, newsletter, legalLinks } = footerContent;
  // Widen to SocialLink so the optional `href` is available once profiles are verified.
  const social: SocialLink[] = footerContent.social;

  return (
    <footer className="bg-charcoal text-white">
      <Container>
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 pt-10 pb-8 md:grid-cols-3 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,0.85fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,1.35fr)_minmax(0,1.3fr)] lg:gap-x-8 lg:pt-6 lg:pb-5">
          {/* 1 — Brand */}
          <div className="col-span-2 md:col-span-1">
            <Logo />
            <p className={`mt-3 max-w-[260px] ${textClass}`}>{description}</p>
            <ul className="mt-4 flex items-center gap-5" aria-label="Social media">
              {social.map((item) => {
                const Icon = socialIcons[item.platform];
                return (
                  <li key={item.platform}>
                    {item.href ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={item.label}
                        className="text-white/80 transition-colors hover:text-gold"
                      >
                        <Icon className="size-[18px]" />
                      </a>
                    ) : (
                      // Placeholder until a verified profile URL exists — not focusable or clickable.
                      <span aria-hidden="true" className="block text-white/60">
                        <Icon className="size-[18px]" />
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* 2–4 — Link columns */}
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className={headingClass}>{column.title}</h2>
              <ul className="mt-2 space-y-0.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <FooterLinkItem link={link} />
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {/* 5 — Contact */}
          <div className="col-span-2 md:col-span-1">
            <h2 className={headingClass}>{contact.title}</h2>
            <address className={`mt-2.5 space-y-2.5 not-italic ${textClass}`}>
              <p className="flex gap-3">
                <MapPinIcon className="mt-0.5 size-[18px] shrink-0 text-gold" />
                <span>
                  {contact.addressLines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </span>
              </p>
              <p className="flex items-center gap-3">
                <PhoneIcon className="size-[18px] shrink-0 text-gold" />
                {contact.verified ? (
                  <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className="hover:text-gold">
                    {contact.phone}
                  </a>
                ) : (
                  <span>{contact.phone}</span>
                )}
              </p>
              <p className="flex items-center gap-3">
                <MailIcon className="size-[18px] shrink-0 text-gold" />
                {contact.verified ? (
                  <a href={`mailto:${contact.email}`} className="hover:text-gold">
                    {contact.email}
                  </a>
                ) : (
                  <span>{contact.email}</span>
                )}
              </p>
            </address>
          </div>

          {/* 6 — Newsletter */}
          <div className="col-span-2 md:col-span-2 lg:col-span-1">
            <h2 className={headingClass}>{newsletter.title}</h2>
            <p className={`mt-2 ${textClass}`}>{newsletter.description}</p>

            {/*
              No subscription service is connected yet, so the whole form is disabled.
              To activate it: connect a backend (Server Action / email provider) and set
              `newsletter.enabled = true` in site-data.ts.
            */}
            <form className="mt-3.5" aria-describedby="newsletter-note">
              <fieldset disabled={!newsletter.enabled} className="group flex max-w-[300px] overflow-hidden rounded-md disabled:opacity-80">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  placeholder="Your email address"
                  className="h-10 min-w-0 flex-1 bg-white px-3.5 text-[13px] text-espresso placeholder:text-neutral-400 focus:outline-none disabled:cursor-not-allowed"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="flex h-10 w-11 shrink-0 items-center justify-center bg-gold text-white transition-colors hover:bg-gold-dark disabled:cursor-not-allowed disabled:hover:bg-gold"
                >
                  <ArrowRightIcon className="size-4" strokeWidth={2} />
                </button>
              </fieldset>
              {!newsletter.enabled && (
                <p id="newsletter-note" className="mt-1.5 text-[11px] text-white/50">
                  {newsletter.disabledNote}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-3 border-t border-white/10 py-4 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; <CopyrightYear /> {siteConfig.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {legalLinks.map((link, index) => (
              <li key={link.label} className="flex items-center gap-3">
                {index > 0 && <span aria-hidden="true" className="text-white/30">|</span>}
                <FooterLinkItem link={link} small />
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}

/** Renders a real link only when a destination exists; otherwise plain text. */
function FooterLinkItem({ link, small = false }: { link: FooterLink; small?: boolean }) {
  const className = small ? "text-white/60" : textClass;

  if (!link.href) {
    return <span className={className}>{link.label}</span>;
  }
  return (
    <Link href={link.href} className={`${className} transition-colors hover:text-gold`}>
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
