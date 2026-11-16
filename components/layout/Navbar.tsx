import Link from "next/link";
import { Suspense } from "react";
import ButtonLink from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import { ArrowRightIcon, SearchIcon } from "@/components/ui/Icons";
import { navLinks, quoteLink } from "@/lib/site-data";
import DesktopNav from "./DesktopNav";
import HeaderShell from "./HeaderShell";
import Logo from "./Logo";
import MobileMenu from "./MobileMenu";
import NavLinkList from "./NavLinkList";

const iconButton =
  "relative flex size-9 items-center justify-center rounded-full text-white transition-colors duration-300 hover:text-gold focus-visible:outline-2 focus-visible:outline-gold";

/**
 * Fixed header that overlays the top of every page (each page begins with a
 * dark hero) and turns solid on scroll.
 * Account and cart icons from the mockup are omitted until those features exist.
 */
export default function Navbar() {
  return (
    <HeaderShell>
      <Container size="wide" className="flex h-16 items-center gap-4 lg:h-[76px]">
        <Logo />

        <div className="ml-auto flex items-center gap-5 xl:gap-8">
          {/* Suspense keeps the header prerendered if a route can't resolve the pathname at build time. */}
          <Suspense fallback={<NavLinkList links={navLinks} pathname={null} />}>
            <DesktopNav links={navLinks} />
          </Suspense>

          <div className="flex items-center gap-0.5 xl:gap-1.5">
            <Link href="/products#catalog" aria-label="Search products" className={iconButton}>
              <SearchIcon className="size-[18px]" />
            </Link>

            {/* Wrapper controls visibility: ButtonLink's own `inline-flex` would override `hidden`. */}
            <div className="ml-3 hidden md:block lg:hidden xl:block">
              <ButtonLink href={quoteLink.href} size="sm" className="group">
                {quoteLink.label}
                <ArrowRightIcon
                  className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                  strokeWidth={2}
                />
              </ButtonLink>
            </div>

            <MobileMenu links={navLinks} quoteLink={quoteLink} />
          </div>
        </div>
      </Container>
    </HeaderShell>
  );
}
