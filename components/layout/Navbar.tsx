import { Suspense } from "react";
import Container from "@/components/ui/Container";
import { navLinks, quoteLink } from "@/lib/site-data";
import DesktopNav from "./DesktopNav";
import HeaderActions from "./HeaderActions";
import HeaderShell from "./HeaderShell";
import Logo from "./Logo";
import MobileMenu from "./MobileMenu";
import NavLinkList from "./NavLinkList";

/** Shared header: overhanging logo, navigation, favorites, cart and account. */
export default function Navbar() {
  return (
    <HeaderShell>
      <Container size="wide" className="flex h-[68px] items-center justify-between gap-4 lg:grid lg:h-20 lg:grid-cols-[1fr_auto_1fr]">
        {/* Equal side columns keep the navigation centred in the bar, whatever the logo and icons measure. */}
        <div className="flex justify-self-start">
          <Logo />
        </div>

        {/* Suspense keeps the header prerendered if a route can't resolve the pathname at build time. */}
        <Suspense fallback={<NavLinkList links={navLinks} pathname={null} />}>
          <DesktopNav links={navLinks} />
        </Suspense>

        <div className="flex items-center gap-2 justify-self-end">
          <HeaderActions />

          <MobileMenu links={navLinks} quoteLink={quoteLink} />
        </div>
      </Container>
    </HeaderShell>
  );
}
