/**
 * Product catalog — one list for the whole site.
 *
 * Three sources are merged here:
 * 1. `legacyProducts` — the original wall-panel lines (CSS placeholders, no
 *    photos yet). Their slugs/URLs are unchanged.
 * 2. `importedProducts` (lib/catalog-imported.ts) — products imported from the
 *    supplier documents, with their original photos.
 * 3. `sheetProducts` (lib/catalog-sheets.ts) — decorative sheets, acrylic
 *    mirror sheets and ceiling tiles.
 *
 * ⚠️ CONTENT NOTICE
 * - Only confirmed prices are listed (`price`); products without one show
 *   “Pricing available on request”. No ratings, reviews or warranties are listed.
 *   Add data only once confirmed; the UI shows it automatically.
 * - Finish names on the legacy lines describe appearance and are indicative.
 */
import { importedProducts } from "./catalog-imported";
import { sheetProducts } from "./catalog-sheets";
import type {
  CatalogCategory,
  CollectionSlug,
  Finish,
  Product,
  ProductCollection,
  ProductImage,
} from "./catalog-types";

export type {
  CatalogCategory,
  CollectionSlug,
  Finish,
  GalleryView,
  Product,
  ProductCollection,
  ProductImage,
  ProductReview,
  ProductSpecification,
  ProductVariant,
} from "./catalog-types";

export const productCollections: ProductCollection[] = [
  {
    slug: "wall-panels",
    name: "Wall & Ceiling Panels",
    tier: "decorative",
    description: "Decorative sheets, acoustic panels and ceiling tiles that set the tone of a room.",
    coverProduct: "mq-kx1-acoustic-panel",
  },
  {
    slug: "mirrors-frames",
    name: "Mirrors & Frames",
    tier: "decorative",
    description: "LED, acrylic, wave, wood-frame and walnut mirrors, plus gold frames.",
    coverProduct: "mq-9-gold-led-mirror",
  },
  {
    slug: "plants-flowers",
    name: "Artificial Plants & Flowers",
    tier: "decorative",
    description: "Artificial trees and plants, green wall décor and artificial flowers.",
    coverProduct: "mq-yx4-2-1-m-five-branch-large-olive-tree-white-pot",
  },
  {
    slug: "lighting",
    name: "Lighting & Lamps",
    tier: "decorative",
    description: "Ceiling, floor and table lamps, lamp stands and components, and RGB light strips.",
    coverProduct: "mq-xx12-lamp",
  },
  {
    slug: "decorative-accessories",
    name: "Decorative Accessories",
    tier: "decorative",
    description: "Metal wall art, decorative clocks, LED wall art, consoles and side tables.",
    coverProduct: "mq-xc6-50-x-120-with-light-wall-art",
  },
  {
    slug: "tools-supplies",
    name: "Tools & Installation Supplies",
    tier: "professional",
    description: "Hand and power tools, adhesives, sealants and packing supplies for installers.",
    coverProduct: "mq-ipg45-4-piece-cordless-power-tool-kit",
  },
  {
    slug: "professional-equipment",
    name: "Professional Equipment",
    tier: "professional",
    description: "Ladders, carts and showroom display stands.",
    coverProduct: "mq-xc8-1-aluminum-step-ladder",
  },
];

/**
 * Sub-categories. The first seven are the original wall-panel lines; their
 * slugs are kept so existing `?category=…` links keep working.
 */
