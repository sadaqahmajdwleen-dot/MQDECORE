import Image from "next/image";
import type { GalleryView } from "@/lib/catalog";

type ProductMediaProps = {
  view: GalleryView;
  sizes: string;
  priority?: boolean;
  /** `contain` keeps the supplier photo's full proportions (default); `cover` fills the frame. */
  fit?: "contain" | "cover";
  /** Pass "" for decorative use (e.g. thumbnails next to a visible label). */
  alt?: string;
};

/**
 * One gallery view: the original product photo when there is one, otherwise an
 * empty frame. To add a photo, set `image` on the gallery view in lib/catalog.ts.
 */
export default function ProductMedia({ view, sizes, priority, fit = "contain", alt }: ProductMediaProps) {
  if (!view.image) return <div data-image-key={`product: ${view.label}`} className="absolute inset-0 bg-slot-light" />;
  return (
    <Image
      src={view.image.src}
      alt={alt ?? view.image.alt}
      fill
      sizes={sizes}
      preload={priority}
      className={fit === "contain" ? "object-contain p-[6%]" : "object-cover"}
    />
  );
}
