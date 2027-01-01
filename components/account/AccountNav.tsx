"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { accountLinks } from "@/components/layout/account-links";
import { logOut } from "@/components/shop/store";
import { LogoutIcon } from "@/components/ui/Icons";

const itemClass =
  "flex min-h-11 items-center gap-3 rounded-[6px] px-3.5 text-[15px] whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-gold lg:w-full";

/** Sidebar on wide screens, a swipeable row on smaller ones. `pathname` is null until the URL is known. */
export function AccountNavList({ pathname }: { pathname: string | null }) {
  const navRef = useRef<HTMLElement>(null);

  // On small screens, bring the current page's link into the visible part of the row.
  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector('[aria-current="page"]');
    if (nav && active) nav.scrollLeft += active.getBoundingClientRect().left - nav.getBoundingClientRect().left - 20;
  }, [pathname]);

  return (
    <nav ref={navRef} aria-label="Account" className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:overflow-visible lg:rounded-lg lg:bg-espresso lg:p-3">
      <ul className="flex w-max gap-2 max-lg:pb-1 lg:w-auto lg:flex-col lg:gap-0.5">
        {accountLinks.map(({ label, href, icon: Icon }) => {
          const active = href === "/account" ? pathname === href : pathname?.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`${itemClass} ${
                  active
                    ? "bg-gold font-bold text-on-gold"
                    : "text-ink max-lg:bg-white max-lg:ring-1 max-lg:ring-[#e7dfd0] hover:text-gold-dark lg:text-white/85 lg:hover:bg-white/[0.06] lg:hover:text-gold-light"
                }`}
              >
                <Icon className="size-[19px] shrink-0" />
                {label}
              </Link>
            </li>
          );
        })}
        <li className="lg:mt-1 lg:border-t lg:border-white/10 lg:pt-1">
          <button
            type="button"
            onClick={() => void logOut()}
            className={`${itemClass} text-ink max-lg:bg-white max-lg:ring-1 max-lg:ring-[#e7dfd0] hover:text-gold-dark lg:text-white/85 lg:hover:bg-white/[0.06] lg:hover:text-gold-light`}
          >
            <LogoutIcon className="size-[19px] shrink-0" />
            Logout
          </button>
        </li>
      </ul>
    </nav>
  );
}

export default function AccountNav() {
  return <AccountNavList pathname={usePathname()} />;
}
