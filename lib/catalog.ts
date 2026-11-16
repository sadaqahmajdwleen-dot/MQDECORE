/**
 * Product catalog.
 *
 * ⚠️ CONTENT NOTICE
 * - No prices, ratings, reviews, dimensions, fire/moisture ratings or warranties
 *   are listed, because none have been supplied by MQ Modern Decor. Add them to
 *   `price` / `specifications` only once confirmed; the UI shows them automatically.
 * - Finish names describe appearance and are indicative. Confirm the real range,
 *   then update `finishes`.
 * - Images are CSS placeholders. Add real photos via `image` on each gallery view.
 */
import type { MaterialPlaceholderKind } from "./site-data";

export type CatalogCategory = {
  slug: string;
  name: string;
  placeholder: MaterialPlaceholderKind;
};

export const catalogCategories: CatalogCategory[] = [
  { slug: "acoustic-panels", name: "Acoustic Panels", placeholder: "slat" },
  { slug: "marble-panels", name: "Marble Panels", placeholder: "marble" },
  { slug: "fluted-panels", name: "Fluted Panels", placeholder: "fluted" },
  { slug: "stone-panels", name: "Stone Panels", placeholder: "stone" },
  { slug: "pvc-marble-sheets", name: "PVC Marble Sheets", placeholder: "pvcMarble" },
  { slug: "exterior-panels", name: "Exterior Panels", placeholder: "exterior" },
  { slug: "ceiling-panels", name: "Ceiling Panels", placeholder: "ceiling" },
];

export type Finish = {
  name: string;
  /** CSS filter applied to the placeholder/photo to preview the finish. */
  filter?: string;
  /** Swatch colour for the selector. */
  swatch: string;
};

export type GalleryView = {
  label: string;
  placeholder: MaterialPlaceholderKind;
  /** Placeholder zoom, to suggest a close-up vs. full-panel view. */
  zoom?: number;
  /** Real photo — replaces the placeholder when provided. */
  image?: { src: string; alt: string };
};

export type ProductSpecification = { label: string; value: string };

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
};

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

export const products: Product[] = [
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
    name: "PVC Marble Wall Panels – Gold Vein Series",
    category: "pvc-marble-sheets",
    shortDescription:
      "A white marble look traced with warm gold veining — designed for luxurious feature walls in homes and hospitality spaces.",
    description: [
      "The Gold Vein Series pairs a soft white marble background with warm, gold-toned veining for a luxurious, contemporary feature wall.",
      "It pairs naturally with wood slat panels and warm LED lighting, as seen across our design inspiration.",
    ],
    highlights: ["Gold-toned veining", "Soft white marble look", "Pairs with wood slats"],
    finishes: marbleFinishes.slice(0, 3),
    gallery: [
      { label: "Full panel", placeholder: "marble" },
      { label: "Gold vein detail", placeholder: "marble", zoom: 2.6 },
      { label: "Glossy surface", placeholder: "pvcMarble" },
      { label: "With slat wall", placeholder: "slat" },
    ],
    applications: ["residential", "hospitality", "commercial"],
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

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function getCategory(slug: string) {
  return catalogCategories.find((c) => c.slug === slug);
}

/** Same-category products first, then others, excluding the current one. */
export function getRelatedProducts(product: Product, count = 4) {
  const same = products.filter((p) => p.category === product.category && p.slug !== product.slug);
  const others = products.filter((p) => p.category !== product.category);
  return [...same, ...others].slice(0, count);
}
