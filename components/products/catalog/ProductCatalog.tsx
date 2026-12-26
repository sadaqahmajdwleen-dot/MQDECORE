"use client";

import { useSearchParams } from "next/navigation";
import { useDeferredValue, useMemo, useState } from "react";
import CatalogProductCard from "@/components/products/CatalogProductCard";
import { ChevronDownIcon } from "@/components/ui/Icons";
import {
  catalogCategories,
  getCategory,
  getCollection,
  getSearchText,
  productCollections,
  products,
  type Product,
} from "@/lib/catalog";
import ProductFilters, { ALL, type SortValue } from "./ProductFilters";

const PAGE_SIZE = 24;

const collectionOrder = new Map(productCollections.map((c, i) => [c.slug, i]));
const featuredIndex = new Map(
  products
    .map((product, index) => ({ product, index }))
    .sort((a, b) => {
      const ca = collectionOrder.get(getCategory(a.product.category)?.collection ?? "wall-panels") ?? 0;
      const cb = collectionOrder.get(getCategory(b.product.category)?.collection ?? "wall-panels") ?? 0;
      // Within a collection, products with real photos lead.
      const pa = a.product.gallery.some((v) => v.image) ? 0 : 1;
      const pb = b.product.gallery.some((v) => v.image) ? 0 : 1;
      return ca - cb || pa - pb || a.index - b.index;
    })
    .map(({ product }, rank) => [product.slug, rank]),
);
const searchIndex = new Map(products.map((p) => [p.slug, getSearchText(p)]));

const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
const sorters: Record<SortValue, (a: Product, b: Product) => number> = {
  featured: (a, b) => (featuredIndex.get(a.slug) ?? 0) - (featuredIndex.get(b.slug) ?? 0),
  "name-asc": (a, b) => collator.compare(a.name, b.name),
  "name-desc": (a, b) => collator.compare(b.name, a.name),
  code: (a, b) => collator.compare(a.code ?? "~", b.code ?? "~") || collator.compare(a.name, b.name),
};

/** `?category=` accepts a collection slug or a sub-category slug (older links). */
function parseFilter(value: string | null) {
  if (value && getCollection(value)) return { collection: value, category: ALL };
  const category = value ? getCategory(value) : undefined;
  if (category) return { collection: category.collection, category: category.slug };
  return { collection: ALL, category: ALL };
}

/** Reads `?category=` from the URL. Must be rendered inside <Suspense>. */
export function ProductCatalog() {
  const params = useSearchParams();
  return <ProductCatalogView urlFilter={params.get("category")} />;
}

type ProductCatalogViewProps = {
  /** Filter from the URL; `null` shows every product (prerendered fallback). */
  urlFilter: string | null;
};

