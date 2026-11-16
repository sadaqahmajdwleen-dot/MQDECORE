"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Fixed header that starts transparent over the dark hero and gains a solid
 * espresso background once the page scrolls. (No backdrop-filter: it would
 * become the containing block for the fixed mobile menu panel.)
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
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-500 ${
        scrolled
          ? "bg-espresso/95 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.8)]"
          : "bg-linear-to-b from-black/45 to-transparent"
      }`}
    >
      {children}
    </header>
  );
}
