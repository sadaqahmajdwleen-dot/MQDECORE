"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import ButtonLink from "@/components/ui/Button";
import { CloseIcon, MenuIcon } from "@/components/ui/Icons";
import type { NavLink } from "@/lib/site-data";

type MobileMenuProps = {
  links: NavLink[];
  quoteLink: NavLink;
};

export default function MobileMenu({ links, quoteLink }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="ml-0.5 flex size-9 items-center justify-center rounded-full text-white transition-colors hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"
      >
        {open ? <CloseIcon className="size-6" /> : <MenuIcon className="size-6" />}
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto border-t border-white/10 bg-espresso"
      >
        <nav aria-label="Mobile navigation" className="px-6 py-8">
          <ul className="flex flex-col">
            {links.map((link) => (
              <li key={link.href} className="border-b border-white/10">
                <Link
                  href={link.href}
                  onClick={close}
                  className="block py-3.5 font-display text-lg text-white transition-colors hover:text-gold"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <ButtonLink
            href={quoteLink.href}
            size="lg"
            onClick={close}
            className="mt-8 w-full"
          >
            {quoteLink.label}
          </ButtonLink>
        </nav>
      </div>
    </div>
  );
}
