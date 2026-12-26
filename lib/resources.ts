/**
 * Downloads shown on /catalog and /resources.
 *
 * TO PUBLISH A FILE: save the PDF in `public/downloads/` and set `file`, e.g.
 * `file: "/downloads/mq-decor-catalog.pdf"`. The Download buttons then work.
 * Until then they say the file isn't published and offer `alternative` instead.
 */
import type { ImageKey } from "./images";

export type ResourceType = "brochures" | "guides" | "specifications" | "catalogs";

export const resourceFilters: { value: ResourceType | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "brochures", label: "Brochures" },
  { value: "guides", label: "Guides" },
  { value: "specifications", label: "Specifications" },
  { value: "catalogs", label: "Catalogs" },
];

export type DownloadResource = {
  id: string;
  title: string;
  type: ResourceType;
  image: ImageKey;
  file?: string;
  /** Something useful to open while `file` is missing. */
  alternative: { label: string; href: string };
};

const requestFile = (id: string) => ({
  label: "Ask us to send it",
  href: `/contact?resource=${id}#contact-form`,
});

export const downloads = {
  catalog: {
    id: "catalog",
    title: "MQ Decor Product Catalog",
    type: "catalogs",
    image: "resourcesCatalog",
    alternative: { label: "Browse all products online", href: "/products/all" },
  },
  installation: {
    id: "installation",
    title: "Installation Guide",
    type: "guides",
    image: "resourcesInstallation",
    alternative: { label: "Read the online guide", href: "/resources/wall-panel-installation-guide" },
  },
  specifications: {
    id: "specifications",
    title: "Technical Specifications",
    type: "specifications",
    image: "resourcesSpecifications",
    alternative: requestFile("specifications"),
  },
  brochure: {
    id: "brochure",
    title: "MQ Decor Brochure",
    type: "brochures",
    image: "resourcesBrochure",
    alternative: requestFile("brochure"),
  },
} satisfies Record<string, DownloadResource>;

export type DownloadId = keyof typeof downloads;

export function getDownload(id: string | null): DownloadResource | undefined {
  return Object.values(downloads).find((download) => download.id === id);
}
