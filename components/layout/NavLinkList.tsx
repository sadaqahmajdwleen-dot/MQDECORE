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
      <ul className="flex items-center gap-4 xl:gap-6">
        {links.map((link) => {
          const active = isActive(pathname, link.href);
          return (
            <li key={link.href} className="group/item relative">
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex items-center gap-1 py-2 text-[13px] font-medium whitespace-nowrap transition-colors duration-300 after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:origin-left after:rounded-full after:bg-gold after:transition-transform after:duration-300 hover:text-gold hover:after:scale-x-100 ${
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
                <div className="invisible absolute top-full left-1/2 z-50 -translate-x-1/2 translate-y-2 pt-4 opacity-0 transition-all duration-300 group-focus-within/item:visible group-focus-within/item:translate-y-0 group-focus-within/item:opacity-100 group-hover/item:visible group-hover/item:translate-y-0 group-hover/item:opacity-100 motion-reduce:transition-none">
                  <ul
                    aria-label={`${link.label} menu`}
                    className="w-56 overflow-hidden rounded-lg bg-white py-2 shadow-[0_20px_44px_-18px_rgba(33,23,17,0.55)] ring-1 ring-black/5"
                  >
                    {link.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          className="flex items-center justify-between px-4 py-2 text-[13px] text-espresso transition-colors hover:bg-cream hover:text-gold-dark focus-visible:bg-cream focus-visible:text-gold-dark focus-visible:outline-none"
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
