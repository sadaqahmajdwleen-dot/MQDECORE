import Link from "next/link";
import ImageSlot from "@/components/ui/ImageSlot";
import { ArrowRightIcon } from "@/components/ui/Icons";
import type { ImageKey } from "@/lib/images";

type CollectionCardProps = {
  title: string;
  href: string;
  image: ImageKey;
  /** `dark` adds the gold frame used on black sections. */
  tone?: "light" | "dark";
};

/** Portrait collection card: photo with the title over a dark base. */
export default function CollectionCard({ title, href, image, tone = "light" }: CollectionCardProps) {
  return (
    <Link
      href={href}
      className={`group relative block overflow-hidden rounded-[10px] transition-shadow duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold ${
        tone === "dark"
          ? "ring-1 ring-gold/70 hover:ring-2 hover:ring-gold-light"
          : "hover:shadow-[0_22px_40px_-22px_rgba(33,25,20,0.65)]"
      }`}
    >
      <ImageSlot name={image} tone={tone} sizes="(min-width: 1024px) 310px, 50vw" />
      <span className="absolute inset-x-0 bottom-0 flex items-center gap-2.5 bg-linear-to-t from-espresso via-espresso/80 via-45% to-transparent px-4 pt-20 pb-4 sm:gap-3 sm:px-5 sm:pb-5">
        <span
          aria-hidden="true"
          className="flex size-7 shrink-0 items-center justify-center rounded-full border border-gold text-gold transition-colors duration-300 group-hover:bg-gold group-hover:text-on-gold"
        >
          <ArrowRightIcon className="size-3.5" strokeWidth={2} />
        </span>
        <span className="min-w-0 font-display text-[1.15rem] leading-tight font-medium text-balance text-white sm:text-[1.4rem]">{title}</span>
      </span>
    </Link>
  );
}
