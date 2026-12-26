import Image from "next/image";
import { siteImages, type ImageKey, type SiteImage } from "@/lib/images";

type Tone = "light" | "dark";

const tones: Record<Tone, string> = {
  light: "bg-slot-light",
  dark: "bg-slot-dark",
};

type ImageSlotProps = {
  /** Key in lib/images.ts. */
  name: ImageKey;
  sizes: string;
  /** Colour of the empty frame: `light` on cream sections, `dark` on black ones. */
  tone?: Tone;
  /** `frame` keeps the image's own proportions; `fill` covers the positioned parent. */
  layout?: "frame" | "fill";
  /** Only for the large image at the top of a page. */
  preload?: boolean;
  className?: string;
};

/**
 * One website image. Shows the photo once lib/images.ts has a `src`, and an
 * empty frame of exactly the same size until then.
 */
export default function ImageSlot({
  name,
  sizes,
  tone = "light",
  layout = "frame",
  preload = false,
  className = "",
}: ImageSlotProps) {
  const image: SiteImage = siteImages[name];

  return (
    <div
      data-image-key={name}
      className={`overflow-hidden ${layout === "fill" ? "absolute inset-0" : "relative"} ${tones[tone]} ${className}`}
      style={layout === "frame" ? { aspectRatio: `${image.width} / ${image.height}` } : undefined}
    >
      {image.src ? (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          preload={preload}
          className="zoom-media object-cover"
          style={{ objectPosition: image.position }}
        />
      ) : null}
    </div>
  );
}
