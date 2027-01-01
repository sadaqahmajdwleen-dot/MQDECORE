import { Suspense } from "react";
import ButtonLink from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import { DownloadIcon } from "@/components/ui/Icons";
import { navLinks, quoteLink } from "@/lib/site-data";
import DesktopNav from "./DesktopNav";
import HeaderActions from "./HeaderActions";
import HeaderShell from "./HeaderShell";
import Logo from "./Logo";
import MobileMenu from "./MobileMenu";
import NavLinkList from "./NavLinkList";
import SocialLinks from "./SocialLinks";

/** Shared header: overhanging logo, navigation, catalog button, social icons, favorites, cart and account. */
export default function Navbar() {
  return (
    <HeaderShell>
      <Container size="wide" className="flex h-[68px] items-center gap-4 lg:h-20">
        <Logo />

        <div className="ml-auto flex items-center gap-2 lg:gap-4 min-[1400px]:gap-5">
          {/* Suspense keeps the header prerendered if a route can't resolve the pathname at build time. */}
          <Suspense fallback={<NavLinkList links={navLinks} pathname={null} />}>
            <DesktopNav links={navLinks} />
          </Suspense>

          {/* Wrapper controls visibility: ButtonLink's own `inline-flex` would override `hidden`. */}
          <div className="hidden xl:block">
            <ButtonLink href="/catalog" variant="outline" size="sm">
              <DownloadIcon className="size-4" strokeWidth={1.8} />
              Catalog
            </ButtonLink>
          </div>
          <SocialLinks platforms={["whatsapp", "instagram", "facebook"]} className="max-sm:hidden lg:max-xl:hidden" />

          <HeaderActions />

          <MobileMenu links={navLinks} quoteLink={quoteLink} />
        </div>
      </Container>
    </HeaderShell>
  );
}
