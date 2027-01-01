"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { countItems, logOut, useShop } from "@/components/shop/store";
import { CartIcon, HeartIcon, LogoutIcon, UserIcon } from "@/components/ui/Icons";
import { customerMenu, guestMenu } from "./account-links";

const iconClass =
  "relative flex size-10 items-center justify-center rounded-full text-white transition-colors duration-300 hover:text-gold-light focus-visible:outline-2 focus-visible:outline-gold sm:size-11";

function CountLink({ href, label, count, children }: { href: string; label: string; count: number; children: ReactNode }) {
  return (
    <Link href={href} aria-label={`${label}, ${count} ${count === 1 ? "item" : "items"}`} className={iconClass}>
      {children}
      {count > 0 && (
        <span
          key={count}
          aria-hidden="true"
          className="absolute top-0.5 right-0 flex h-[18px] min-w-[18px] animate-[mq-heart_350ms_ease-out] items-center justify-center rounded-full bg-gold px-1 text-[11px] leading-none font-bold text-on-gold tabular-nums motion-reduce:animate-none"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}

/** Favorites, cart and account menu in the header, on every screen size. */
export default function HeaderActions() {
  const itemCount = useShop((state) => countItems(state.cart));
  const favoriteCount = useShop((state) => state.favorites.length);

  return (
    <div className="flex items-center">
      <CountLink href="/favorites" label="Favorites" count={favoriteCount}>
        <HeartIcon className="size-[22px]" />
      </CountLink>
      <CountLink href="/cart" label="Shopping cart" count={itemCount}>
        <CartIcon className="size-[22px]" />
      </CountLink>
      <AccountMenu />
    </div>
  );
}

function AccountMenu() {
  const user = useShop((state) => state.user);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const itemClass =
    "flex w-full items-center gap-3 px-5 py-2.5 text-left text-sm text-white/85 transition-colors duration-200 hover:bg-white/[0.05] hover:text-gold-light focus-visible:bg-white/[0.05] focus-visible:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-inset";

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={(event) => {
        // Tabbing past the last item closes the menu.
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={user ? `Account menu, logged in as ${user.firstName}` : "Account menu"}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className={`${iconClass} ${open ? "text-gold-light" : ""}`}
      >
        <UserIcon className="size-[22px]" fill={user ? "var(--color-gold)" : "none"} />
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute top-full right-0 z-50 mt-2 w-60 animate-[mq-fade_200ms_ease-out] overflow-hidden rounded-md border-t border-gold bg-espresso/97 py-2 shadow-[0_24px_50px_-18px_rgba(0,0,0,0.8)] ring-1 ring-gold/20 motion-reduce:animate-none"
      >
        {user && (
          <p className="truncate border-b border-white/10 px-5 pt-1.5 pb-3 font-display text-lg text-gold-light">Hello, {user.firstName}</p>
        )}
        <ul aria-label="Account">
          {(user ? customerMenu : guestMenu).map(({ label, href, icon: Icon }) => (
            <li key={href}>
              <Link href={href} onClick={() => setOpen(false)} className={itemClass}>
                <Icon className="size-[18px] text-gold" />
                {label}
              </Link>
            </li>
          ))}
          {user && (
            <li className="mt-1 border-t border-white/10 pt-1">
              <button type="button" onClick={() => void logOut()} className={itemClass}>
                <LogoutIcon className="size-[18px] text-gold" />
                Logout
              </button>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
