import {
  catalogCategories,
  getCategory,
  getCollection,
  getSearchText,
  productCollections,
  products,
  type Product,
} from "@/lib/catalog";
import { getPriceCents } from "@/lib/shop/pricing";

export const ALL = "all";

/** Price slider range in dollars. The top end means “this much or more”. */
export const PRICE_MAX = 500;
export const PRICE_STEP = 10;
export type PriceRange = readonly [min: number, max: number];
export const ANY_PRICE: PriceRange = [0, PRICE_MAX];
export const isAnyPrice = ([min, max]: PriceRange) => min === 0 && max === PRICE_MAX;

export const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Name: A to Z" },
  { value: "name-desc", label: "Name: Z to A" },
  { value: "code", label: "Item Code" },
] as const;
export type SortValue = (typeof sortOptions)[number]["value"];

/** False until stock levels are added to the catalog; the stock filter is disabled meanwhile. */
export const hasStockData = products.some((product) => product.inStock !== undefined);

/** Leads the “Featured” order: a mix of materials and products with confirmed prices. */
const FEATURED = [
  "sm-17-gold-ribbon",
  "sm-49-midnight-cross",
  "sm-04-silver-stream",
  "sm-15-crema-rose",
  "mq-kx2-acoustic-panel",
  "sm-40-feather-whisper",
  "mq-9-gold-led-mirror",
  "mq-kx1-acoustic-panel",
  "mq-yx5-two-branch-fiddle-leaf-fig-22-leaves-new-style-sprayed-leaves",
  "sm-33-copper-night",
  "mq-xx12-lamp",
  "mq-2-organic-led-mirror",
];

const collectionOf = (product: Product) => getCategory(product.category)?.collection;
const collectionOrder = new Map(productCollections.map((c, i) => [c.slug, i]));
const featuredRank = new Map(
  products
    .map((product, index) => ({
      slug: product.slug,
      index,
      pick: FEATURED.includes(product.slug) ? FEATURED.indexOf(product.slug) : FEATURED.length,
      collection: collectionOrder.get(collectionOf(product) ?? "wall-panels") ?? 0,
      // Within a collection, products with real photos lead.
      photo: product.gallery.some((view) => view.image) ? 0 : 1,
    }))
    .sort((a, b) => a.pick - b.pick || a.collection - b.collection || a.photo - b.photo || a.index - b.index)
    .map(({ slug }, rank) => [slug, rank]),
);
const searchIndex = new Map(products.map((product) => [product.slug, getSearchText(product)]));
const prices = new Map(products.map((product) => [product.slug, getPriceCents(product)]));

const byFeatured = (a: Product, b: Product) => (featuredRank.get(a.slug) ?? 0) - (featuredRank.get(b.slug) ?? 0);
/** Products without a confirmed price always come last. */
const byPrice = (direction: 1 | -1) => (a: Product, b: Product) => {
  const pa = prices.get(a.slug) ?? null;
  const pb = prices.get(b.slug) ?? null;
  if (pa === null || pb === null) return Number(pa === null) - Number(pb === null) || byFeatured(a, b);
  return (pa - pb) * direction || byFeatured(a, b);
};
const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
const sorters: Record<SortValue, (a: Product, b: Product) => number> = {
  featured: byFeatured,
  "price-asc": byPrice(1),
  "price-desc": byPrice(-1),
  "name-asc": (a, b) => collator.compare(a.name, b.name),
  "name-desc": (a, b) => collator.compare(b.name, a.name),
  code: (a, b) => collator.compare(a.code ?? "~", b.code ?? "~") || collator.compare(a.name, b.name),
};

export type Filters = {
  /** Collection slug or `ALL`. */
  collection: string;
  /** Sub-category slug or `ALL`. */
  category: string;
  query: string;
  price: PriceRange;
  inStockOnly: boolean;
  sort: SortValue;
};

export function filterProducts({ collection, category, query, price, inStockOnly, sort }: Filters) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const [min, max] = price;
  return products
    .filter((product) => {
      if (collection !== ALL && collectionOf(product) !== collection) return false;
      if (category !== ALL && product.category !== category) return false;
      if (inStockOnly && !product.inStock) return false;
      if (!isAnyPrice(price)) {
        const cents = prices.get(product.slug) ?? null;
        if (cents === null || cents < min * 100 || (max < PRICE_MAX && cents > max * 100)) return false;
      }
      const text = searchIndex.get(product.slug) ?? "";
      return terms.every((term) => text.includes(term));
    })
    .sort(sorters[sort]);
}

/** `?category=` accepts a collection slug or a sub-category slug. */
export function parseCategoryParam(value: string | null) {
  if (value && getCollection(value)) return { collection: value, category: ALL };
  const category = value ? getCategory(value) : undefined;
  return category ? { collection: category.collection as string, category: category.slug } : { collection: ALL, category: ALL };
}

/** Sub-categories of a collection that have products. */
export const subCategories = (collection: string) =>
  catalogCategories.filter((c) => c.collection === collection && products.some((p) => p.category === c.slug));