export function ProductCatalogView({ urlFilter }: ProductCatalogViewProps) {
  const fromUrl = parseFilter(urlFilter);
  const urlKey = `${fromUrl.collection}/${fromUrl.category}`;
  const [syncedUrl, setSyncedUrl] = useState(urlKey);
  const [collection, setCollection] = useState(fromUrl.collection);
  const [category, setCategory] = useState(fromUrl.category);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortValue>("featured");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const deferredQuery = useDeferredValue(query);

  // Follow external URL changes (navbar menu, collection cards).
  if (urlKey !== syncedUrl) {
    setSyncedUrl(urlKey);
    setCollection(fromUrl.collection);
    setCategory(fromUrl.category);
    setVisible(PAGE_SIZE);
  }

  const writeUrl = (nextCollection: string, nextCategory: string) => {
    const value = nextCategory !== ALL ? nextCategory : nextCollection;
    const key = `${nextCollection}/${nextCategory}`;
    setSyncedUrl(key);
    window.history.replaceState(null, "", value === ALL ? "/products/all" : `/products/all?category=${value}`);
  };

  const selectCollection = (slug: string) => {
    const next = slug === collection && slug !== ALL ? ALL : slug;
    setCollection(next);
    setCategory(ALL);
    setVisible(PAGE_SIZE);
    writeUrl(next, ALL);
  };

  const selectCategory = (slug: string) => {
    setCategory(slug);
    setVisible(PAGE_SIZE);
    writeUrl(collection, slug);
  };

  const clearAll = () => {
    setQuery("");
    setSort("featured");
    selectCollection(ALL);
  };

  const collectionCounts = useMemo(
    () =>
      productCollections.map((c) => ({
        ...c,
        count: products.filter((p) => getCategory(p.category)?.collection === c.slug).length,
      })),
    [],
  );

  const categoryOptions = useMemo(
    () =>
      collection === ALL
        ? []
        : catalogCategories
            .filter((c) => c.collection === collection)
            .map((c) => ({ ...c, count: products.filter((p) => p.category === c.slug).length }))
            .filter((c) => c.count > 0),
    [collection],
  );

  const needle = deferredQuery.trim().toLowerCase();
  const results = useMemo(() => {
    const terms = needle.split(/\s+/).filter(Boolean);
    return products
      .filter((product) => {
        const productCategory = getCategory(product.category);
        if (collection !== ALL && productCategory?.collection !== collection) return false;
        if (category !== ALL && product.category !== category) return false;
        const text = searchIndex.get(product.slug) ?? "";
        return terms.every((term) => text.includes(term));
      })
      .sort(sorters[sort]);
  }, [collection, category, needle, sort]);

  const shown = results.slice(0, visible);
  const remaining = results.length - shown.length;
  const activeLabel =
    category !== ALL ? getCategory(category)?.name : collection !== ALL ? getCollection(collection)?.name : "All products";
  const canClear = collection !== ALL || category !== ALL || query !== "" || sort !== "featured";

  return (
    <div>
      <ProductFilters
        collections={collectionCounts}
        totalCount={products.length}
        collection={collection}
        onCollectionChange={selectCollection}
        categories={categoryOptions}
        category={category}
        onCategoryChange={selectCategory}
        query={query}
        onQueryChange={(value) => {
          setQuery(value);
          setVisible(PAGE_SIZE);
        }}
        sort={sort}
        onSortChange={setSort}
        canClear={canClear}
        onClear={clearAll}
      />

      <p role="status" aria-live="polite" className="mt-6 border-t border-[#e2d9c8] pt-4 text-[13px] text-neutral-600">
        <span className="font-semibold text-onyx">{activeLabel}</span> · Showing {shown.length} of {results.length}{" "}
        {results.length === 1 ? "product" : "products"}
        {needle && <> matching “{deferredQuery.trim()}”</>}
      </p>

      {results.length > 0 ? (
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
          {shown.map((product) => (
            <li key={product.slug} className="animate-[mq-fade_0.45s_ease-out_both] motion-reduce:animate-none">
              <CatalogProductCard product={product} showQuote />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-5 flex flex-col items-center rounded-md border border-dashed border-[#d9cfbd] bg-white/70 px-6 py-16 text-center">
          <p className="font-display text-2xl text-onyx">No products match your search.</p>
          <p className="mt-2 max-w-[420px] text-sm text-neutral-600">
            Try a different name or item code, or clear the filters to see the full collection.
          </p>
          <button
            type="button"
            onClick={clearAll}
            className="mt-5 inline-flex h-11 items-center rounded-[3px] bg-onyx px-6 text-[13px] font-semibold text-champagne transition-colors hover:bg-walnut-brown focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-antique"
          >
            Clear filters
          </button>
        </div>
      )}

      {remaining > 0 && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible((count) => count + PAGE_SIZE)}
            className="group inline-flex h-12 items-center gap-2 rounded-[3px] border border-onyx px-7 text-[13px] font-semibold text-onyx transition-colors duration-300 hover:bg-onyx hover:text-champagne focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-antique"
          >
            Load more products
            <span className="text-ink-soft tabular-nums group-hover:text-champagne/70">({remaining} more)</span>
            <ChevronDownIcon className="size-4" strokeWidth={2} />
          </button>
        </div>
      )}
    </div>
  );
}
