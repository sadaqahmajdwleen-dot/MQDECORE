import Link from "next/link";
import { ChevronDownIcon } from "@/components/ui/Icons";
import type { NavLink } from "@/lib/site-data";

type NavLinkListProps = {
  links: NavLink[];
  /** Current pathname; `null` renders no active state (used as the Suspense fallback). */
  pathname: string | null;
};

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/** Presentational desktop nav list. Works in both Server and Client Components. */
export default function NavLinkList({ links, pathname }: NavLinkListProps) {
  return (
    <nav aria-label="Main navigation" className="hidden lg:block">
      <ul className="flex items-center gap-5 xl:gap-7">
        {links.map((link) => {
          const active = isActive(pathname, link.href);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex items-center gap-1 py-2 text-[13px] font-medium whitespace-nowrap transition-colors duration-300 after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:rounded-full after:bg-gold after:transition-transform after:duration-300 hover:text-gold ${
                  active
                    ? "text-white after:scale-x-100"
                    : "text-white/90 after:scale-x-0"
                }`}
              >
                {link.label}
                {link.hasMenu && (
                  <ChevronDownIcon className="size-3.5 opacity-80" strokeWidth={2} />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