export const catalogCategories: CatalogCategory[] = [
  { slug: "decorative-sheets", name: "Decorative Sheets", collection: "wall-panels" },
  { slug: "acoustic-panels", name: "Acoustic Panels", collection: "wall-panels", placeholder: "slat" },
  { slug: "marble-panels", name: "Marble Panels", collection: "wall-panels", placeholder: "marble" },
  { slug: "fluted-panels", name: "Fluted Panels", collection: "wall-panels", placeholder: "fluted" },
  { slug: "stone-panels", name: "Stone Panels", collection: "wall-panels", placeholder: "stone" },
  { slug: "pvc-marble-sheets", name: "PVC Marble Sheets", collection: "wall-panels", placeholder: "pvcMarble" },
  { slug: "exterior-panels", name: "Exterior Panels", collection: "wall-panels", placeholder: "exterior" },
  { slug: "ceiling-panels", name: "Ceiling Panels", collection: "wall-panels", placeholder: "ceiling" },
  { slug: "ceiling-tiles", name: "Ceiling Tiles", collection: "wall-panels" },
  { slug: "led-mirrors", name: "LED Mirrors", collection: "mirrors-frames" },
  { slug: "decorative-mirrors", name: "Decorative Mirrors", collection: "mirrors-frames" },
  { slug: "acrylic-mirror-sheets", name: "Acrylic Mirror Sheets", collection: "mirrors-frames" },
  { slug: "framed-art", name: "Framed Art", collection: "mirrors-frames" },
  { slug: "artificial-trees", name: "Artificial Trees", collection: "plants-flowers" },
  { slug: "potted-plants", name: "Potted Plants", collection: "plants-flowers" },
  { slug: "green-walls", name: "Green Wall Décor", collection: "plants-flowers" },
  { slug: "flower-stems", name: "Artificial Flowers", collection: "plants-flowers" },
  { slug: "ceiling-lights", name: "Chandeliers & Ceiling Lights", collection: "lighting" },
  { slug: "floor-lamps", name: "Floor Lamps", collection: "lighting" },
  { slug: "table-lamps", name: "Table Lamps", collection: "lighting" },
  { slug: "led-strips", name: "LED Light Strips", collection: "lighting" },
  { slug: "lamp-components", name: "Lamp Stands & Components", collection: "lighting" },
  { slug: "metal-wall-art", name: "Metal Wall Art", collection: "decorative-accessories" },
  { slug: "decorative-clocks", name: "Decorative Clocks", collection: "decorative-accessories" },
  { slug: "led-wall-art", name: "LED Wall Art", collection: "decorative-accessories" },
  { slug: "accent-furniture", name: "Consoles & Side Tables", collection: "decorative-accessories" },
  { slug: "tool-sets", name: "Tool Sets & Bits", collection: "tools-supplies" },
  { slug: "power-tools", name: "Power & Measuring Tools", collection: "tools-supplies" },
  { slug: "hand-tools", name: "Hand Tools", collection: "tools-supplies" },
  { slug: "adhesives-sealants", name: "Adhesives & Sealants", collection: "tools-supplies" },
  { slug: "packing-supplies", name: "Packing Supplies", collection: "tools-supplies" },
  { slug: "ladders-carts", name: "Ladders & Carts", collection: "professional-equipment" },
  { slug: "display-stands", name: "Display Stands", collection: "professional-equipment" },
];

const walnutFinishes: Finish[] = [
  { name: "Warm Walnut", swatch: "#7a4d2a" },
  { name: "Natural Oak", swatch: "#b98d63", filter: "brightness(1.25) saturate(0.85)" },
  { name: "Smoked Charcoal", swatch: "#3a3330", filter: "brightness(0.55) saturate(0.4)" },
];

const marbleFinishes: Finish[] = [
  { name: "Gold Vein White", swatch: "#efe6d8" },
  { name: "Soft Grey Vein", swatch: "#cfcac4", filter: "saturate(0.2) brightness(0.95)" },
  { name: "Warm Travertine", swatch: "#d8c3a2", filter: "sepia(0.35) brightness(0.97)" },
  { name: "Nero Black", swatch: "#2a2624", filter: "invert(0.9) sepia(0.2)" },
];

