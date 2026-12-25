import Image, { type StaticImageData } from "next/image";

type HeroPhotoProps = {
  src: StaticImageData;
  /** CSS object-position, to keep the interesting part of the photo in frame. */
  position?: string;
};

/**
 * Interior photograph used as a page-hero backdrop (PageHero `backdrop`).
 * Decorative: the hero heading carries the meaning, so it has no alt text.
 */
export default function HeroPhoto({ src, position = "center" }: HeroPhotoProps) {
  return (
    <Image
      src={src}
      alt=""
      fill
      preload
      placeholder="blur"
      sizes="(min-width: 640px) 64vw, 100vw"
      className="object-cover"
      style={{ objectPosition: position }}
    />
  );
}
