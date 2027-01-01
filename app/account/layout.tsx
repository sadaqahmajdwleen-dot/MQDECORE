import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import AccountNav, { AccountNavList } from "@/components/account/AccountNav";
import Container from "@/components/ui/Container";

export const metadata: Metadata = { title: { default: "My Account", template: "%s | MQ Modern Decor" }, robots: { index: false } };

/** Frame around the private pages. Each page checks the login itself through `requireUser`. */
export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <main id="main-content" className="flex-1 bg-linen">
      {/* Dark strip behind the overhanging header logo */}
      <div className="h-6 bg-onyx lg:h-8" />
      <Container className="grid gap-8 pt-9 pb-20 lg:grid-cols-[250px_minmax(0,1fr)] lg:items-start lg:gap-12 lg:pt-14 lg:pb-24">
        <div className="min-w-0 lg:sticky lg:top-28">
          <Suspense fallback={<AccountNavList pathname={null} />}>
            <AccountNav />
          </Suspense>
        </div>
        <div className="min-w-0">{children}</div>
      </Container>
    </main>
  );
}