const legacyProducts: Product[] = [
  {
    slug: "acoustic-slat-panels",
    name: "Acoustic Slat Panels",
    category: "acoustic-panels",
    shortDescription:
      "Vertical timber-look slats on a felt backing — a warm, rhythmic feature wall for living rooms, offices and reception areas.",
    description: [
      "Acoustic slat panels pair evenly spaced wood-look slats with a soft felt backing, creating the linear, architectural texture seen in contemporary interiors.",
      "They are typically used as feature walls behind sofas, beds, media units and reception desks, and can be combined with concealed LED lighting for a warm glow between the slats.",
    ],
    highlights: ["Linear wood-look slats", "Felt backing", "Works with LED accents"],
    finishes: walnutFinishes,
    gallery: [
      { label: "Panel face", placeholder: "slat" },
      { label: "Slat detail", placeholder: "slat", zoom: 2.2 },
      { label: "Paired with fluted", placeholder: "fluted" },
    ],
    applications: ["residential", "commercial", "hospitality"],
  },
  {
    slug: "marble-panels",
    name: "Marble Wall Panels",
    category: "marble-panels",
    shortDescription:
      "Large-format panels with a polished marble look — dramatic veining for statement walls without the visual weight of stone slabs.",
    description: [
      "Marble wall panels bring the veining and luminous surface of classic marble to feature walls, lobbies, bathrooms and TV walls.",
      "Large formats keep joints to a minimum so the pattern reads as one continuous surface. Ask our team which formats and patterns are currently available.",
    ],
    highlights: ["Polished marble look", "Large-format surface", "Bold natural veining"],
    finishes: marbleFinishes,
    gallery: [
      { label: "Full panel", placeholder: "marble" },
      { label: "Vein detail", placeholder: "marble", zoom: 2.4 },
      { label: "Backlit feature", placeholder: "pvcMarble" },
    ],
    applications: ["residential", "commercial", "hospitality", "institutional"],
  },
  {
    slug: "fluted-panels",
    name: "Fluted Wall Panels",
    category: "fluted-panels",
    shortDescription:
      "Soft, rounded flutes that catch light and shadow — a refined, tactile texture for walls, columns and counters.",
    description: [
      "Fluted panels feature parallel rounded grooves that create a gentle play of light and shadow across the wall.",
      "They suit feature walls, reception counters, column cladding and furniture fronts where a subtle, crafted texture is wanted.",
    ],
    highlights: ["Rounded flute profile", "Light-and-shadow texture", "Walls, counters & columns"],
    finishes: walnutFinishes,
    gallery: [
      { label: "Panel face", placeholder: "fluted" },
      { label: "Flute detail", placeholder: "fluted", zoom: 2.2 },
      { label: "With slat accents", placeholder: "slat" },
    ],
    applications: ["residential", "commercial", "hospitality"],
  },
  {
    slug: "stone-panels",
    name: "Stone Panels",
    category: "stone-panels",
    shortDescription:
      "Textured stacked-stone look panels that add depth and natural character to fireplaces, feature walls and facades.",
    description: [
      "Stone panels recreate the layered, irregular texture of stacked stone, adding depth and a natural, grounded character.",
      "They are often chosen for fireplace surrounds, accent walls and entrance areas. Contact us to confirm which products are suitable for interior or exterior use.",
    ],
    highlights: ["Stacked-stone texture", "Deep natural relief", "Dramatic under grazing light"],
    finishes: [
      { name: "Sandstone", swatch: "#ad9070" },
      { name: "Slate Grey", swatch: "#6f6a66", filter: "saturate(0.15) brightness(0.85)" },
      { name: "Ivory Limestone", swatch: "#d9cdb8", filter: "brightness(1.3) saturate(0.6)" },
    ],
    gallery: [
      { label: "Panel face", placeholder: "stone" },
      { label: "Texture detail", placeholder: "stone", zoom: 2 },
    ],
    applications: ["residential", "commercial", "hospitality"],
  },
  {
    slug: "pvc-marble-sheets",
    name: "PVC Marble Sheets",
    category: "pvc-marble-sheets",
    shortDescription:
      "Lightweight sheets with a high-gloss marble look — an accessible way to bring marble style to walls and feature areas.",
    description: [
      "PVC marble sheets combine a printed marble pattern with a glossy surface, offering the look of marble in a lightweight sheet format.",
      "They are popular for living rooms, bathrooms, retail interiors and hospitality spaces. Our team can advise on substrates and installation for your project.",
    ],
    highlights: ["High-gloss marble look", "Lightweight sheet format", "Wide choice of patterns"],
    finishes: marbleFinishes,
    gallery: [
      { label: "Full sheet", placeholder: "pvcMarble" },
      { label: "Surface detail", placeholder: "pvcMarble", zoom: 2.2 },
      { label: "Vein pattern", placeholder: "marble" },
    ],
    applications: ["residential", "commercial", "hospitality", "institutional"],
  },
  {
    slug: "pvc-marble-gold-vein",
    name: "PVC Marble Panel – Gold White",
    category: "pvc-marble-sheets",
    shortDescription:
      "A premium marble panel with elegant gold veins, perfect for modern interiors. Waterproof, durable, and easy to install.",
    price: "$89.99",
    description: [
      "The Gold Vein Series pairs a soft white marble background with warm, gold-toned veining, designed for luxurious, contemporary feature walls in homes and hospitality spaces.",
      "It pairs naturally with wood slat panels and warm LED lighting, as seen across our design inspiration.",
    ],
    highlights: ["Gold-toned veining", "Soft white marble look", "Pairs with wood slats"],
    features: ["Waterproof", "Easy Installation", "Modern Design", "Long-Lasting Quality"],
    finishes: marbleFinishes.slice(0, 3),
    // Cropped from MQ's own brand interiors. Replace with product photos when they are available.
    gallery: [
      {
        label: "Surface",
        image: { src: "/images/catalog/pvc-marble-gold-white-panel.webp", alt: "White marble-look panel with warm gold veins", width: 900, height: 900 },
      },
      {
        label: "Feature wall",
        image: { src: "/images/catalog/pvc-marble-gold-white-feature-wall.webp", alt: "White and gold marble-look feature wall behind a cream sofa", width: 900, height: 900 },
      },
      {
        label: "Living room",
        image: { src: "/images/catalog/pvc-marble-gold-white-living-room.webp", alt: "Living room with a white and gold marble-look wall", width: 900, height: 900 },
      },
      {
        label: "With wood slats",
        image: { src: "/images/catalog/pvc-marble-gold-white-with-slats.webp", alt: "White and gold marble-look panel beside wood slats", width: 800, height: 800 },
      },
      {
        label: "Warm light",
        image: { src: "/images/catalog/pvc-marble-gold-white-warm-light.webp", alt: "White and gold marble-look panel in warm light", width: 800, height: 800 },
      },
    ],
    applications: ["residential", "hospitality", "commercial"],
    related: ["sm-19-gold-eclipse", "sm-15-crema-rose"],
    specifications: [
      { label: "Material", value: "PVC" },
      { label: "Color", value: "White with gold veining" },
      { label: "Waterproof", value: "Yes" },
    ],
  },
  {
    slug: "exterior-panels",
    name: "Exterior Panels",
    category: "exterior-panels",
    shortDescription:
      "Wood-look and contemporary cladding panels for facades, entrances and outdoor feature walls.",
    description: [
      "Exterior panels bring a crafted, wood-look or modern finish to facades, entrances and outdoor living areas.",
      "Exterior performance depends on the specific product and climate, so please contact our team to confirm suitability for your project.",
    ],
    highlights: ["Facade & entrance cladding", "Wood-look options", "Contemporary profiles"],
    finishes: walnutFinishes,
    gallery: [
      { label: "Facade view", placeholder: "exterior" },
      { label: "Cladding detail", placeholder: "slat", zoom: 1.6 },
    ],
    applications: ["residential", "commercial"],
  },
  {
    slug: "ceiling-panels",
    name: "Ceiling Panels",
    category: "ceiling-panels",
    shortDescription:
      "Linear and slatted ceiling panels that bring warmth and rhythm overhead, with room for integrated lighting.",
    description: [
      "Ceiling panels extend the material language of a room overhead — linear slats, warm wood tones and clean lines that frame the space.",
      "They are commonly specified for lobbies, corridors, restaurants and living areas. Talk to us about layouts and lighting integration.",
    ],
    highlights: ["Linear ceiling rhythm", "Warm wood tones", "Room for lighting lines"],
    finishes: walnutFinishes,
    gallery: [
      { label: "Ceiling view", placeholder: "ceiling" },
      { label: "Slat detail", placeholder: "slat", zoom: 1.8 },
    ],
    applications: ["commercial", "hospitality", "institutional", "residential"],
  },
];

