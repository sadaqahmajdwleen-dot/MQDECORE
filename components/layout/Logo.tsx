import Link from "next/link";
import { siteConfig } from "@/lib/site-data";

type LogoProps = {
  className?: string;
};

/**
 * Temporary text-based logo. Replace the inner markup with
 * <Image src="/logo/mq-logo.svg" ... /> once the real asset is available.
 */
export default function Logo({ className = "" }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label={`${siteConfig.name} — Home`}
      className={`flex shrink-0 items-center gap-2 lg:gap-2.5 ${className}`}
    >
      <span
        aria-hidden="true"
        className="font-display text-[2rem] leading-none font-semibold tracking-[-0.08em] text-white lg:text-[2.6rem]"
      >
        M<span className="text-gold">Q</span>
      </span>
      <span className="font-display text-[0.95rem] leading-none tracking-[0.02em] whitespace-nowrap text-white uppercase lg:text-[1.15rem]">
        Modern Decor
      </span>
    </Link>
  );
}
