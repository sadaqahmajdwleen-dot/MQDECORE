import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/site-data";
import emblemGold from "@/public/logo/mq-decor-emblem-gold.png";

type LogoProps = {
  /**
   * `horizontal`: header emblem, which hangs below the bar until the page scrolls.
   * `stacked`: footer emblem.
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
      className={`block shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold ${
        stacked ? "" : "self-start pt-1.5"
      } ${className}`}
    >
      <Image
        src={emblemGold}
        alt=""
        preload={!stacked}
        sizes={stacked ? "150px" : "120px"}
        className={
          stacked
            ? "h-auto w-[120px]"
            : "h-[72px] w-auto origin-top-left transition-transform duration-300 ease-out group-data-scrolled/header:scale-[0.76] motion-reduce:transition-none lg:h-[94px] lg:group-data-scrolled/header:scale-[0.72]"
        }
      />
    </Link>
  );
}
