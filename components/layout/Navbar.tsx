import { Suspense } from "react";
import ButtonLink from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import {
  ArrowRightIcon,
  CartIcon,
  SearchIcon,
  UserIcon,
} from "@/components/ui/Icons";
import { navLinks, quoteLink } from "@/lib/site-data";
import DesktopNav from "./DesktopNav";
import Logo from "./Logo";
import MobileMenu from "./MobileMenu";
import NavLinkList from "./NavLinkList";

const iconButton =
  "relative flex size-9 items-center justify-center rounded-full text-white transition-colors duration-300 hover:text-gold focus-visible:outline-2 focus-visible:outline-gold";

/**
 * Transparent header that overlays the top of the page (as in the reference,
 * where it sits on the Hero image). Pages should begin with a dark section.
 */
export default function Navbar() {
  return (
    <header className="absolute inset-x-0 top-0 z-50 bg-linear-to-b from-black/45 to-transparent">
      <Container size="wide" className="flex h-16 items-center gap-4 lg:h-[76px]">
        <Logo />

        <div className="ml-auto flex items-center gap-6 xl:gap-8">
          {/* Suspense keeps the header prerendered if a future dynamic route can't resolve the pathname at build time. */}
          <Suspense fallback={<NavLinkList links={navLinks} pathname={null} />}>
            <DesktopNav links={navLinks} />
          </Suspense>

          <div className="flex items-center gap-0.5 xl:gap-1.5">
            {/* Search, account, and cart are UI placeholders until those features exist. */}
            <button type="button" aria-label="Search" className={iconButton}>
              <SearchIcon className="size-[18px]" />
            </button>
            <button
              type="button"
              aria-label="Account"
              className={`${iconButton} hidden sm:flex`}
            >
              <UserIcon className="size-[18px]" />
            </button>
            <button
              type="button"
              aria-label="Cart, 0 items"
              className={`${iconButton} hidden sm:flex`}
            >
              <CartIcon className="size-[18px]" />
              <span
                aria-hidden="true"
                className="absolute top-0.5 right-0 flex size-4 items-center justify-center rounded-full bg-gold text-[9px] font-semibold text-white"
              >
                0
              </span>
            </button>

            {/* Wrapper controls visibility: ButtonLink's own `inline-flex` would override `hidden`. */}
            <div className="ml-3 hidden md:block lg:hidden xl:block">
              <ButtonLink href={quoteLink.href} size="sm">
                {quoteLink.label}
                <ArrowRightIcon className="size-3.5" strokeWidth={2} />
              </ButtonLink>
            </div>

            <MobileMenu links={navLinks} quoteLink={quoteLink} />
          </div>
        </div>
      </Container>
    </header>
  );
}
