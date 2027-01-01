"use client";

import { useSearchParams } from "next/navigation";
import { useDeferredValue, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { ChevronDownIcon, CloseIcon, GridIcon, ListIcon, SearchIcon } from "@/components/ui/Icons";
import { products } from "@/lib/catalog";
import CategoryBar from "./CategoryBar";
import { ALL, ANY_PRICE, filterProducts, isAnyPrice, parseCategoryParam, type Filters } from "./filters";
import NeedHelpCard from "./NeedHelpCard";
import Pagination from "./Pagination";
import ProductFilters from "./ProductFilters";
import ShopProductCard, { type CardLayout } from "./ShopProductCard";

const PAGE_SIZES = [12, 24, 48];

type CatalogProps = {
  /** Page the browser sits on; `?category=` is added to it. */
  basePath: "/products" | "/products/all";
};

/** Reads `?category=` from the URL. Must be rendered inside <Suspense>. */
export function ProductCatalog(props: CatalogProps) {
  const params = useSearchParams();
  return <ProductCatalogView {...props} urlFilter={params.get("category")} />;
}

type ProductCatalogViewProps = CatalogProps & {
  /** Filter from the URL; `null` shows every product (prerendered fallback). */
  urlFilter: string | null;
};

export function ProductCatalogView({ basePath, urlFilter }: ProductCatalogViewProps) {
  const searchId = useId();
  const sizeId = useId();
  const resultsRef = useRef<HTMLDivElement>(null);

  const fromUrl = parseCategoryParam(urlFilter);
  const urlKey = `${fromUrl.collection}/${fromUrl.category}`;
  const [syncedUrl, setSyncedUrl] = useState(urlKey);
  const [filters, setFilters] = useState<Filters>({
    ...fromUrl,
    query: "",
    price: ANY_PRICE,
    inStockOnly: false,
    sort: "featured",
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0]);
  const [layout, setLayout] = useState<CardLayout>("grid");

  /** Every filter change starts again at page 1. */
  const change = (next: Partial<Filters>) => {
    setFilters((current) => ({ ...current, ...next }));
    setPage(1);
  };

  // Follow external URL changes (navbar menu, links on other pages).
  if (urlKey !== syncedUrl) {
    setSyncedUrl(urlKey);
    change(fromUrl);
  }

  const selectCategory = (collection: string, category: string = ALL) => {
    change({ collection, category });
    setSyncedUrl(`${collection}/${category}`);
    const value = category !== ALL ? category : collection;
    window.history.replaceState(null, "", value === ALL ? basePath : `${basePath}?category=${value}`);
  };

  const clearAll = () => {
    change({ query: "", price: ANY_PRICE, inStockOnly: false, sort: "featured" });
    selectCategory(ALL);
  };

  const deferred = useDeferredValue(filters);
  const results = useMemo(() => filterProducts(deferred), [deferred]);
  const pageCount = Math.max(1, Math.ceil(results.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const first = (currentPage - 1) * pageSize;
  const shown = results.slice(first, first + pageSize);

  const showResults = () => {
    resultsRef.current?.focus({ preventScroll: true });
    resultsRef.current?.scrollIntoView({ block: "start" });
  };
  const onSearch = (event: FormEvent) => {
    event.preventDefault();
    showResults();
  };

  const query = deferred.query.trim();
  const canClear =
    filters.collection !== ALL || filters.query !== "" || !isAnyPrice(filters.price) || filters.inStockOnly || filters.sort !== "featured";
  const toggleClass = (active: boolean) =>
    `flex size-11 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark ${
      active ? "bg-gold text-on-gold" : "bg-[#fffdf8] text-ink ring-1 ring-[#e0d2b6] hover:ring-gold"
    }`;

  return (
    <div>
      <CategoryBar collection={filters.collection} onChange={selectCategory} />

      <form role="search" onSubmit={onSearch} className="mt-5 flex gap-2.5 sm:gap-4 lg:mt-6">
        <div className="relative min-w-0 flex-1">
          <label htmlFor={searchId} className="sr-only">
            Search products by name, item code or category
          </label>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-ink" strokeWidth={2} />
          <input
            id={searchId}
            type="search"
            value={filters.query}
            onChange={(event) => change({ query: event.target.value })}
            placeholder="Search for products…"
            autoComplete="off"
            className="h-[50px] w-full rounded-xl bg-[#fffdf8] pr-12 pl-13 text-base text-ink shadow-[0_10px_24px_-20px_rgba(59,40,27,0.6)] ring-1 ring-[#eadfca] transition-shadow outline-none placeholder:text-ink-soft hover:ring-gold/70 focus:ring-2 focus:ring-gold [&::-webkit-search-cancel-button]:hidden"
          />
          {filters.query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                change({ query: "" });
                document.getElementById(searchId)?.focus();
              }}
              className="absolute top-1/2 right-1 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-ink-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-gold-dark"
            >
              <CloseIcon className="size-5" />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="h-[50px] shrink-0 rounded-xl bg-gold px-5 text-base font-bold text-on-gold transition-colors duration-300 hover:bg-gold-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark sm:w-[150px] lg:w-[170px]"
        >
          Search
        </button>
      </form>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)] xl:grid-cols-[290px_minmax(0,1fr)] xl:gap-11">
        <aside aria-label="Product filters" className="grid gap-4">
          <ProductFilters
            filters={filters}
            resultCount={results.length}
            onCollectionChange={selectCategory}
            onCategoryChange={(category) => selectCategory(filters.collection, category)}
            onChange={change}
            canClear={canClear}
            onClear={clearAll}
          />
          <NeedHelpCard className="max-lg:hidden" />
        </aside>

        <div ref={resultsRef} tabIndex={-1} role="region" aria-label="Products" className="scroll-mt-28 outline-none">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <p role="status" className="text-base text-ink">
              {results.length > 0
                ? `Showing ${first + 1}–${first + shown.length} of ${results.length} ${results.length === 1 ? "product" : "products"}`
                : "No products found"}
              {query && ` for “${query}”`}
            </p>
            <div className="flex items-center gap-2.5">
              <label htmlFor={sizeId} className="text-[15px] font-bold text-ink">
                Show:
              </label>
              <div className="relative">
                <select
                  id={sizeId}
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value));
                    setPage(1);
                  }}
                  className="h-11 cursor-pointer appearance-none rounded-lg bg-[#fffdf8] pr-9 pl-4 text-base text-ink ring-1 ring-[#e0d2b6] hover:ring-gold focus-visible:outline-2 focus-visible:outline-gold-dark"
                >
                  {PAGE_SIZES.map((size) => (
                    <option key={size}>{size}</option>
                  ))}
                </select>
                <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
              </div>
              <button type="button" aria-label="Grid view" aria-pressed={layout === "grid"} onClick={() => setLayout("grid")} className={toggleClass(layout === "grid")}>
                <GridIcon className="size-5" />
              </button>
              <button type="button" aria-label="List view" aria-pressed={layout === "list"} onClick={() => setLayout("list")} className={toggleClass(layout === "list")}>
                <ListIcon className="size-5" strokeWidth={2} />
              </button>
            </div>
          </div>

          {shown.length > 0 ? (
            <ul className={`mt-4 grid gap-3 sm:gap-5 xl:gap-7 ${layout === "grid" ? "grid-cols-2 md:grid-cols-3" : ""}`}>
              {shown.map((product) => (
                <li key={product.slug} className="animate-[mq-fade_0.45s_ease-out_both] motion-reduce:animate-none">
                  <ShopProductCard product={product} layout={layout} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4 flex flex-col items-center rounded-xl border border-dashed border-[#d9c69d] bg-[#fffdf8] px-6 py-16 text-center">
              <p className="font-display text-2xl font-semibold text-ink">No products match your filters</p>
              <p className="mt-2 max-w-[420px] text-base leading-7 text-ink-soft">
                {isAnyPrice(filters.price)
                  ? `Try a different name or item code, or clear the filters to see all ${products.length} products.`
                  : "Many products are priced on request and have no listed price. Widen the price range to see them."}
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-5 h-11 rounded-lg bg-gold px-6 text-[15px] font-bold text-on-gold transition-colors hover:bg-gold-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark"
              >
                Clear Filters
              </button>
            </div>
          )}

          <Pagination
            page={currentPage}
            pageCount={pageCount}
            onChange={(next) => {
              setPage(next);
              showResults();
            }}
          />
        </div>
      </div>
    </div>
  );
}