export type CatalogDownload = {
  title: string;
  /** Short note, e.g. "2026 collection · 24 pages". */
  description?: string;
  /** Path to a real file in /public, e.g. "/catalogs/mq-wall-panels-2026.pdf". */
  href: string;
  /** Displayed size, e.g. "8.4 MB". */
  size?: string;
};

/**
 * Downloadable PDF catalogs shown on /catalog.
 * ⚠️ Empty until MQ Modern Decor supplies real files — add the PDF to
 * public/catalogs/ and list it here; the Download buttons appear automatically.
 */
export const catalogDownloads: CatalogDownload[] = [];

/** Every product on the site: original wall-panel lines first, then imported products. */
export const products: Product[] = [
  ...legacyProducts,
  ...[...sheetProducts, ...importedProducts].map((product) => ({ finishes: [], applications: [], ...product })),
];

const productIndex = new Map(products.map((product) => [product.slug, product]));
const categoryIndex = new Map(catalogCategories.map((category) => [category.slug, category]));

export function getProduct(slug: string) {
  return productIndex.get(slug);
}

export function getCategory(slug: string) {
  return categoryIndex.get(slug);
}

export function getCollection(slug: string) {
  return productCollections.find((collection) => collection.slug === slug);
}

export function getProductCollection(product: Product) {
  const category = getCategory(product.category);
  return category ? getCollection(category.collection) : undefined;
}

