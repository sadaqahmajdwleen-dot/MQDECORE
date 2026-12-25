import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

type ButtonVariant = "primary" | "outline" | "outlineDark" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

type ButtonLinkProps = {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  style?: CSSProperties;
  /** Only usable when rendered from a Client Component. */
  onClick?: () => void;
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-[4px] font-semibold whitespace-nowrap transition-[color,background-color,border-color,box-shadow,transform] duration-300 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold motion-reduce:active:scale-100";

/** Exported so <button> elements (forms) can share the exact same look. */
export const buttonClasses = (variant: ButtonVariant = "primary", size: ButtonSize = "md") =>
  `${base} ${variants[variant]} ${sizes[size]}`;

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-gold text-on-gold shadow-sm hover:bg-gold-hover hover:shadow-[0_10px_24px_-10px_color-mix(in_srgb,var(--color-gold-hover)_75%,transparent)]",
  outline: "border border-white/85 text-white hover:border-gold hover:text-gold",
  outlineDark: "border border-gold text-gold-dark hover:bg-gold hover:text-on-gold",
  ghost: "text-white hover:text-gold",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-xs",
  md: "h-11 px-6 text-[13px]",
  lg: "h-12 px-7 text-sm",
};

export default function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  className = "",
  style,
  onClick,
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      style={style}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </Link>
  );
}
