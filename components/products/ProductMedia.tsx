import Image from "next/image";
import type { GalleryView } from "@/lib/catalog";
import MaterialPlaceholder from "./MaterialPlaceholder";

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
 * One gallery view: the original product photo when there is one, otherwise
 * the CSS material placeholder used by the original wall-panel lines.
 */
export default function ProductMedia({ view, sizes, priority, fit = "contain", alt }: ProductMediaProps) {
  if (!view.image) return <MaterialPlaceholder kind={view.placeholder ?? "slat"} />;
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