export function getCollectionProducts(slug: CollectionSlug) {
  return products.filter((product) => getCategory(product.category)?.collection === slug);
}

/** First real photo of a product, if it has one. */
export function getProductPhoto(product: Product): ProductImage | undefined {
  return product.gallery.find((view) => view.image)?.image;
}

/** Cover photo for a collection card. */
export function getCollectionCover(collection: ProductCollection) {
  const cover = getProduct(collection.coverProduct);
  return cover ? getProductPhoto(cover) : undefined;
}

export const newArrivals = products.filter((product) => product.isNewArrival);

/** Text matched by the catalog search: name, every item code, category and collection. */
export function getSearchText(product: Product) {
  const category = getCategory(product.category);
  const collection = category ? getCollection(category.collection) : undefined;
  return [
    product.name,
    product.code,
    ...(product.codes ?? []),
    ...(product.variants?.map((variant) => variant.label) ?? []),
    category?.name,
    collection?.name,
    product.shortDescription,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

/**
 * The product's own `related` picks first, then its category and collection.
 * Starts after the current product, so each page suggests different items, and
 * prefers products that have a photo.
 */
export function getRelatedProducts(product: Product, count = 4) {
  const collection = getCategory(product.category)?.collection;
  const index = products.indexOf(product);
  const others = [...products.slice(index + 1), ...products.slice(0, index)];
  const same = others.filter((p) => p.category === product.category);
  const sameCollection = others.filter(
    (p) => p.category !== product.category && getCategory(p.category)?.collection === collection,
  );
  const nearby = [...same, ...sameCollection];
  const picks = (product.related ?? []).map(getProduct).filter((p) => p !== undefined);
  return [...new Set([...picks, ...nearby.filter(getProductPhoto), ...nearby])].slice(0, count);
}

/** Average of the customer reviews on record. `null` until there are any. */
export function getRating({ reviews = [] }: Product) {
  if (reviews.length === 0) return null;
  return { average: reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length, count: reviews.length };
}
