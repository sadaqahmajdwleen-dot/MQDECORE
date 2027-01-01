import type { MaterialPlaceholderKind } from "./site-data";

/** Top-level shopping collections shown on /products. */
export type CollectionSlug =
  | "wall-panels"
  | "mirrors-frames"
  | "plants-flowers"
  | "lighting"
  | "decorative-accessories"
  | "tools-supplies"
  | "professional-equipment";

export type ProductCollection = {
  slug: CollectionSlug;
  name: string;
  /** Decorative collections lead the page; professional ones sit in a secondary section. */
  tier: "decorative" | "professional";
  description: string;
  /** Product whose first photo represents the collection. */
  coverProduct: string;
};

export type CatalogCategory = {
  slug: string;
  name: string;
  collection: CollectionSlug;
  /** CSS material placeholder, used only by the original wall-panel lines (no photos yet). */
  placeholder?: MaterialPlaceholderKind;
};

export type Finish = {
  name: string;
  /** CSS filter applied to the placeholder/photo to preview the finish. */
  filter?: string;
  /** Swatch colour for the selector. */
  swatch: string;
};

export type ProductImage = { src: string; alt: string; width?: number; height?: number };

export type GalleryView = {
  label: string;
  placeholder?: MaterialPlaceholderKind;
  /** Placeholder zoom, to suggest a close-up vs. full-panel view. */
  zoom?: number;
  /** Real photo — replaces the placeholder when provided. */
  image?: ProductImage;
};

export type ProductSpecification = { label: string; value: string };

/** A size/colour/component line sold under one product page, with its own item code. */
export type ProductVariant = { code: string; label: string };

export type Product = {
  slug: string;
  name: string;
  category: string;
  shortDescription: string;
  description: string[];
  /** Appearance/design highlights — not performance claims. */
  highlights: string[];
  finishes: Finish[];
  gallery: GalleryView[];
  /** Solution slugs (lib/site-data.ts `solutions`) this line is commonly considered for. */
  applications: string[];
  /** Confirmed price only, e.g. "$59.99 / panel". */
  price?: string;
  /** Confirmed technical data only. */
  specifications?: ProductSpecification[];
  /** Primary MQ item code, e.g. "MQ-KX3". */
  code?: string;
  /** Every item code covered by this page (variants and separately packed components). */
  codes?: string[];
  variants?: ProductVariant[];
  /** Shows the “New” badge. */
  isNewArrival?: boolean;
  /** Shows the “Best Seller” badge. Set it only from real sales figures. */
  isBestSeller?: boolean;
  /** Confirmed stock status. The “In Stock Only” filter turns on once any product has it. */
  inStock?: boolean;
  /** Supplier document(s) the record was imported from (internal reference). */
  sources?: string[];
};

/** Imported records omit fields that have no verified data yet. */
export type ImportedProduct = Omit<Product, "finishes" | "applications"> &
  Partial<Pick<Product, "finishes" | "applications">>;
