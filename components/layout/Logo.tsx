import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/site-data";
import emblemGold from "@/public/logo/mq-decor-emblem-gold.png";

type LogoProps = {
  /**
   * `horizontal`: compact emblem for the header.
   * `stacked`: larger emblem for the footer.
   * (Variant names kept for existing call sites.)
   */
  variant?: "horizontal" | "stacked";
  className?: string;
};

/**
 * Official MQ DECOR logo — the gold house-roof emblem from the approved
 * branding kit. The artwork is unchanged; only its white paper background was
 * made transparent so it sits on dark and light surfaces (public/logo/).
 */
export default function Logo({ variant = "horizontal", className = "" }: LogoProps) {
  const stacked = variant === "stacked";

  return (
    <Link
      href="/"
      aria-label={`${siteConfig.name} — Home`}
      className={`block shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold ${className}`}
    >
      <Image
        src={emblemGold}
        alt=""
        preload={!stacked}
        sizes={stacked ? "180px" : "90px"}
        className={
          stacked
            ? "h-auto w-[150px] drop-shadow-[0_6px_18px_rgba(0,0,0,0.35)]"
            : "h-[50px] w-auto drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)] lg:h-[60px]"
        }
      />
    </Link>
  );
}
