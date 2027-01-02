/**
 * Downloads shown on /resources.
 *
 * TO PUBLISH A FILE: save the PDF in `public/downloads/` and set `file`, e.g.
 * `file: "/downloads/mq-decor-brochure.pdf"`. The Download buttons then work.
 * Until then they say the file isn't published and offer `alternative` instead.
 */
import type { ImageKey } from "./images";

export type ResourceType = "brochures" | "guides" | "specifications";

export const resourceFilters: { value: ResourceType | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "brochures", label: "Brochures" },
  { value: "guides", label: "Guides" },
  { value: "specifications", label: "Specifications" },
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
