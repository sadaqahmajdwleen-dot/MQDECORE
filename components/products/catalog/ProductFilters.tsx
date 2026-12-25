"use client";

import { useId } from "react";
import { ChevronDownIcon, CloseIcon, SearchIcon } from "@/components/ui/Icons";
import type { CatalogCategory, ProductCollection } from "@/lib/catalog";

export const ALL = "all";

export const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "name-asc", label: "Name: A to Z" },
  { value: "name-desc", label: "Name: Z to A" },
  { value: "code", label: "Item code" },
] as const;

export type SortValue = (typeof sortOptions)[number]["value"];

type CollectionChip = ProductCollection & { count: number };

type ProductFiltersProps = {
  collections: CollectionChip[];
  totalCount: number;
  collection: string;
  onCollectionChange: (slug: string) => void;
  categories: (CatalogCategory & { count: number })[];
  category: string;
  onCategoryChange: (slug: string) => void;
  query: string;
  onQueryChange: (value: string) => void;
  sort: SortValue;
  onSortChange: (value: SortValue) => void;
  canClear: boolean;
  onClear: () => void;
};

const selectClass =
  "h-11 w-full appearance-none rounded-[3px] border border-[#ddd3c2] bg-white pr-10 pl-3.5 text-[13px] text-onyx transition-colors hover:border-antique/70 focus:border-antique focus:ring-2 focus:ring-antique/30 focus:outline-none";

/** Search, collection chips, sub-category and sort controls for the catalog. */
export default function ProductFilters({
  collections,
  totalCount,
  collection,
  onCollectionChange,
  categories,
  category,
  onCategoryChange,
  query,
  onQueryChange,
  sort,
  onSortChange,
  canClear,
  onClear,
}: ProductFiltersProps) {
  const searchId = useId();
  const categoryId = useId();
  const sortId = useId();
  const decorative = collections.filter((c) => c.tier === "decorative");
  const professional = collections.filter((c) => c.tier === "professional");

  const chip = (slug: string, label: string, count: number) => {
    const active = collection === slug;
    return (
      <li key={slug} className="shrink-0">
        <button
          type="button"
          aria-pressed={active}
          onClick={() => onCollectionChange(slug)}
          className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[12.5px] font-medium whitespace-nowrap transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-antique ${
            active
              ? "border-onyx bg-onyx text-champagne"
              : "border-[#ddd3c2] bg-white text-onyx hover:border-antique hover:text-antique-deep"
          }`}
        >
          {label}
          <span className={`text-[11px] tabular-nums ${active ? "text-champagne/70" : "text-neutral-400"}`}>{count}</span>
        </button>
      </li>
    );
  };

  return (
    <div className="space-y-5">
      {/* Collection chips — a swipeable row on small screens */}
      <div role="group" aria-label="Filter by collection" className="-mx-5 overflow-x-auto px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:overflow-visible lg:px-0">
        <ul className="flex items-center gap-2 pb-1 lg:flex-wrap">
          {chip(ALL, "All products", totalCount)}
          {decorative.map((c) => chip(c.slug, c.name, c.count))}
          <li aria-hidden="true" className="mx-1 h-6 w-px shrink-0 bg-[#d9cfbd]" />
          {professional.map((c) => chip(c.slug, c.name, c.count))}
        </ul>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,0.8fr)_auto] lg:items-center">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <label htmlFor={searchId} className="sr-only">
            Search by product name or item code
          </label>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-400" />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search by name or code, e.g. olive tree or MQ-KX3"
            autoComplete="off"
            className="h-11 w-full rounded-[3px] border border-[#ddd3c2] bg-white pr-4 pl-10 text-[13px] text-onyx transition-colors placeholder:text-neutral-400 hover:border-antique/70 focus:border-antique focus:ring-2 focus:ring-antique/30 focus:outline-none"
          />
        </div>

        <div className="relative">
          <label htmlFor={categoryId} className="sr-only">
            Category
          </label>
          <select
            id={categoryId}
            value={category}
            onChange={(event) => onCategoryChange(event.target.value)}
            disabled={categories.length < 2}
            className={`${selectClass} disabled:cursor-not-allowed disabled:bg-[#f7f4ee] disabled:text-neutral-400`}
          >
            <option value={ALL}>{collection === ALL ? "Choose a collection first" : "All categories"}</option>
            {categories.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name} ({item.count})
              </option>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-neutral-500" />
        </div>

        <div className="relative">
          <label htmlFor={sortId} className="sr-only">
            Sort products
          </label>
          <select id={sortId} value={sort} onChange={(event) => onSortChange(event.target.value as SortValue)} className={selectClass}>
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                Sort: {option.label}
              </option>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-neutral-500" />
        </div>

        <button
          type="button"
          onClick={onClear}
          disabled={!canClear}
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-[3px] px-3 text-[13px] font-semibold text-antique-deep transition-colors hover:text-onyx focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-antique disabled:cursor-not-allowed disabled:text-neutral-300"
        >
          <CloseIcon className="size-4" strokeWidth={2} />
          Clear filters
        </button>
      </div>
    </div>
  );
}
