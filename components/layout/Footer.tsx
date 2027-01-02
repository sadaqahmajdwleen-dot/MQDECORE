import { cacheLife } from "next/cache";
import Link from "next/link";
import { Fragment, Suspense, type ReactNode } from "react";
import NewsletterForm from "@/components/forms/NewsletterForm";
import Container from "@/components/ui/Container";
import { contactDetails } from "@/lib/contact";
import { navLinks, siteConfig } from "@/lib/site-data";
import FooterBlogLink from "./FooterBlogLink";
import Logo from "./Logo";
import SocialLinks from "./SocialLinks";

const linkClass =
  "link-draw rounded-sm transition-colors hover:text-gold-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold";

const QUICK_LINKS = ["/", "/about", "/catalog", "/products"];
const quickLinks = navLinks.filter((link) => QUICK_LINKS.includes(link.href));
const resourceLinks = navLinks.filter((link) => !QUICK_LINKS.includes(link.href));

/** Shared site footer, rendered once in app/layout.tsx for every page. */
export default function Footer() {
  const { location, mapUrl, phone, phoneHref, email, emailHref } = contactDetails;

  return (
    <footer className="bg-espresso text-white">
      <Container className="pt-10 pb-24 lg:pb-7">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 xl:grid-cols-[1.5fr_1fr_1fr_1.35fr_1.9fr]">
          <div className="col-span-2 flex flex-col items-center text-center md:col-span-4 xl:col-span-1 xl:justify-self-start">
            <Logo variant="stacked" />
            <p className="mt-2 font-display text-lg text-gold-light">Modern Decor. Timeless Beauty</p>
          </div>

          <FooterColumn title="Quick Links">
            <FooterLinks label="Quick links" links={quickLinks} />
          </FooterColumn>
          <FooterColumn title="Resources">
            <FooterLinks label="Resources" links={resourceLinks} />
          </FooterColumn>

          {/* One column on tablets, two on wide screens. */}
          <div className="col-span-2 grid gap-6 xl:contents">
            <FooterColumn title="Stay Connected">
              <p className="mt-3 text-[15px] leading-6 text-white/75">Follow us for design inspiration</p>
              <SocialLinks className="mt-4 flex-wrap" />
            </FooterColumn>
            <NewsletterForm className="xl:mt-1" />
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center gap-3 text-center text-sm text-white/75 lg:flex-row lg:justify-between lg:px-14 min-[1400px]:px-0">
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-1">
            <p>
              &copy; <CopyrightYear /> {siteConfig.name}. All rights reserved.
            </p>
            <address className="flex flex-wrap justify-center gap-x-5 gap-y-1 not-italic">
              <a href={mapUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                {location}
                <span className="sr-only"> (opens Google Maps in a new tab)</span>
              </a>
              <a href={phoneHref} className={linkClass}>
                {phone}
              </a>
              <a href={emailHref} className={linkClass}>
                {email}
              </a>
            </address>
          </div>
          <p className="flex items-center gap-3">
            <Link href="/terms#privacy" className={linkClass}>
              Privacy Policy
            </Link>
            <span aria-hidden="true">|</span>
            <Link href="/terms" className={linkClass}>
              Terms &amp; Conditions
            </Link>
          </p>
        </div>
      </Container>
    </footer>
  );
}

function FooterColumn({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <h2 className="text-base font-bold text-white">{title}</h2>
      {children}
    </div>
  );
}

function FooterLinks({ label, links }: { label: string; links: { label: string; href: string }[] }) {
  return (
    <nav aria-label={label}>
      <ul className="mt-3 space-y-2 text-[15px] text-white/85">
        {links.map((link) => (
          <Fragment key={link.href}>
            <li>
              <Link href={link.href} className={linkClass}>
                {link.label}
              </Link>
            </li>
            {link.href === "/resources" && (
              <Suspense fallback={null}>
                <FooterBlogLink className={linkClass} />
              </Suspense>
            )}
          </Fragment>
        ))}
      </ul>
    </nav>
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
