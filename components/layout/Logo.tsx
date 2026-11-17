import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/site-data";
import horizontalWhite from "@/public/logo/mq-logo-horizontal-white.png";
import stackedGold from "@/public/logo/mq-logo-stacked-gold.png";

type LogoProps = {
  /**
   * `horizontal`: white "MQ | Decor & Construction" lockup (header, over dark imagery).
   * `stacked`: gold MQ with the wordmark underneath (footer).
   */
  variant?: "horizontal" | "stacked";
  className?: string;
};

/** Official MQ Decor & Construction logo. Source files live in public/logo/. */
export default function Logo({ variant = "horizontal", className = "" }: LogoProps) {
  const stacked = variant === "stacked";

  return (
    <Link
      href="/"
      aria-label={`${siteConfig.name} — Home`}
      className={`block shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold ${className}`}
    >
      <Image
        src={stacked ? stackedGold : horizontalWhite}
        alt=""
        preload={!stacked}
        sizes={stacked ? "180px" : "240px"}
        className={stacked ? "h-auto w-[170px]" : "h-auto w-[170px] lg:w-[215px]"}
      />
    </Link>
  );
}
