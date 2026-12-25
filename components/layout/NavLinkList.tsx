import Link from "next/link";
import { ChevronDownIcon } from "@/components/ui/Icons";
import type { NavLink } from "@/lib/site-data";

type NavLinkListProps = {
  links: NavLink[];
  /** Current pathname; `null` renders no active state (used as the Suspense fallback). */
  pathname: string | null;
};

export function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Presentational desktop nav list. Works in both Server and Client Components.
 * Dropdowns are CSS-only: they open on hover and on keyboard focus
 * (`focus-within`), so tabbing from a parent link moves into its submenu.
 */
export default function NavLinkList({ links, pathname }: NavLinkListProps) {
  return (
    <nav aria-label="Main navigation" className="hidden lg:block">
      <ul className="flex items-center gap-4 xl:gap-7">
        {links.map((link) => {
          const active = isActive(pathname, link.href);
          return (
            <li key={link.href} className="group/item relative">
              {/*
                Active page: gold text + thin gold underline (no box). The outline
                below appears only for keyboard focus (:focus-visible), never on click.
              */}
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex items-center gap-1 rounded-sm py-2 text-[13px] font-medium tracking-[0.01em] whitespace-nowrap transition-colors duration-300 after:absolute after:inset-x-0 after:bottom-0.5 after:h-[1.5px] after:origin-left after:rounded-full after:bg-gold after:transition-transform after:duration-300 hover:text-gold-light hover:after:scale-x-100 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold motion-reduce:after:transition-none ${
                  active ? "text-gold-light after:scale-x-100" : "text-white/90 after:scale-x-0"
                }`}
              >
                {link.label}
                {link.children && (
                  <ChevronDownIcon
                    className="size-3.5 opacity-80 transition-transform duration-300 group-hover/item:rotate-180 group-focus-within/item:rotate-180"
                    strokeWidth={2}
                  />
                )}
              </Link>

              {link.children && (
                <div className="invisible absolute top-full left-1/2 z-50 -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition-all duration-300 group-focus-within/item:visible group-focus-within/item:translate-y-0 group-focus-within/item:opacity-100 group-hover/item:visible group-hover/item:translate-y-0 group-hover/item:opacity-100 motion-reduce:transition-none">
                  <ul
                    aria-label={`${link.label} menu`}
                    className="w-64 overflow-hidden rounded-md border-t border-gold bg-espresso/97 py-2 shadow-[0_24px_50px_-18px_rgba(0,0,0,0.8)] ring-1 ring-gold/20"
                  >
                    {link.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          className="flex items-center justify-between px-5 py-2.5 text-[13px] text-white/80 transition-[background-color,color,padding] duration-200 hover:bg-white/[0.04] hover:pl-6 hover:text-gold-light focus-visible:bg-white/[0.04] focus-visible:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-inset motion-reduce:hover:pl-5"
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
