"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useId, useState } from "react";
import ButtonLink from "@/components/ui/Button";
import { CloseIcon, MenuIcon } from "@/components/ui/Icons";
import type { NavLink } from "@/lib/site-data";
import { isActive } from "./NavLinkList";
import SocialLinks from "./SocialLinks";

type MobileNavListProps = {
  links: NavLink[];
  /** `null` renders no active state (Suspense fallback). */
  pathname: string | null;
  onNavigate: () => void;
};

function MobileNavList({ links, pathname, onNavigate }: MobileNavListProps) {
  return (
    <ul className="flex flex-col">
      {links.map((link) => {
        const active = isActive(pathname, link.href);
        return (
          <li key={link.href} className="border-b border-white/10">
            <Link
              href={link.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 py-3.5 font-display text-[1.35rem] transition-colors hover:text-gold ${
                active ? "text-gold-light" : "text-white"
              }`}
            >
              {active && <span aria-hidden="true" className="h-4 w-0.5 rounded-full bg-gold" />}
              {link.label}
            </Link>
            {link.children && (
              <ul className="-mt-1 grid grid-cols-2 gap-x-4 pb-3.5">
                {link.children.map((child) => (
                  <li key={child.href}>
                    <Link
                      href={child.href}
                      onClick={onNavigate}
                      className="block py-2 text-sm text-white/75 transition-colors hover:text-gold"
                    >
                      {child.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function MobileNavListWithPath(props: Omit<MobileNavListProps, "pathname">) {
  const pathname = usePathname();
  return <MobileNavList {...props} pathname={pathname} />;
}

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
    // The panel covers the page, so keep keyboard focus out of what is behind it.
    const covered = document.querySelectorAll<HTMLElement>("main, footer");
    covered.forEach((element) => (element.inert = true));

    return () => {
      covered.forEach((element) => (element.inert = false));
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
        className="-mr-2 flex size-11 items-center justify-center rounded-full text-white transition-colors hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"
      >
        {open ? <CloseIcon className="size-6" /> : <MenuIcon className="size-6" />}
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="fixed inset-x-0 top-[69px] bottom-0 z-40 animate-[mq-fade_300ms_ease-out] overflow-y-auto overscroll-contain border-t border-white/10 bg-espresso motion-reduce:animate-none"
      >
        <nav aria-label="Mobile navigation" className="px-6 py-8">
          {/* Suspense keeps the header prerendered if a route can't resolve the pathname at build time. */}
          <Suspense fallback={<MobileNavList links={links} pathname={null} onNavigate={close} />}>
            <MobileNavListWithPath links={links} onNavigate={close} />
          </Suspense>
          <ButtonLink
            href={quoteLink.href}
            size="lg"
            onClick={close}
            className="mt-8 w-full"
          >
            {quoteLink.label}
          </ButtonLink>
          <SocialLinks platforms={["whatsapp", "instagram", "facebook", "linkedin"]} className="mt-8 justify-center" />
        </nav>
      </div>
    </div>
  );
}
