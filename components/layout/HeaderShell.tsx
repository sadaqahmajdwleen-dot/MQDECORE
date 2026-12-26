"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Sticky black header. Sets `data-scrolled` once the page moves, which the
 * logo uses to shrink from its overhanging size to fit inside the bar.
 */
export default function HeaderShell({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-scrolled={scrolled || undefined}
      className="group/header sticky top-0 z-50 border-b border-gold/20 bg-espresso"
    >
      {children}
    </header>
  );
}
