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
