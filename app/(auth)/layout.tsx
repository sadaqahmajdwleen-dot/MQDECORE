import type { ReactNode } from "react";
import ImageSlot from "@/components/ui/ImageSlot";

/** Login, registration and password pages: MQ interior on the left, form on warm beige on the right. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main id="main-content" className="grid flex-1 bg-cream lg:min-h-[760px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* Dark strip behind the overhanging header logo */}
      <div className="h-5 bg-espresso lg:hidden" />

      <div className="relative isolate hidden overflow-hidden bg-espresso lg:block">
        <div className="hero-bg-enter absolute inset-0 -z-10">
          <ImageSlot name="authInterior" layout="fill" tone="dark" preload sizes="(min-width: 1024px) 100vw, 1px" />
        </div>
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-espresso via-transparent via-45% to-espresso/40" />
        <p className="hero-title-enter absolute inset-x-12 bottom-12 max-w-[440px] font-display text-[2.4rem] leading-[1.08] text-balance text-gold-light xl:inset-x-16 xl:bottom-16 xl:text-[2.9rem]">
          Your cart, favorites and orders, on every device
        </p>
      </div>

      <div className="flex justify-center px-5 pt-10 pb-20 sm:px-8 lg:items-center lg:py-16">
        <div className="w-full max-w-[480px]">{children}</div>
      </div>
    </main>
  );
}
