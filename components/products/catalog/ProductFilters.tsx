"use client";

import { useId, useState } from "react";
import { ChevronDownIcon, CloseIcon, FilterIcon } from "@/components/ui/Icons";
import { productCollections } from "@/lib/catalog";
import {
  ALL,
  hasStockData,
  isAnyPrice,
  PRICE_MAX,
  PRICE_STEP,
  sortOptions,
  subCategories,
  type Filters,
  type PriceRange,
  type SortValue,
} from "./filters";

type ProductFiltersProps = {
  filters: Filters;
  resultCount: number;
  onCollectionChange: (slug: string) => void;
  onCategoryChange: (slug: string) => void;
  onChange: (change: Partial<Pick<Filters, "price" | "inStockOnly" | "sort">>) => void;
  canClear: boolean;
  onClear: () => void;
};

const headingClass = "text-base font-bold text-ink";
const groupClass = "border-t border-[#eadfca] py-4";
const choiceClass = "flex min-h-8 cursor-pointer items-center gap-2.5 text-[15px] leading-5 text-ink transition-colors hover:text-gold-dark max-lg:min-h-11";
const radioClass =
  "size-[18px] shrink-0 cursor-pointer appearance-none rounded-full border border-[#cdb98f] bg-white transition-[border-width,border-color] checked:border-[5px] checked:border-gold-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark";

