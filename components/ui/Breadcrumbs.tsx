import Link from "next/link";
import { ChevronRightIcon } from "@/components/ui/Icons";
import { siteUrl } from "@/lib/site-data";

export type Crumb = { label: string; href?: string };

type BreadcrumbsProps = {
  items: Crumb[];
  /** `light` for dark hero banners, `dark` for light sections, `gold` for split heroes (dots instead of chevrons). */
  tone?: "light" | "dark" | "gold";
  className?: string;
};

/** Accessible breadcrumb trail + BreadcrumbList structured data. */
export default function Breadcrumbs({ items, tone = "light", className = "" }: BreadcrumbsProps) {
  const gold = tone === "gold";
  const muted = gold ? "text-gold-light" : tone === "light" ? "text-white/70" : "text-ink-soft";
  const current = gold ? "text-gold-light" : tone === "light" ? "text-white" : "text-espresso";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: new URL(item.href, siteUrl).toString() } : {}),
    })),
  };

  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className={`flex flex-wrap items-center font-medium ${gold ? "gap-3 text-base" : "gap-1.5 text-xs"}`}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={item.label} className={`flex items-center ${gold ? "gap-3" : "gap-1.5"}`}>
              {item.href && !isLast ? (
                <Link href={item.href} className={`${muted} transition-colors ${gold ? "hover:text-white" : "hover:text-gold"}`}>
                  {item.label}
                </Link>
              ) : (
                <span aria-current={isLast ? "page" : undefined} className={isLast ? current : muted}>
                  {item.label}
                </span>
              )}
              {!isLast &&
                (gold ? (
                  <span aria-hidden="true" className="size-1 rounded-full bg-gold-light" />
                ) : (
                  <ChevronRightIcon className={`size-3 ${muted}`} strokeWidth={2} />
                ))}
            </li>
          );
        })}
      </ol>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </nav>
  );
}
