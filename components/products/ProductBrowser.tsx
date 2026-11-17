"use client";

import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useDeferredValue, useId, useRef, useState } from "react";
import { EASE_OUT, FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import { ChevronDownIcon, CloseIcon, SearchIcon } from "@/components/ui/Icons";
import { catalogCategories, getCategory, products } from "@/lib/catalog";
import CatalogProductCard from "./CatalogProductCard";
import MaterialPlaceholder from "./MaterialPlaceholder";
import { useReplayInView } from "@/components/motion/useReplayInView";

const ALL = "all";

function normalizeCategory(value: string | null) {
  return value && getCategory(value) ? value : ALL;
}

/** Reads `?category=` from the URL. Must be rendered inside <Suspense>. */
export function ProductBrowser() {
  const params = useSearchParams();
  return <ProductBrowserView urlCategory={params.get("category")} />;
}

type ProductBrowserViewProps = {
  /** Category from the URL; `null` shows every product (prerendered fallback). */
  urlCategory: string | null;
};

/**
 * Catalog with real filtering: category thumbnails, a category select and a
 * text search. The active category is mirrored into the URL so filtered
 * views can be shared and are reachable from the navigation menu.
 */
export function ProductBrowserView({ urlCategory }: ProductBrowserViewProps) {
  const fromUrl = normalizeCategory(urlCategory);
  const [category, setCategory] = useState(fromUrl);
  const [syncedUrl, setSyncedUrl] = useState(fromUrl);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const searchId = useId();
  const gridRef = useRef<HTMLUListElement>(null);
  // First reveal is scroll-triggered; later filter changes animate immediately.
  // Replays when the grid re-enters the viewport (shared trigger, see components/motion).
  const gridInView = useReplayInView(gridRef, { amount: 0.1 });
  const selectId = useId();

  // Follow external URL changes (e.g. picking a category from the navbar menu).
  if (fromUrl !== syncedUrl) {
    setSyncedUrl(fromUrl);
    setCategory(fromUrl);
  }

  const selectCategory = (slug: string) => {
    setCategory(slug);
    setSyncedUrl(slug);
    const search = slug === ALL ? "" : `?category=${slug}`;
    window.history.replaceState(null, "", `/products${search}`);
  };

  const needle = deferredQuery.trim().toLowerCase();
  const visible = products.filter((product) => {
    if (category !== ALL && product.category !== category) return false;
    if (!needle) return true;
    const categoryName = getCategory(product.category)?.name ?? "";
    return `${product.name} ${categoryName} ${product.shortDescription}`.toLowerCase().includes(needle);
  });

  const activeName = category === ALL ? "All Products" : getCategory(category)?.name;

  return (
    <div id="catalog" className="scroll-mt-24">
      {/* Category thumbnails */}
      <section aria-label="Product categories" className="relative z-10 -mt-12 lg:-mt-14">
        <StaggerGroup
          as="ul"
          stagger={0.07}
          className="grid grid-cols-4 gap-x-2 gap-y-5 rounded-2xl bg-white px-4 py-6 shadow-[0_18px_44px_-22px_rgba(33,23,17,0.4)] ring-1 ring-black/[0.04] sm:grid-cols-7 sm:px-6 lg:px-10"
        >
          {catalogCategories.map((item) => {
            const active = category === item.slug;
            return (
              <StaggerItem as="li" key={item.slug}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectCategory(active ? ALL : item.slug)}
                  className="group flex w-full flex-col items-center gap-2.5 rounded-lg text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
                >
                  <span
                    className={`relative block size-14 overflow-hidden rounded-full ring-2 ring-offset-2 transition-all duration-300 sm:size-16 lg:size-[74px] ${
                      active ? "ring-gold" : "ring-transparent group-hover:ring-gold/40"
                    }`}
                  >
                    <span className="zoom-media absolute inset-0">
                      <MaterialPlaceholder kind={item.placeholder} />
                    </span>
                  </span>
                  <span
                    className={`text-[11px] leading-tight font-semibold transition-colors sm:text-xs ${
                      active ? "text-gold-dark" : "text-espresso group-hover:text-gold-dark"
                    }`}
                  >
                    {item.name}
                  </span>
                </button>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </section>

      {/* Heading + filters */}
      <FadeIn className="mt-14 flex flex-col gap-5 lg:mt-16 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="flex items-center gap-4 text-[11px] font-semibold tracking-[0.12em] text-espresso uppercase">
            <span aria-hidden="true" className="h-0.5 w-12 bg-gold" />
            Catalog
          </p>
          <h2 id="products-title" className="mt-2 font-display text-[1.9rem] leading-tight font-semibold text-espresso sm:text-[2.15rem]">
            Our Products
          </h2>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <span className="hidden text-xs font-medium text-neutral-500 sm:block">Filter by:</span>
          <div className="relative">
            <label htmlFor={selectId} className="sr-only">
              Category
            </label>
            <select
              id={selectId}
              value={category}
              onChange={(event) => selectCategory(event.target.value)}
              className="h-11 w-full appearance-none rounded-md border border-neutral-200 bg-white pr-10 pl-4 text-[13px] text-espresso transition-colors hover:border-gold/60 focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none sm:w-52"
            >
              <option value={ALL}>All Categories</option>
              {catalogCategories.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-neutral-500" />
          </div>
          <div className="relative">
            <label htmlFor={searchId} className="sr-only">
              Search products
            </label>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-400" />
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search panels…"
              className="h-11 w-full rounded-md border border-neutral-200 bg-white pr-4 pl-10 text-[13px] text-espresso placeholder:text-neutral-400 transition-colors hover:border-gold/60 focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none sm:w-60"
            />
          </div>
        </div>
      </FadeIn>

      <p role="status" aria-live="polite" className="mt-4 text-xs text-neutral-500">
        {activeName} · {visible.length} {visible.length === 1 ? "product" : "products"}
        {needle && <> matching “{deferredQuery.trim()}”</>}
      </p>

      {/* Grid */}
      <motion.ul ref={gridRef} layout className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {visible.map((product, index) => (
            <motion.li
              key={product.slug}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={gridInView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 24, scale: 0.98, transition: { duration: 0 } }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.25 } }}
              transition={{ duration: 0.6, delay: Math.min(index, 8) * 0.08, ease: EASE_OUT }}
            >
              <CatalogProductCard product={product} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {visible.length === 0 && (
        <div className="mt-2 flex flex-col items-center rounded-xl border border-dashed border-neutral-300 bg-white/60 px-6 py-14 text-center">
          <p className="font-display text-xl text-espresso">No products match your filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              selectCategory(ALL);
            }}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-dark transition-colors hover:text-gold"
          >
            <CloseIcon className="size-4" strokeWidth={2} />
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