/** Sidebar with every filter. Collapses behind a button below the desktop layout. */
export default function ProductFilters({
  filters,
  resultCount,
  onCollectionChange,
  onCategoryChange,
  onChange,
  canClear,
  onClear,
}: ProductFiltersProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const { collection, category, price, inStockOnly, sort } = filters;

  return (
    <div className="rounded-xl bg-[#fffdf8] px-5 shadow-[0_14px_30px_-24px_rgba(59,40,27,0.6)] ring-1 ring-[#eadfca]">
      <h2 className="text-[17px] font-bold text-ink">
        <span className="flex items-center gap-2.5 py-4 max-lg:hidden">
          <FilterIcon className="size-5" />
          Filter Products
        </span>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={() => setOpen((value) => !value)}
          className="flex min-h-[54px] w-full items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-gold-dark lg:hidden"
        >
          <FilterIcon className="size-5" />
          Filter Products
          <ChevronDownIcon className={`ml-auto size-5 transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
        </button>
      </h2>

      <div id={`${id}-panel`} className={open ? "gap-x-10 md:max-lg:grid md:max-lg:grid-cols-2" : "max-lg:hidden"}>
        <fieldset className={`${groupClass} md:max-lg:row-span-3`}>
          <legend className={`${headingClass} float-left mb-2 w-full`}>Categories</legend>
          <div className="clear-both">
            {[{ slug: ALL, name: "All Products" }, ...productCollections].map(({ slug, name }) => {
              const active = slug === collection;
              const children = active && slug !== ALL ? subCategories(slug) : [];
              return (
                <div key={slug}>
                  <label className={`${choiceClass} ${active ? "font-bold" : ""}`}>
                    <input type="radio" name={`${id}-collection`} checked={active} onChange={() => onCollectionChange(slug)} className={radioClass} />
                    {name}
                  </label>
                  {children.length > 1 && (
                    <ul aria-label={`${name}: types`} className="my-1 ml-[9px] border-l border-gold/50 pl-3">
                      {[{ slug: ALL, name: "All types" }, ...children].map((child) => (
                        <li key={child.slug}>
                          <button
                            type="button"
                            aria-pressed={child.slug === category}
                            onClick={() => onCategoryChange(child.slug)}
                            className={`min-h-7 rounded-sm py-0.5 text-left text-[14px] transition-colors hover:text-gold-dark focus-visible:outline-2 focus-visible:outline-gold-dark max-lg:min-h-10 ${
                              child.slug === category ? "font-bold text-gold-dark" : "text-ink-soft"
                            }`}
                          >
                            {child.name}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </fieldset>

        <PriceFilter value={price} onChange={(next) => onChange({ price: next })} />

        <fieldset className={groupClass}>
          <legend className={`${headingClass} float-left mb-2 w-full`}>In Stock</legend>
          <label className={`clear-both ${choiceClass} ${hasStockData ? "" : "cursor-not-allowed! text-ink-soft! hover:text-ink-soft!"}`}>
            <input
              type="checkbox"
              checked={inStockOnly}
              disabled={!hasStockData}
              aria-describedby={hasStockData ? undefined : `${id}-stock`}
              onChange={(event) => onChange({ inStockOnly: event.target.checked })}
              className="size-[18px] shrink-0 accent-gold-dark"
            />
            In Stock Only
          </label>
          {!hasStockData && (
            <p id={`${id}-stock`} className="mt-1 text-[13px] leading-5 text-ink-soft">
              Our team confirms stock for each order.
            </p>
          )}
        </fieldset>

        <div className={groupClass}>
          <label htmlFor={`${id}-sort`} className={headingClass}>
            Sort By
          </label>
          <div className="relative mt-2">
            <select
              id={`${id}-sort`}
              value={sort}
              onChange={(event) => onChange({ sort: event.target.value as SortValue })}
              className="h-11 w-full cursor-pointer appearance-none rounded-lg border border-[#e0d2b6] bg-white pr-9 pl-3.5 text-[15px] text-ink transition-colors hover:border-gold focus-visible:outline-2 focus-visible:outline-gold-dark"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-soft" />
          </div>
        </div>

        <div className="grid gap-2 pb-5 md:max-lg:col-span-2">
          <button
            type="button"
            onClick={onClear}
            disabled={!canClear}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#f3e2c2] text-[15px] font-bold text-ink transition-colors hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark disabled:cursor-not-allowed disabled:bg-[#f5efe3] disabled:text-ink/45"
          >
            <CloseIcon className="size-4" strokeWidth={2} />
            Clear Filters
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="h-11 rounded-lg bg-gold text-[15px] font-bold text-on-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark lg:hidden"
          >
            Show {resultCount} {resultCount === 1 ? "product" : "products"}
          </button>
        </div>
      </div>
    </div>
  );
}

const priceLabel = (value: number) => (value === PRICE_MAX ? `$${value}+` : `$${value}`);

function PriceFilter({ value, onChange }: { value: PriceRange; onChange: (value: PriceRange) => void }) {
  const [min, max] = value;
  const percent = (amount: number) => `${(amount / PRICE_MAX) * 100}%`;
  const inputClass = "range-thumb absolute inset-x-0 top-0 h-6 w-full";
  const shared = { min: 0, max: PRICE_MAX, step: PRICE_STEP };

  return (
    <fieldset className={groupClass}>
      <legend className={`${headingClass} float-left mb-3 w-full`}>Price Range</legend>
      <div className="relative clear-both h-6">
        <span aria-hidden="true" className="absolute inset-x-2 top-[10.5px] h-[3px] rounded-full bg-[#eadfca]">
          <span className="absolute inset-y-0 rounded-full bg-gold" style={{ left: percent(min), right: percent(PRICE_MAX - max) }} />
        </span>
        <input
          {...shared}
          type="range"
          aria-label="Minimum price"
          aria-valuetext={priceLabel(min)}
          value={min}
          onChange={(event) => onChange([Math.min(Number(event.target.value), max - PRICE_STEP), max])}
          // When both thumbs sit at the top end, the lower one must stay reachable.
          className={`${inputClass} ${min > PRICE_MAX / 2 ? "z-10" : ""}`}
        />
        <input
          {...shared}
          type="range"
          aria-label="Maximum price"
          aria-valuetext={priceLabel(max)}
          value={max}
          onChange={(event) => onChange([min, Math.max(Number(event.target.value), min + PRICE_STEP)])}
          className={inputClass}
        />
      </div>
      <p className="mt-2 text-center text-[15px] font-bold text-ink tabular-nums">
        {priceLabel(min)} – {priceLabel(max)}
      </p>
      {!isAnyPrice(value) && (
        <p className="mt-1 text-center text-[13px] leading-5 text-ink-soft">Products priced on request are hidden.</p>
      )}
    </fieldset>
  );
}
