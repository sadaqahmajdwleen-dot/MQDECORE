import type { ImageKey } from "./images";

export type CollectionLink = { title: string; href: string; image: ImageKey };

const browse = (collection: string) => `/products/all?category=${collection}`;

/** Featured collections on the homepage. */
export const homeCollections: CollectionLink[] = [
  { title: "Wall Panels", href: browse("wall-panels"), image: "homeWallPanels" },
  { title: "Mirrors", href: browse("mirrors-frames"), image: "homeMirrors" },
  { title: "Plants", href: browse("plants-flowers"), image: "homePlants" },
  { title: "Lighting", href: browse("lighting"), image: "homeLighting" },
];

/** Featured collections on /products. */
export const featuredCollections: CollectionLink[] = [
  { title: "Wall & Accessories", href: browse("wall-panels"), image: "collectionWallAccessories" },
  { title: "Mirrors & Frames", href: browse("mirrors-frames"), image: "collectionMirrors" },
  { title: "Artificial Plants & Flowers", href: browse("plants-flowers"), image: "collectionPlants" },
  { title: "Lighting & Lamps", href: browse("lighting"), image: "collectionLighting" },
];

/** Products (slugs from lib/catalog-imported.ts) and their photos in the New Arrivals row. */
export const newArrivalCards: { slug: string; image: ImageKey }[] = [
  { slug: "mq-yx4-2-1-m-five-branch-large-olive-tree-white-pot", image: "newArrival1" },
  { slug: "mq-yx5-two-branch-fiddle-leaf-fig-22-leaves-new-style-sprayed-leaves", image: "newArrival2" },
  { slug: "mq3-jwt3844-artificial-plant", image: "newArrival3" },
  { slug: "mq-9-gold-led-mirror", image: "newArrival4" },
];
